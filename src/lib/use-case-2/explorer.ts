/**
 * Use-Case 2.0 Explorer pure state helpers and zero-Svelte vanilla DOM controller.
 * Powers View 1 (Big-Picture Map), View 2 (UC-3 Flow & Slice Tracer), View 3 (Scrum/Kanban Delivery),
 * and optional Event Storming Hot-Spot and DDD-Context lenses.
 */
import type {
  ActorRole,
  DeliveryMode,
  ExplorerHashTarget,
  ExplorerView,
  SliceTraceInput,
  UseCaseRelationInput,
  UseCaseState,
} from './types';

export const USE_CASE_STATES: readonly { id: UseCaseState; label: string }[] = [
  { id: 'goal-established', label: 'Goal Established' },
  { id: 'story-structure-understood', label: 'Story Structure Understood' },
  { id: 'simplest-story-fulfilled', label: 'Simplest Story Fulfilled' },
  { id: 'sufficient-stories-fulfilled', label: 'Sufficient Stories Fulfilled' },
  { id: 'all-stories-fulfilled', label: 'All Stories Fulfilled' },
];

const STATE_RANK: Record<UseCaseState, number> = {
  'goal-established': 0,
  'story-structure-understood': 1,
  'simplest-story-fulfilled': 2,
  'sufficient-stories-fulfilled': 3,
  'all-stories-fulfilled': 4,
};

/** Returns the union of basic flow steps, alternative flows, and special requirements covered by selected slices. */
export function activeFlowsForSlices(slices: readonly SliceTraceInput[], selectedIds: readonly string[]): Set<string> {
  const picked = new Set(selectedIds);
  const flows = new Set<string>();
  for (const slice of slices) {
    if (!picked.has(slice.id)) continue;
    for (const flowId of slice.flows) flows.add(flowId);
  }
  return flows;
}

/**
 * Computes the cumulative Use-Case state reached by the selected slices.
 * Starts at `story-structure-understood` when 0 slices are selected, then advances to the highest
 * milestone whose slice (and all preceding slices in the use case) are included.
 */
export function computeUseCaseState(slices: readonly SliceTraceInput[], selectedIds: readonly string[]): UseCaseState {
  if (selectedIds.length === 0) return 'story-structure-understood';
  const picked = new Set(selectedIds);
  let state: UseCaseState = 'story-structure-understood';

  // Require slices up to each milestone to be included so state reflects cumulative progress.
  let contiguous = true;
  for (const slice of slices) {
    if (!picked.has(slice.id)) {
      contiguous = false;
      continue;
    }
    if (contiguous && slice.ucStateMilestone && STATE_RANK[slice.ucStateMilestone] > STATE_RANK[state]) {
      state = slice.ucStateMilestone;
    }
  }
  return state;
}

/** Resolves a URL hash into the matching Explorer view and optional target item. */
export function resolveExplorerHash(hash: string): ExplorerHashTarget {
  const clean = hash.replace(/^#/, '').trim();
  if (!clean) return { view: 'map' };
  if (clean === 'delivery' || clean === 'kanban' || clean === 'increments') return { view: 'delivery' };
  if (clean === 'tracer' || clean === 'slices') return { view: 'tracer' };
  if (/^slice-3-\d+$/.test(clean)) return { view: 'tracer', sliceId: clean };
  if (/^uc-(i?\d+)$/.test(clean)) return { view: 'map', useCaseId: clean };
  return { view: 'map' };
}

/** Returns all actors (with primary/secondary role) connected to a given use case. */
export function relatedActorsForUseCase(
  useCases: readonly UseCaseRelationInput[],
  useCaseId: string,
): Map<string, ActorRole> {
  const roles = new Map<string, ActorRole>();
  const uc = useCases.find((item) => item.id === useCaseId);
  if (!uc) return roles;
  if (uc.primaryActor) roles.set(uc.primaryActor, 'primary');
  for (const actorId of uc.secondaryActors) {
    if (actorId && !roles.has(actorId)) roles.set(actorId, 'secondary');
  }
  return roles;
}

/** Returns all use cases (with primary/secondary role) connected to a given actor. */
export function relatedUseCasesForActor(
  useCases: readonly UseCaseRelationInput[],
  actorId: string,
): Map<string, ActorRole> {
  const roles = new Map<string, ActorRole>();
  if (!actorId) return roles;
  for (const uc of useCases) {
    if (uc.primaryActor === actorId) {
      roles.set(uc.id, 'primary');
    } else if (uc.secondaryActors.includes(actorId)) {
      roles.set(uc.id, 'secondary');
    }
  }
  return roles;
}

export function initExplorer(root: HTMLElement): void {
  const live = root.querySelector<HTMLElement>('[data-uc-live]');
  const announce = (msg: string) => {
    if (live) live.textContent = msg;
  };

  // --- View tabs ---
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-uc-view-tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-uc-view-panel]')];

  function setView(view: ExplorerView, quiet = false) {
    root.dataset.activeView = view;
    for (const tab of tabs) {
      const selected = tab.dataset.ucViewTab === view;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.ucViewPanel !== view;
    }
    if (!quiet) {
      const label = tabs.find((t) => t.dataset.ucViewTab === view)?.textContent?.trim() ?? view;
      announce(`Showing ${label}.`);
    }
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      const view = tab.dataset.ucViewTab as ExplorerView | undefined;
      if (view) setView(view);
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const idx = tabs.indexOf(tab);
      let next = idx;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      const target = tabs[next];
      if (!target) return;
      target.focus();
      const view = target.dataset.ucViewTab as ExplorerView | undefined;
      if (view) setView(view);
    });
  }

  // --- View 1: Big-Picture Map selection (actors <-> use cases) ---
  const actorButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-actor-select]')];
  const actorCards = [...root.querySelectorAll<HTMLElement>('[data-actor-detail]')];
  const ucButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-uc-select]')];
  const ucCards = [...root.querySelectorAll<HTMLElement>('[data-uc-detail]')];

  const useCaseRelations: UseCaseRelationInput[] = ucButtons.map((btn) => ({
    id: btn.dataset.ucSelect ?? '',
    primaryActor: btn.dataset.ucPrimaryActor ?? '',
    secondaryActors: (btn.dataset.ucSecondaryActors ?? '').split(',').filter(Boolean),
  }));

  let activeActorId: string | null = null;
  let lastUseCaseId = 'uc-3';

  function setRoleState(btn: HTMLButtonElement, badgeSelector: string, role: ActorRole | undefined, dimmed: boolean) {
    const badge = btn.querySelector<HTMLElement>(badgeSelector);
    if (role) {
      btn.dataset.related = role;
      btn.toggleAttribute('data-dimmed', false);
      if (badge) badge.textContent = role === 'primary' ? 'Primary' : 'Secondary';
    } else {
      delete btn.dataset.related;
      btn.toggleAttribute('data-dimmed', dimmed);
      if (badge) badge.textContent = '';
    }
  }

  function selectUseCase(id: string, quiet = false) {
    if (!ucButtons.some((b) => b.dataset.ucSelect === id)) return;
    activeActorId = null;
    lastUseCaseId = id;
    const relatedActors = relatedActorsForUseCase(useCaseRelations, id);

    for (const btn of ucButtons) {
      const active = btn.dataset.ucSelect === id;
      btn.setAttribute('aria-pressed', String(active));
      btn.toggleAttribute('data-selected', active);
      setRoleState(btn, '[data-uc-role-badge]', undefined, false);
    }
    for (const btn of actorButtons) {
      const actorId = btn.dataset.actorSelect ?? '';
      const role = relatedActors.get(actorId);
      btn.setAttribute('aria-pressed', 'false');
      btn.toggleAttribute('data-selected', false);
      setRoleState(btn, '[data-actor-role-badge]', role, !role);
    }
    for (const card of ucCards) {
      card.hidden = card.dataset.ucDetail !== id;
    }
    for (const card of actorCards) {
      card.hidden = true;
    }
    if (!quiet) {
      const name = ucButtons.find((b) => b.dataset.ucSelect === id)?.dataset.ucName ?? id;
      const count = relatedActors.size;
      announce(`Selected ${name}. Highlighting ${count} related ${count === 1 ? 'actor' : 'actors'}.`);
    }
  }

  function selectActor(id: string, quiet = false) {
    if (!actorButtons.some((b) => b.dataset.actorSelect === id)) return;
    if (activeActorId === id) {
      selectUseCase(lastUseCaseId, quiet);
      return;
    }
    activeActorId = id;
    const relatedUcs = relatedUseCasesForActor(useCaseRelations, id);

    for (const btn of actorButtons) {
      const active = btn.dataset.actorSelect === id;
      btn.setAttribute('aria-pressed', String(active));
      btn.toggleAttribute('data-selected', active);
      setRoleState(btn, '[data-actor-role-badge]', undefined, !active);
    }
    for (const btn of ucButtons) {
      const ucId = btn.dataset.ucSelect ?? '';
      const role = relatedUcs.get(ucId);
      btn.setAttribute('aria-pressed', 'false');
      btn.toggleAttribute('data-selected', false);
      setRoleState(btn, '[data-uc-role-badge]', role, !role);
    }
    for (const card of ucCards) {
      card.hidden = true;
    }
    for (const card of actorCards) {
      card.hidden = card.dataset.actorDetail !== id;
    }
    if (!quiet) {
      const name = actorButtons.find((b) => b.dataset.actorSelect === id)?.dataset.actorName ?? id;
      const count = relatedUcs.size;
      announce(`Selected actor ${name}. Highlighting ${count} related use ${count === 1 ? 'case' : 'cases'}.`);
    }
  }

  for (const btn of ucButtons) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.ucSelect;
      if (id) selectUseCase(id);
    });
  }

  for (const btn of actorButtons) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.actorSelect;
      if (id) selectActor(id);
    });
  }

  for (const jump of root.querySelectorAll<HTMLButtonElement>('[data-actor-jump]')) {
    jump.addEventListener('click', () => {
      const id = jump.dataset.actorJump;
      if (id) selectActor(id);
    });
  }

  for (const jump of root.querySelectorAll<HTMLButtonElement>('[data-uc-jump]')) {
    jump.addEventListener('click', () => {
      const id = jump.dataset.ucJump;
      if (id) selectUseCase(id);
    });
  }

  // Jump buttons from Map inspector into Slice Tracer
  for (const jump of root.querySelectorAll<HTMLButtonElement>('[data-uc-open-tracer]')) {
    jump.addEventListener('click', () => {
      setView('tracer');
      selectSlice('slice-3-1', true);
    });
  }

  // --- View 2: UC-3 Flow & Slice Tracer ---
  const sliceButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-slice-select]')];
  const sliceCards = [...root.querySelectorAll<HTMLElement>('[data-slice-card]')];
  const flowRows = [...root.querySelectorAll<HTMLElement>('[data-flow-id]')];
  const stateNodes = [...root.querySelectorAll<HTMLElement>('[data-uc-state]')];
  const cumulativeToggle = root.querySelector<HTMLInputElement>('[data-cumulative-toggle]');
  const stateSummary = root.querySelector<HTMLElement>('[data-uc-state-summary]');

  const sliceData: SliceTraceInput[] = sliceButtons.map((btn) => ({
    id: btn.dataset.sliceSelect ?? '',
    flows: (btn.dataset.sliceFlows ?? '').split(',').filter(Boolean),
    ucStateMilestone: (btn.dataset.sliceMilestone || undefined) as UseCaseState | undefined,
  }));

  let activeSliceId = sliceData[0]?.id ?? 'slice-3-1';

  function renderTracer(quiet = false) {
    const cumulative = cumulativeToggle ? cumulativeToggle.checked : true;
    const idx = sliceData.findIndex((s) => s.id === activeSliceId);
    const selectedIds = idx < 0 ? [] : cumulative ? sliceData.slice(0, idx + 1).map((s) => s.id) : [sliceData[idx]!.id];

    const activeFlows = activeFlowsForSlices(sliceData, selectedIds);
    const ucState = computeUseCaseState(sliceData, selectedIds);
    const stateRank = STATE_RANK[ucState];
    const stateLabel = USE_CASE_STATES.find((s) => s.id === ucState)?.label ?? ucState;

    root.dataset.uc3State = ucState;

    for (const btn of sliceButtons) {
      const id = btn.dataset.sliceSelect ?? '';
      const isCurrent = id === activeSliceId;
      const isIncluded = selectedIds.includes(id);
      btn.setAttribute('aria-pressed', String(isCurrent));
      btn.toggleAttribute('data-current', isCurrent);
      btn.toggleAttribute('data-included', isIncluded);
    }

    for (const card of sliceCards) {
      card.hidden = card.dataset.sliceCard !== activeSliceId;
    }

    for (const row of flowRows) {
      const flowId = row.dataset.flowId ?? '';
      const covered = activeFlows.has(flowId);
      row.toggleAttribute('data-covered', covered);
      const badge = row.querySelector<HTMLElement>('[data-flow-status]');
      if (badge) badge.textContent = covered ? 'Included' : 'Not yet';
    }

    for (const node of stateNodes) {
      const id = node.dataset.ucState as UseCaseState | undefined;
      if (!id) continue;
      const rank = STATE_RANK[id];
      node.toggleAttribute('data-reached', rank <= stateRank);
      node.toggleAttribute('data-current', id === ucState);
    }

    if (stateSummary) {
      stateSummary.textContent = stateLabel;
    }

    if (!quiet) {
      const currentBtn = sliceButtons.find((b) => b.dataset.sliceSelect === activeSliceId);
      const code = currentBtn?.dataset.sliceCode ?? activeSliceId;
      announce(`Slice ${code} selected. UC-3 state: ${stateLabel}.`);
    }
  }

  function selectSlice(id: string, quiet = false) {
    if (!sliceData.some((s) => s.id === id)) return;
    activeSliceId = id;
    renderTracer(quiet);
  }

  for (const btn of sliceButtons) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sliceSelect;
      if (id) selectSlice(id);
    });
  }

  cumulativeToggle?.addEventListener('change', () => {
    renderTracer(false);
  });

  // --- View 3: Delivery Mode (Scrum Increments vs. Kanban) ---
  const deliveryButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-delivery-mode]')];
  const deliveryPanels = [...root.querySelectorAll<HTMLElement>('[data-delivery-panel]')];

  function setDeliveryMode(mode: DeliveryMode, quiet = false) {
    root.dataset.deliveryMode = mode;
    for (const btn of deliveryButtons) {
      const active = btn.dataset.deliveryMode === mode;
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const panel of deliveryPanels) {
      panel.hidden = panel.dataset.deliveryPanel !== mode;
    }
    if (!quiet) {
      announce(mode === 'increments' ? 'Showing Scrum Increments view.' : 'Showing Kanban slice flow view.');
    }
  }

  for (const btn of deliveryButtons) {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.deliveryMode as DeliveryMode | undefined;
      if (mode) setDeliveryMode(mode);
    });
  }

  // --- Cross-Approach Lenses ---
  const hotspotToggle = root.querySelector<HTMLInputElement>('[data-hotspot-lens-toggle]');
  const dddToggle = root.querySelector<HTMLInputElement>('[data-ddd-lens-toggle]');

  hotspotToggle?.addEventListener('change', () => {
    root.toggleAttribute('data-hotspot-lens', hotspotToggle.checked);
    announce(hotspotToggle.checked ? 'Event Storming hot-spot lens enabled.' : 'Event Storming hot-spot lens hidden.');
  });

  dddToggle?.addEventListener('change', () => {
    root.toggleAttribute('data-ddd-lens', dddToggle.checked);
    announce(dddToggle.checked ? 'DDD context lens enabled.' : 'DDD context lens hidden.');
  });

  // --- Hash synchronization ---
  function applyHash(quiet = true) {
    const target = resolveExplorerHash(location.hash);
    setView(target.view, quiet);
    if (target.useCaseId) selectUseCase(target.useCaseId, quiet);
    if (target.sliceId) selectSlice(target.sliceId, quiet);
  }

  window.addEventListener('hashchange', () => applyHash(false));

  // Initial defaults
  selectUseCase('uc-3', true);
  renderTracer(true);
  setDeliveryMode('increments', true);
  applyHash(true);

  root.dataset.ready = '';
}

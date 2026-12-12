/**
 * Scene mapper and DOM updater for the sticky visual panel on `/use-case-2/story/`.
 * Zero-Svelte vanilla TypeScript called from `initStoryShell`.
 */
import type { StorySceneId, StorySceneState, UseCaseState } from './types';

const VALID_SCENES: ReadonlySet<string> = new Set<StorySceneId>([
  'tickets',
  'big-picture',
  'flows',
  'slices',
  'increments',
  'kanban',
  'fit-matrix',
  'language-limit',
]);

const VALID_UC_STATES: ReadonlySet<string> = new Set<UseCaseState>([
  'goal-established',
  'story-structure-understood',
  'simplest-story-fulfilled',
  'sufficient-stories-fulfilled',
  'all-stories-fulfilled',
]);

const SCENE_TITLES: Record<StorySceneId, string> = {
  tickets: 'Flat backlog · 47 disconnected tickets',
  'big-picture': 'Big-Picture Map · 8 HarborWatch use cases',
  flows: 'UC-3 Flows · Basic, Alternative & Special Reqs',
  slices: 'UC-3 Vertical Slices · Upfront tests & state ladder',
  increments: 'Scrum Increments · Release 1 vs. Release 2',
  kanban: 'Kanban Flow · One-piece WIP-limited slices',
  'fit-matrix': 'When It Fits · SME access x error severity',
  'language-limit': 'Language Collisions · Where DDD steps in',
};

export function parseStoryScene(raw: Record<string, string>): StorySceneState {
  const candidate = raw['scene'] ?? '';
  const scene: StorySceneId = VALID_SCENES.has(candidate) ? (candidate as StorySceneId) : 'big-picture';
  const focus = raw['focus'] || undefined;
  const slice = raw['slice'] || undefined;
  const ucStateRaw = raw['ucState'] ?? '';
  const ucState = VALID_UC_STATES.has(ucStateRaw) ? (ucStateRaw as UseCaseState) : undefined;

  return {
    scene,
    ...(focus ? { focus } : {}),
    ...(slice ? { slice } : {}),
    ...(ucState ? { ucState } : {}),
  };
}

export function sceneBadgeLabel(state: StorySceneState): string {
  const base = SCENE_TITLES[state.scene];
  if (state.slice) return `${base} · Slice ${state.slice}`;
  return base;
}

export function applyStoryScene(panel: HTMLElement, state: StorySceneState): void {
  panel.dataset.activeScene = state.scene;
  if (state.focus) panel.dataset.sceneFocus = state.focus;
  else delete panel.dataset.sceneFocus;
  if (state.slice) panel.dataset.sceneSlice = state.slice;
  else delete panel.dataset.sceneSlice;
  if (state.ucState) panel.dataset.sceneUcState = state.ucState;
  else delete panel.dataset.sceneUcState;

  const badge = panel.querySelector<HTMLElement>('[data-uc-story-badge]');
  if (badge) badge.textContent = sceneBadgeLabel(state);

  for (const child of panel.querySelectorAll<HTMLElement>('[data-scene-panel]')) {
    child.hidden = child.dataset.scenePanel !== state.scene;
  }

  for (const card of panel.querySelectorAll<HTMLElement>('[data-scene-slice-code]')) {
    card.toggleAttribute('data-highlighted', Boolean(state.slice && card.dataset.sceneSliceCode === state.slice));
  }

  for (const focusEl of panel.querySelectorAll<HTMLElement>('[data-scene-focus-group]')) {
    focusEl.toggleAttribute(
      'data-highlighted',
      Boolean(state.focus && focusEl.dataset.sceneFocusGroup === state.focus),
    );
  }
}

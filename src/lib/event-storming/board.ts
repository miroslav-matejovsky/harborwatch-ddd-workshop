/**
 * Event Storming walkthrough controller: the step crossing the reading line sets the board step;
 * stepper buttons and keys move one step at a time. Stickies appear when their step is reached.
 * `applyBoardState` is exported so other pages (like the Event Storming Story) can drive the board directly.
 */
import { isInWidget, prefersReducedMotion } from '@/lib/a11y/motion';
import { activeFromTops, applyAction, stepKeyAction } from '@/lib/steps/engine';

export interface BoardState {
  step: number;
  disruption?: boolean;
  dddLens?: boolean;
}

/** Matches the CSS grid metrics in `Board.astro` (lane label gutter, cell size, and top padding in px). */
export const BOARD_GRID = {
  laneWidth: 140,
  cellWidth: 168,
  cellHeight: 112,
  topPad: 10,
} as const;

export interface BoardZoomOptions {
  fitAll: boolean;
  viewportWidth: number;
  boardWidth: number;
  readableZoom?: number;
}

/** Compute CSS `zoom` for either readable panning or fitting the whole board width into the viewport. */
export function computeBoardZoom({ fitAll, viewportWidth, boardWidth, readableZoom = 0.85 }: BoardZoomOptions): number {
  if (fitAll) {
    if (viewportWidth <= 0 || boardWidth <= 0) return 1;
    return Math.min(1, viewportWidth / boardWidth);
  }
  return readableZoom > 0 ? Math.min(1, readableZoom) : 1;
}

/** Parse a non-negative focus coordinate (`focusCol` / `focusRow`) from a step's `data-scene` attribute. */
export function parseFocusCoord(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export interface BoardScrollTargetOptions {
  focusCol?: number | undefined;
  focusRow?: number | undefined;
  zoom: number;
  viewportWidth: number;
  viewportHeight: number;
  scrollWidth: number;
  scrollHeight: number;
}

const clampScroll = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(0, max));

/** Compute clamped `scrollLeft` / `scrollTop` offsets to center a focused board column and row in view. */
export function computeBoardScrollTarget({
  focusCol,
  focusRow,
  zoom,
  viewportWidth,
  viewportHeight,
  scrollWidth,
  scrollHeight,
}: BoardScrollTargetOptions): { left: number | undefined; top: number | undefined } {
  const left =
    focusCol !== undefined
      ? clampScroll(
          (BOARD_GRID.laneWidth + (focusCol + 0.5) * BOARD_GRID.cellWidth) * zoom - viewportWidth / 2,
          scrollWidth - viewportWidth,
        )
      : undefined;
  const top =
    focusRow !== undefined
      ? clampScroll(
          (BOARD_GRID.topPad + (focusRow + 0.5) * BOARD_GRID.cellHeight) * zoom - viewportHeight / 2,
          scrollHeight - viewportHeight,
        )
      : undefined;
  return { left, top };
}

export function applyBoardState(board: HTMLElement, items: HTMLElement[], state: BoardState, forward = false): number {
  board.dataset.boardStep = String(state.step);
  if (state.disruption !== undefined) board.toggleAttribute('data-disruption', state.disruption);
  if (state.dddLens !== undefined) board.toggleAttribute('data-ddd-lens', state.dddLens);

  const dddLensOn = board.hasAttribute('data-ddd-lens');
  let added = 0;
  for (const item of items) {
    const appear = Number(item.dataset.appear);
    item.classList.toggle('is-hidden', appear > state.step);
    const isNew = forward && appear === state.step;
    item.classList.toggle('is-new', isNew);
    const hiddenByLens = item.classList.contains('is-ddd-lens') && !dddLensOn;
    if (isNew && !item.classList.contains('is-disruption') && !hiddenByLens) added++;
  }
  return added;
}

export function initBoard(root: HTMLElement) {
  const board = root.querySelector<HTMLElement>('[data-board]');
  const scroll = root.querySelector<HTMLElement>('[data-board-scroll]');
  if (!board || !scroll) return;
  const items = [...board.querySelectorAll<HTMLElement>('.item')];
  const steps = [...root.querySelectorAll<HTMLElement>('[data-es-step]')];
  const maxStep = Math.max(steps.length, 1);
  const live = root.querySelector<HTMLElement>('[data-board-live]');
  const label = root.querySelector<HTMLElement>('[data-board-step-label]');
  const prev = root.querySelector<HTMLButtonElement>('[data-board-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-board-next]');
  const fitBtn = root.querySelector<HTMLButtonElement>('[data-board-fit]');
  const disruption = root.querySelector<HTMLInputElement>('[data-disruption-toggle]');
  const dddLens = root.querySelector<HTMLInputElement>('[data-ddd-lens-toggle]');
  let current = 0;
  // After a button or key press, the page scrolls to the step; ignore scroll tracking until it settles.
  let lockUntil = 0;
  /** Steps are read below the sticky board, so the reading line sits low in the viewport. */
  const line = () => window.innerHeight * 0.82;

  const clampStep = (n: number) => Math.min(Math.max(n, 1), maxStep);

  function setStep(n: number, announce = true) {
    const clamped = clampStep(n);
    if (clamped === current) return;
    const forward = clamped > current;
    current = clamped;
    const added = applyBoardState(board!, items, { step: clamped }, forward);
    steps.forEach((s) => s.toggleAttribute('data-active', Number(s.dataset.esStep) === clamped));
    const title = steps.find((s) => Number(s.dataset.esStep) === clamped)?.dataset.title ?? '';
    if (label) label.textContent = `Step ${clamped} of ${maxStep}: ${title}`;
    if (prev) prev.disabled = clamped <= 1;
    if (next) next.disabled = clamped >= maxStep;
    if (announce && live)
      live.textContent = `Board step ${clamped}: ${title}.${added ? ` ${added} stickies added.` : ''}`;
  }

  function goTo(n: number, opts: { announce?: boolean; instant?: boolean } = {}) {
    const clamped = clampStep(n);
    const target = steps.find((s) => Number(s.dataset.esStep) === clamped);
    setStep(clamped, opts.announce ?? true);
    if (!target) return;
    lockUntil = performance.now() + 1200;
    const top = target.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.7;
    window.scrollTo({ top, behavior: opts.instant || prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking || performance.now() < lockUntil) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const i = activeFromTops(
        steps.map((s) => s.getBoundingClientRect().top),
        line(),
      );
      const step = steps[Math.max(i, 0)];
      if (step) setStep(Number(step.dataset.esStep));
    });
  };

  prev?.addEventListener('click', () => goTo(Math.max(1, current - 1)));
  next?.addEventListener('click', () => goTo(Math.min(maxStep, current + 1)));
  root.addEventListener('keydown', (e) => {
    if (isInWidget(e.target) && e.target !== scroll) return;
    if (!(e.target as HTMLElement).closest('[data-board-controls]')) return;
    const action = stepKeyAction(e);
    if (!action) return;
    e.preventDefault();
    goTo(applyAction(current - 1, maxStep, action) + 1);
  });
  disruption?.addEventListener('change', () => {
    applyBoardState(board, items, { step: Math.max(current, 1), disruption: disruption.checked });
    if (live)
      live.textContent = disruption.checked
        ? 'Disruption events and their hot spots are shown.'
        : 'Disruptions hidden.';
  });
  dddLens?.addEventListener('change', () => {
    applyBoardState(board, items, { step: Math.max(current, 1), dddLens: dddLens.checked });
    if (live)
      live.textContent = dddLens.checked
        ? 'DDD lens enabled: aggregates, context labels, and candidate boundaries are shown.'
        : 'DDD lens hidden: showing methodology-neutral core Event Storming.';
  });
  const fit = () => {
    const on = fitBtn?.getAttribute('aria-pressed') === 'true';
    board.style.setProperty('--fit', on ? String(Math.min(1, scroll.clientWidth / board.scrollWidth)) : '1');
  };
  fitBtn?.addEventListener('click', () => {
    fitBtn.setAttribute('aria-pressed', String(fitBtn.getAttribute('aria-pressed') !== 'true'));
    board.style.setProperty('--fit', '1');
    fit();
  });
  window.addEventListener('resize', fit);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', () => {
    const m = /^#board-step-(\d+)$/.exec(location.hash);
    if (m) {
      goTo(Number(m[1]));
    } else {
      lockUntil = 0;
      onScroll();
    }
  });

  const hashStep = /^#board-step-(\d+)$/.exec(location.hash);
  if (hashStep) {
    goTo(Number(hashStep[1]), { announce: false, instant: true });
  } else {
    setStep(1, false);
    onScroll();
  }
  root.dataset.ready = '';
}

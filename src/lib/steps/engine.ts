/**
 * Step engine state logic (plan step 05), shared by /story and /event-storming.
 * Pure functions: the scene state is a function of the step index, never a sequence of side effects,
 * so scrolling, stepper mode, hash loads and going backwards all land on the same state.
 */

export type StepAction = 'next' | 'prev' | 'first' | 'last';

export interface KeyLike {
  key: string;
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

/** Keys a presentation clicker or keyboard sends to move exactly one step. */
export function stepKeyAction(e: KeyLike): StepAction | null {
  if (e.altKey || e.ctrlKey || e.metaKey) return null;
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowRight':
    case 'PageDown':
      return 'next';
    case ' ':
      return e.shiftKey ? 'prev' : 'next';
    case 'ArrowUp':
    case 'ArrowLeft':
    case 'PageUp':
      return 'prev';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    default:
      return null;
  }
}

export const clampIndex = (index: number, count: number): number =>
  count <= 0 ? -1 : Math.min(Math.max(index, 0), count - 1);

export function applyAction(index: number, count: number, action: StepAction): number {
  switch (action) {
    case 'next':
      return clampIndex(index + 1, count);
    case 'prev':
      return clampIndex(index - 1, count);
    case 'first':
      return clampIndex(0, count);
    case 'last':
      return clampIndex(count - 1, count);
  }
}

/** `#act-3-ack` → `act-3-ack`; empty or missing hash → null. */
export function parseHash(hash: string | null | undefined): string | null {
  if (!hash) return null;
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export const indexOfStep = (ids: readonly string[], id: string | null): number => (id ? ids.indexOf(id) : -1);

/**
 * Merge the scene states of every step up to and including `index`.
 * Steps only declare what changes; this makes any step reachable directly (hash loads, backwards).
 */
export function sceneAt<T extends Record<string, unknown>>(scenes: readonly Partial<T>[], index: number): Partial<T> {
  const result: Partial<T> = {};
  for (let i = 0; i <= index && i < scenes.length; i++) Object.assign(result, scenes[i]);
  return result;
}

/**
 * Which step is "active" while scrolling: the last step whose top has passed the trigger line.
 * `tops` are the steps' top offsets relative to the viewport; `line` is the trigger line (for example 55% of the height).
 */
export function activeFromTops(tops: readonly number[], line: number): number {
  let active = 0;
  for (let i = 0; i < tops.length; i++) {
    if ((tops[i] ?? Infinity) <= line) active = i;
  }
  return tops.length === 0 ? -1 : active;
}

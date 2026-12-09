/** Reduced-motion and focus helpers for non-Svelte scripts (Svelte islands use `prefersReducedMotion`). */

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Orientation = 'horizontal' | 'vertical' | 'both';

/** Roving tabindex: the next index for a key press, or null when the key isn't a navigation key. */
export function rovingIndex(
  key: string,
  current: number,
  count: number,
  orientation: Orientation = 'horizontal',
): number | null {
  if (count <= 0) return null;
  const forward =
    orientation === 'vertical'
      ? ['ArrowDown']
      : orientation === 'horizontal'
        ? ['ArrowRight']
        : ['ArrowRight', 'ArrowDown'];
  const backward =
    orientation === 'vertical' ? ['ArrowUp'] : orientation === 'horizontal' ? ['ArrowLeft'] : ['ArrowLeft', 'ArrowUp'];
  if (forward.includes(key)) return (current + 1) % count;
  if (backward.includes(key)) return (current - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/** Whether focus is inside an interactive widget that owns the arrow keys (used by the deck and the stepper). */
export function isInWidget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return true;
  return !!target.closest('[role="tablist"], [role="radiogroup"], [role="listbox"], [role="slider"], [data-own-keys]');
}

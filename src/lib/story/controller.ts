/**
 * Story step controllers:
 * - `initStoryShell`: generic scroll/stepper/hash/progress/live-region orchestration for any story page.
 * - `initDddStory`: DDD-specific adapter driving the sticky HarborMap, lens banner, and EventRail.
 */
import { isInWidget, prefersReducedMotion } from '@/lib/a11y/motion';
import { parseSceneAttr, setScene, type SceneState } from '@/lib/scene';
import { activeFromTops, applyAction, indexOfStep, parseHash, sceneAt, stepKeyAction } from '@/lib/steps/engine';

export interface StoryShellOptions {
  onScene?: (scene: SceneState, step: HTMLElement, index: number) => void;
  announce?: (step: HTMLElement, index: number, total: number, scene: SceneState) => string;
  /** Fraction of viewport height where a scrolling step becomes active (default 0.55). */
  readingLine?: number;
  /**
   * Fraction of viewport height where a jumped step's top lands (for stories with a sticky scene above the text).
   * When omitted, steps scroll to the vertical center of the viewport.
   */
  scrollOffset?: number;
}

export function initStoryShell(root: HTMLElement, options: StoryShellOptions = {}) {
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')];
  if (steps.length === 0) return;
  const ids = steps.map((s) => s.id);
  const scenes = steps.map((s) => parseSceneAttr(s.dataset.scene));
  const live = root.querySelector<HTMLElement>('[data-story-live]');
  const progress = root.querySelector<HTMLElement>('[data-story-progress]');
  const stepperBtn = root.querySelector<HTMLButtonElement>('[data-stepper-toggle]');

  let active = -1;
  let stepper = new URLSearchParams(location.search).has('stepper');
  let lockUntil = 0;

  function activate(index: number, opts: { hash?: boolean } = {}) {
    if (index === active || index < 0) return;
    active = index;
    steps.forEach((s, i) => s.toggleAttribute('data-active', i === index));
    const scene = sceneAt(scenes, index) as SceneState;
    const step = steps[index]!;
    setScene(scene);
    options.onScene?.(scene, step, index);
    root.toggleAttribute('data-wide-active', step.classList.contains('is-wide'));
    if (progress) progress.style.setProperty('--p', String((index + 1) / steps.length));
    if (live) {
      if (options.announce) {
        live.textContent = options.announce(step, index, steps.length, scene);
      } else {
        const title = step.querySelector('.step-title')?.textContent ?? '';
        live.textContent = `Step ${index + 1} of ${steps.length}. ${title}`;
      }
    }
    if (opts.hash !== false) history.replaceState(null, '', `${location.pathname}${location.search}#${step.id}`);
  }

  // Scroll tracking: the reading line sits at `readingLine` (default 55% of the viewport).
  let ticking = false;
  const onScroll = () => {
    if (ticking || performance.now() < lockUntil) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const line = window.innerHeight * (options.readingLine ?? 0.55);
      const index = activeFromTops(
        steps.map((s) => s.getBoundingClientRect().top),
        line,
      );
      activate(Math.max(index, 0));
    });
  };

  function scrollToStep(index: number, opts: { instant?: boolean; hash?: boolean; focus?: boolean } = {}) {
    const step = steps[index];
    if (!step) return;
    const smooth = !opts.instant && !prefersReducedMotion();
    if (options.scrollOffset !== undefined) {
      const top = Math.max(
        0,
        step.getBoundingClientRect().top + window.scrollY - window.innerHeight * options.scrollOffset,
      );
      if (smooth) lockUntil = performance.now() + 800;
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    } else {
      step.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
    }
    activate(index, opts.hash !== undefined ? { hash: opts.hash } : {});
    if (opts.focus !== false) step.querySelector<HTMLElement>('.step-card')?.focus({ preventScroll: true });
  }

  function setStepper(on: boolean) {
    stepper = on;
    root.toggleAttribute('data-stepper', on);
    stepperBtn?.setAttribute('aria-pressed', String(on));
    if (on) scrollToStep(Math.max(active, 0));
  }

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    if (document.querySelector('dialog[open]')) return;
    if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable], [data-own-keys]')) return;
      stepperBtn?.click();
      return;
    }
    if (!stepper || isInWidget(e.target)) return;
    const action = stepKeyAction(e);
    if (!action) return;
    e.preventDefault();
    scrollToStep(applyAction(Math.max(active, 0), steps.length, action));
  });
  stepperBtn?.addEventListener('click', () => setStepper(!stepper));
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', () => {
    const i = indexOfStep(ids, parseHash(location.hash));
    if (i >= 0) scrollToStep(i);
  });

  steps.forEach((s) => s.querySelector<HTMLElement>('.step-card')?.setAttribute('tabindex', '-1'));
  root.dataset.ready = '';
  const initial = indexOfStep(ids, parseHash(location.hash));
  if (initial >= 0) {
    scrollToStep(initial, { instant: true, hash: false, focus: false });
  } else {
    onScroll();
  }
  if (stepper) setStepper(true);
}

export function initDddStory(root: HTMLElement) {
  const harbor = root.querySelector<SVGSVGElement>('[data-story-scene] svg.harbor');
  const label = harbor?.querySelector<SVGTextElement>('[data-vessel-label]');
  const labelBg = harbor?.querySelector<SVGRectElement>('.label-bg');
  const lens = root.querySelector<HTMLElement>('[data-story-lens]');
  const railItems = [...root.querySelectorAll<HTMLElement>('[data-event-rail] .item')];
  const scenarioOrder = (root.dataset.scenarioOrder ?? '').split(' ').filter(Boolean);
  const contextNames: Record<string, { name: string; family: string }> = JSON.parse(root.dataset.contexts ?? '{}');

  initStoryShell(root, {
    onScene(scene) {
      if (harbor) {
        if (scene['layers'] !== undefined) harbor.dataset.layers = scene['layers'];
        if (scene['x']) harbor.style.setProperty('--vx', `${scene['x']}px`);
        if (scene['y']) harbor.style.setProperty('--vy', `${scene['y']}px`);
      }
      if (label && scene['label']) {
        label.textContent = scene['label'];
        // Fit the label pill to its text.
        const width = Math.max(140, scene['label'].length * 9.4 + 36);
        labelBg?.setAttribute('width', String(width));
        labelBg?.setAttribute('x', String(-width / 2));
      }
      if (lens) {
        const ctx = scene['context'] ? contextNames[scene['context']] : undefined;
        lens.hidden = !ctx;
        if (ctx) {
          lens.dataset.family = ctx.family;
          lens.querySelector('[data-lens-context]')!.textContent = ctx.name;
          lens.querySelector('[data-lens-label]')!.textContent = scene['label'] ?? '';
        }
      }
      const reached = scene['rail'] ? scenarioOrder.indexOf(scene['rail']) : -1;
      for (const item of railItems) {
        const at = scenarioOrder.indexOf(item.dataset.scenarioStep ?? '');
        item.classList.toggle('is-future', at > reached);
        item.classList.toggle('is-new', at === reached);
      }
      const list = root.querySelector<HTMLElement>('[data-event-rail] .rail-scroll');
      if (list) list.scrollTop = list.scrollHeight;
    },
    announce(step, index, total, scene) {
      const title = step.querySelector('.step-title')?.textContent ?? '';
      const where = scene['label'] ? ` Northern Star is now: ${scene['label']}.` : '';
      return `Step ${index + 1} of ${total}. ${title}${where}`;
    },
  });
}

/** Backwards-compatible alias for `initDddStory`. */
export const initStory = initDddStory;

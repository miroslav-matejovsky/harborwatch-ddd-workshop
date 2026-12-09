/**
 * Event Storming walkthrough controller (plan step 15): the step crossing the reading line sets the board step;
 * stepper buttons and keys move one step at a time. Stickies appear when their step is reached.
 */
import { isInWidget, prefersReducedMotion } from '@/lib/a11y/motion';
import { activeFromTops, applyAction, stepKeyAction } from '@/lib/steps/engine';

export function initBoard(root: HTMLElement) {
  const board = root.querySelector<HTMLElement>('[data-board]');
  const scroll = root.querySelector<HTMLElement>('[data-board-scroll]');
  if (!board || !scroll) return;
  const items = [...board.querySelectorAll<HTMLElement>('.item')];
  const steps = [...root.querySelectorAll<HTMLElement>('[data-es-step]')];
  const live = root.querySelector<HTMLElement>('[data-board-live]');
  const label = root.querySelector<HTMLElement>('[data-board-step-label]');
  const prev = root.querySelector<HTMLButtonElement>('[data-board-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-board-next]');
  const fitBtn = root.querySelector<HTMLButtonElement>('[data-board-fit]');
  const disruption = root.querySelector<HTMLInputElement>('[data-disruption-toggle]');
  let current = 0;
  // After a button or key press, the page scrolls to the step; ignore scroll tracking until it settles.
  let lockUntil = 0;
  /** Steps are read below the sticky board, so the reading line sits low in the viewport. */
  const line = () => window.innerHeight * 0.82;

  function setStep(n: number, announce = true) {
    if (n === current) return;
    const forward = n > current;
    current = n;
    board!.dataset.boardStep = String(n);
    let added = 0;
    for (const item of items) {
      const appear = Number(item.dataset.appear);
      item.classList.toggle('is-hidden', appear > n);
      const isNew = forward && appear === n;
      item.classList.toggle('is-new', isNew);
      if (isNew && !item.classList.contains('is-disruption')) added++;
    }
    steps.forEach((s) => s.toggleAttribute('data-active', Number(s.dataset.esStep) === n));
    const title = steps.find((s) => Number(s.dataset.esStep) === n)?.dataset.title ?? '';
    if (label) label.textContent = `Step ${n} of 8: ${title}`;
    if (prev) prev.disabled = n <= 1;
    if (next) next.disabled = n >= 8;
    if (announce && live) live.textContent = `Board step ${n}: ${title}.${added ? ` ${added} stickies added.` : ''}`;
  }

  function goTo(n: number, opts: { announce?: boolean; instant?: boolean } = {}) {
    const target = steps.find((s) => Number(s.dataset.esStep) === n);
    setStep(n, opts.announce ?? true);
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
  next?.addEventListener('click', () => goTo(Math.min(8, current + 1)));
  root.addEventListener('keydown', (e) => {
    if (isInWidget(e.target) && e.target !== scroll) return;
    if (!(e.target as HTMLElement).closest('[data-board-controls]')) return;
    const action = stepKeyAction(e);
    if (!action) return;
    e.preventDefault();
    goTo(applyAction(current - 1, 8, action) + 1);
  });
  disruption?.addEventListener('change', () => {
    board.toggleAttribute('data-disruption', disruption.checked);
    if (live)
      live.textContent = disruption.checked
        ? 'Disruption events and their hot spots are shown.'
        : 'Disruptions hidden.';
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
    const m = /^#board-step-([1-8])$/.exec(location.hash);
    if (m) {
      goTo(Number(m[1]));
    } else {
      lockUntil = 0;
      onScroll();
    }
  });

  const hashStep = /^#board-step-([1-8])$/.exec(location.hash);
  if (hashStep) {
    goTo(Number(hashStep[1]), { announce: false, instant: true });
  } else {
    setStep(1, false);
    onScroll();
  }
  root.dataset.ready = '';
}

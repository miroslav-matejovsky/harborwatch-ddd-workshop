/**
 * The deck page's DOM glue (plan step 12): reads slides from the page, keeps one position, and renders it.
 * Navigation rules live in ./navigation.ts. Every slide stays in the DOM, so islands keep their state when
 * the presenter leaves a slide and comes back.
 *
 * Modes (query string): `?variant=90` adds the extended slides; `?embed=1` is used by the presenter view's
 * frames (no keys of its own, no hash, no broadcast); `?print=1` shows every slide fully revealed for PDF export.
 */
import { isInWidget } from '@/lib/a11y/motion';
import { parseSceneAttr, setScene, type SceneState } from '@/lib/scene';
import { toggleTheme } from '@/lib/theme';
import {
  deckChannel,
  deckKeyAction,
  firstPosition,
  hashFor,
  isSyncMessage,
  lastPosition,
  nextPosition,
  nextSlide,
  positionFromHash,
  prevPosition,
  prevSlide,
  visibleSlides,
  type DeckAction,
  type Position,
  type SlideInfo,
  type SyncMessage,
  type Variant,
} from './navigation';

export interface DeckSlide extends SlideInfo {
  title: string;
  section: string;
  sectionTitle: string;
  sectionMinutes: number;
  minutes?: number | undefined;
}

interface SlideRuntime extends DeckSlide {
  el: HTMLElement;
  steps: HTMLElement[];
}

export interface DeckApi {
  slides(): DeckSlide[];
  position(): Position;
  go(pos: Position): void;
  notesHtml(slide: number): string;
  variant: '60' | '90';
}

declare global {
  interface Window {
    __hwDeck?: DeckApi;
    /** Set by the presenter view, so keys pressed inside its frames still drive the deck. */
    __hwPresenterKey?: (e: KeyboardEvent) => void;
  }
}

const SCALE_W = 1600;
const SCALE_H = 900;

export function initDeck(root: HTMLElement): DeckApi {
  const params = new URLSearchParams(location.search);
  const variant: '60' | '90' = params.get('variant') === '90' ? '90' : '60';
  const embed = params.has('embed');
  const print = params.has('print');
  const withNotes = params.has('notes');
  document.documentElement.classList.add('js');
  if (embed) root.dataset.embed = '';
  if (print) root.dataset.print = '';
  if (withNotes) root.dataset.notes = '';

  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const live = root.querySelector<HTMLElement>('[data-deck-live]');
  const counter = root.querySelector<HTMLElement>('[data-deck-counter]');
  const progress = root.querySelector<HTMLElement>('[data-deck-progress]');

  // Collect slides with their section metadata and fragments.
  const all: SlideRuntime[] = [...root.querySelectorAll<HTMLElement>('[data-slide]')].map((el) => {
    const section = el.closest<HTMLElement>('[data-deck-section]');
    const steps = [...el.querySelectorAll<HTMLElement>('[data-fragment], [data-fragment-items] [data-fragment-item]')];
    steps.forEach((s, i) => (s.dataset.fragmentIndex = String(i + 1)));
    const minutes = el.dataset.minutes ? Number(el.dataset.minutes) : undefined;
    return {
      el,
      steps,
      id: el.id,
      title: el.dataset.title ?? el.id,
      fragments: steps.length,
      variant: (el.dataset.variant ?? section?.dataset.variant ?? '60') as Variant,
      section: section?.dataset.section ?? '',
      sectionTitle: section?.dataset.sectionTitle ?? '',
      sectionMinutes: Number(section?.dataset.minutes ?? 0),
      minutes,
    };
  });
  const slides = visibleSlides(all, variant);
  const shown = new Set(slides);
  for (const s of all) if (!shown.has(s)) s.el.dataset.excluded = '';
  slides.at(-1)?.el.setAttribute('data-last', '');
  slides.forEach((s, i) => {
    s.el.dataset.number = String(i + 1);
    if (s.variant === 'backup') s.el.dataset.backup = '';
  });
  root.style.setProperty('--deck-count', String(slides.length));

  let pos: Position = embed ? firstPosition : positionFromHash(slides, location.hash);
  let overview = false;
  let blank = false;
  const listeners = new Set<(p: Position) => void>();
  const me = Math.random().toString(36).slice(2);
  const deckId = root.dataset.deckId ?? 'ddd';
  const channel = !embed && 'BroadcastChannel' in window ? new BroadcastChannel(deckChannel(deckId)) : null;

  function sceneFor(p: Position): SceneState {
    const s = slides[p.slide];
    if (!s) return {};
    let scene = parseSceneAttr(s.el.dataset.scene);
    for (const step of s.steps.slice(0, p.fragment)) {
      if (step.dataset.scene) scene = { ...scene, ...parseSceneAttr(step.dataset.scene) };
    }
    return scene;
  }

  function render(announce: boolean) {
    slides.forEach((s, i) => {
      const state = i === pos.slide ? 'current' : i < pos.slide ? 'past' : 'future';
      s.el.dataset.state = state;
      if (print || overview) s.el.removeAttribute('inert');
      else s.el.toggleAttribute('inert', state !== 'current');
      const revealed = print ? s.steps.length : i < pos.slide ? s.steps.length : i === pos.slide ? pos.fragment : 0;
      s.steps.forEach((step, j) => {
        step.toggleAttribute('data-shown', j < revealed);
        step.toggleAttribute('data-latest', i === pos.slide && j === revealed - 1);
      });
    });
    setScene(sceneFor(pos));
    const current = slides[pos.slide];
    if (counter && current) {
      counter.textContent = `${pos.slide + 1} / ${slides.length}${current.variant === 'backup' ? ' · backup' : ''}`;
    }
    if (progress) progress.style.setProperty('--p', String((pos.slide + 1) / Math.max(slides.length, 1)));
    if (announce && live && current) live.textContent = `Slide ${pos.slide + 1} of ${slides.length}: ${current.title}`;
    if (!embed && !print) {
      const hash = hashFor(slides, pos);
      if (hash && location.hash !== hash)
        history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
    }
    listeners.forEach((l) => l(pos));
  }

  function go(next: Position, opts: { broadcast?: boolean } = {}) {
    const changedSlide = next.slide !== pos.slide;
    pos = next;
    render(changedSlide);
    if (opts.broadcast !== false && channel) {
      const s = slides[pos.slide];
      if (s)
        channel.postMessage({
          type: 'position',
          slideId: s.id,
          fragment: pos.fragment,
          from: me,
        } satisfies SyncMessage);
    }
  }

  function setBlank(on: boolean, broadcast = true) {
    blank = on;
    root.toggleAttribute('data-blank', on);
    if (broadcast && channel) channel.postMessage({ type: 'blank', on, from: me } satisfies SyncMessage);
  }

  function setOverview(on: boolean) {
    overview = on;
    root.toggleAttribute('data-overview', on);
    slides.forEach((s, i) => {
      if (on) {
        s.el.tabIndex = 0;
        s.el.setAttribute('role', 'button');
        s.el.setAttribute('aria-label', `Go to slide ${i + 1}: ${s.title}`);
      } else {
        s.el.removeAttribute('tabindex');
        s.el.removeAttribute('role');
        s.el.setAttribute('aria-label', s.title);
      }
    });
    render(false);
    if (on) slides[pos.slide]?.el.focus();
    else stage.focus({ preventScroll: true });
  }

  function act(action: DeckAction) {
    switch (action) {
      case 'next':
        return go(nextPosition(slides, pos));
      case 'prev':
        return go(prevPosition(slides, pos));
      case 'next-slide':
        return go(nextSlide(slides, pos));
      case 'prev-slide':
        return go(prevSlide(slides, pos));
      case 'first':
        return go(firstPosition);
      case 'last':
        return go(lastPosition(slides));
      case 'overview':
        return setOverview(!overview);
      case 'blank':
        return setBlank(!blank);
      case 'theme':
        toggleTheme();
        return;
      case 'help':
        window.dispatchEvent(new CustomEvent('hw:help'));
        return;
      case 'presenter': {
        const url = new URL(root.dataset.presenterUrl ?? '../deck/presenter/', location.href);
        if (variant === '90') url.searchParams.set('variant', '90');
        url.hash = location.hash;
        window.open(url, `harborwatch-presenter-${deckId}`, 'popup,width=1400,height=860');
        return;
      }
      case 'escape':
        if (overview) setOverview(false);
        else if (blank) setBlank(false);
        return;
    }
  }

  function onKey(e: KeyboardEvent) {
    if (e.defaultPrevented) return;
    if (document.querySelector('dialog[open]')) return;
    if (overview && (e.key === 'Enter' || e.key === ' ')) {
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-slide]');
      const index = slides.findIndex((s) => s.el === target);
      if (index >= 0) {
        e.preventDefault();
        setOverview(false);
        go({ slide: index, fragment: 0 });
        return;
      }
    }
    const action = deckKeyAction(e, isInWidget(e.target));
    if (!action) return;
    if (overview && !['overview', 'escape', 'help', 'theme'].includes(action)) return;
    e.preventDefault();
    act(action);
  }

  if (embed) {
    // The presenter view drives its frames; keys pressed inside a frame go to the presenter.
    document.addEventListener('keydown', (e) => {
      if (isInWidget(e.target)) return;
      try {
        window.parent.__hwPresenterKey?.(e);
      } catch {
        /* not same-origin: ignore */
      }
    });
  } else if (!print) {
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', () => {
      const next = positionFromHash(slides, location.hash);
      if (next.slide !== pos.slide || next.fragment !== pos.fragment) go(next);
    });
    root.querySelector('[data-deck-prev]')?.addEventListener('click', () => act('prev'));
    root.querySelector('[data-deck-next]')?.addEventListener('click', () => act('next'));
    root.querySelector('[data-deck-overview]')?.addEventListener('click', () => act('overview'));
    root.querySelector('[data-deck-help]')?.addEventListener('click', () => act('help'));
    root.querySelector('[data-deck-presenter]')?.addEventListener('click', () => act('presenter'));
    stage.addEventListener('click', (e) => {
      if (!overview) return;
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-slide]');
      const index = slides.findIndex((s) => s.el === target);
      if (index >= 0) {
        e.preventDefault();
        setOverview(false);
        go({ slide: index, fragment: 0 });
      }
    });
    // Swipe on touch screens.
    let touchX: number | null = null;
    stage.addEventListener('touchstart', (e) => (touchX = e.touches[0]?.clientX ?? null), { passive: true });
    stage.addEventListener('touchend', (e) => {
      const end = e.changedTouches[0]?.clientX;
      if (touchX === null || end === undefined) return;
      const dx = end - touchX;
      touchX = null;
      if (Math.abs(dx) > 60) act(dx < 0 ? 'next' : 'prev');
    });
  }

  channel?.addEventListener('message', (e: MessageEvent) => {
    const msg: unknown = e.data;
    if (!isSyncMessage(msg) || msg.from === me) return;
    if (msg.type === 'position') {
      const index = slides.findIndex((s) => s.id === msg.slideId);
      if (index >= 0)
        go({ slide: index, fragment: Math.min(msg.fragment, slides[index]!.fragments) }, { broadcast: false });
    } else if (msg.type === 'blank') {
      setBlank(msg.on, false);
    } else if (msg.type === 'hello') {
      const s = slides[pos.slide];
      if (s)
        channel.postMessage({
          type: 'position',
          slideId: s.id,
          fragment: pos.fragment,
          from: me,
        } satisfies SyncMessage);
      channel.postMessage({ type: 'blank', on: blank, from: me } satisfies SyncMessage);
    }
  });

  // Scale the 1600×900 stage to the window.
  const fit = () => {
    const scale = Math.min(window.innerWidth / SCALE_W, window.innerHeight / SCALE_H);
    root.style.setProperty('--deck-scale', String(scale));
  };
  if (!print) {
    fit();
    window.addEventListener('resize', fit);
  }

  render(false);
  root.dataset.ready = '';

  const api: DeckApi = {
    variant,
    slides: () =>
      slides.map(({ id, title, fragments, variant: v, section, sectionTitle, sectionMinutes, minutes }) => ({
        id,
        title,
        fragments,
        variant: v,
        section,
        sectionTitle,
        sectionMinutes,
        minutes,
      })),
    position: () => pos,
    go: (p) => go(p, { broadcast: false }),
    notesHtml: (i) => slides[i]?.el.querySelector('[data-notes]')?.innerHTML ?? '',
  };
  window.__hwDeck = api;
  return api;
}

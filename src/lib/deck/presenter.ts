/**
 * The presenter view (plan step 12): current and next slide in same-origin frames, notes, timer and the planned
 * timing cue with an ahead/behind indicator. Syncs with the audience window over a BroadcastChannel; either
 * window can drive.
 */
import { isInWidget } from '@/lib/a11y/motion';
import { toggleTheme } from '@/lib/theme';
import type { DeckApi, DeckSlide } from './controller';
import {
  deckChannel,
  deckKeyAction,
  firstPosition,
  formatMinutes,
  hashFor,
  isSyncMessage,
  lastPosition,
  nextPosition,
  nextSlide,
  plannedCues,
  positionFromHash,
  presenterStorageKeys,
  prevPosition,
  prevSlide,
  type Position,
  type SyncMessage,
} from './navigation';

function waitForDeck(frame: HTMLIFrameElement): Promise<DeckApi> {
  return new Promise((resolve) => {
    const check = () => {
      const api = frame.contentWindow?.__hwDeck;
      if (api) resolve(api);
      else setTimeout(check, 50);
    };
    frame.addEventListener('load', check, { once: true });
    check();
  });
}

export async function initPresenter(root: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const currentFrame = $<HTMLIFrameElement>('[data-frame-current]');
  const nextFrame = $<HTMLIFrameElement>('[data-frame-next]');
  const notes = $('[data-notes-panel]');
  const title = $('[data-slide-title]');
  const counter = $('[data-slide-counter]');
  const elapsedEl = $('[data-elapsed]');
  const cueEl = $('[data-cue]');
  const paceEl = $('[data-pace]');
  const clockEl = $('[data-clock]');
  const startBtn = $<HTMLButtonElement>('[data-timer-toggle]');
  const resetBtn = $<HTMLButtonElement>('[data-timer-reset]');
  const blankBtn = $<HTMLButtonElement>('[data-blank]');
  const parking = $<HTMLTextAreaElement>('[data-parking]');
  const nextLabel = $('[data-next-label]');

  const params = new URLSearchParams(location.search);
  const variant = params.get('variant') === '90' ? '90' : '60';
  const deckUrl = root.dataset.deckUrl!;
  const frameUrl = (preview: boolean) =>
    `${deckUrl}?embed=1${preview ? '&preview=1' : ''}${variant === '90' ? '&variant=90' : ''}`;
  currentFrame.src = frameUrl(false);
  nextFrame.src = frameUrl(true);

  const [current, next] = await Promise.all([waitForDeck(currentFrame), waitForDeck(nextFrame)]);
  const slides: DeckSlide[] = current.slides();
  const cues = plannedCues(slides);
  let pos: Position = positionFromHash(slides, location.hash);
  let blank = false;
  const me = Math.random().toString(36).slice(2);
  const deckId = root.dataset.deckId ?? 'ddd';
  const storageKeys = presenterStorageKeys(deckId);
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel(deckChannel(deckId)) : null;

  // Timer: survives a reload of the presenter window.
  type TimerState = { startedAt: number | null; accumulated: number };
  let timer: TimerState = { startedAt: null, accumulated: 0 };
  try {
    timer = { ...timer, ...(JSON.parse(sessionStorage.getItem(storageKeys.timer) ?? '{}') as Partial<TimerState>) };
  } catch {
    /* ignore */
  }
  const saveTimer = () => sessionStorage.setItem(storageKeys.timer, JSON.stringify(timer));
  const elapsedMinutes = () => (timer.accumulated + (timer.startedAt ? Date.now() - timer.startedAt : 0)) / 60000;

  function updateTimer() {
    const elapsed = elapsedMinutes();
    elapsedEl.textContent = formatMinutes(elapsed);
    startBtn.textContent = timer.startedAt ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start';
    clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const s = slides[pos.slide];
    if (!s || s.variant === 'backup') {
      cueEl.textContent = 'Backup slide: no planned time';
      paceEl.textContent = '';
      paceEl.dataset.pace = 'none';
      return;
    }
    const start = pos.slide > 0 ? (cues[pos.slide - 1] ?? 0) : 0;
    const end = cues[pos.slide] ?? 0;
    cueEl.textContent = `Planned: ${formatMinutes(start)}–${formatMinutes(end)}`;
    if (elapsed === 0) {
      paceEl.textContent = 'Timer not started';
      paceEl.dataset.pace = 'none';
    } else if (elapsed > end + 1) {
      paceEl.textContent = `${formatMinutes(elapsed - end)} behind`;
      paceEl.dataset.pace = 'behind';
    } else if (elapsed < start - 1) {
      paceEl.textContent = `${formatMinutes(start - elapsed)} ahead`;
      paceEl.dataset.pace = 'ahead';
    } else {
      paceEl.textContent = 'On time';
      paceEl.dataset.pace = 'ok';
    }
  }

  function render() {
    current.go(pos);
    const after = nextPosition(slides, pos);
    const atEnd = after.slide === pos.slide && after.fragment === pos.fragment;
    next.go(after);
    nextFrame.toggleAttribute('data-end', atEnd);
    const s = slides[pos.slide];
    const n = slides[after.slide];
    nextLabel.textContent = atEnd
      ? 'End of deck'
      : after.slide === pos.slide
        ? 'Next: the next step on this slide'
        : `Next: ${n?.title ?? ''}`;
    title.textContent = s ? `${s.title}${s.sectionTitle ? ` · ${s.sectionTitle}` : ''}` : '';
    counter.textContent = `Slide ${pos.slide + 1} / ${slides.length}${s && s.fragments ? ` · step ${pos.fragment} / ${s.fragments}` : ''}`;
    const end = cues[pos.slide] ?? 0;
    const cue =
      s && s.variant !== 'backup'
        ? `<p class="cue">Timing cue: you should be at <strong>${formatMinutes(end)}</strong> at the end of this slide.</p>`
        : '';
    notes.innerHTML = current.notesHtml(pos.slide) + cue || '<p>No notes for this slide.</p>';
    const hash = hashFor(slides, pos);
    if (hash && location.hash !== hash) history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
    updateTimer();
  }

  function go(p: Position, broadcast = true) {
    pos = p;
    if (!timer.startedAt && timer.accumulated === 0 && broadcast && (p.slide > 0 || p.fragment > 0)) {
      timer.startedAt = Date.now();
      saveTimer();
    }
    render();
    const s = slides[pos.slide];
    if (broadcast && channel && s) {
      channel.postMessage({ type: 'position', slideId: s.id, fragment: pos.fragment, from: me } satisfies SyncMessage);
    }
  }

  function setBlank(on: boolean, broadcast = true) {
    blank = on;
    blankBtn.setAttribute('aria-pressed', String(on));
    root.toggleAttribute('data-blank', on);
    if (broadcast && channel) channel.postMessage({ type: 'blank', on, from: me } satisfies SyncMessage);
  }

  function onKey(e: KeyboardEvent) {
    if (e.target === parking) return;
    const action = deckKeyAction(e, isInWidget(e.target));
    if (!action) return;
    e.preventDefault();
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
      case 'blank':
        return setBlank(!blank);
      case 'theme':
        toggleTheme();
        return;
      case 'escape':
        if (blank) setBlank(false);
        return;
      default:
        return;
    }
  }

  document.addEventListener('keydown', onKey);
  window.__hwPresenterKey = onKey;
  $('[data-prev]').addEventListener('click', () => go(prevPosition(slides, pos)));
  $('[data-next]').addEventListener('click', () => go(nextPosition(slides, pos)));
  blankBtn.addEventListener('click', () => setBlank(!blank));
  startBtn.addEventListener('click', () => {
    if (timer.startedAt) {
      timer = { startedAt: null, accumulated: timer.accumulated + Date.now() - timer.startedAt };
    } else {
      timer = { ...timer, startedAt: Date.now() };
    }
    saveTimer();
    updateTimer();
  });
  resetBtn.addEventListener('click', () => {
    timer = { startedAt: null, accumulated: 0 };
    saveTimer();
    updateTimer();
  });

  // Jump list (reaching backup slides on request).
  const jump = $<HTMLSelectElement>('[data-jump]');
  slides.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `${i + 1}. ${s.title}${s.variant === 'backup' ? ' (backup)' : s.variant === '90' ? ' (90 min)' : ''}`;
    jump.append(opt);
  });
  jump.addEventListener('change', () => {
    const i = Number(jump.value);
    if (Number.isFinite(i)) go({ slide: i, fragment: 0 });
    jump.value = '';
  });

  // Parking lot: questions to follow up on, kept on this device.
  parking.value = localStorage.getItem(storageKeys.parking) ?? '';
  parking.addEventListener('input', () => localStorage.setItem(storageKeys.parking, parking.value));

  channel?.addEventListener('message', (e: MessageEvent) => {
    const msg: unknown = e.data;
    if (!isSyncMessage(msg) || msg.from === me) return;
    if (msg.type === 'position') {
      const index = slides.findIndex((s) => s.id === msg.slideId);
      if (index >= 0) go({ slide: index, fragment: Math.min(msg.fragment, slides[index]!.fragments) }, false);
    } else if (msg.type === 'blank') {
      setBlank(msg.on, false);
    }
  });

  setInterval(updateTimer, 1000);
  render();
  // Ask an open audience window where it is; if none answers, the audience follows us once it opens.
  channel?.postMessage({ type: 'hello', from: me } satisfies SyncMessage);
  root.dataset.ready = '';
}

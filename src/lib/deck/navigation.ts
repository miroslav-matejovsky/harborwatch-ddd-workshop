/**
 * Deck navigation state (plan steps 04 and 12): slide index, fragment index, variants and hash sync.
 * Plain data in, plain data out; the DOM glue lives in the deck page script.
 */

export type Variant = '60' | '90' | 'backup';

export interface SlideInfo {
  id: string;
  /** Number of fragments on the slide (0 = none). */
  fragments: number;
  variant: Variant;
}

export interface Position {
  slide: number;
  fragment: number;
}

/**
 * The slides shown for a session variant: the 60-minute set, plus the 90-minute extras when asked,
 * with the backup slides after the closing slide. Order inside each group is preserved.
 */
export function visibleSlides<T extends SlideInfo>(slides: readonly T[], variant: '60' | '90'): T[] {
  const main = slides.filter((s) => s.variant === '60' || (variant === '90' && s.variant === '90'));
  const backup = slides.filter((s) => s.variant === 'backup');
  return [...main, ...backup];
}

export const firstPosition: Position = { slide: 0, fragment: 0 };

export function nextPosition(slides: readonly SlideInfo[], pos: Position): Position {
  const current = slides[pos.slide];
  if (!current) return firstPosition;
  if (pos.fragment < current.fragments) return { slide: pos.slide, fragment: pos.fragment + 1 };
  if (pos.slide < slides.length - 1) return { slide: pos.slide + 1, fragment: 0 };
  return pos;
}

/** Going back from a slide's start lands on the previous slide with all its fragments shown. */
export function prevPosition(slides: readonly SlideInfo[], pos: Position): Position {
  if (pos.fragment > 0) return { slide: pos.slide, fragment: pos.fragment - 1 };
  if (pos.slide > 0) {
    const prev = slides[pos.slide - 1];
    return { slide: pos.slide - 1, fragment: prev ? prev.fragments : 0 };
  }
  return pos;
}

export const nextSlide = (slides: readonly SlideInfo[], pos: Position): Position =>
  pos.slide < slides.length - 1 ? { slide: pos.slide + 1, fragment: 0 } : pos;

export const prevSlide = (_slides: readonly SlideInfo[], pos: Position): Position =>
  pos.slide > 0 ? { slide: pos.slide - 1, fragment: 0 } : { slide: 0, fragment: 0 };

export const lastPosition = (slides: readonly SlideInfo[]): Position => ({
  slide: Math.max(slides.length - 1, 0),
  fragment: slides.at(-1)?.fragments ?? 0,
});

/** `#bounded-contexts-3` or `#bounded-contexts-3/2` (slide id, then fragment). Unknown ids fall back to the start. */
export function positionFromHash(slides: readonly SlideInfo[], hash: string | null | undefined): Position {
  if (!hash) return firstPosition;
  const raw = decodeURIComponent(hash.replace(/^#/, ''));
  const [id, frag] = raw.split('/');
  const slide = slides.findIndex((s) => s.id === id);
  if (slide < 0) return firstPosition;
  const max = slides[slide]?.fragments ?? 0;
  const fragment = Math.min(Math.max(Number.parseInt(frag ?? '0', 10) || 0, 0), max);
  return { slide, fragment };
}

export function hashFor(slides: readonly SlideInfo[], pos: Position): string {
  const slide = slides[pos.slide];
  if (!slide) return '';
  return pos.fragment > 0 ? `#${slide.id}/${pos.fragment}` : `#${slide.id}`;
}

export type DeckAction =
  | 'next'
  | 'prev'
  | 'next-slide'
  | 'prev-slide'
  | 'first'
  | 'last'
  | 'overview'
  | 'help'
  | 'theme'
  | 'blank'
  | 'presenter'
  | 'escape';

export interface KeyLike {
  key: string;
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

/**
 * Keyboard and clicker mapping. Clickers send PageDown/PageUp (some send arrows or `b` for blank).
 * `inWidget` is true when focus is inside an interactive island; then arrows and space belong to the widget,
 * but the clicker keys still drive the deck.
 */
export function deckKeyAction(e: KeyLike, inWidget = false): DeckAction | null {
  if (e.altKey || e.ctrlKey || e.metaKey) return null;
  switch (e.key) {
    case 'PageDown':
      return 'next';
    case 'PageUp':
      return 'prev';
    case 'Escape':
      return 'escape';
  }
  if (inWidget) return null;
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
    case 'Enter':
      return e.shiftKey ? 'next-slide' : 'next';
    case ' ':
      return e.shiftKey ? 'prev' : 'next';
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'Backspace':
      return e.shiftKey ? 'prev-slide' : 'prev';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    case 'o':
    case 'O':
      return 'overview';
    case '?':
      return 'help';
    case 't':
    case 'T':
      return 'theme';
    case 'b':
    case 'B':
    case '.':
      return 'blank';
    case 'p':
    case 'P':
      return 'presenter';
    default:
      return null;
  }
}

/** Messages exchanged between the audience window and the presenter window (BroadcastChannel). */
export type SyncMessage =
  | { type: 'position'; slideId: string; fragment: number; from: string }
  | { type: 'hello'; from: string }
  | { type: 'blank'; on: boolean; from: string };

export const deckChannel = (deckId: string): string => `harborwatch-deck:${deckId}`;

export const presenterStorageKeys = (deckId: string): { parking: string; timer: string } => ({
  parking: `hw-parking-lot:${deckId}`,
  timer: `hw-presenter-timer:${deckId}`,
});

export function isSyncMessage(value: unknown): value is SyncMessage {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  if (typeof v['from'] !== 'string') return false;
  if (v['type'] === 'position') return typeof v['slideId'] === 'string' && typeof v['fragment'] === 'number';
  if (v['type'] === 'hello') return true;
  if (v['type'] === 'blank') return typeof v['on'] === 'boolean';
  return false;
}

/**
 * Planned cumulative minute at the end of each slide. A section's minutes are spread evenly over its 60-minute
 * slides, after subtracting slides that state their own `minutes`. 90-minute extras add their own minutes
 * (2 when unset) on top; backup slides add nothing. Used for the presenter's "should be at 22:00 here" cue.
 */
export interface CueSlide {
  section: string;
  sectionMinutes: number;
  variant: Variant;
  minutes?: number | undefined;
}

export function plannedCues(slides: readonly CueSlide[]): number[] {
  const shared = new Map<string, { explicit: number; count: number }>();
  for (const s of slides) {
    if (s.variant !== '60') continue;
    const entry = shared.get(s.section) ?? { explicit: 0, count: 0 };
    if (s.minutes !== undefined) entry.explicit += s.minutes;
    else entry.count += 1;
    shared.set(s.section, entry);
  }
  const share = (s: CueSlide) => {
    const entry = shared.get(s.section);
    if (!entry || entry.count === 0) return 0;
    return Math.max(s.sectionMinutes - entry.explicit, 0) / entry.count;
  };
  const cues: number[] = [];
  let total = 0;
  for (const s of slides) {
    if (s.variant === '60') total += s.minutes ?? share(s);
    else if (s.variant === '90') total += s.minutes ?? 2;
    cues.push(Math.round(total * 10) / 10);
  }
  return cues;
}

export function formatMinutes(minutes: number): string {
  const sign = minutes < 0 ? '−' : '';
  const abs = Math.abs(minutes);
  const m = Math.floor(abs);
  const s = Math.round((abs - m) * 60);
  return `${sign}${String(m).padStart(2, '0')}:${String(s === 60 ? 0 : s).padStart(2, '0')}`;
}

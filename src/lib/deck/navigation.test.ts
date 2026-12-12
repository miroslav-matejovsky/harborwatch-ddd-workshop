import { describe, expect, it } from 'vitest';
import {
  deckChannel,
  deckKeyAction,
  formatMinutes,
  hashFor,
  isSyncMessage,
  lastPosition,
  nextPosition,
  plannedCues,
  positionFromHash,
  presenterStorageKeys,
  prevPosition,
  visibleSlides,
  type SlideInfo,
} from './navigation';

const slides: SlideInfo[] = [
  { id: 'title', fragments: 0, variant: '60' },
  { id: 'god-vessel', fragments: 2, variant: '60' },
  { id: 'poll', fragments: 0, variant: '90' },
  { id: 'backup-faq', fragments: 0, variant: 'backup' },
  { id: 'closing', fragments: 1, variant: '60' },
];

describe('variants', () => {
  it('shows the 60-minute set with backup slides after the closing slide', () => {
    expect(visibleSlides(slides, '60').map((s) => s.id)).toEqual(['title', 'god-vessel', 'closing', 'backup-faq']);
  });

  it('adds the extended slides for 90 minutes', () => {
    expect(visibleSlides(slides, '90').map((s) => s.id)).toEqual([
      'title',
      'god-vessel',
      'poll',
      'closing',
      'backup-faq',
    ]);
  });
});

describe('fragments and slides', () => {
  const deck = visibleSlides(slides, '60');

  it('steps through fragments before moving on', () => {
    let pos = { slide: 1, fragment: 0 };
    pos = nextPosition(deck, pos);
    expect(pos).toEqual({ slide: 1, fragment: 1 });
    pos = nextPosition(deck, pos);
    expect(pos).toEqual({ slide: 1, fragment: 2 });
    pos = nextPosition(deck, pos);
    expect(pos).toEqual({ slide: 2, fragment: 0 });
  });

  it('going back lands on the previous slide fully revealed', () => {
    expect(prevPosition(deck, { slide: 2, fragment: 0 })).toEqual({ slide: 1, fragment: 2 });
    expect(prevPosition(deck, { slide: 0, fragment: 0 })).toEqual({ slide: 0, fragment: 0 });
  });

  it('stops at the end', () => {
    const end = lastPosition(deck);
    expect(nextPosition(deck, end)).toEqual(end);
  });
});

describe('hash per slide', () => {
  const deck = visibleSlides(slides, '60');

  it('round-trips positions', () => {
    const pos = { slide: 1, fragment: 2 };
    expect(hashFor(deck, pos)).toBe('#god-vessel/2');
    expect(positionFromHash(deck, '#god-vessel/2')).toEqual(pos);
    expect(positionFromHash(deck, '#closing')).toEqual({ slide: 2, fragment: 0 });
  });

  it('falls back to the start for unknown ids and clamps fragments', () => {
    expect(positionFromHash(deck, '#nope')).toEqual({ slide: 0, fragment: 0 });
    expect(positionFromHash(deck, '#god-vessel/9')).toEqual({ slide: 1, fragment: 2 });
  });
});

describe('keys', () => {
  it('maps keyboard and clicker keys', () => {
    expect(deckKeyAction({ key: 'PageDown' })).toBe('next');
    expect(deckKeyAction({ key: 'ArrowLeft' })).toBe('prev');
    expect(deckKeyAction({ key: 'ArrowRight', shiftKey: true })).toBe('next-slide');
    expect(deckKeyAction({ key: 'o' })).toBe('overview');
    expect(deckKeyAction({ key: 'b' })).toBe('blank');
  });

  it('leaves arrows to a focused widget, but clicker keys still drive the deck', () => {
    expect(deckKeyAction({ key: 'ArrowRight' }, true)).toBeNull();
    expect(deckKeyAction({ key: ' ' }, true)).toBeNull();
    expect(deckKeyAction({ key: 'PageDown' }, true)).toBe('next');
  });
});

describe('presenter sync messages', () => {
  it('validates messages', () => {
    expect(isSyncMessage({ type: 'position', slideId: 'a', fragment: 0, from: 'x' })).toBe(true);
    expect(isSyncMessage({ type: 'position', slideId: 'a', from: 'x' })).toBe(false);
    expect(isSyncMessage({ type: 'hello', from: 'x' })).toBe(true);
    expect(isSyncMessage(null)).toBe(false);
  });

  it('scopes BroadcastChannel and storage keys by deck id', () => {
    expect(deckChannel('ddd')).toBe('harborwatch-deck:ddd');
    expect(deckChannel('event-storming')).toBe('harborwatch-deck:event-storming');
    expect(presenterStorageKeys('ddd')).toEqual({
      parking: 'hw-parking-lot:ddd',
      timer: 'hw-presenter-timer:ddd',
    });
    expect(presenterStorageKeys('event-storming')).toEqual({
      parking: 'hw-parking-lot:event-storming',
      timer: 'hw-presenter-timer:event-storming',
    });
  });
});

describe('timing cues', () => {
  it('spreads section minutes over its slides and skips backup slides', () => {
    const cues = plannedCues([
      { section: 'hook', sectionMinutes: 3, variant: '60' },
      { section: 'hook', sectionMinutes: 3, variant: '60' },
      { section: 'lens', sectionMinutes: 5, variant: '60' },
      { section: 'backup', sectionMinutes: 0, variant: 'backup' },
    ]);
    expect(cues).toEqual([1.5, 3, 8, 8]);
  });

  it('honours explicit slide minutes and adds 90-minute extras on top', () => {
    const cues = plannedCues([
      { section: 'ul', sectionMinutes: 6, variant: '60', minutes: 4 },
      { section: 'ul', sectionMinutes: 6, variant: '60' },
      { section: 'ul', sectionMinutes: 6, variant: '90', minutes: 3 },
      { section: 'ul', sectionMinutes: 6, variant: '90' },
    ]);
    expect(cues).toEqual([4, 6, 9, 11]);
  });

  it('formats minutes', () => {
    expect(formatMinutes(22)).toBe('22:00');
    expect(formatMinutes(1.5)).toBe('01:30');
    expect(formatMinutes(-2.25)).toBe('−02:15');
  });
});

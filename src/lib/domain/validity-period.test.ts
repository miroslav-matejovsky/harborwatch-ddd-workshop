import { describe, expect, it } from 'vitest';
import {
  createValidityPeriod,
  extendTo,
  formatOffset,
  isActiveAt,
  sameValue,
  type ValidityPeriod,
} from './validity-period';

const make = (start: string, end: string, offsetMinutes: number | null = 60) =>
  createValidityPeriod({ start, end, offsetMinutes });
const valid = (r: ReturnType<typeof make>): ValidityPeriod => {
  if (!r.ok) throw new Error(r.reason);
  return r.value;
};

const ra07 = valid(make('2026-12-09T08:00', '2026-12-09T16:00'));

describe('Validity Period', () => {
  it('must end after it starts', () => {
    const r = make('2026-12-09T16:00', '2026-12-09T08:00');
    expect(r).toEqual({ ok: false, reason: 'A validity period must end after it starts.' });
  });

  it('must have an explicit time zone', () => {
    const r = make('2026-12-09T08:00', '2026-12-09T16:00', null);
    expect(r.ok).toBe(false);
  });

  it('refuses an empty period', () => {
    expect(make('2026-12-09T08:00', '2026-12-09T08:00').ok).toBe(false);
  });

  it('answers "is RA-07 active at 09:14?"', () => {
    expect(isActiveAt(ra07, '2026-12-09T09:14')).toBe(true);
    expect(isActiveAt(ra07, '2026-12-09T16:05')).toBe(false);
    expect(isActiveAt(ra07, '2026-12-09T16:00')).toBe(false);
  });

  it('compares instants, so another clock gives the same answer', () => {
    // 08:14 at UTC+00:00 is 09:14 at UTC+01:00
    expect(isActiveAt(ra07, '2026-12-09T08:14', 0)).toBe(true);
    expect(isActiveAt(ra07, '2026-12-09T06:30', 0)).toBe(false);
  });

  it('is a value: same values, same period', () => {
    expect(sameValue(ra07, valid(make('2026-12-09T08:00', '2026-12-09T16:00')))).toBe(true);
  });

  it('is replaced, not changed, when extended', () => {
    const extended = valid(extendTo(ra07, '2026-12-09T18:00'));
    expect(ra07.end).toBe('2026-12-09T16:00');
    expect(extended.end).toBe('2026-12-09T18:00');
    expect(Object.isFrozen(ra07)).toBe(true);
  });

  it('formats offsets', () => {
    expect(formatOffset(60)).toBe('UTC+01:00');
    expect(formatOffset(-330)).toBe('UTC−05:30');
  });
});

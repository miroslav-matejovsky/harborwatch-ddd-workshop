/**
 * Validity Period, a value object (evaluation/15): always valid, replaced rather than changed,
 * and able to answer "is it active at 09:14?". Times are local date-times with an explicit UTC offset.
 */

export interface ValidityPeriodInput {
  /** `YYYY-MM-DDTHH:MM` local time. */
  start: string;
  end: string;
  /** UTC offset in minutes, for example 60 for UTC+01:00. Must be explicit. */
  offsetMinutes: number | null | undefined;
}

export interface ValidityPeriod {
  readonly start: string;
  readonly end: string;
  readonly offsetMinutes: number;
  /** Instants in UTC milliseconds. */
  readonly startUtc: number;
  readonly endUtc: number;
}

export type Created = { ok: true; value: ValidityPeriod } | { ok: false; reason: string };

const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function toUtc(local: string, offsetMinutes: number): number | null {
  const m = LOCAL.exec(local);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number) as [number, number, number, number, number, number];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  return Date.UTC(y, mo - 1, d, h, mi) - offsetMinutes * 60_000;
}

export function formatOffset(offsetMinutes: number): string {
  const sign = offsetMinutes < 0 ? '−' : '+';
  const abs = Math.abs(offsetMinutes);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

export function createValidityPeriod(input: ValidityPeriodInput): Created {
  if (input.offsetMinutes === null || input.offsetMinutes === undefined || Number.isNaN(input.offsetMinutes)) {
    return { ok: false, reason: 'The time zone must be explicit. "16:00" means nothing until we know whose clock.' };
  }
  if (Math.abs(input.offsetMinutes) > 14 * 60) {
    return { ok: false, reason: 'That is not a valid time zone offset.' };
  }
  const startUtc = toUtc(input.start, input.offsetMinutes);
  const endUtc = toUtc(input.end, input.offsetMinutes);
  if (startUtc === null) return { ok: false, reason: 'A time-limited restriction needs a valid start.' };
  if (endUtc === null) return { ok: false, reason: 'A time-limited restriction needs a valid end.' };
  if (endUtc === startUtc)
    return { ok: false, reason: 'A validity period must last some time: its end equals its start.' };
  if (endUtc < startUtc) return { ok: false, reason: 'A validity period must end after it starts.' };
  return {
    ok: true,
    value: Object.freeze({ start: input.start, end: input.end, offsetMinutes: input.offsetMinutes, startUtc, endUtc }),
  };
}

/** Active from its start (inclusive) until its end (exclusive). */
export function isActiveAt(
  period: ValidityPeriod,
  local: string,
  offsetMinutes: number = period.offsetMinutes,
): boolean {
  const t = toUtc(local, offsetMinutes);
  if (t === null) return false;
  return t >= period.startUtc && t < period.endUtc;
}

/** Two periods with the same values are the same value: there is no "which one?". */
export const sameValue = (a: ValidityPeriod, b: ValidityPeriod): boolean =>
  a.startUtc === b.startUtc && a.endUtc === b.endUtc;

/** Extending a restriction replaces the period with a new value; the old one is untouched. */
export function extendTo(period: ValidityPeriod, end: string): Created {
  return createValidityPeriod({ start: period.start, end, offsetMinutes: period.offsetMinutes });
}

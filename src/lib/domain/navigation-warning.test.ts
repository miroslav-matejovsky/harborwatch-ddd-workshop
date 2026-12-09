import { describe, expect, it } from 'vitest';
import { decideWarning, initialWarning, type WarningPolicy, type WarningState } from './navigation-warning';
import type { Outcome } from './types';

const automatic: WarningPolicy = { resolution: 'automatic', acknowledgmentRequired: false };
const byOperator: WarningPolicy = { resolution: 'operator', acknowledgmentRequired: false };
const ackFirst: WarningPolicy = { resolution: 'automatic', acknowledgmentRequired: true };

const ok = (o: Outcome<WarningState>) => {
  if (!o.ok) throw new Error(`expected acceptance, got: ${o.rejection}`);
  return o;
};
const no = (o: Outcome<WarningState>) => {
  if (o.ok) throw new Error('expected a rejection');
  return o;
};
const types = (o: Outcome<WarningState>) => (o.ok ? o.events.map((e) => e.type) : []);

const raised = ok(decideWarning(initialWarning, { type: 'raise', at: '09:14:00' })).state;
const acknowledged = ok(
  decideWarning(raised, { type: 'acknowledge', operator: 'Operator A', at: '09:15:02' }, automatic),
).state;

describe('NavigationWarning: raising', () => {
  it('raises a warning with one NavigationWarningRaised event', () => {
    const o = ok(decideWarning(initialWarning, { type: 'raise', at: '09:14:00' }));
    expect(o.state.status).toBe('raised');
    expect(types(o)).toEqual(['NavigationWarningRaised']);
  });

  it('refuses a duplicate warning for the same vessel and area (AC3)', () => {
    const o = no(decideWarning(raised, { type: 'raise', at: '09:14:30' }));
    expect(o.rejection).toMatch(/already active/);
    expect(o.state).toBe(raised);
  });
});

describe('NavigationWarning: acknowledging', () => {
  it('a warning cannot be acknowledged twice as two independent transitions', () => {
    const second = no(decideWarning(acknowledged, { type: 'acknowledge', operator: 'Operator B', at: '09:15:03' }));
    expect(second.rejection).toContain('NW-5531 has already been acknowledged by Operator A at 09:15:02');
    expect(second.state).toEqual(acknowledged);
  });

  it('acknowledging is not resolving: the warning stays active while the vessel is inside (AC6)', () => {
    const o = ok(decideWarning(raised, { type: 'acknowledge', operator: 'Operator A', at: '09:15:02' }, automatic));
    expect(o.state.status).toBe('acknowledged');
    expect(types(o)).toEqual(['NavigationWarningAcknowledged']);
    expect(o.notes?.join(' ')).toMatch(/not resolving/);
  });

  it('refuses to acknowledge when there is no warning', () => {
    no(decideWarning(initialWarning, { type: 'acknowledge', operator: 'Operator A', at: '09:15:02' }));
  });
});

describe('NavigationWarning: resolution is a business decision (hot spot 7)', () => {
  it('automatic: resolves when the vessel leaves the area', () => {
    const o = ok(decideWarning(acknowledged, { type: 'vesselLeavesArea', at: '09:31:00' }, automatic));
    expect(o.state.status).toBe('resolved');
    expect(types(o)).toEqual(['TrackStateUpdated', 'NavigationWarningResolved']);
  });

  it('automatic: operators cannot resolve it by hand', () => {
    const o = no(decideWarning(acknowledged, { type: 'resolve', operator: 'Operator A', at: '09:31:30' }, automatic));
    expect(o.rejection).toMatch(/resolves automatically/);
  });

  it('by operator: the vessel leaving does not resolve the warning by itself', () => {
    const o = ok(decideWarning(acknowledged, { type: 'vesselLeavesArea', at: '09:31:00' }, byOperator));
    expect(o.state.status).toBe('acknowledged');
    expect(types(o)).toEqual(['TrackStateUpdated']);
  });

  it('by operator: resolving is refused while the vessel is still inside', () => {
    const o = no(decideWarning(acknowledged, { type: 'resolve', operator: 'Operator A', at: '09:20:00' }, byOperator));
    expect(o.rejection).toMatch(/still inside/);
  });

  it('by operator: resolving succeeds once the vessel has left', () => {
    const left = ok(decideWarning(acknowledged, { type: 'vesselLeavesArea', at: '09:31:00' }, byOperator)).state;
    const o = ok(decideWarning(left, { type: 'resolve', operator: 'Operator A', at: '09:31:30' }, byOperator));
    expect(types(o)).toEqual(['NavigationWarningResolved']);
  });

  it('acknowledgment required: an unacknowledged warning stays raised after the vessel leaves', () => {
    const left = ok(decideWarning(raised, { type: 'vesselLeavesArea', at: '09:31:00' }, ackFirst));
    expect(left.state.status).toBe('raised');
    const acked = ok(
      decideWarning(left.state, { type: 'acknowledge', operator: 'Operator A', at: '09:32:00' }, ackFirst),
    );
    expect(types(acked)).toEqual(['NavigationWarningAcknowledged', 'NavigationWarningResolved']);
  });

  it('a resolved warning is not raised again silently; re-entry is a decision', () => {
    const resolved = ok(decideWarning(acknowledged, { type: 'vesselLeavesArea', at: '09:31:00' }, automatic)).state;
    expect(no(decideWarning(resolved, { type: 'raise', at: '09:40:00' })).rejection).toMatch(/your decision/);
  });
});

import { describe, expect, it } from 'vitest';
import { decideIncident, initialIncident, type IncidentPolicy, type IncidentState } from './incident';
import type { Outcome } from './types';

const ok = (o: Outcome<IncidentState>) => {
  if (!o.ok) throw new Error(`expected acceptance, got: ${o.rejection}`);
  return o;
};
const no = (o: Outcome<IncidentState>) => {
  if (o.ok) throw new Error('expected a rejection');
  return o;
};

const ownRecord: IncidentPolicy = { closure: 'own-record', reopening: 'not-allowed' };
const confirm: IncidentPolicy = { closure: 'explicit-confirmation', reopening: 'not-allowed' };
const review: IncidentPolicy = { closure: 'close-then-review', reopening: 'allowed' };

const by = 'the Harbor Coordinator';
const opened = ok(
  decideIncident(initialIncident, { type: 'open', by, at: '09:22:00', warningRef: 'NW-5531', warningActive: true }),
).state;
const resolved = ok(decideIncident(opened, { type: 'recordOutcome', by, at: '09:48:00' })).state;

describe('Incident: references, not ownership', () => {
  it('references the warning by identifier', () => {
    expect(opened.references).toEqual(['NW-5531']);
    expect(opened.relatedWarning).toBe('active');
  });

  it('refuses a second incident for the same situation', () => {
    expect(no(decideIncident(opened, { type: 'open', by, at: '09:23:00' })).rejection).toMatch(/duplicate/);
  });
});

describe('Incident: closure conditions (hot spot 9)', () => {
  it('cannot close before its outcome has been recorded', () => {
    expect(no(decideIncident(opened, { type: 'close', by, at: '09:30:00' }, ownRecord)).rejection).toMatch(
      /outcome has been recorded/,
    );
  });

  it("own record: a resolved warning elsewhere doesn't close the incident; its own record must say so first", () => {
    const refused = no(decideIncident(resolved, { type: 'close', by, at: '09:50:00' }, ownRecord));
    expect(refused.rejection).toMatch(/still shows NW-5531 as active/);

    const learned = ok(decideIncident(resolved, { type: 'noteWarningResolved', at: '09:31:00' }, ownRecord));
    expect(learned.state.status).toBe('resolved');
    expect(learned.events).toEqual([]);

    const closed = ok(decideIncident(learned.state, { type: 'close', by, at: '09:50:00' }, ownRecord));
    expect(closed.state.status).toBe('closed');
    expect(closed.events.map((e) => e.type)).toEqual(['IncidentClosed']);
  });

  it('explicit confirmation: closes on the responsible operator’s confirmation', () => {
    expect(ok(decideIncident(resolved, { type: 'close', by, at: '09:50:00' }, confirm)).state.status).toBe('closed');
  });

  it('close then review: closing while the warning is active flags the incident', () => {
    const o = ok(decideIncident(resolved, { type: 'close', by, at: '09:50:00' }, review));
    expect(o.state.flaggedForReview).toBe(true);
  });
});

describe('Incident: reopening policy (hot spot 10)', () => {
  const closed = ok(decideIncident(resolved, { type: 'close', by, at: '09:50:00' }, confirm)).state;

  it('a closed incident cannot be reactivated unless the reopening policy permits it', () => {
    expect(no(decideIncident(closed, { type: 'reopen', by, at: '09:55:00' }, ownRecord)).rejection).toBe(
      'A closed incident cannot be reactivated unless the reopening policy permits it.',
    );
  });

  it('reopens when the policy permits it', () => {
    const o = ok(decideIncident(closed, { type: 'reopen', by, at: '09:55:00' }, review));
    expect(o.state.status).toBe('opened');
    expect(o.events.map((e) => e.type)).toEqual(['IncidentReopened']);
  });

  it('a closed record cannot be changed', () => {
    no(decideIncident(closed, { type: 'recordOutcome', by, at: '09:56:00' }));
  });
});

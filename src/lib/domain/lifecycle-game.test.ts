import { describe, expect, it } from 'vitest';
import { emittedEvents, formatClock, replay, type GamePolicy } from './lifecycle-game';

const automatic: GamePolicy = {
  warning: { resolution: 'automatic', acknowledgmentRequired: false },
  incident: { closure: 'own-record', reopening: 'not-allowed' },
};

describe('the 09:15 double-acknowledgment scenario', () => {
  const state = replay(['raise', 'ack-a', 'ack-b'], automatic);

  it('records one acknowledgment and bounces the second', () => {
    expect(emittedEvents(state)).toEqual(['NavigationWarningRaised', 'NavigationWarningAcknowledged']);
    const bounced = state.log.filter((e) => e.kind === 'rejection');
    expect(bounced).toHaveLength(1);
    expect(bounced[0]).toMatchObject({ action: 'ack-b', at: '09:15:03' });
  });

  it('keeps the clock of the scenario: raised at 09:14, acknowledged at 09:15:02', () => {
    const times = state.log.flatMap((e) => (e.kind === 'event' ? [e.event.at] : []));
    expect(times).toEqual(['09:14:00', '09:15:02']);
  });
});

describe('the closure scenario', () => {
  it('a resolved warning does not close the incident', () => {
    const state = replay(['raise', 'ack-a', 'open-incident', 'leave'], automatic);
    expect(state.warning.status).toBe('resolved');
    expect(state.incident.status).toBe('opened');
    expect(state.incident.relatedWarning).toBe('resolved');
  });

  it('closing while the warning is still active is refused under the own-record policy', () => {
    const state = replay(['raise', 'open-incident', 'record-outcome', 'close-incident'], automatic);
    expect(state.incident.status).toBe('resolved');
    expect(state.log.at(-1)).toMatchObject({ kind: 'rejection', action: 'close-incident' });
  });

  it('plays the full happy path', () => {
    const state = replay(['raise', 'ack-a', 'open-incident', 'leave', 'record-outcome', 'close-incident'], automatic);
    expect(emittedEvents(state)).toEqual([
      'NavigationWarningRaised',
      'NavigationWarningAcknowledged',
      'IncidentOpened',
      'TrackStateUpdated',
      'NavigationWarningResolved',
      'IncidentResolved',
      'IncidentClosed',
    ]);
  });

  it('cannot reopen without a reopening policy', () => {
    const state = replay(
      ['raise', 'open-incident', 'leave', 'record-outcome', 'close-incident', 'reopen-incident'],
      automatic,
    );
    expect(state.incident.status).toBe('closed');
  });
});

describe('formatClock', () => {
  it('formats seconds since midnight', () => {
    expect(formatClock(9 * 3600 + 15 * 60 + 2)).toBe('09:15:02');
  });
});

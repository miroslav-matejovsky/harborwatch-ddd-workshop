import {
  decideIncident,
  defaultIncidentPolicy,
  initialIncident,
  type IncidentPolicy,
  type IncidentState,
} from './incident';
import {
  decideWarning,
  defaultWarningPolicy,
  initialWarning,
  isActive,
  type WarningPolicy,
  type WarningState,
} from './navigation-warning';
import { defaultNames, type DomainEvent, type Names } from './types';

/**
 * "Try to break the rules": the two aggregates side by side, with the policy that connects them
 * (record-resolved-warning) applied after each command. The UI is a thin layer over this module.
 */

export type GameAction =
  | 'raise'
  | 'ack-a'
  | 'ack-b'
  | 'leave'
  | 'resolve-warning'
  | 'open-incident'
  | 'record-outcome'
  | 'close-incident'
  | 'reopen-incident';

export const gameActions: readonly GameAction[] = [
  'raise',
  'ack-a',
  'ack-b',
  'leave',
  'resolve-warning',
  'open-incident',
  'record-outcome',
  'close-incident',
  'reopen-incident',
];

export interface GamePolicy {
  warning: WarningPolicy;
  incident: IncidentPolicy;
}

export const defaultGamePolicy: GamePolicy = { warning: defaultWarningPolicy, incident: defaultIncidentPolicy };

export type LogEntry =
  | { kind: 'event'; seq: number; action: GameAction; event: DomainEvent }
  | { kind: 'rejection'; seq: number; action: GameAction; at: string; message: string }
  | { kind: 'note'; seq: number; action: GameAction; text: string };

export interface GameState {
  warning: WarningState;
  incident: IncidentState;
  log: LogEntry[];
  /** Simulated clock, seconds since midnight. */
  clock: number;
  lastAction?: GameAction;
  seq: number;
}

export const OPERATOR_A = 'Maritime Traffic Operator A';
export const OPERATOR_B = 'Maritime Traffic Operator B';
export const COORDINATOR = 'the Harbor Coordinator';

const START = 9 * 3600 + 14 * 60; // 09:14:00

export const initialGame = (): GameState => ({
  warning: initialWarning,
  incident: initialIncident,
  log: [],
  clock: START,
  seq: 0,
});

export function formatClock(seconds: number): string {
  const h = Math.floor(seconds / 3600) % 24;
  const m = Math.floor(seconds / 60) % 60;
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

const isAck = (a?: GameAction) => a === 'ack-a' || a === 'ack-b';

/** The first command happens at 09:14:00; two acknowledgments in a row are one second apart (the double click). */
function advance(state: GameState, action: GameAction): number {
  if (state.seq === 0 && state.log.length === 0) return state.clock;
  if (isAck(action) && isAck(state.lastAction)) return state.clock + 1;
  return state.clock + 62;
}

/** Which aggregate an action is addressed to; used by the UI to label the buttons by context. */
export const actionTarget = (action: GameAction): 'warning' | 'incident' =>
  action === 'open-incident' ||
  action === 'record-outcome' ||
  action === 'close-incident' ||
  action === 'reopen-incident'
    ? 'incident'
    : 'warning';

export function play(
  state: GameState,
  action: GameAction,
  policy: GamePolicy = defaultGamePolicy,
  names: Names = defaultNames,
): GameState {
  const clock = advance(state, action);
  const at = formatClock(clock);
  let seq = state.seq;
  const log: LogEntry[] = [...state.log];
  let warning = state.warning;
  let incident = state.incident;

  const record = (
    outcome: { ok: true; events: DomainEvent[]; notes?: string[] } | { ok: false; rejection: string },
  ) => {
    if (!outcome.ok) {
      log.push({ kind: 'rejection', seq: ++seq, action, at, message: outcome.rejection });
      return;
    }
    for (const event of outcome.events) log.push({ kind: 'event', seq: ++seq, action, event });
    for (const text of outcome.notes ?? []) log.push({ kind: 'note', seq: ++seq, action, text });
  };

  if (actionTarget(action) === 'warning') {
    const command =
      action === 'raise'
        ? ({ type: 'raise', at } as const)
        : action === 'ack-a'
          ? ({ type: 'acknowledge', operator: OPERATOR_A, at } as const)
          : action === 'ack-b'
            ? ({ type: 'acknowledge', operator: OPERATOR_B, at } as const)
            : action === 'leave'
              ? ({ type: 'vesselLeavesArea', at } as const)
              : ({ type: 'resolve', operator: OPERATOR_A, at } as const);
    const outcome = decideWarning(warning, command, policy.warning, names);
    warning = outcome.state;
    record(outcome);

    // Policy across the boundary: Incident Management learns about the resolution a moment later.
    if (outcome.ok && outcome.events.some((e) => e.type === 'NavigationWarningResolved')) {
      const learned = decideIncident(incident, { type: 'noteWarningResolved', at }, policy.incident, names);
      incident = learned.state;
      record(learned);
    }
  } else {
    const by = COORDINATOR;
    const command =
      action === 'open-incident'
        ? ({
            type: 'open',
            by,
            at,
            ...(warning.status === 'none' ? {} : { warningRef: names.warning, warningActive: isActive(warning) }),
          } as const)
        : action === 'record-outcome'
          ? ({ type: 'recordOutcome', by, at } as const)
          : action === 'close-incident'
            ? ({ type: 'close', by, at } as const)
            : ({ type: 'reopen', by, at } as const);
    const outcome = decideIncident(incident, command, policy.incident, names);
    incident = outcome.state;
    record(outcome);
  }

  return { warning, incident, log, clock, lastAction: action, seq };
}

/** Replays a list of actions from the start; handy for tests and for re-applying a changed policy. */
export const replay = (actions: GameAction[], policy?: GamePolicy, names?: Names): GameState =>
  actions.reduce((s, a) => play(s, a, policy, names), initialGame());

/** Event types emitted so far, in order (rejections and notes excluded). */
export const emittedEvents = (state: GameState): string[] =>
  state.log.flatMap((entry) => (entry.kind === 'event' ? [entry.event.type] : []));

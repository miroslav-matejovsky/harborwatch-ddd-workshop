import { accepted, defaultNames, rejected, type Names, type Outcome } from './types';

/**
 * The Incident aggregate (§10.3): Opened → Resolved (outcome recorded) → Closed, with an optional reopening.
 * Closure conditions and the reopening policy are left to harbor policy (§6.7), so they are options here.
 */

export type IncidentStatus = 'none' | 'opened' | 'resolved' | 'closed';

export interface IncidentState {
  status: IncidentStatus;
  /** References by identifier, never the other aggregates themselves. */
  references: string[];
  /** The incident's own record of the related warning (learned from NavigationWarningResolved). */
  relatedWarning: 'none' | 'active' | 'resolved';
  flaggedForReview: boolean;
}

export interface IncidentPolicy {
  /**
   * How "don't close while the warning is active" is handled across the boundary (evaluation/16):
   * - `own-record`: closing needs the incident's own record that the related warning is resolved.
   * - `explicit-confirmation`: the responsible operator confirms the situation is over when closing.
   * - `close-then-review`: closing is allowed; incidents closed while the warning was active are flagged.
   */
  closure: 'own-record' | 'explicit-confirmation' | 'close-then-review';
  reopening: 'not-allowed' | 'allowed';
}

export const defaultIncidentPolicy: IncidentPolicy = { closure: 'own-record', reopening: 'not-allowed' };

export type IncidentCommand =
  | { type: 'open'; by: string; at: string; warningRef?: string; warningActive?: boolean }
  | { type: 'recordOutcome'; by: string; at: string }
  | { type: 'close'; by: string; at: string }
  | { type: 'reopen'; by: string; at: string }
  /** Policy input: Incident Management learns that the related warning was resolved. */
  | { type: 'noteWarningResolved'; at: string };

export const initialIncident: IncidentState = {
  status: 'none',
  references: [],
  relatedWarning: 'none',
  flaggedForReview: false,
};

export function decideIncident(
  state: IncidentState,
  command: IncidentCommand,
  policy: IncidentPolicy = defaultIncidentPolicy,
  names: Names = defaultNames,
): Outcome<IncidentState> {
  const { incident, warning } = names;

  switch (command.type) {
    case 'open': {
      if (state.status !== 'none') {
        return rejected(
          state,
          `${incident} already exists. A second incident for the same situation would be a duplicate; whether to merge is your decision.`,
        );
      }
      const references = command.warningRef ? [command.warningRef] : [];
      const relatedWarning = command.warningRef ? (command.warningActive ? 'active' : 'resolved') : 'none';
      return accepted({ status: 'opened', references, relatedWarning, flaggedForReview: false }, [
        {
          type: 'IncidentOpened',
          at: command.at,
          summary: command.warningRef
            ? `${incident} opened by ${command.by}, referencing ${command.warningRef} by identifier.`
            : `${incident} opened by ${command.by}.`,
        },
      ]);
    }

    case 'recordOutcome': {
      if (state.status === 'none') return rejected(state, `There is no incident yet.`);
      if (state.status === 'resolved') return rejected(state, `The outcome of ${incident} is already recorded.`);
      if (state.status === 'closed') return rejected(state, `${incident} is closed; its record can't be changed.`);
      return accepted({ ...state, status: 'resolved' }, [
        { type: 'IncidentResolved', at: command.at, summary: `${command.by} recorded the outcome of ${incident}.` },
      ]);
    }

    case 'close': {
      if (state.status === 'none') return rejected(state, `There is no incident to close.`);
      if (state.status === 'closed') return rejected(state, `${incident} is already closed.`);
      if (state.status === 'opened') {
        return rejected(state, `${incident} can't close before its operational outcome has been recorded.`);
      }
      const warningActive = state.relatedWarning === 'active';
      const closedEvent = { type: 'IncidentClosed', at: command.at, summary: `${incident} closed by ${command.by}.` };
      switch (policy.closure) {
        case 'own-record':
          if (warningActive) {
            return rejected(
              state,
              `${incident}'s own record still shows ${warning} as active, so the closure conditions are not met. (Incident Management can't check the warning directly: it lives in another context.)`,
            );
          }
          return accepted({ ...state, status: 'closed' }, [closedEvent]);
        case 'explicit-confirmation':
          return accepted(
            { ...state, status: 'closed' },
            [closedEvent],
            [`${command.by} confirmed the situation is over. Relies on human judgment, which can be audited.`],
          );
        default:
          // close-then-review
          return accepted(
            { ...state, status: 'closed', flaggedForReview: warningActive },
            [closedEvent],
            warningActive
              ? [`${incident} was closed while ${warning} was active, so a policy flags it for review.`]
              : [],
          );
      }
    }

    case 'reopen': {
      if (state.status !== 'closed')
        return rejected(state, `${incident} is not closed, so there is nothing to reopen.`);
      if (policy.reopening === 'not-allowed') {
        return rejected(state, `A closed incident cannot be reactivated unless the reopening policy permits it.`);
      }
      return accepted({ ...state, status: 'opened', flaggedForReview: false }, [
        { type: 'IncidentReopened', at: command.at, summary: `${incident} reopened by ${command.by}.` },
      ]);
    }

    case 'noteWarningResolved': {
      if (state.status === 'none' || state.relatedWarning !== 'active') return accepted(state, []);
      return accepted(
        { ...state, relatedWarning: 'resolved' },
        [],
        [
          `Incident Management records that ${warning} is resolved. The incident itself stays open: resolving a warning does not close an incident.`,
        ],
      );
    }
  }
}

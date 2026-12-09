import { accepted, defaultNames, rejected, type Names, type Outcome } from './types';

/**
 * The NavigationWarning aggregate (§10.2): Raised → Acknowledged → Resolved.
 * A pure reducer: (state, command, policy) → outcome. Rejections are written in business language.
 */

export type WarningStatus = 'none' | 'raised' | 'acknowledged' | 'resolved';

export interface WarningState {
  status: WarningStatus;
  /** Whether the monitored vessel is estimated to be inside the area (input from Tracking). */
  vesselInside: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedReason?: string;
}

/** Business decisions the game makes visible (hot spot 7 and the "resolve before acknowledging?" question). */
export interface WarningPolicy {
  /** `automatic`: resolved when the vessel leaves. `operator`: an operator resolves it once the vessel has left. */
  resolution: 'automatic' | 'operator';
  /** A warning must be acknowledged before it can be resolved (for traceability). */
  acknowledgmentRequired: boolean;
}

export const defaultWarningPolicy: WarningPolicy = { resolution: 'automatic', acknowledgmentRequired: false };

export type WarningCommand =
  | { type: 'raise'; at: string }
  | { type: 'acknowledge'; operator: string; at: string }
  | { type: 'vesselLeavesArea'; at: string }
  | { type: 'resolve'; operator: string; at: string };

export const initialWarning: WarningState = { status: 'none', vesselInside: false };

export const isActive = (state: WarningState): boolean => state.status === 'raised' || state.status === 'acknowledged';

export function decideWarning(
  state: WarningState,
  command: WarningCommand,
  policy: WarningPolicy = defaultWarningPolicy,
  names: Names = defaultNames,
): Outcome<WarningState> {
  const { warning, area, vessel } = names;

  const resolve = (s: WarningState, at: string, reason: string) => ({
    state: { ...s, status: 'resolved' as const, resolvedReason: reason },
    event: { type: 'NavigationWarningResolved', at, summary: `${warning} resolved: ${reason}.` },
  });

  switch (command.type) {
    case 'raise': {
      if (isActive(state)) {
        return rejected(state, `A warning is already active for ${vessel} and ${area}. No duplicate is raised.`);
      }
      if (state.status === 'resolved') {
        return rejected(
          state,
          `${warning} is resolved. If ${vessel} enters again, is that the same warning reopened or a new one? That is your decision.`,
        );
      }
      return accepted({ status: 'raised', vesselInside: true }, [
        { type: 'NavigationWarningRaised', at: command.at, summary: `${warning} raised: ${vessel} is inside ${area}.` },
      ]);
    }

    case 'acknowledge': {
      if (state.status === 'none') {
        return rejected(state, `There is no warning to acknowledge yet.`);
      }
      if (state.status === 'acknowledged') {
        return rejected(
          state,
          `${warning} has already been acknowledged by ${state.acknowledgedBy} at ${state.acknowledgedAt}. Nothing changes and no second event is recorded.`,
        );
      }
      if (state.status === 'resolved') {
        return rejected(
          state,
          `${warning} is already resolved. Whether a resolved warning still needs an acknowledgment for traceability is your decision; this game refuses it.`,
        );
      }
      const acknowledged: WarningState = {
        ...state,
        status: 'acknowledged',
        acknowledgedBy: command.operator,
        acknowledgedAt: command.at,
      };
      const events = [
        {
          type: 'NavigationWarningAcknowledged',
          at: command.at,
          summary: `${warning} acknowledged by ${command.operator}.`,
        },
      ];
      // The vessel already left while acknowledgment was outstanding: automatic resolution can happen now.
      if (!state.vesselInside && policy.resolution === 'automatic') {
        const r = resolve(acknowledged, command.at, `${vessel} had left ${area} and the warning is now acknowledged`);
        return accepted(r.state, [...events, r.event]);
      }
      const notes = state.vesselInside ? [`Acknowledging is not resolving: ${vessel} is still inside ${area}.`] : [];
      return accepted(acknowledged, events, notes);
    }

    case 'vesselLeavesArea': {
      if (state.status === 'none') {
        return rejected(state, `No warning has been raised, so there is nothing for Navigation Safety to re-evaluate.`);
      }
      if (!state.vesselInside) {
        return rejected(state, `${vessel} is already estimated to be outside ${area}.`);
      }
      const outside: WarningState = { ...state, vesselInside: false };
      const fact = {
        type: 'TrackStateUpdated',
        at: command.at,
        summary: `Tracking estimates ${vessel} outside ${area}.`,
      };
      if (state.status === 'resolved') return accepted(outside, [fact]);
      if (policy.resolution === 'operator') {
        return accepted(outside, [fact], [`Under your policy an operator must now resolve ${warning}.`]);
      }
      if (policy.acknowledgmentRequired && state.status === 'raised') {
        return accepted(
          outside,
          [fact],
          [`${warning} stays raised: under your policy it must be acknowledged before it can be resolved.`],
        );
      }
      const r = resolve(outside, command.at, `${vessel} left ${area}`);
      return accepted(r.state, [fact, r.event]);
    }

    case 'resolve': {
      if (state.status === 'none') return rejected(state, `There is no warning to resolve.`);
      if (state.status === 'resolved') return rejected(state, `${warning} is already resolved.`);
      if (policy.resolution === 'automatic') {
        return rejected(
          state,
          `Under your policy ${warning} resolves automatically when ${vessel} leaves ${area}; operators don't resolve it.`,
        );
      }
      if (state.vesselInside) {
        return rejected(
          state,
          `${vessel} is still inside ${area}, so the resolution conditions for ${warning} are not satisfied.`,
        );
      }
      if (policy.acknowledgmentRequired && state.status === 'raised') {
        return rejected(state, `${warning} must be acknowledged before it can be resolved.`);
      }
      const r = resolve(state, command.at, `resolved by ${command.operator} after ${vessel} left ${area}`);
      return accepted(r.state, [r.event]);
    }
  }
}

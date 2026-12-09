/** Shared shapes for the domain reducers (plan step 06). No framework imports. */

export interface DomainEvent {
  /** PascalCase business name, as in the events collection (for example `NavigationWarningRaised`). */
  type: string;
  at: string;
  /** Plain-language summary for the event log. */
  summary: string;
}

export type Outcome<S> =
  { ok: true; state: S; events: DomainEvent[]; notes?: string[] } | { ok: false; state: S; rejection: string };

export const accepted = <S>(state: S, events: DomainEvent[], notes?: string[]): Outcome<S> =>
  notes && notes.length > 0 ? { ok: true, state, events, notes } : { ok: true, state, events };

export const rejected = <S>(state: S, rejection: string): Outcome<S> => ({ ok: false, state, rejection });

/** Identifiers used in messages. Pages pass them from the cast collection. */
export interface Names {
  warning: string;
  incident: string;
  area: string;
  vessel: string;
}

export const defaultNames: Names = {
  warning: 'NW-5531',
  incident: 'INC-0042',
  area: 'RA-07',
  vessel: 'Northern Star',
};

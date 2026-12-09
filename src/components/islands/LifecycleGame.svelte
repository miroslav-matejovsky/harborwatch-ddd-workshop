<script lang="ts">
  /**
   * "Try to break the rules" (evaluation/16): the NavigationWarning and Incident aggregates, played live.
   * All rules live in src/lib/domain/lifecycle-game.ts; this island only renders and dispatches.
   * Ask-before-you-click: in presenter mode the first press asks the room, the second reveals.
   */
  import { untrack } from 'svelte';
  import { fly } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import {
    defaultGamePolicy,
    initialGame,
    play,
    type GameAction,
    type GamePolicy,
    type GameState,
    type LogEntry,
  } from '@/lib/domain/lifecycle-game';
  import type { Names } from '@/lib/domain/types';
  import Icon from './shared/Icon.svelte';

  interface Props {
    names: Names;
    contexts: { warning: { name: string; family: string }; incident: { name: string; family: string } };
    presenter?: boolean;
    size?: 'deck' | 'page';
    /** Hide the incident half (story Act III only needs the warning). */
    warningOnly?: boolean;
  }

  let { names, contexts, presenter = false, size = 'page', warningOnly = false }: Props = $props();

  let game = $state<GameState>(initialGame());
  let policy = $state<GamePolicy>(structuredClone(defaultGamePolicy));
  let ask = $state(untrack(() => presenter));
  let pending = $state<GameAction | null>(null);
  let lastSeq = $state(0);
  let announcement = $state('');

  const labels: Record<GameAction, string> = {
    raise: 'Raise warning',
    'ack-a': 'Acknowledge (Operator A)',
    'ack-b': 'Acknowledge (Operator B)',
    leave: 'Vessel leaves area',
    'resolve-warning': 'Resolve warning',
    'open-incident': 'Open incident',
    'record-outcome': 'Record outcome',
    'close-incident': 'Close incident',
    'reopen-incident': 'Reopen incident',
  };

  const prompts = $derived<Record<GameAction, string>>({
    raise: `${names.vessel} is estimated inside ${names.area}. What should Navigation Safety do?`,
    'ack-a': `Operator A presses Acknowledge. What should happen?`,
    'ack-b': `Operator B presses Acknowledge, one second later. What should happen?`,
    leave: `Tracking now estimates ${names.vessel} outside ${names.area}. What happens to ${names.warning}?`,
    'resolve-warning': `Operator A tries to resolve ${names.warning}. Is that allowed?`,
    'open-incident': `The Harbor Coordinator opens an incident. What does it hold about ${names.warning}?`,
    'record-outcome': `The outcome is recorded. Is ${names.incident} closed now?`,
    'close-incident': `The Harbor Coordinator closes ${names.incident}. Is that allowed?`,
    'reopen-incident': `Someone wants to reopen ${names.incident}. Is that allowed?`,
  });

  const warningActions: GameAction[] = ['raise', 'ack-a', 'ack-b', 'leave', 'resolve-warning'];
  const incidentActions: GameAction[] = ['open-incident', 'record-outcome', 'close-incident', 'reopen-incident'];

  function run(action: GameAction) {
    const before = game.seq;
    game = play(game, action, policy, names);
    lastSeq = before;
    pending = null;
    const latest = game.log.filter((e) => e.seq > before);
    announcement = latest
      .map((e) =>
        e.kind === 'event' ? `Event: ${e.event.type}.` : e.kind === 'rejection' ? `Refused: ${e.message}` : e.text,
      )
      .join(' ');
  }

  function press(action: GameAction) {
    if (!ask) return run(action);
    if (pending === action) return run(action);
    pending = action;
    announcement = prompts[action];
  }

  function reset() {
    game = initialGame();
    pending = null;
    lastSeq = 0;
    announcement = 'The game was reset.';
  }

  function policyChanged(text: string) {
    game = {
      ...game,
      log: [
        ...game.log,
        {
          kind: 'note',
          seq: game.seq + 1,
          action: game.lastAction ?? 'raise',
          text: `Your decision changed: ${text}.`,
        },
      ],
      seq: game.seq + 1,
    };
  }

  const warningSteps = ['raised', 'acknowledged', 'resolved'] as const;
  const incidentSteps = [
    { key: 'opened', label: 'Opened' },
    { key: 'resolved', label: 'Outcome recorded' },
    { key: 'closed', label: 'Closed' },
  ] as const;

  const log = $derived([...game.log].reverse());
  const dur = $derived(prefersReducedMotion.current ? 0 : 260);
  const isNew = (e: LogEntry) => e.seq > lastSeq;
  const warnIndex = $derived(warningSteps.indexOf(game.warning.status as (typeof warningSteps)[number]));
  const incIndex = $derived(incidentSteps.findIndex((s) => s.key === game.incident.status));
</script>

<div class="game is-{size}" class:warning-only={warningOnly}>
  <div class="actions" data-own-keys>
    <fieldset class="group" data-family={contexts.warning.family}>
      <legend><Icon name="shield" /> {contexts.warning.name} · <code>{names.warning}</code></legend>
      {#each warningActions as a (a)}
        <button
          type="button"
          class="act"
          class:pending={pending === a}
          onclick={() => press(a)}
          aria-describedby={pending === a ? 'ask-prompt' : undefined}
        >
          {labels[a]}
        </button>
      {/each}
    </fieldset>
    {#if !warningOnly}
      <fieldset class="group" data-family={contexts.incident.family}>
        <legend><Icon name="folder" /> {contexts.incident.name} · <code>{names.incident}</code></legend>
        {#each incidentActions as a (a)}
          <button type="button" class="act" class:pending={pending === a} onclick={() => press(a)}>
            {labels[a]}
          </button>
        {/each}
      </fieldset>
    {/if}
    <div class="meta">
      <label class="switch">
        <input type="checkbox" bind:checked={ask} onchange={() => (pending = null)} /> Ask the room first
      </label>
      <button type="button" class="reset" onclick={reset}><Icon name="reset" /> Reset</button>
    </div>
  </div>

  <div class="state">
    {#if pending}
      <div class="ask" id="ask-prompt" role="status" in:fly={{ y: -8, duration: dur }}>
        <p><Icon name="question" size="1.3em" /> {prompts[pending]}</p>
        <button type="button" class="reveal" onclick={() => pending && run(pending)}>Reveal</button>
      </div>
    {/if}

    <section class="card" data-family={contexts.warning.family} aria-labelledby="gw-title">
      <h3 id="gw-title">Navigation Warning <code>{names.warning}</code></h3>
      {#if game.warning.status === 'none'}
        <p class="empty">No warning yet.</p>
      {:else}
        <ol class="steps">
          {#each warningSteps as s, i (s)}
            <li
              class:done={i <= warnIndex}
              class:current={i === warnIndex}
              aria-current={i === warnIndex ? 'step' : undefined}
            >
              {s}
            </li>
          {/each}
        </ol>
        <p class="detail">
          {names.vessel} is <strong>{game.warning.vesselInside ? 'inside' : 'outside'}</strong>
          {names.area}.
          {#if game.warning.acknowledgedBy}Acknowledged by {game.warning.acknowledgedBy} at {game.warning
              .acknowledgedAt}.{/if}
        </p>
      {/if}
    </section>

    {#if !warningOnly}
      <section class="card" data-family={contexts.incident.family} aria-labelledby="gi-title">
        <h3 id="gi-title">Incident <code>{names.incident}</code></h3>
        {#if game.incident.status === 'none'}
          <p class="empty">No incident. A warning is not necessarily an incident.</p>
        {:else}
          <ol class="steps">
            {#each incidentSteps as s, i (s.key)}
              <li
                class:done={i <= incIndex}
                class:current={i === incIndex}
                aria-current={i === incIndex ? 'step' : undefined}
              >
                {s.label}
              </li>
            {/each}
          </ol>
          <p class="detail">
            {#if game.incident.references.length}References <code>{game.incident.references.join(', ')}</code> by
              identifier. Own record: warning <strong>{game.incident.relatedWarning}</strong>.{:else}No references.{/if}
            {#if game.incident.flaggedForReview}<strong class="flag">Flagged for review.</strong>{/if}
          </p>
        {/if}
      </section>
    {/if}

    <details class="policies" open={size === 'page'}>
      <summary><Icon name="eye" /> Your decisions (business rules the document leaves open)</summary>
      <div class="policy-grid">
        <fieldset>
          <legend>Warning resolution</legend>
          <label>
            <input
              type="radio"
              name="res"
              value="automatic"
              bind:group={policy.warning.resolution}
              onchange={() => policyChanged('warnings resolve automatically')}
            /> Automatic when the vessel leaves
          </label>
          <label>
            <input
              type="radio"
              name="res"
              value="operator"
              bind:group={policy.warning.resolution}
              onchange={() => policyChanged('an operator resolves warnings')}
            /> By an operator
          </label>
          <label>
            <input
              type="checkbox"
              bind:checked={policy.warning.acknowledgmentRequired}
              onchange={() =>
                policyChanged(
                  `acknowledgment ${policy.warning.acknowledgmentRequired ? 'is' : 'is not'} required before resolving`,
                )}
            /> Must be acknowledged before resolving
          </label>
        </fieldset>
        {#if !warningOnly}
          <fieldset>
            <legend>Incident closure</legend>
            <label>
              <input
                type="radio"
                name="close"
                value="own-record"
                bind:group={policy.incident.closure}
                onchange={() => policyChanged('closure needs the incident’s own record that the warning is resolved')}
              /> Needs its own record: warning resolved
            </label>
            <label>
              <input
                type="radio"
                name="close"
                value="explicit-confirmation"
                bind:group={policy.incident.closure}
                onchange={() => policyChanged('closure needs an explicit confirmation')}
              /> Operator confirms it's over
            </label>
            <label>
              <input
                type="radio"
                name="close"
                value="close-then-review"
                bind:group={policy.incident.closure}
                onchange={() => policyChanged('close, then review')}
              /> Close, then review
            </label>
          </fieldset>
          <fieldset>
            <legend>Reopening</legend>
            <label>
              <input
                type="radio"
                name="reopen"
                value="not-allowed"
                bind:group={policy.incident.reopening}
                onchange={() => policyChanged('reopening is not allowed')}
              /> Not allowed
            </label>
            <label>
              <input
                type="radio"
                name="reopen"
                value="allowed"
                bind:group={policy.incident.reopening}
                onchange={() => policyChanged('reopening is allowed')}
              /> Allowed
            </label>
          </fieldset>
        {/if}
      </div>
    </details>
  </div>

  <section class="log" aria-labelledby="glog-title">
    <h3 id="glog-title">Event log <span class="clock">{game.log.length ? '' : 'empty'}</span></h3>
    <p class="sr-only" aria-live="polite">{announcement}</p>
    <ol>
      {#each log as e (e.seq)}
        <li class="entry {e.kind}" class:new={isNew(e)} in:fly={{ x: 16, duration: dur }}>
          {#if e.kind === 'event'}
            <span class="time">{e.event.at}</span>
            <span class="name">{e.event.type}</span>
            <span class="sum">{e.event.summary}</span>
          {:else if e.kind === 'rejection'}
            <span class="time">{e.at}</span>
            <span class="name"><Icon name="ban" /> Bounced: {labels[e.action]}</span>
            <span class="sum">{e.message}</span>
          {:else}
            <span class="sum">{e.text}</span>
          {/if}
        </li>
      {/each}
    </ol>
  </section>
</div>

<style>
  .game {
    display: grid;
    grid-template-columns: minmax(13em, 0.85fr) minmax(0, 1.2fr) minmax(0, 1.1fr);
    gap: 1em;
    align-items: start;
  }
  .is-deck {
    font-size: 0.5em;
  }
  .actions {
    display: grid;
    gap: 0.7em;
  }
  .group {
    display: grid;
    gap: 0.35em;
    margin: 0;
    padding: 0.6em 0.7em 0.7em;
    border: var(--border-w) solid var(--fam-border);
    border-radius: 0.7em;
    background: var(--fam-surface);
  }
  legend {
    padding: 0 0.3em;
    font-weight: 750;
    font-size: 0.85em;
    color: var(--fam-ink, var(--color-ink));
  }
  legend code,
  h3 code,
  .detail code {
    font-family: var(--font-mono);
  }
  .act {
    padding: 0.4em 0.7em;
    border-radius: 0.5em;
    border: 2px solid var(--fam-border);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-weight: 650;
    text-align: left;
    cursor: pointer;
  }
  .act:hover {
    background: var(--color-sticky-command);
  }
  .act.pending {
    background: var(--color-sticky-command);
    outline: 3px dashed var(--color-ink);
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6em;
    align-items: center;
    justify-content: space-between;
  }
  .switch {
    display: inline-flex;
    gap: 0.35em;
    align-items: center;
    font-weight: 650;
    font-size: 0.9em;
  }
  .reset,
  .reveal {
    display: inline-flex;
    gap: 0.35em;
    align-items: center;
    padding: 0.35em 0.9em;
    border-radius: 999px;
    border: var(--border-w) solid var(--color-ink);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .reveal {
    background: var(--color-ink);
    color: var(--color-paper);
  }
  .state {
    display: grid;
    gap: 0.7em;
  }
  .ask {
    padding: 0.7em 0.9em;
    border: 3px dashed var(--color-ink);
    border-radius: 0.7em;
    background: var(--color-surface);
  }
  .ask p {
    margin: 0 0 0.5em;
    font-weight: 700;
    font-size: 1.05em;
  }
  .card {
    padding: 0.7em 0.9em;
    border: var(--border-w) solid var(--fam-border);
    border-radius: 0.7em;
    background: var(--color-surface);
  }
  h3 {
    margin: 0 0 0.4em;
    font-size: 1em;
    font-weight: 800;
  }
  .empty,
  .detail {
    margin: 0.4em 0 0;
    font-size: 0.88em;
    color: var(--color-muted);
  }
  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: 0.3em;
  }
  .steps li {
    flex: 1;
    padding: 0.3em 0.4em;
    border-radius: 0.4em;
    border: 2px solid var(--color-line);
    text-align: center;
    font-weight: 700;
    font-size: 0.85em;
    text-transform: capitalize;
    color: var(--color-muted);
  }
  .steps li.done {
    border-color: var(--fam-border);
    color: var(--fam-ink);
    background: var(--fam-surface);
  }
  .steps li.current {
    border-width: 4px;
    color: var(--color-ink);
  }
  .flag {
    color: var(--color-amber);
  }
  .policies summary {
    cursor: pointer;
    font-weight: 750;
    font-size: 0.9em;
  }
  .policy-grid {
    display: grid;
    gap: 0.5em;
    margin-top: 0.5em;
  }
  .policy-grid fieldset {
    margin: 0;
    padding: 0.4em 0.7em 0.5em;
    border: 1px solid var(--color-line-strong);
    border-radius: 0.5em;
    display: grid;
    gap: 0.15em;
    font-size: 0.85em;
  }
  .log h3 {
    font-size: 1em;
  }
  .clock {
    color: var(--color-muted);
    font-weight: 500;
  }
  .log ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.4em;
    max-height: 26em;
    overflow-y: auto;
  }
  .entry {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0 0.5em;
    padding: 0.4em 0.6em;
    border-radius: var(--radius-sticky);
    font-size: 0.85em;
    line-height: 1.25;
  }
  .entry .sum {
    grid-column: 1 / -1;
  }
  .entry.event {
    background: var(--color-sticky-event);
    color: var(--color-sticky-ink);
    box-shadow: var(--shadow-sticky);
  }
  .entry.rejection {
    border: 2px dashed var(--color-bounce);
    background: var(--color-surface);
    color: var(--color-bounce);
  }
  .entry.note {
    color: var(--color-muted);
    font-style: italic;
    padding-block: 0.1em;
  }
  .entry.new {
    outline: 3px solid var(--color-ink);
  }
  .time {
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .name {
    font-weight: 800;
    display: inline-flex;
    gap: 0.3em;
    align-items: center;
  }
  @container (max-width: 50rem) {
    .game {
      grid-template-columns: 1fr;
    }
  }
</style>

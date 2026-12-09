<script lang="ts">
  /**
   * Event timeline scrubber (evaluation/22, inventory #5): the scenario's events in time order. A slider moves
   * "now"; each context's knowledge at that moment is listed, so it's clear that contexts learn at different times.
   */
  import { untrack } from 'svelte';
  import ContextBadge from './shared/ContextBadge.svelte';
  import type { ContextLite } from './shared/types';

  interface Ev {
    id: string;
    time: string;
    step: string;
    stepId: string;
    context: string;
    happened: string;
  }
  let { events, contexts, size = 'page' }: { events: Ev[]; contexts: ContextLite[]; size?: 'deck' | 'page' } = $props();

  let now = $state(untrack(() => events.length));
  const byId = $derived(Object.fromEntries(contexts.map((c) => [c.id, c])));
  const known = $derived(events.slice(0, now));
  const latest = $derived(known.at(-1));
  const uid = $props.id();
</script>

<div class="timeline is-{size}" data-own-keys>
  <label for="{uid}-range" class="lbl">
    Move “now”: <strong>{latest ? latest.time : 'before 08:00'}</strong>
    <span class="count">({known.length} of {events.length} events have happened)</span>
  </label>
  <input
    id="{uid}-range"
    type="range"
    min="0"
    max={events.length}
    step="1"
    bind:value={now}
    aria-valuetext={latest ? `${latest.time}: ${latest.id}` : 'Before anything happened'}
  />
  <ol class="events" style:--rows={Math.ceil(events.length / 2)}>
    {#each events as e, i (`${e.stepId}:${e.id}`)}
      {@const c = byId[e.context]}
      <li class:future={i >= now} data-family={c?.family}>
        <span class="time">{e.time}</span>
        <span class="name">{e.id}</span>
        {#if c}<ContextBadge {...c} size="sm" />{/if}
        <span class="what">{e.happened}</span>
        {#if i >= now}<span class="sr-only">(not yet happened)</span>{/if}
      </li>
    {/each}
  </ol>
</div>

<style>
  .timeline {
    display: grid;
    gap: 0.5em;
  }
  .is-deck {
    font-size: 0.51em;
  }
  .lbl {
    font-weight: 650;
  }
  .count {
    color: var(--color-muted);
    font-weight: 500;
  }
  input[type='range'] {
    width: 100%;
    accent-color: var(--color-accent);
  }
  .events {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.3em;
  }
  li {
    display: grid;
    grid-template-columns: 5.4em minmax(0, 1.1fr) auto minmax(0, 1.4fr);
    gap: 0.6em;
    align-items: center;
    padding: 0.3em 0.6em;
    border-radius: var(--radius-sticky);
    background: var(--color-sticky-event);
    color: var(--color-sticky-ink);
    font-size: 0.88em;
    transition: opacity var(--duration-base);
  }
  li.future {
    background: transparent;
    color: var(--color-muted);
    border: 2px dashed var(--color-line-strong);
    opacity: 0.7;
  }
  .time {
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .name {
    font-weight: 800;
    overflow-wrap: anywhere;
  }
  @container (max-width: 40rem) {
    li {
      grid-template-columns: 5.4em minmax(0, 1fr);
    }
    .what {
      grid-column: 1 / -1;
    }
  }
  /* On a slide: two columns, read top to bottom, each event's description on its second line. */
  .is-deck .events {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(var(--rows), auto);
    grid-auto-flow: column;
    gap: 0.22em 1em;
  }
  .is-deck li {
    grid-template-columns: 5.4em minmax(0, 1fr) auto;
    gap: 0.08em 0.6em;
    padding: 0.22em 0.55em;
    line-height: 1.2;
  }
  .is-deck .what {
    grid-column: 1 / -1;
  }
</style>

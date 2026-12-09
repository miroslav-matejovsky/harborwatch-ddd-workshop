<script lang="ts">
  /**
   * "Same or new?" (evaluation/14): an identity question the POs own. We collect the room's vote and reveal the
   * consequences, never a right answer. Votes stay on this device only.
   */
  import { fade } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import ContextBadge from './shared/ContextBadge.svelte';
  import Icon from './shared/Icon.svelte';
  import type { ContextLite } from './shared/types';

  interface Question {
    id: string;
    scenario: string;
    why: string;
    points: string[];
    context: string;
  }
  let {
    questions,
    contexts,
    size = 'page',
  }: { questions: Question[]; contexts: ContextLite[]; size?: 'deck' | 'page' } = $props();

  let votes = $state<Record<string, 'same' | 'new' | undefined>>({});
  let shown = $state<Record<string, boolean>>({});
  const byId = $derived(Object.fromEntries(contexts.map((c) => [c.id, c])));
  const dur = $derived(prefersReducedMotion.current ? 0 : 180);
</script>

<ol class="son is-{size}">
  {#each questions as q (q.id)}
    {@const c = byId[q.context]}
    <li class="q" data-family={c?.family}>
      <p class="scenario">{q.scenario}</p>
      <div class="vote" role="group" aria-label="Your answer">
        <button
          type="button"
          aria-pressed={votes[q.id] === 'same'}
          onclick={() => (votes = { ...votes, [q.id]: 'same' })}
        >
          Same
        </button>
        <button
          type="button"
          aria-pressed={votes[q.id] === 'new'}
          onclick={() => (votes = { ...votes, [q.id]: 'new' })}
        >
          New
        </button>
        <button
          type="button"
          class="quiet"
          aria-expanded={!!shown[q.id]}
          onclick={() => (shown = { ...shown, [q.id]: !shown[q.id] })}
        >
          <Icon name="eye" />
          {shown[q.id] ? 'Hide' : 'What it affects'}
        </button>
      </div>
      {#if shown[q.id]}
        <div class="affects" in:fade={{ duration: dur }}>
          <p>
            {#if c}<ContextBadge {...c} size="sm" />{/if}
            {q.why}
          </p>
          <ul>
            {#each q.points as p (p)}<li>{p}</li>{/each}
          </ul>
          <p class="owner">
            <Icon name="question" /> There is no right answer here: it's a business decision for the product owners.
          </p>
        </div>
      {/if}
    </li>
  {/each}
</ol>

<style>
  .son {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.7em;
  }
  .is-deck {
    font-size: 1em;
  }
  .q {
    padding: 0.7em 0.9em;
    border: var(--border-w) solid var(--fam-border, var(--color-line-strong));
    border-left-width: 0.45em;
    border-radius: 0.6em;
    background: var(--color-surface);
  }
  .scenario {
    margin: 0 0 0.5em;
    font-weight: 750;
    font-size: 1.05em;
  }
  .vote {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4em;
  }
  button {
    display: inline-flex;
    gap: 0.35em;
    align-items: center;
    padding: 0.3em 1em;
    border-radius: 999px;
    border: var(--border-w) solid var(--color-ink);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    background: var(--color-ink);
    color: var(--color-paper);
  }
  button.quiet {
    border-color: transparent;
    text-decoration: underline;
  }
  .affects {
    margin-top: 0.6em;
  }
  .affects p {
    margin: 0 0 0.3em;
  }
  .affects ul {
    margin: 0 0 0.4em;
    padding-left: 1.2em;
  }
  .owner {
    color: var(--color-muted);
    font-style: italic;
  }
</style>

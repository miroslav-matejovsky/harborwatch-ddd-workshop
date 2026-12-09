<script lang="ts">
  /**
   * "Who owns this?" (evaluation/11): the room guesses, the presenter reveals. Wrong answers are not
   * punished: the reveal explains why the owner owns it. Reading mode lets a visitor pick an answer first.
   */
  import { fade } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import ContextBadge from './shared/ContextBadge.svelte';
  import Icon from './shared/Icon.svelte';
  import type { ContextLite } from './shared/types';

  interface Item {
    id: string;
    item: string;
    answer: string;
    why: string;
  }
  interface Props {
    items: Item[];
    contexts: ContextLite[];
    /** presenter: one item at a time, reveal on demand. self: a visitor picks, then sees the owner. */
    mode?: 'presenter' | 'self';
    size?: 'deck' | 'page';
  }

  let { items, contexts, mode = 'self', size = 'page' }: Props = $props();

  let index = $state(0);
  let revealed = $state<Record<string, boolean>>({});
  let picks = $state<Record<string, string>>({});
  const byId = $derived(Object.fromEntries(contexts.map((c) => [c.id, c])));
  const current = $derived(items[index]);
  const dur = $derived(prefersReducedMotion.current ? 0 : 200);
  const uid = $props.id();

  function go(delta: number) {
    index = Math.max(0, Math.min(items.length - 1, index + delta));
  }
  function reveal(id: string) {
    revealed = { ...revealed, [id]: true };
  }
</script>

{#if mode === 'presenter' && current}
  <div class="quiz presenter is-{size}" data-own-keys>
    <p class="progress">Item {index + 1} of {items.length}</p>
    <p class="item">{current.item}</p>
    {#if revealed[current.id]}
      <div class="answer" in:fade={{ duration: dur }} aria-live="polite">
        <ContextBadge {...byId[current.answer]!} size="lg" />
        <p>{current.why}</p>
      </div>
    {:else}
      <p class="ask"><Icon name="question" /> Which context owns this? Shout it out.</p>
    {/if}
    <div class="nav">
      <button type="button" onclick={() => go(-1)} disabled={index === 0}><Icon name="arrow-left" /> Previous</button>
      {#if !revealed[current.id]}
        <button type="button" class="primary" onclick={() => reveal(current.id)}><Icon name="eye" /> Reveal</button>
      {/if}
      <button type="button" onclick={() => go(1)} disabled={index === items.length - 1}>
        Next <Icon name="arrow-right" />
      </button>
    </div>
  </div>
{:else}
  <ol class="quiz self is-{size}">
    {#each items as q (q.id)}
      {@const owner = byId[q.answer]}
      <li class="row">
        <p class="item" id="{uid}-{q.id}">{q.item}</p>
        {#if revealed[q.id] && owner}
          <div class="answer" in:fade={{ duration: dur }}>
            <ContextBadge {...owner} />
            {#if picks[q.id]}
              <span class="verdict" class:right={picks[q.id] === q.answer}>
                {#if picks[q.id] === q.answer}<Icon name="check" /> You said that too.{:else}You said {byId[
                    picks[q.id]!
                  ]?.name}.{/if}
              </span>
            {/if}
            <p>{q.why}</p>
          </div>
        {:else}
          <div class="choose">
            <label>
              <span class="sr-only">Your guess for: {q.item}</span>
              <select bind:value={picks[q.id]} aria-describedby="{uid}-{q.id}">
                <option value={undefined}>Your guess (optional)…</option>
                {#each contexts as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
              </select>
            </label>
            <button type="button" onclick={() => reveal(q.id)}><Icon name="eye" /> Show the owner</button>
          </div>
        {/if}
      </li>
    {/each}
  </ol>
{/if}

<style>
  .quiz {
    margin: 0;
  }
  .is-deck {
    font-size: 1em;
  }
  .presenter {
    display: grid;
    gap: 0.6em;
    justify-items: start;
  }
  .progress {
    margin: 0;
    color: var(--color-muted);
    font-weight: 700;
  }
  .presenter .item {
    margin: 0;
    font-size: 1.7em;
    font-weight: 800;
    line-height: 1.2;
  }
  .ask {
    margin: 0;
    font-size: 1.1em;
    color: var(--color-muted);
  }
  .answer {
    display: grid;
    gap: 0.3em;
    justify-items: start;
  }
  .answer p {
    margin: 0;
  }
  .nav {
    display: flex;
    gap: 0.5em;
    margin-top: 0.4em;
  }
  button {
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
  button.primary {
    background: var(--color-ink);
    color: var(--color-paper);
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .self {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 0.5em;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
    gap: 0.5em 1em;
    align-items: center;
    padding: 0.6em 0.8em;
    border: 1px solid var(--color-line-strong);
    border-radius: 0.6em;
    background: var(--color-surface);
  }
  .self .item {
    margin: 0;
    font-weight: 750;
  }
  .choose {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
    align-items: center;
  }
  select {
    font: inherit;
    padding: 0.3em 0.4em;
    border-radius: 0.4em;
    border: 1px solid var(--color-line-strong);
    background: var(--color-paper);
    color: var(--color-ink);
  }
  .verdict {
    font-size: 0.85em;
    color: var(--color-muted);
  }
  .verdict.right {
    color: var(--color-ok);
    font-weight: 700;
  }
  @container (max-width: 36rem) {
    .row {
      grid-template-columns: 1fr;
    }
  }
</style>

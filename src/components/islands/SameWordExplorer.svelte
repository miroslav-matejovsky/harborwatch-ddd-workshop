<script lang="ts">
  /**
   * Same word, different meanings (evaluation/10, inventory #6): pick a word, see what it means in each context.
   * Radio group of words; the definitions are always in the DOM-order reading flow.
   */
  import { untrack } from 'svelte';
  import { fade } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import ContextBadge from './shared/ContextBadge.svelte';
  import type { ContextLite } from './shared/types';

  interface Word {
    id: string;
    term: string;
    definitions: { context: string; name: string; text: string; source?: string | undefined }[];
  }
  let { words, contexts, size = 'page' }: { words: Word[]; contexts: ContextLite[]; size?: 'deck' | 'page' } = $props();

  let selected = $state(untrack(() => words[0]?.id ?? ''));
  const byId = $derived(Object.fromEntries(contexts.map((c) => [c.id, c])));
  const word = $derived(words.find((w) => w.id === selected));
  const dur = $derived(prefersReducedMotion.current ? 0 : 180);
  const uid = $props.id();
</script>

<div class="explorer is-{size}">
  <fieldset class="words">
    <legend>Pick a word</legend>
    {#each words as w (w.id)}
      <label class:checked={w.id === selected}>
        <input type="radio" name="{uid}-word" value={w.id} bind:group={selected} />
        <span>“{w.term}”</span>
      </label>
    {/each}
  </fieldset>
  {#if word}
    {#key word.id}
      <div class="defs" in:fade={{ duration: dur }} aria-live="polite">
        <p class="lead">
          “{word.term}” means {word.definitions.length} different things in {new Set(
            word.definitions.map((d) => d.context),
          ).size}
          contexts:
        </p>
        <ul>
          {#each word.definitions as d (d.name)}
            {@const c = byId[d.context]}
            <li data-family={c?.family}>
              {#if c}<ContextBadge {...c} size="sm" />{/if}
              <strong>{d.name}</strong>
              <p>
                {d.text}{#if d.source}<span class="src"> §{d.source}</span>{/if}
              </p>
            </li>
          {/each}
        </ul>
      </div>
    {/key}
  {/if}
</div>

<style>
  .explorer {
    display: grid;
    gap: 0.8em;
  }
  .is-deck {
    font-size: 0.72em;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4em;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    margin-bottom: 0.4em;
    font-weight: 750;
  }
  label {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
    padding: 0.3em 0.9em;
    border-radius: 999px;
    border: var(--border-w) solid var(--color-line-strong);
    background: var(--color-surface);
    font-weight: 750;
    cursor: pointer;
  }
  label.checked {
    border-color: var(--color-ink);
    background: var(--color-ink);
    color: var(--color-paper);
  }
  label:focus-within {
    outline: 3px solid var(--focus-ink);
    outline-offset: 2px;
    box-shadow: 0 0 0 6px var(--focus-halo);
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .lead {
    margin: 0 0 0.5em;
    font-weight: 650;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15em, 1fr));
    gap: 0.6em;
  }
  li {
    padding: 0.6em 0.8em;
    border: var(--border-w) solid var(--fam-border);
    border-top-width: 0.4em;
    border-radius: 0.6em;
    background: var(--color-surface);
    display: grid;
    gap: 0.3em;
    justify-items: start;
  }
  li p {
    margin: 0;
    font-size: 0.92em;
  }
  .src {
    color: var(--color-muted);
    font-size: 0.85em;
  }
</style>

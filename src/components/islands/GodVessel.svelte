<script lang="ts">
  /**
   * The "God Vessel" (evaluation/03, inventory #2): one huge Vessel card whose fields fly into the contexts
   * they really belong to. Fields keep a stable key and move between containers with crossfade + flip.
   * Driven by its own button, or by the story's steps / the deck's fragments through the scene key.
   */
  import { crossfade, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import Icon from './shared/Icon.svelte';
  import { useScene } from './shared/scene.svelte';
  import type { GodVesselContext } from './shared/types';

  interface Props {
    contexts: GodVesselContext[];
    /** The statuses that hide behind the single `status` field. */
    statuses: { context: string; label: string }[];
    sceneKey?: string | undefined;
    controls?: boolean;
    size?: 'deck' | 'page';
  }

  let { contexts, statuses, sceneKey, controls = true, size = 'page' }: Props = $props();

  let broken = $state(false);
  const scene = useScene(() => sceneKey);
  $effect(() => {
    const v = scene.value;
    // The scene is a full state per step: no value means the step before the break.
    if (v === 'broken') broken = true;
    else if (v === 'whole' || (v === undefined && sceneKey)) broken = false;
  });

  type Field = { key: string; label: string; family: string; context: string };
  const fieldsOf = (c: GodVesselContext): Field[] =>
    c.fields.map((label) => ({ key: `${c.id}:${label}`, label, family: c.family, context: c.id }));

  // A deterministic shuffle so the naive card mixes every context, like a real "everything" record.
  const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const allFields = $derived(contexts.flatMap(fieldsOf).sort((a, b) => hash(a.label) - hash(b.label)));
  const total = $derived(allFields.length + 1);

  const duration = (d: number) => (prefersReducedMotion.current ? 0 : Math.min(900, Math.sqrt(d * 900)));
  const [send, receive] = crossfade({
    duration,
    easing: cubicOut,
    fallback: (node) => fade(node, { duration: prefersReducedMotion.current ? 0 : 200 }),
  });
  const flipMs = $derived(prefersReducedMotion.current ? 0 : 450);

  const announce = $derived(
    broken
      ? `The Vessel card broke apart into ${contexts.length} cards, one per context. The single status field became ${statuses.length} different statuses.`
      : `One Vessel card with ${total} fields from every context, including a single status field.`,
  );
</script>

<div class="god is-{size}" class:broken>
  {#if controls}
    <div class="controls">
      <button type="button" class="toggle" aria-pressed={broken} onclick={() => (broken = !broken)}>
        {broken ? 'Put it back together' : 'Break it apart'}
      </button>
      <span class="count">{broken ? `${contexts.length} models` : `1 card · ${total} fields`}</span>
    </div>
  {/if}
  <p class="sr-only" aria-live="polite">{announce}</p>

  <div class="stack">
    {#if !broken}
      <section class="vessel-card" aria-label="The universal Vessel card" out:fade|global={{ duration: duration(300) }}>
        <header>
          <Icon name="ship" size="1.4em" />
          <h3><code>Vessel</code></h3>
          <span class="hint">{total} fields · everyone changes it</span>
        </header>
        <ul class="fields">
          <li class="field status" in:receive|global={{ key: 'status' }} out:send|global={{ key: 'status' }}>
            <span>status</span><span class="q">?</span>
          </li>
          {#each allFields as f (f.key)}
            <li
              class="field"
              in:receive|global={{ key: f.key }}
              out:send|global={{ key: f.key }}
              animate:flip={{ duration: flipMs }}
            >
              {f.label}
            </li>
          {/each}
        </ul>
      </section>
    {:else}
      <div class="cards" in:fade|global={{ duration: duration(200) }}>
        {#each contexts as c (c.id)}
          <section
            class="ctx-card"
            class:not-vessel={!c.aboutVessel}
            data-family={c.family}
            aria-labelledby="gv-{c.id}"
          >
            <header>
              <Icon name={c.icon} />
              <h3 id="gv-{c.id}">{c.title}</h3>
            </header>
            <p class="ctx-name">{c.aboutVessel ? c.name : `${c.name}: not about the vessel at all`}</p>
            <ul class="fields">
              {#each fieldsOf(c) as f (f.key)}
                <li
                  class="field"
                  in:receive|global={{ key: f.key }}
                  out:send|global={{ key: f.key }}
                  animate:flip={{ duration: flipMs }}
                >
                  {f.label}
                </li>
              {/each}
            </ul>
          </section>
        {/each}
        <section class="status-card" aria-labelledby="gv-status">
          <h3 id="gv-status" in:receive|global={{ key: 'status' }} out:send|global={{ key: 'status' }}>
            <code>status</code> → which one?
          </h3>
          <ul>
            {#each statuses as s (s.label)}
              <li><strong>{s.label}</strong> <span>({s.context})</span></li>
            {/each}
          </ul>
        </section>
      </div>
    {/if}
  </div>
</div>

<style>
  .god {
    position: relative;
    display: grid;
    gap: 0.8em;
  }
  .stack {
    display: grid;
  }
  .stack > :global(*) {
    grid-area: 1 / 1;
  }
  .vessel-card {
    align-self: start;
  }
  .is-deck {
    font-size: 0.6em;
  }
  .is-deck .cards {
    gap: 0.5em;
  }
  .controls {
    display: flex;
    align-items: center;
    gap: 0.8em;
  }
  .toggle {
    padding: 0.45em 1.1em;
    border-radius: 999px;
    border: var(--border-w) solid var(--color-ink);
    background: var(--color-ink);
    color: var(--color-paper);
    font: inherit;
    font-weight: 750;
    cursor: pointer;
  }
  .toggle[aria-pressed='true'] {
    background: var(--color-surface);
    color: var(--color-ink);
  }
  .count {
    color: var(--color-muted);
    font-weight: 650;
  }
  .vessel-card {
    border: 4px solid var(--color-ink);
    border-radius: 1em;
    background: var(--color-surface);
    padding: 0.9em 1em 1.1em;
    box-shadow: var(--shadow-card);
  }
  .vessel-card header {
    display: flex;
    align-items: center;
    gap: 0.5em;
    margin-bottom: 0.6em;
  }
  h3 {
    margin: 0;
    font-size: 1.15em;
    font-weight: 800;
    line-height: 1.2;
  }
  .vessel-card h3 code {
    font-family: var(--font-mono);
    font-size: 1.4em;
  }
  .hint {
    margin-left: auto;
    color: var(--color-muted);
    font-size: 0.85em;
  }
  .fields {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35em;
  }
  .field {
    padding: 0.12em 0.55em;
    border-radius: 0.4em;
    border: 1px solid var(--color-line-strong);
    background: var(--color-sunken);
    font-family: var(--font-mono);
    font-size: 0.78em;
    font-weight: 600;
    white-space: nowrap;
  }
  .field.status {
    background: var(--color-sticky-hotspot);
    border: 2px dashed var(--color-sticky-ink);
    color: var(--color-sticky-ink);
    font-size: 0.95em;
    display: inline-flex;
    gap: 0.4em;
  }
  .q {
    font-weight: 800;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.6em;
  }
  .ctx-card {
    border: var(--border-w) solid var(--fam-border);
    border-radius: 0.8em;
    background: var(--color-surface);
    padding: 0.6em 0.7em 0.7em;
  }
  .ctx-card header {
    display: flex;
    align-items: center;
    gap: 0.4em;
    color: var(--fam-ink);
  }
  .ctx-card h3 {
    font-size: 1em;
  }
  .ctx-name {
    margin: 0.1em 0 0.45em;
    font-size: 0.75em;
    color: var(--fam-ink);
    font-weight: 650;
  }
  .ctx-card .field {
    background: var(--fam-surface);
    border-color: var(--fam-border);
    color: var(--fam-ink);
  }
  .ctx-card.not-vessel {
    border-style: dashed;
  }
  .status-card {
    grid-column: 1 / -1;
    border: 2px dashed var(--color-sticky-ink);
    border-radius: 0.8em;
    background: color-mix(in oklab, var(--color-sticky-hotspot) 30%, var(--color-surface));
    padding: 0.6em 0.7em;
  }
  .status-card h3 {
    font-size: 1em;
  }
  .status-card code {
    font-family: var(--font-mono);
  }
  .status-card ul {
    margin: 0.3em 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.2em 1.2em;
    font-size: 0.8em;
  }
  .status-card span {
    color: var(--color-muted);
  }
  @container (max-width: 52rem) {
    .cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @container (max-width: 26rem) {
    .cards {
      grid-template-columns: 1fr;
    }
  }
</style>

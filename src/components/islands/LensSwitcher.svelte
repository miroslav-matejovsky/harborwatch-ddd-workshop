<script lang="ts">
  /**
   * Lens switcher (evaluation/11, inventory #3): Northern Star in the center, one lens per context.
   * Choosing a lens shows that context's representation. Tabs pattern with roving tabindex.
   * Presenter mode asks the room first ("What does … call Northern Star?") and reveals on the next press.
   */
  import { untrack } from 'svelte';
  import { fade } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import Icon from './shared/Icon.svelte';
  import { useScene } from './shared/scene.svelte';
  import type { VesselContext } from './shared/types';

  interface Props {
    contexts: VesselContext[];
    identifiers: Record<string, string>;
    vesselName: string;
    presenter?: boolean;
    sceneKey?: string | undefined;
    initial?: string | undefined;
    size?: 'deck' | 'page';
  }

  let { contexts, identifiers, vesselName, presenter = false, sceneKey, initial, size = 'page' }: Props = $props();

  let selected = $state(untrack(() => initial ?? contexts[0]?.id ?? ''));
  let revealed = $state(untrack(() => !presenter));
  let tabEls: HTMLButtonElement[] = $state([]);
  const uid = $props.id();

  const scene = useScene(() => sceneKey);
  $effect(() => {
    const v = scene.value;
    if (!v) return;
    const [id, state] = v.split('/');
    if (id && contexts.some((c) => c.id === id)) {
      selected = id;
      revealed = !presenter || state === 'reveal';
    }
  });

  const current = $derived(contexts.find((c) => c.id === selected) ?? contexts[0]);
  const ident = (c: VesselContext | undefined) => (c?.identifier ? identifiers[c.identifier] : undefined);

  function choose(id: string) {
    if (id === selected) {
      revealed = true;
      return;
    }
    selected = id;
    revealed = !presenter;
  }

  function onKeydown(e: KeyboardEvent, index: number) {
    const n = contexts.length;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next === null) return;
    e.preventDefault();
    e.stopPropagation();
    const target = contexts[next];
    if (!target) return;
    choose(target.id);
    tabEls[next]?.focus();
  }

  // Lenses sit on a ring around the vessel; positions in percent of the ring box.
  const ringPos = (i: number, n: number) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `left: ${50 + Math.cos(angle) * 36}%; top: ${50 + Math.sin(angle) * 41}%;`;
  };
  const dur = $derived(prefersReducedMotion.current ? 0 : 220);
</script>

<div class="lens is-{size}">
  <div class="orbit">
    <div class="center" data-family={revealed ? current?.family : undefined}>
      <Icon name="ship" size="2.6em" />
      <p class="vname"><em>{vesselName}</em></p>
      {#key `${selected}-${revealed}`}
        <p class="vlabel" in:fade={{ duration: dur }}>
          {#if revealed && current}
            is <strong>{current.label}</strong>
          {:else}
            is…?
          {/if}
        </p>
      {/key}
    </div>
    <div class="tabs" role="tablist" aria-label="Contexts: choose a lens">
      {#each contexts as c, i (c.id)}
        <button
          bind:this={tabEls[i]}
          type="button"
          role="tab"
          id="{uid}-tab-{c.id}"
          aria-selected={c.id === selected}
          aria-controls="{uid}-panel"
          tabindex={c.id === selected ? 0 : -1}
          class="tab"
          data-family={c.family}
          style={ringPos(i, contexts.length)}
          onclick={() => choose(c.id)}
          onkeydown={(e) => onKeydown(e, i)}
        >
          <Icon name={c.icon} size="1.3em" />
          <span>{c.name}</span>
        </button>
      {/each}
    </div>
  </div>

  {#if current}
    <div
      class="panel"
      role="tabpanel"
      id="{uid}-panel"
      aria-labelledby="{uid}-tab-{current.id}"
      data-family={current.family}
      tabindex="0"
    >
      {#if revealed}
        <div in:fade={{ duration: dur }}>
          <p class="through">Through the <strong>{current.name}</strong> lens</p>
          <h3>
            {current.label}
            {#if ident(current)}<code>{ident(current)}</code>{/if}
          </h3>
          {#if current.note}<p class="note">{current.note}</p>{/if}
          <ul class="props">
            {#each current.properties as p (p)}<li>{p}</li>{/each}
          </ul>
          <p class="question">{current.question}</p>
        </div>
      {:else}
        <div class="ask">
          <p>
            <Icon name="question" /> What does <strong>{current.name}</strong> call <em>{vesselName}</em>? What does it
            need to know?
          </p>
          <button type="button" class="reveal" onclick={() => (revealed = true)}>Reveal</button>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .lens {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 1.2em;
    align-items: center;
  }
  .is-deck {
    font-size: 0.78em;
  }
  .orbit {
    position: relative;
    aspect-ratio: 1.25;
    min-height: 18em;
  }
  .center {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 12em;
    padding: 1em;
    border-radius: 50%;
    aspect-ratio: 1;
    display: grid;
    place-content: center;
    text-align: center;
    background: var(--fam-surface, var(--color-water));
    border: 4px solid var(--fam-border, var(--color-ink));
    color: var(--fam-ink, var(--color-ink));
    transition:
      background var(--duration-base),
      border-color var(--duration-base);
  }
  .center p {
    margin: 0;
  }
  .vname {
    font-weight: 800;
  }
  .vlabel {
    font-size: 0.9em;
    min-height: 2.6em;
  }
  .tabs {
    position: absolute;
    inset: 0;
  }
  .tab {
    position: absolute;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
    padding: 0.35em 0.75em;
    border: var(--border-w) solid var(--fam-border);
    border-radius: 999px;
    background: var(--color-surface);
    color: var(--fam-ink);
    font: inherit;
    font-size: 0.85em;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }
  .tab[aria-selected='true'] {
    background: var(--fam-surface);
    border-width: 4px;
    box-shadow: var(--shadow-card);
  }
  .panel {
    min-height: 14em;
    padding: 1em 1.2em;
    border-radius: var(--radius-card);
    border: var(--border-w) solid var(--fam-border);
    border-top-width: 0.5em;
    background: var(--color-surface);
  }
  .through {
    margin: 0;
    color: var(--fam-ink);
    font-size: 0.9em;
  }
  h3 {
    margin: 0.2em 0 0.5em;
    font-size: 1.5em;
    font-weight: 800;
    line-height: 1.2;
  }
  h3 code {
    margin-left: 0.3em;
    font-family: var(--font-mono);
    font-size: 0.8em;
    padding: 0 0.3em;
    border: 1px solid var(--color-line-strong);
    border-radius: 0.3em;
  }
  .note {
    margin: 0 0 0.5em;
    font-weight: 650;
  }
  .props {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35em;
  }
  .props li {
    padding: 0.1em 0.6em;
    border-radius: 999px;
    background: var(--fam-surface);
    color: var(--fam-ink);
    font-weight: 650;
    font-size: 0.9em;
  }
  .question {
    margin: 0.9em 0 0;
    font-style: italic;
    color: var(--color-muted);
  }
  .ask p {
    font-size: 1.1em;
    margin: 0 0 0.8em;
  }
  .reveal {
    padding: 0.4em 1.1em;
    border-radius: 999px;
    border: var(--border-w) solid var(--color-ink);
    background: var(--color-ink);
    color: var(--color-paper);
    font: inherit;
    font-weight: 750;
    cursor: pointer;
  }
  @container (max-width: 40rem) {
    .lens {
      grid-template-columns: 1fr;
    }
    .orbit {
      aspect-ratio: auto;
      min-height: 0;
      display: grid;
      gap: 0.8em;
    }
    .center {
      position: static;
      transform: none;
      margin: 0 auto;
    }
    .tabs {
      position: static;
      display: flex;
      flex-wrap: wrap;
      gap: 0.4em;
      justify-content: center;
    }
    .tab {
      position: static;
      transform: none;
    }
  }
</style>

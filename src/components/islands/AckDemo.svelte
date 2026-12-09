<script lang="ts">
  /**
   * Act III: two operators press Acknowledge one second apart. One lands, one bounces. The rules are the
   * NavigationWarning aggregate's (src/lib/domain/lifecycle-game.ts), not this component's.
   */
  import { fly } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import { initialGame, play, type GameAction, type GamePolicy, type GameState } from '@/lib/domain/lifecycle-game';
  import type { Names } from '@/lib/domain/types';
  import Icon from './shared/Icon.svelte';

  let { names }: { names: Names } = $props();

  const policy: GamePolicy = {
    warning: { resolution: 'automatic', acknowledgmentRequired: false },
    incident: { closure: 'own-record', reopening: 'not-allowed' },
  };
  // The warning has just been raised (09:14) when the two operators react.
  const start = (): GameState => play(initialGame(), 'raise', policy, names);
  let game = $state<GameState>(start());
  let announcement = $state('');
  const dur = $derived(prefersReducedMotion.current ? 0 : 220);

  function press(action: GameAction) {
    const before = game.seq;
    game = play(game, action, policy, names);
    const latest = game.log.filter((e) => e.seq > before);
    announcement = latest
      .map((e) =>
        e.kind === 'event' ? `Event: ${e.event.type}.` : e.kind === 'rejection' ? `Refused: ${e.message}` : e.text,
      )
      .join(' ');
  }
  const entries = $derived(game.log.filter((e) => e.kind !== 'note'));
</script>

<div class="ack" data-own-keys>
  <div class="buttons">
    <button type="button" onclick={() => press('ack-a')}><Icon name="check" /> Operator A acknowledges</button>
    <button type="button" onclick={() => press('ack-b')}><Icon name="check" /> Operator B acknowledges</button>
    <button
      type="button"
      class="quiet"
      onclick={() => {
        game = start();
        announcement = 'Reset.';
      }}
    >
      <Icon name="reset" /> Reset
    </button>
  </div>
  <p class="state">
    <code>{names.warning}</code> is <strong>{game.warning.status}</strong>{#if game.warning.acknowledgedBy}, by {game
        .warning.acknowledgedBy} at {game.warning.acknowledgedAt}{/if}.
  </p>
  <p class="sr-only" aria-live="polite">{announcement}</p>
  <ol class="log">
    {#each entries as e (e.seq)}
      <li class={e.kind} in:fly={{ y: -6, duration: dur }}>
        {#if e.kind === 'event'}
          <strong>{e.event.at} {e.event.type}</strong> <span>{e.event.summary}</span>
        {:else if e.kind === 'rejection'}
          <strong><Icon name="ban" /> {e.at} Bounced</strong> <span>{e.message}</span>
        {/if}
      </li>
    {/each}
  </ol>
</div>

<style>
  .ack {
    display: grid;
    gap: 0.6em;
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4em;
  }
  button {
    display: inline-flex;
    gap: 0.35em;
    align-items: center;
    padding: 0.4em 0.9em;
    border-radius: 0.5em;
    border: 2px solid var(--color-ctx-safety-border);
    background: var(--color-sticky-command);
    color: var(--color-ink);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  button.quiet {
    background: var(--color-surface);
    border-color: var(--color-line-strong);
  }
  .state {
    margin: 0;
  }
  code {
    font-family: var(--font-mono);
  }
  .log {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.35em;
  }
  li {
    display: grid;
    gap: 0.1em;
    padding: 0.35em 0.6em;
    border-radius: var(--radius-sticky);
    font-size: 0.9em;
  }
  li.event {
    background: var(--color-sticky-event);
    color: var(--color-sticky-ink);
  }
  li.rejection {
    border: 2px dashed var(--color-bounce);
    color: var(--color-bounce);
  }
  li strong {
    display: inline-flex;
    gap: 0.3em;
    align-items: center;
  }
</style>

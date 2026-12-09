<script lang="ts">
  import Icon from './Icon.svelte';

  let {
    name,
    family,
    icon,
    size = 'md',
  }: { name: string; family: string; icon: string; size?: 'sm' | 'md' | 'lg' } = $props();
</script>

<span class="ctx is-{size}" data-family={family}><Icon name={icon} /> <span>{name}</span></span>

<style>
  .ctx {
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
    padding: 0.08em 0.55em 0.08em 0.4em;
    border: var(--border-w) solid var(--fam-border);
    border-left-width: 0.4em;
    border-radius: 0.45em;
    background: var(--fam-surface);
    color: var(--fam-ink);
    font-weight: 650;
    line-height: 1.35;
    white-space: nowrap;
  }
  .is-sm {
    font-size: 0.85em;
  }
  .is-lg {
    font-size: 1.15em;
  }
</style>

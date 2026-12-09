<script lang="ts">
  import { iconSvg } from './icons';

  let { name, size = '1.2em' }: { name: string; size?: string } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -- markup comes from our own SVG files, never from users -->
<span class="icon">{@html iconSvg(name, size)}</span>

<style>
  .icon {
    display: inline-flex;
    flex: none;
    vertical-align: -0.18em;
  }
</style>

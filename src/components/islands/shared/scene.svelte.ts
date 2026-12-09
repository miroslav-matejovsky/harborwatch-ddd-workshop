/**
 * Bridges the framework-free scene bus (src/lib/scene.ts) into Svelte: `useScene(key)` returns a reactive
 * getter for one key, so an island follows the story's steps or the deck's fragments when they set it.
 */
import { getScene, onScene } from '@/lib/scene';

export function useScene(getKey: () => string | undefined) {
  let value = $state<string | undefined>(undefined);
  $effect(() => {
    const key = getKey();
    if (!key) return;
    value = getScene()[key];
    return onScene((s) => {
      value = s[key];
    });
  });
  return {
    get value() {
      return value;
    },
  };
}

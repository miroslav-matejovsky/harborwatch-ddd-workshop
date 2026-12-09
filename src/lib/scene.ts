/**
 * A tiny framework-free bus for "scene state" (plan step 05): the story's step engine and the deck's
 * fragments write it; islands such as the God Vessel read it. The current state lives on `window`,
 * so an island that hydrates late still sees it, and separate bundles share one state.
 */

export type SceneState = Record<string, string>;

const EVENT = 'hw:scene';

declare global {
  interface Window {
    __hwScene?: SceneState;
  }
}

export function getScene(): SceneState {
  return typeof window === 'undefined' ? {} : (window.__hwScene ?? {});
}

/** Replace the whole scene state (a full state per step keeps going backwards correct). */
export function setScene(state: SceneState): void {
  if (typeof window === 'undefined') return;
  const prev = window.__hwScene ?? {};
  const same =
    Object.keys(prev).length === Object.keys(state).length && Object.entries(state).every(([k, v]) => prev[k] === v);
  if (same) return;
  window.__hwScene = { ...state };
  window.dispatchEvent(new CustomEvent<SceneState>(EVENT, { detail: window.__hwScene }));
}

export function onScene(listener: (state: SceneState) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => listener((e as CustomEvent<SceneState>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

/** Parse a `data-scene` attribute (`godVessel:broken; lens:tracking`). */
export function parseSceneAttr(value: string | null | undefined): SceneState {
  const state: SceneState = {};
  if (!value) return state;
  for (const part of value.split(';')) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k) state[k] = v;
  }
  return state;
}

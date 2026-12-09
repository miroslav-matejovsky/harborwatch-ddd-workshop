# 05: Spike: Step Engine and the God Vessel

**Goal:** prove the scrollytelling mechanism (with stepper mode) and the riskiest visual, the God Vessel card breaking apart into context cards ([evaluation/03](../evaluation/03-narrative-and-session-plan.md#opening-hook)). The step engine is shared by `/story` and `/event-storming`.

**Depends on:** 03 · **Milestone:** M1 De-risk · **Timebox:** 3 days

---

## Part 1: Step engine (`src/lib/steps/`)

Requirements:
- Sticky graphic with text steps scrolling past; the active step drives the graphic.
- **Stepper mode:** arrow keys, PageDown/PageUp or a clicker move exactly one step and scroll it into view, so the presenter can drive the story like a deck.
- Each step has its own URL hash; loading a hash jumps to that step with the graphic in the right state (not animated through every earlier step).
- Steps can go **backwards** cleanly: the graphic state is a function of the step index, not a sequence of side effects.
- Robust to resizing and to 1280×720 projector resolution.
- Reduced motion: the graphic jumps to each step's final frame.
- Without JavaScript, the story reads as a linear article with static figures.

Tasks:
- [x] Build a small IntersectionObserver-based engine (custom). Compare with Scrollama 3 only if the custom one gets fiddly. *(custom, but scroll-position based rather than IntersectionObserver: on scroll (rAF-throttled) the active step is the last one whose top has crossed a reading line (55% of the viewport), via the pure `activeFromTops`. Simpler to reason about than observer thresholds, and correct when jumping or resizing)*
- [x] Model state as `stepId → sceneState` (pure data), so the same mapping works for scrolling, stepper mode and hash loads. *(each step's `scene` holds only what changes; `sceneAt` merges them, so hash loads and stepping backwards land on the same state)*
- [x] Expose the active step to Svelte islands through a shared `.svelte.ts` rune module (the scene and the event rail both listen). *(through a framework-free scene bus (`src/lib/scene.ts`, `window.__hwScene`), bridged into Svelte by `useScene` in `islands/shared/scene.svelte.ts`. The deck's fragments write to the same bus, which a rune module alone couldn't serve)*
- [x] Unit-test the engine's state logic (hash parsing, next/previous, boundaries). *(`src/lib/steps/engine.test.ts`, `src/lib/scene.test.ts`)*
- [ ] Prototype page `/dev/playground/steps` with five dummy steps. *(skipped: went straight to the real `/story`, which is covered by `tests/e2e/story.spec.ts`)*

## Part 2: God Vessel prototype

Requirements:
- One big `Vessel` card with about 35 fields from every context.
- On the next step it breaks apart: fields regroup into 6–7 context cards (Registered Vessel, Track T-204, Monitored Vessel, Visual Subject, Communication Party, Incident Participant…) that fly to their positions.
- Must look good on a projector, read clearly, and reverse when stepping back.

Tasks:
- [x] Try Svelte `crossfade` / `animate:flip` first (fields keep a stable key and move between containers). *(enough on its own)*
- [x] If that's not enough, try the Web Animations API with a hand-written FLIP helper, then GSAP Flip as the last resort. *(not needed)*
- [x] Reduced-motion version: two static frames (before / after) with a clear visual link (for example, matching field highlights). *(no movement; the cards swap instantly, and every field keeps its context color and name in both frames)*
- [x] Use dummy field data; real data comes from the contexts collection in 08. *(skipped dummy data: the island reads the contexts collection directly (`godVesselContexts` in `interactive/islandData.ts`))*
- [x] Prototype page `/dev/playground/god-vessel`, also driven by the step engine from Part 1. *(on `/dev/playground/islands`; in production it's driven by the story prologue (scene key `godVessel`) and by a deck fragment)*

---

## Check
- [ ] Chromium, Firefox and WebKit via Playwright; a real browser at 1280×720 and 1920×1080. *(Chromium only locally (Firefox and WebKit system libraries aren't installed here); CI runs all three with `ALL_BROWSERS=1`. Checked at 1280×720, 1440×900, 1600×900 and 390×844)*
- [x] JS size of the prototype pages. *(the God Vessel island is part of the ~46 KiB gzip measured for `/deck` (see 04))*
- [ ] Frame rate during the break-apart on a modest laptop (no dropped frames visible on the projector). *(needs the real presenting laptop and projector; the animation only moves transforms and opacity)*

## Output
- Decisions at the bottom of this file: custom engine vs. Scrollama; animation approach (Svelte only vs. GSAP).
- The engine moves from playground to `src/lib/steps/` as production code; the God Vessel prototype becomes the starting point for the story prologue in 13.

## Decision
**Decided 2026-12-09.**
- **Step engine: custom**, no Scrollama. The pure parts (`stepKeyAction`, `applyAction`, `parseHash`, `sceneAt`, `activeFromTops`) are in `src/lib/steps/engine.ts`; the DOM controllers are `src/lib/story/controller.ts` and `src/lib/event-storming/board.ts`. Stepper mode: `S`, the header button or `?stepper=1`.
- **Animation: Svelte only** (`crossfade` + `animate:flip`, `prefersReducedMotion` from `svelte/motion`) for the God Vessel and the lens switcher; plain CSS transitions for the harbor map, the story rail and the Event Storming board. No GSAP.
- **Scene bus:** steps and deck fragments write `key → value` pairs to one framework-free bus; islands subscribe to the keys they care about. This lets the same island run in the story, the deck and a reference page.

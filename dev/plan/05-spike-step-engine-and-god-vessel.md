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
- [ ] Build a small IntersectionObserver-based engine (custom). Compare with Scrollama 3 only if the custom one gets fiddly.
- [ ] Model state as `stepId → sceneState` (pure data), so the same mapping works for scrolling, stepper mode and hash loads.
- [ ] Expose the active step to Svelte islands through a shared `.svelte.ts` rune module (the scene and the event rail both listen).
- [ ] Unit-test the engine's state logic (hash parsing, next/previous, boundaries).
- [ ] Prototype page `/dev/playground/steps` with five dummy steps.

## Part 2: God Vessel prototype

Requirements:
- One big `Vessel` card with about 35 fields from every context.
- On the next step it breaks apart: fields regroup into 6–7 context cards (Registered Vessel, Track T-204, Monitored Vessel, Visual Subject, Communication Party, Incident Participant…) that fly to their positions.
- Must look good on a projector, read clearly, and reverse when stepping back.

Tasks:
- [ ] Try Svelte `crossfade` / `animate:flip` first (fields keep a stable key and move between containers).
- [ ] If that's not enough, try the Web Animations API with a hand-written FLIP helper, then GSAP Flip as the last resort.
- [ ] Reduced-motion version: two static frames (before / after) with a clear visual link (for example, matching field highlights).
- [ ] Use dummy field data; real data comes from the contexts collection in 08.
- [ ] Prototype page `/dev/playground/god-vessel`, also driven by the step engine from Part 1.

---

## Check
- [ ] Chromium, Firefox and WebKit via Playwright; a real browser at 1280×720 and 1920×1080.
- [ ] JS size of the prototype pages.
- [ ] Frame rate during the break-apart on a modest laptop (no dropped frames visible on the projector).

## Output
- Decisions at the bottom of this file: custom engine vs. Scrollama; animation approach (Svelte only vs. GSAP).
- The engine moves from playground to `src/lib/steps/` as production code; the God Vessel prototype becomes the starting point for the story prologue in 13.

## Decision
_(fill in after the spike)_

# 11: Interactive Islands

**Goal:** build each interactive piece once, as a Svelte island fed by content data, so the deck, the story and the reference pages reuse it.

**Depends on:** 05, 06, 08, 09 · **Milestone:** M3 Session MVP

---

## Shared rules for every island
- Props are serializable content data passed from Astro; no fetching, no global data imports.
- `presenter` prop for **ask-before-you-click**: an action first asks the room, the next key reveals ([evaluation/30](../evaluation/30-engagement-and-discussion.md#principles)).
- Keyboard-operable with the right ARIA pattern (tabs, radio group, listbox, disclosure); visible focus.
- Reduced motion via `prefersReducedMotion`; no information carried by animation alone.
- Logic in `src/lib/` with Vitest tests; Playwright tests for interaction.
- Budget: keep each island's JS small (target ≤ 30 KB gzipped, measured in the build); flag anything bigger.
- Shared state between islands on one page through `.svelte.ts` rune modules. Add `nanostores` only if a non-Svelte script needs the state.

## MVP islands

| Island | Concept | Used in | Notes |
|---|---|---|---|
| `LensSwitcher` | Bounded contexts | Story Act IV, deck §2, `/contexts` | Northern Star in the center, one lens per context; choosing a lens shows that context's card. Tabs pattern. **Needed live.** |
| `GodVessel` | Bounded contexts | Story prologue, deck §1 | From spike 05, wired to the contexts data. **Needed live.** |
| `SameWordExplorer` | Ubiquitous language | Deck §3, `/glossary` | *observation, available, active, resolved, session, status*: each context's definition side by side |
| `WhoOwnsQuiz` | Bounded contexts | Deck §4 | 5 items (60 min) or 10 (90 min); presenter reveal per item |
| `LifecycleGame` | Aggregates | Deck §8, story Act III | From spike 06, restyled and hardened; policy toggles; event log |
| `EventTimeline` | Domain events | Deck §10, story rail, `/glossary` | Hover/focus shows emitter, consumers, content in plain words, reacting policy |
| `SameOrNew` | Entities | Deck §7, story Act II | Scenario, then discussion points; no right answer revealed |
| `RequirementReveal` | Requirement A | Deck §12 | Click a highlighted word to reveal its question and owning context (marked optional in the evaluation, but cheap and good for the 8-minute block) |

## Optional (if time allows before the session)
- `ValidityPeriodBuilder` (value objects): start, end, time zone; invalid combinations refused in business language; "Is RA-07 active at 09:14?". Logic in `src/lib/domain/validity-period.ts`.

Stretch islands (delay simulator, clickable context map, subdomain classifier, drag-to-order) are in [18](18-stretch-features.md).

---

## Tasks
- [ ] Build the MVP islands in this order: `GodVessel`, `LensSwitcher`, `LifecycleGame`, `SameWordExplorer`, `WhoOwnsQuiz`, `EventTimeline`, `SameOrNew`, `RequirementReveal`.
- [ ] Give each a styleguide/playground entry with real data.
- [ ] Test each inside a deck slide (with the deck engine) and, where used, inside a story step.

## Done when
- Each MVP island works by keyboard in the deck and in its other homes, passes axe, has a reduced-motion version, and stays within the JS budget.

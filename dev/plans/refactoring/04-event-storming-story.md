---
title: "04 - Dedicated Event Storming scrollytelling story"
dependencies: ["02", "03"]
effort: "M"
complexity: "medium"
---

## Objective

Create a dedicated ~10-minute scrollytelling story for Event Storming at
`/event-storming/story/` using the shared Port Vellmar 09:14 Northern Star scenario,
driven by `initStoryShell` (Step 02) and syncing a sticky `<Board compact />` view via
`applyBoardState` (Step 03), with full unit integrity, accessibility, no-JS, and E2E
coverage.

## Target Artifacts

- Create:
  - `src/pages/event-storming/story.astro`
  - `src/content/event-storming/story/00-prologue.mdx`
  - `src/content/event-storming/story/01-act-1.mdx`
  - `src/content/event-storming/story/02-act-2.mdx`
  - `src/content/event-storming/story/03-act-3.mdx`
  - `src/content/event-storming/story/04-act-4.mdx`
  - `src/content/event-storming/story/05-act-5.mdx`
  - `src/content/event-storming/story/06-epilogue.mdx`
- Modify:
  - `src/content.config.ts`
  - `src/components/event-storming/Board.astro`
  - `src/components/story/Step.astro`
  - `src/lib/content/links.ts`
  - `src/lib/approaches.ts`
  - `src/pages/event-storming/index.astro`
  - `src/pages/index.astro`
  - `tests/unit/integrity.test.ts`
  - `tests/e2e/helpers.ts`
  - `tests/e2e/routes.spec.ts`
  - `tests/e2e/a11y.spec.ts`
  - `tests/e2e/budget.spec.ts`
  - `tests/e2e/story.spec.ts`

## Implementation Tasks

1. **Write failing unit and E2E tests for the Event Storming story (TDD):**
   - Extend `tests/unit/integrity.test.ts`:
     - Load `mdx('event-storming/story')` and assert `esStoryStepIds.length >= 15` and every
       step ID is unique.
     - Include `event-storming/story` MDX files in `allMdx` so `<Id>`, `<Ev>`, `<Cmd>` ref
       validation and content lint rules (no gendered pronouns, no implementation jargon,
       no real ports/vessels) run on every story act automatically.
   - Extend `tests/e2e/story.spec.ts` with two new tests for `event-storming/story/`:
     - Hash load (`event-storming/story/#es-act-2-timeline`) activates `#es-act-2-timeline`
       and sets `[data-board]` attribute `data-board-step="2"` without `data-ddd-lens`.
     - Stepper mode (`event-storming/story/?stepper=1#es-act-4-disruptions`) activates
       `data-disruption` on `[data-board]` and steps forward/backward with `PageDown` and
       `PageUp`.
2. **Add `eventStormingStory` collection and extend `Step.astro` and `Board.astro`:**
   - In `src/content.config.ts`, register `eventStormingStory`:
     ```ts
     const eventStormingStory = defineCollection({
       loader: glob({ pattern: '*.mdx', base: './src/content/event-storming/story' }),
       schema: z.object({
         order: z.number(),
         act: z.string(),
         title: z.string(),
       }),
     });
     ```
     Export `eventStormingStory` in `collections`.
   - In `src/components/story/Step.astro`, add optional props `linkLabel?: string` and
     `linkHref?: string` so Event Storming story steps can link directly to a matching board
     step or hot-spot anchor (for example `/event-storming/board/#board-step-4`) without
     depending on the DDD `concepts` collection.
   - In `src/components/event-storming/Board.astro`, add optional prop `compact?: boolean`
     (default `false`). When `compact` is `true`, hide `.board-tools` (the story drives the
     board state) and apply a `.is-compact` class that fits the board width neatly inside
     `.story-scene` (`max-height: calc(100vh - 9rem)` and scaled `--cell-w` / `zoom`).
3. **Register `/event-storming/story` route and navigation links:**
   - Add `'/event-storming/story'` to `Route` in `src/lib/content/links.ts`.
   - Update `event-storming` `navItems` in `src/lib/approaches.ts` to:
     `Overview` (`/event-storming`), `Story` (`/event-storming/story`), `Board`
     (`/event-storming/board`).
   - Add primary `"Read the story"` CTA linking to `routeUrl('/event-storming/story')` on
     `src/pages/event-storming/index.astro` and on the Event Storming card in
     `src/pages/index.astro`.
4. **Author the 7 Event Storming story MDX acts (plain PO language, no jargon):**
   All MDX files use neutral `<Ev>` (passed via `NeutralEventName`), `<Cmd>`, `<Id>`,
   `<Step>`, and `<Figure>`, keeping IDs prefixed with `es-`:
   - `00-prologue.mdx` (`order: 0, act: 'prologue', title: 'Four people, one messy kickoff'`):
     - `es-prologue-1`: HarborWatch 09:14 moment (`<Id ref="northern-star" />` enters
       `<Id ref="ra-07" />`). PO, Maritime Traffic Operator, developer, and QA all describe
       different things when asked "what happens next?".
     - `es-prologue-2`: Why writing another ticket hides assumptions. Put a strip of paper
       on the wall and pick up an orange sticky.
   - `01-act-1.mdx` (`order: 1, act: 'I', title: 'Facts first, no order yet'`):
     - `es-act-1-events` (`scene="boardStep: 1; disruption: off; dddLens: off"`): Chaotic
       exploration. Everyone writes past-tense business facts (`<Ev id="NavigationWarningRaised" />`,
       `<Ev id="IncidentOpened" />`, `<Ev id="VisualObservationRecorded" />`).
     - `es-act-1-past-tense`: Why past tense forces concrete facts instead of vague wishes;
       `linkLabel="Board step 1"` -> `/event-storming/board/#board-step-1`.
   - `02-act-2.mdx` (`order: 2, act: 'II', title: 'The timeline reveals the gaps'`):
     - `es-act-2-timeline` (`scene="boardStep: 2"`): Ordering 07:30 `<Ev id="RestrictedAreaPublished" />`
       to 09:50 `<Ev id="IncidentClosed" />`.
     - `es-act-2-pivotal`: Spotting pivotal moments and the 09:31 warning-resolved vs. 09:50
       incident-closed gap; `linkLabel="Board step 2"` -> `/event-storming/board/#board-step-2`.
   - `03-act-3.mdx` (`order: 3, act: 'III', title: 'Triggers, people, and rules'`):
     - `es-act-3-commands` (`scene="boardStep: 3"`): Blue commands (`<Cmd id="AcknowledgeNavigationWarning" />`,
       `<Cmd id="OpenIncident" />`), yellow actors, and the green operator read model.
     - `es-act-3-policies` (`scene="boardStep: 4"`): Lilac "whenever... then..." policies
       explaining events that have no human command in front of them;
       `linkLabel="Board step 4"` -> `/event-storming/board/#board-step-4`.
   - `04-act-4.mdx` (`order: 4, act: 'IV', title: 'When reality interrupts'`):
     - `es-act-4-externals` (`scene="boardStep: 5"`): Pink external systems (`<Id ref="cs-03" />`,
       `<Id ref="cam-e2" />`, radio endpoint) that fail or lag.
     - `es-act-4-disruptions` (`scene="boardStep: 5; disruption: on"`): Switching on
       unhappy paths (`<Ev id="TrackLost" />`, `<Ev id="DeviceFaultDetected" />`,
       `<Ev id="AreaRestrictionExpired" />`).
   - `05-act-5.mdx` (`order: 5, act: 'V', title: 'Gold for Product Owners: hot spots'`):
     - `es-act-5-hotspots` (`scene="boardStep: 6; disruption: on"`): Turning heated debates
       into pink hot spots ("Approaching or entering?", "Unidentified track?", "Area expires
       while vessel is inside?").
     - `es-act-5-decisions`: Why the hot-spot list is a PO decision backlog with named
       owners; `linkLabel="All 19 hot spots"` -> `/event-storming/board/#hotspots`.
   - `06-epilogue.mdx` (`order: 6, act: 'epilogue', title: 'One wall, multiple ways forward'`):
     - `es-epilogue-ddd-lens` (`scene="boardStep: 7; disruption: off; dddLens: on"`): Shows
       how the DDD lens overlays Aggregates and Candidate Bounded Contexts onto this exact
       wall (linking to `/ddd/`).
     - `es-epilogue-next` (`scene="boardStep: 7; disruption: off; dddLens: off"`, `wide`):
       Shows that the same wall also feeds backlog refinement or other modeling methods,
       with CTA buttons to `/event-storming/board/` and `/ddd/`.
5. **Create `src/pages/event-storming/story.astro`:**
   - Use `ReferenceLayout` (`approach="event-storming"`, `current="/event-storming/story"`,
     `wide`, story keyboard shortcuts `[S, ArrowRight/Space/PageDown, ArrowLeft/PageUp]`).
   - Import `@/styles/story.css`, `Board.astro`, `NeutralEventName.astro`,
     `contentComponents`, `storyComponents`.
   - Render prologue, main `.story-scroller` with sticky `<aside class="story-scene">` holding
     `<Board compact />` plus a compact active-step badge (`data-es-story-badge`), and
     epilogue.
   - `<script>` initializes `initStoryShell(root, { onScene, announce })`:
     - Parses `boardStep` (default `1`), `disruption` (`'on'` -> `true`), and `dddLens`
       (`'on'` -> `true`) from `scene`.
     - Calls `applyBoardState(board, items, { step, disruption, dddLens }, forward)` from
       `@/lib/event-storming/board`.
     - Updates `[data-es-story-badge]` with current board layer label and auto-fits board
       width inside the sticky container on load and `resize`.
6. **Update E2E test rosters and budgets:**
   - Add `'event-storming/story/'` to `tests/e2e/helpers.ts`, `tests/e2e/a11y.spec.ts`,
     `tests/e2e/routes.spec.ts` (including disclaimer check and no-JS check verifying all
     acts and static board at `data-board-step="7"` are visible), and `tests/e2e/budget.spec.ts`
     (script-only list, `<= 10 KiB gz`, zero Svelte runtime).

## Technical Details

### Scene Attribute Grammar on Event Storming Story `<Step>`
- `scene="boardStep: <1..7>; disruption: <on|off>; dddLens: <on|off>"`
- Because `sceneAt()` in `src/lib/steps/engine.ts` merges cumulative scene objects from step
  0 to the active step, jumping directly to `#es-act-5-hotspots` or scrolling backwards
  produces the exact deterministic board state.

### Sticky Board Auto-Fit Inside `.story-scene`
- Compute `const scale = Math.min(1, scroll.clientWidth / board.scrollWidth);` and set
  `board.style.setProperty('--fit', String(scale))` on init and window `resize` so the
  entire timeline width stays scannable beside the narrative without requiring constant
  horizontal scrolling.

## Verification

```sh
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

## Acceptance Criteria

1. `pnpm verify` exits with code 0.
2. `dist/event-storming/story/index.html` builds with `<= 10 KiB` gzipped JS and zero
   Svelte runtime (`tests/e2e/budget.spec.ts`).
3. Loading `/event-storming/story/#es-act-2-timeline` activates `#es-act-2-timeline`, sets
   `[data-board]` `data-board-step="2"`, and leaves `data-ddd-lens` unset.
4. Loading `/event-storming/story/#es-epilogue-ddd-lens` sets `data-board-step="7"` and
   `data-ddd-lens=""` on `[data-board]`.
5. Stepper mode (`?stepper=1` and `S` key) advances and rewinds steps with `PageDown` and
   `PageUp`.
6. With JavaScript disabled, `/event-storming/story/` renders all 7 acts and the static
   board (`data-board-step="7"`).
7. `tests/unit/integrity.test.ts` passes all ref checks and content lint rules (no gendered
   pronouns, no implementation jargon, fictional-only) on `src/content/event-storming/story/`.

## Non-Goals

- Creating the Event Storming Slide Deck and Presenter view (Step 05).
- Moving existing DDD files inside `src/content/` (Step 06).

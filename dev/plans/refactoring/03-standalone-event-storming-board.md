---
title: "03 - Standalone Event Storming overview and decoupled board"
dependencies: ["01", "02"]
effort: "M"
complexity: "medium"
---

## Objective

Extract Event Storming into a standalone, methodology-neutral approach with an overview at
`/event-storming/` and a decoupled interactive board at `/event-storming/board/`: hide DDD
context labels and tactical Aggregates during the core 6-step discovery walk, place DDD
Aggregates and Candidate Bounded Contexts behind an explicit opt-in "Show DDD lens" toggle
at Step 7, neutralize inline `<Ev>` pills inside Event Storming, and clearly label DDD
cross-links on hot spots.

## Target Artifacts

- Create:
  - `src/pages/event-storming/index.astro`
  - `src/pages/event-storming/board.astro` (moved and adapted from `src/pages/event-storming.astro`)
  - `src/components/event-storming/NeutralEventName.astro`
  - `src/content/event-storming/05-externals.mdx`
  - `src/content/event-storming/06-hotspots.mdx`
  - `src/content/event-storming/07-lenses.mdx`
- Remove (replaced by new files above):
  - `src/pages/event-storming.astro`
  - `src/content/event-storming/05-aggregates.mdx`
  - `src/content/event-storming/06-externals.mdx`
  - `src/content/event-storming/07-hotspots.mdx`
  - `src/content/event-storming/08-boundaries.mdx`
- Modify:
  - `src/content.config.ts`
  - `src/content/data/board.yaml`
  - `src/content/event-storming/90-workshop.mdx`
  - `src/components/content/EventName.astro`
  - `src/components/stickies/EventStormingLegend.astro`
  - `src/components/event-storming/Board.astro`
  - `src/lib/event-storming/board.ts`
  - `src/lib/approaches.ts`
  - `src/lib/content/links.ts`
  - `src/lib/content/links.test.ts`
  - `src/content/story/07-epilogue.mdx`
  - `src/content/deck/13-close.mdx`
  - `src/pages/ddd/cheat-sheet.astro`
  - `src/content/data/faq.yaml`
  - `tests/unit/integrity.test.ts`
  - `tests/e2e/helpers.ts`
  - `tests/e2e/routes.spec.ts`
  - `tests/e2e/links.spec.ts`
  - `tests/e2e/a11y.spec.ts`
  - `tests/e2e/budget.spec.ts`
  - `tests/e2e/reference.spec.ts`

## Implementation Tasks

1. **Write failing tests for decoupled board behavior and new routes (TDD):**
   - Update `src/lib/content/links.test.ts` so `hotspotUrl(7)` expects
     `${base}/event-storming/board/#hotspot-7`.
   - Update `tests/e2e/reference.spec.ts`:
     - Navigate to `event-storming/board/`.
     - Assert Step 1 orange event stickies do NOT show visible DDD context `.sub` text by
       default (`:not([data-ddd-lens])`).
     - Assert aggregate and boundary items are hidden by default (`is-ddd-lens`).
     - Assert checking `"Show DDD lens"` sets `[data-ddd-lens]` on `[data-board]` and makes
       aggregates, boundaries, and event context labels visible; unchecking hides them again.
     - Assert steps 1 through 7 build forwards and backwards and `#board-step-5` / `#hotspot-7`
       hash loads land on Step 5 (externals) and Step 7 (all core steps visible).
2. **Update routes and approach registry:**
   - Add `'/event-storming/board'` to `Route` in `src/lib/content/links.ts`.
   - Update `hotspotUrl(number)` in `src/lib/content/links.ts` to
     `hashed('/event-storming/board', 'hotspot-' + number)`.
   - Update `event-storming` entry in `src/lib/approaches.ts` so `navItems` lists:
     `{ route: '/event-storming', label: 'Overview' }` and
     `{ route: '/event-storming/board', label: 'Board' }`.
3. **Neutralize inline `<Ev>` and legend components (backwards-compatible defaults):**
   - In `src/components/content/EventName.astro`, add optional prop `neutral?: boolean`
     (default `false`). When `neutral` is `true`, omit `data-family` and set
     `title={event.data.happened}` without appending `(${ctx.data.name})`.
   - Create `src/components/event-storming/NeutralEventName.astro` forwarding
     `<EventName {...Astro.props} neutral />`.
   - In `src/components/stickies/EventStormingLegend.astro`, add optional prop
     `mode?: 'neutral' | 'all'` (default `'all'` so `src/dev-pages/styleguide.astro` stays
     unchanged). When `mode === 'neutral'`, render the 7 core sticky kinds under `Core
     stickies` and render `Aggregate` separately under a small `Optional DDD lens` group.
4. **Decouple `board.yaml`, `content.config.ts`, and Event Storming step MDX (Option ES-1):**
   - In `src/content.config.ts`, update `board` schema:
     - `step: z.number().min(1).max(7)`
     - `lens: z.enum(['core', 'ddd']).default('core')`
   - In `src/content/data/board.yaml`:
     - Keep steps 1-4 unchanged (`event`, `command`, `actor`, `read-model`, `policy`).
     - Move `external` items from `step: 6` to `step: 5`.
     - Move `hotspot` items (including disruption hot spots) from `step: 7` to `step: 6`.
     - Mark all 8 `aggregate` items and all 10 `boundary` items with `step: 7, lens: ddd`.
   - Update `src/content/event-storming/` step files:
     - Keep `01-events.mdx` (order 1), `02-timeline.mdx` (order 2), `03-commands.mdx`
       (order 3), `04-policies.mdx` (order 4) intact.
     - Replace old `05-aggregates.mdx`..`08-boundaries.mdx` with:
       - `05-externals.mdx` (order 5: "What comes from outside?" - content of old 06).
       - `06-hotspots.mdx` (order 6: "Mark the questions" - content of old 07).
       - `07-lenses.mdx` (order 7: "From wall to model: methodology lenses" - explains that
         core Event Storming ends at Step 6, and toggling **"Show DDD lens"** above overlays
         DDD Aggregates and Candidate Bounded Contexts while other methodologies read the
         same timeline for goals, flows, or backlog slices).
     - Update `90-workshop.mdx`: remove "Section 16" wording and list methodology-neutral
       takeaways (event timeline, hot-spot decision backlog, shared vocabulary updates, and
       inputs for DDD boundaries or other modeling/slicing methods).
5. **Update `Board.astro` and `src/lib/event-storming/board.ts`:**
   - In `src/components/event-storming/Board.astro`:
     - Add checkbox toggle inside `.board-tools`:
       `<label class="switch"><input type="checkbox" data-ddd-lens-toggle /> Show DDD lens (aggregates and candidate boundaries)</label>`.
     - Add `is-ddd-lens` class to items where `s.lens === 'ddd'` and `class="ddd-lane"` to
       the `Aggregates` lane label (`row: 4`, text `Aggregates (DDD)`).
     - Default `data-board-step="7"` for static no-JS display.
     - Add CSS rules:
       - `.board:not([data-ddd-lens]) .is-ddd-lens { display: none; }`
       - `.board:not([data-ddd-lens]) .ddd-lane { display: none; }`
       - `.board:not([data-ddd-lens]) .kind-event :global(.sub) { display: none; }`
       - `.board:not([data-ddd-lens]) .kind-event :global(.is-event) { border-left-color: transparent; }`
   - In `src/lib/event-storming/board.ts`:
     - Export `BoardState` (`{ step: number; disruption?: boolean; dddLens?: boolean }`) and
       `applyBoardState(board: HTMLElement, items: HTMLElement[], state: BoardState, forward = false): number`
       so Step 04 can reuse the exact same DOM state updater.
     - Derive `const maxStep = steps.length;` dynamically instead of hardcoding `8` (update
       regex `/^#board-step-(\d+)$/` clamped to `1..maxStep`).
     - Wire `[data-ddd-lens-toggle]` change handler to toggle `data-ddd-lens` on `board` and
       announce state in `[data-board-live]`.
     - Call `applyBoardState` inside `initBoard`.
6. **Create `/event-storming/` overview and `/event-storming/board/` pages:**
   - Create `src/pages/event-storming/index.astro` (`approach="event-storming"`,
     `current="/event-storming"`):
     - Hero introducing Event Storming as a standalone discovery technique on the HarborWatch
       09:14 scenario, with primary CTA to `/event-storming/board/` and `<EventStormingLegend mode="neutral" compact />`.
     - "Why Product Owners use Event Storming" and "What you get out of one wall" sections.
     - "Where Event Storming leads next" section linking to `/ddd/` (and noting other
       methods).
   - Move `src/pages/event-storming.astro` to `src/pages/event-storming/board.astro`:
     - Set `approach="event-storming"` and `current="/event-storming/board"`.
     - Filter `steps = rendered.filter((r) => r.entry.data.order <= 7)` and `after = ... > 7`.
     - Pass `{ ...contentComponents, Ev: NeutralEventName }` to MDX `<Content />`.
     - Pass `<EventStormingLegend mode="neutral" />`.
     - Update page intro to methodology-neutral wording (remove the "eight steps" business-doc section reference).
     - On each hot spot item, prefix DDD concept/glossary links with a subtle label
       `<span class="cross-label">In DDD:</span>` so cross-approach links are explicit.
7. **Update DDD cross-links and verification tests:**
   - Update `src/content/story/07-epilogue.mdx:43` and `src/content/deck/13-close.mdx:33` to
     link to `routeUrl('/event-storming/board')` (or `routeUrl('/event-storming')` on
     `13-close.mdx`).
   - Update `src/pages/ddd/cheat-sheet.astro:78` and `src/content/data/faq.yaml:55` wording
     from "Event Storming page" to "Event Storming section" / "Event Storming workshop".
   - Update `tests/e2e/helpers.ts`, `a11y.spec.ts`, `routes.spec.ts`, `links.spec.ts`,
     `budget.spec.ts` (`'event-storming/index.html'` <= 5 KiB static,
     `'event-storming/board/index.html'` <= 10 KiB script-only).
   - Update `tests/unit/integrity.test.ts` if needed to assert all `board.yaml` steps are in
     `1..7` and every `lens: ddd` boundary references a valid context.

## Technical Details

### Board Step Mapping (`src/content/data/board.yaml`)
- Step 1: 17 happy-path events (scattered; `lens: core`)
- Step 2: 17 happy-path events (timeline ordered) + 7 disruption events (`disruption: true`)
- Step 3: 8 commands + 6 actors + 1 read model (`lens: core`)
- Step 4: 6 policies (`lens: core`)
- Step 5: 4 external systems (`lens: core`)
- Step 6: 16 happy-path hot spots + 3 disruption hot spots (`lens: core`)
- Step 7: 8 aggregates + 10 candidate context boundaries (`lens: ddd`, hidden unless
  `[data-ddd-lens]` is set on `[data-board]`)

## Verification

```sh
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
DEV_ROUTES=1 pnpm build
pnpm test:e2e tests/e2e/a11y.spec.ts
```

## Acceptance Criteria

1. `pnpm verify` exits with code 0, and `DEV_ROUTES=1 pnpm build` + styleguide axe test exit
   with code 0.
2. On `/event-storming/board/` at initial load (Step 1), orange event stickies display no
   visible DDD context `.sub` text and no visible context-family border, and zero
   `.is-ddd-lens` items are visible.
3. Checking `"Show DDD lens"` on `/event-storming/board/` sets `[data-ddd-lens]` and makes
   aggregate and boundary items visible; unchecking removes `[data-ddd-lens]` and hides them.
4. Steps 1 through 7 step forwards and backwards via buttons, keyboard, scroll, and hash
   URLs (`#board-step-5`, `#hotspot-7`).
5. `/event-storming/` loads with `<= 5 KiB` gzipped JS (no Svelte runtime) and
   `/event-storming/board/` loads with `<= 10 KiB` gzipped JS (no Svelte runtime).
6. All hot-spot links in `dist/event-storming/board/index.html` resolve cleanly in
   `tests/e2e/links.spec.ts` and render with explicit `"In DDD:"` framing.

## Non-Goals

- Creating the Event Storming narrative Story page (Step 04).
- Creating the Event Storming Slide Deck and Presenter view (Step 05).
- Adding `neutral` props to `EventWall.astro` or `CommandEventPolicy.astro` (added in Step 05
  where the Event Storming Deck uses them).
- Moving files inside `src/content/` (Step 06).

---
title: "01 - Contracts, Portal Integration, and Overview Page"
dependencies: []
effort: "M"
complexity: "low"
---

## Objective

Define the Use-Case 2.0 TypeScript contracts and overview content schema, register `use-case-2` as
a third peer approach ordered `Event Storming` -> `Use-Case 2.0` -> `Domain-Driven Design`, update
the home page (`/`) and `/404`, and ship the working `/use-case-2/` Overview page so the outermost
entry point is live, tested, and reachable from `SiteHeader`.

## Target Artifacts

- Create `src/lib/use-case-2/types.ts` (shared TypeScript contracts for actors, use cases, flows,
  slices, increments, and explorer/story states)
- Create `src/content/use-case-2/data/comparisons.yaml` (6 principles, 8 hub spokes, 4-row
  terminology translation table, User Stories vs. Use-Case 2.0 traits and 2x2 fit matrix, and
  Use-Case 1.0 vs. 2.0 myth-busting rows)
- Create `src/pages/use-case-2/index.astro` (Overview page)
- Modify `src/content.config.ts` (register `useCaseComparisons` collection)
- Modify `src/lib/content/links.ts` (add `'/use-case-2'` to `Route`)
- Modify `src/lib/approaches.ts` (add `'use-case-2'` to `ApproachId`, `'layers'` to
  `ApproachIcon`, insert Use-Case 2.0 entry between `event-storming` and `ddd`)
- Modify `src/lib/approaches.test.ts` (test 3 approaches and exact display order)
- Modify `src/pages/index.astro` (update hero actions for 3 approaches, verify 3-card grid
  layout, update `connect-note` for 3 peer approaches)
- Modify `src/pages/404.astro` (add `Use-Case 2.0` recovery button)
- Modify `tests/unit/integrity.test.ts` (include `use-case-2/data` in YAML unique-ID and content
  lint checks)
- Modify `tests/e2e/helpers.ts`, `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`,
  `tests/e2e/budget.spec.ts` (add `use-case-2/` route coverage)

## Implementation Tasks

1. **Write failing unit tests first (TDD)**:
   - Update `src/lib/approaches.test.ts` to assert that `APPROACHES` contains `'event-storming'`,
     `'use-case-2'`, and `'ddd'` in that exact order, and that `getApproach('use-case-2')` returns
     `baseRoute: '/use-case-2'` and `shortName: 'Use-Case 2.0'`.
   - Run `pnpm test` and confirm the new test fails.
2. **Define shared contracts**:
   - Create `src/lib/use-case-2/types.ts` with exported TypeScript types (`UseCaseState`,
     `SliceState`, `ActorKind`, `FlowKind`, `MoSCoWPriority`, `ExplorerView`, `StorySceneId`).
   - Add `'/use-case-2'` to `Route` in `src/lib/content/links.ts`.
3. **Register the approach**:
   - Update `src/lib/approaches.ts`: extend `ApproachId` with `'use-case-2'` and `ApproachIcon`
     with `'layers'` (already defined in `src/components/ui/Icon.astro`).
   - Insert the `use-case-2` definition between `event-storming` and `ddd` with initial
     `navItems: [{ route: '/use-case-2', label: 'Overview' }]` (later steps append their routes as
     those pages are created so there are never broken links).
4. **Create overview content collection**:
   - Write `src/content/use-case-2/data/comparisons.yaml` with validated entries consumed directly
     by `src/pages/use-case-2/index.astro` (and reused later by Step 05's Cheat Sheet).
   - Register `useCaseComparisons` in `src/content.config.ts` using a `ucData` helper mirroring
     `esData` (`yamlFile('src/content/use-case-2/data/...')`).
5. **Build the Overview page and update portal entry pages**:
   - Create `src/pages/use-case-2/index.astro` using `ReferenceLayout` (`approach="use-case-2"`,
     `current="/use-case-2"`, `wide`).
   - Update `src/pages/index.astro`:
     - Replace the 2 hardcoded hero buttons with 3 compact approach buttons (or 1 primary jump
       link to `#approaches` + secondary quick buttons) and ensure `.approach-grid` adapts cleanly
       to 3 cards (`minmax(min(100%, 20rem), 1fr)`).
     - Update `.connect-note` to explain how Event Storming, Use-Case 2.0, and DDD connect in any
       direction without prescribing a single sequence.
   - Update `src/pages/404.astro` to add `<LinkButton href={routeUrl('/use-case-2')} icon="layers">Use-Case 2.0</LinkButton>`.
6. **Extend integrity and E2E tests**:
   - Update `dataDirs` in `tests/unit/integrity.test.ts` to include `'use-case-2/data'`.
   - Add `'use-case-2/'` to `tests/e2e/helpers.ts` (`routes`), `tests/e2e/routes.spec.ts`
     (fictional disclaimer + no-JS assertion), `tests/e2e/a11y.spec.ts` (`pages`), and
     `tests/e2e/budget.spec.ts` (`staticPages`: `'use-case-2/index.html'` <= 5 KiB gz, no Svelte).

## Technical Details

### `src/lib/use-case-2/types.ts`

```ts
export type UseCaseState =
  | 'goal-established'
  | 'story-structure-understood'
  | 'simplest-story-fulfilled'
  | 'sufficient-stories-fulfilled'
  | 'all-stories-fulfilled';

export type SliceState = 'scoped' | 'prepared' | 'analyzed' | 'implemented' | 'verified';

export type ActorKind = 'human' | 'machine' | 'external';
export type FlowKind = 'basic' | 'alternative';
export type MoSCoWPriority = 'MUST' | 'SHOULD' | 'COULD' | 'WOULD';
export type ExplorerView = 'map' | 'tracer' | 'delivery';
export type DeliveryMode = 'increments' | 'kanban';
export type StorySceneId =
  | 'tickets'
  | 'big-picture'
  | 'flows'
  | 'slices'
  | 'increments'
  | 'kanban'
  | 'fit-matrix'
  | 'language-limit';
```

### `src/lib/approaches.ts` entry (inserted at index 1)

```ts
{
  id: 'use-case-2',
  name: 'Use-Case 2.0',
  shortName: 'Use-Case 2.0',
  icon: 'layers',
  baseRoute: '/use-case-2',
  tagline: 'See the big picture, deliver in thin slices',
  purpose: 'Turn user goals and edge cases into a coherent big picture and thin, testable increments.',
  bestWhen: 'A flat user-story backlog loses the big picture, error cost is high, or release slicing is unclear.',
  primaryQuestion: 'What goals must the system fulfill, and how do we slice them into testable increments?',
  startingPoint: 'Actors, user and system goals, basic and alternative flows, and vertical slices',
  poOutput: 'Big-picture use-case map, flow outlines, thin testable slices, and an increment plan',
  navItems: [{ route: '/use-case-2', label: 'Overview' }],
}
```

### `src/content/use-case-2/data/comparisons.yaml` required entries

Each YAML entry has a unique `id` and `kind` (`'principle' | 'hub-spoke' | 'term-bridge' | 'myth' | 'fit-quadrant' | 'story-shared' | 'story-added'`):
- **6 principles** (from `dev/use-case_2.0_the_hub.pdf` pp. 4-10):
  1. `p1-stories`: Keep it simple by telling stories
  2. `p2-big-picture`: Understand the big picture
  3. `p3-value`: Focus on value
  4. `p4-slices`: Build the system in slices
  5. `p5-increments`: Deliver the system in increments
  6. `p6-adapt`: Adapt to meet the team's needs
- **8 hub spokes** (paper Fig. 1 p. 4): `Requirements`, `Architecture`, `Software design`,
  `Test`, `User experience design`, `Business modeling`, `Sprint planning`, `Reuse`.
- **4-row terminology bridge** (resolving the PO "Story" vs. "User Story" clash):
  - `Use Case` -> Goal-level user/system interaction (closest Scrum equivalent: capability/epic
    goal).
  - `Story` -> One scenario (story) through the basic and alternative flows (closest BDD
    equivalent: scenario/example).
  - `Use-Case Slice` -> One or more stories selected as a vertical backlog work item with upfront
    tests (closest Scrum equivalent: sprint-sized User Story).
  - `Increment` -> Demonstrable set of slices from one or more use cases (closest Scrum equivalent:
    sprint increment / release candidate).
- **4 Use-Case 1.0 vs. Use-Case 2.0 myth rows**:
  - Heavy upfront 40-page Word spec -> Start with 1-page bulleted outline and index cards, add
    detail only when needed.
  - Waterfall only -> Works with Scrum backlogs, Kanban one-piece flow, or Waterfall governance.
  - Human UI screens only -> Supports machine and sensor actors (`CS-03`) as first-class users.
  - All-or-nothing delivery -> Ships value at `Simplest Story Fulfilled` and `Sufficient Stories
    Fulfilled`.
- **4 fit-matrix quadrants** (paper pp. 27-28, axes: `SME access` x `Error severity`):
  - Easy SME + Low error severity -> Plain User Stories sweet spot (lightest choice).
  - Easy SME + High error severity -> Use-Case 2.0 (safety/compliance needs structure, e.g.,
    HarborWatch warnings).
  - Hard SME + Low error severity -> Use-Case 2.0 (shared context and missing-case checks).
  - Hard SME + High error severity -> Use-Case 2.0 (scalable detail and upfront test cases).

### `/use-case-2/index.astro` sections
1. Hero: eyebrow `Use-Case 2.0 for Product Owners`, H1 `See the big picture, deliver in thin
   slices`, concise Port Vellmar 09:14 lede, and compact visual card showing the 8-spoke Hub
   diagram (pure HTML/CSS or inline SVG, zero JS, accessible `<figure>` caption).
2. Core callout blockquote: *"Keep the big picture visible while slicing work small enough to ship
   and test."*
3. "Six principles in plain words" grid (rendered from `useCaseComparisons` `kind === 'principle'`).
4. "Use-Case 2.0 vs. 1990s Use Cases" and "Translating the words" (4-row bridge table clarifying
   `Story` vs. `Use-Case Slice` vs. `User Story`).
5. "When to choose Use-Case 2.0 (and when plain user stories win)" 2x2 fit grid (Principle 3).
6. "Where Use-Case 2.0 connects" linking to `/event-storming` and `/ddd`.

## Verification

```sh
pnpm test
pnpm check
pnpm lint
pnpm format:check
pnpm build
pnpm test:e2e
mise run all
```

## Acceptance Criteria

1. `src/lib/approaches.test.ts` passes and verifies the order `['event-storming', 'use-case-2',
   'ddd']`.
2. `SiteHeader` renders `Overview`, `Event Storming`, `Use-Case 2.0`, and `DDD` cleanly on every
   page.
3. `/` displays 3 approach cards, a 3-row comparison table, and an updated `connect-note` naming
   all three approaches.
4. `/use-case-2/` loads with zero console errors, zero external requests, fictional disclaimer
   visible, full no-JS readability, zero axe violations in `reading` and `projector` themes, and
   `<= 5 KiB` gz JS with zero Svelte runtime.
5. `mise run all` exits with code `0`.

## Non-Goals

- Do not add `/use-case-2/explorer/`, `/story/`, `/deck/`, or `/cheat-sheet/` routes yet.
- Do not modify `src/content/shared/data/requirements.yaml` yet (handled in Step 02).
- Do not modify `/event-storming/` or `/ddd/` pages yet (handled in Step 05).

---
title: "04 - 60/90-Minute Presenter Deck, Presenter View, and PDF Export"
dependencies: ["03"]
effort: "L"
complexity: "medium"
---

## Objective

Deliver the presenter-led Use-Case 2.0 workshop deck (`/use-case-2/deck/`), synced presenter view
(`/use-case-2/deck/presenter/`), dynamic 60-minute session agenda on `/use-case-2/`, and PDF
export tooling (`pnpm deck:uc:pdf`, `pnpm deck:uc:pdf:notes`), reusing `DeckPage.astro` and
`PresenterPage.astro` with isolated `deckId="use-case-2"`.

## Target Artifacts

- Create `src/components/use-case-2/UseCaseSlide.astro` (wrapper setting
  `storyRoute="/use-case-2/story"`, mirroring `src/components/event-storming/EventStormingSlide.astro`)
- Create 10 MDX deck files under `src/content/use-case-2/deck/`:
  - `00-opening.mdx` (0 min)
  - `01-why.mdx` (6 min)
  - `02-big-picture.mdx` (8 min)
  - `03-flows.mdx` (10 min)
  - `04-slicing.mdx` (12 min)
  - `05-delivery.mdx` (8 min)
  - `06-stories-vs-uc.mdx` (6 min)
  - `07-comparing-approaches.mdx` (6 min)
  - `08-next-steps.mdx` (4 min)
  - `99-backup.mdx` (0 min, `variant: 'backup'`)
- Modify `src/content.config.ts` (register `useCaseDeck` collection)
- Create `src/pages/use-case-2/deck/index.astro`
- Create `src/pages/use-case-2/deck/presenter.astro`
- Modify `src/pages/use-case-2/index.astro` (render dynamic 60-minute agenda from `useCaseDeck`
  and add `Open the deck` action button)
- Modify `src/lib/content/links.ts` (add `'/use-case-2/deck'` and `'/use-case-2/deck/presenter'`
  to `Route`)
- Modify `src/lib/approaches.ts` (insert `{ route: '/use-case-2/deck', label: 'Deck' }` into
  `use-case-2` `navItems` between `Story` and `Explorer`)
- Modify `scripts/export-pdf.ts` (add `'use-case-2'` to `deckTargets`)
- Modify `package.json` (add `deck:uc:pdf` and `deck:uc:pdf:notes`)
- Modify `tests/unit/integrity.test.ts` (unique slide IDs >= 20, every slide has `<Notes>`,
  60-min variant totals exactly 60 minutes, every `story="..."` link exists in `use-case-2/story`,
  content lint covers `use-case-2/deck`)
- Modify `tests/e2e/helpers.ts`, `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`,
  `tests/e2e/budget.spec.ts`, `tests/e2e/deck.spec.ts`, `tests/e2e/story.spec.ts`,
  `tests/e2e/links.spec.ts`

## Implementation Tasks

1. **Register `useCaseDeck` collection and slide wrapper**:
   - Add `useCaseDeck` to `src/content.config.ts` with schema matching `eventStormingDeck`
     (`order`, `section`, `title`, `minutes`, `variant: z.enum(['60', '90', 'backup'])`).
   - Create `src/components/use-case-2/UseCaseSlide.astro` delegating to
     `@/components/deck/Slide.astro` with `storyRoute="/use-case-2/story"`.
2. **Author the 10 MDX deck sections (`src/content/use-case-2/deck/*.mdx`)**:
   - Create `00-opening.mdx` through `08-next-steps.mdx` and `99-backup.mdx` following the exact
     timing, slide IDs, 90-minute extensions, and backup slides in Technical Details below.
   - Include `<Notes>` on every `<Slide>`, set `density="dense"` on slides with tables or multi-column
     cards, and wire `story="uc-..."` attributes to verified Step 03 step IDs.
   - Render data via shared/UC components (`HarborMap`, `UseCaseMap`, `SliceTracer`, `DeliveryView`,
     or compact deck summary components reading from collections) so identifiers and numbers are
     never duplicated by hand.
3. **Create Deck and Presenter pages and wire Overview agenda**:
   - Create `src/pages/use-case-2/deck/index.astro` mirroring
     `src/pages/event-storming/deck/index.astro` (`deckId="use-case-2"`,
     `presenterRoute="/use-case-2/deck/presenter"`, `homeRoute="/use-case-2"`,
     `homeLabel="Use-Case 2.0"`, passing `Ev: NeutralEventName` and `Slide: UseCaseSlide`).
   - Create `src/pages/use-case-2/deck/presenter.astro` mirroring
     `src/pages/event-storming/deck/presenter.astro` (`deckId="use-case-2"`,
     `deckRoute="/use-case-2/deck"`).
   - Update `src/pages/use-case-2/index.astro` to compute the 60-minute session agenda directly
     from `getCollection('useCaseDeck')` (mirroring `src/pages/event-storming/index.astro` lines
     15-19, 117-139) and add the `Open the deck` action button.
   - Update `src/lib/content/links.ts` and `src/lib/approaches.ts`.
4. **Wire PDF export tooling**:
   - Add `'use-case-2': { route: '/use-case-2/deck/', prefix: 'use-case-2-deck' }` to
     `deckTargets` in `scripts/export-pdf.ts`.
   - Add `"deck:uc:pdf": "node scripts/export-pdf.ts deck --approach=use-case-2"` and
     `"deck:uc:pdf:notes": "node scripts/export-pdf.ts deck --approach=use-case-2 --notes"` to
     `package.json`.
5. **Extend unit integrity and Playwright E2E suites**:
   - `tests/unit/integrity.test.ts`:
     - Add `ucDeck = mdx('use-case-2/deck')` to `allMdx`, speaker-notes check, and content lint.
     - Assert `ucSlideIds.length >= 20` and unique.
     - Assert every `story="..."` on `ucDeck` exists in `ucStoryStepIds`.
     - Add test `'Use-Case 2.0 60-minute deck totals 60 minutes'` asserting `total === 60`.
   - `tests/e2e/helpers.ts`: add `'use-case-2/deck/'` and `'use-case-2/deck/presenter/'`.
   - `tests/e2e/routes.spec.ts`: add no-JS check asserting `>= 20` visible Use-Case 2.0 slides.
   - `tests/e2e/a11y.spec.ts`: add `'use-case-2/deck/'`.
   - `tests/e2e/budget.spec.ts`: add `'use-case-2/deck/index.html'` and
     `'use-case-2/deck/presenter/index.html'` to the `<= 10 KiB` zero-Svelte check.
   - `tests/e2e/links.spec.ts`: add `['use-case-2/deck/index.html', /href="[^"]*\/use-case-2\/deck\/#([^"/]+)/g]`
     to deck slide hash validation.
   - `tests/e2e/story.spec.ts`: verify every Use-Case 2.0 deck `"See it in the story"` link lands
     on an existing step in `/use-case-2/story/`.
   - `tests/e2e/deck.spec.ts`: add `test.describe('use-case 2.0 deck', ...)` testing:
     1. Navigation (`#uc-title` -> `#uc-how-we-work`), `?variant=90` adds extended slides (e.g.,
        `uc-infra-deep-dive`), overview (`o`), blank (`b`), help (`?`).
     2. Bidirectional sync between `/use-case-2/deck/` and `/use-case-2/deck/presenter/` with zero
        cross-talk when both `/ddd/deck/` and `/event-storming/deck/` are open simultaneously.
     3. Zero slide overflow inside `1600x900` stage at `1280x720` across all `?variant=90` slides.

## Technical Details

### 60-Minute Core Deck Structure (Exact Total = 60 min)

| File | Section | Title | Min | Key Slide IDs (Core) | Story Link |
| --- | --- | --- | ---: | --- | --- |
| `00-opening.mdx` | `opening` | Opening | 0 | `uc-title`, `uc-how-we-work` | -- |
| `01-why.mdx` | `why` | Why Use-Case 2.0? | 6 | `uc-flat-backlog`, `uc-the-hub`, `uc-six-principles`, `uc-not-1990s` | `uc-prologue-1` |
| `02-big-picture.mdx` | `big-picture` | The big picture: actors and use cases | 8 | `uc-big-picture-map`, `uc-machine-actors`, `uc-granularity-check` | `uc-act-1-map`, `uc-act-1-machine` |
| `03-flows.mdx` | `flows` | Telling stories through flows | 10 | `uc-3-intro`, `uc-3-basic-flow`, `uc-3-alt-flows`, `uc-3-special-reqs` | `uc-act-2-basic`, `uc-act-2-alternatives` |
| `04-slicing.mdx` | `slicing` | Slicing for value and testability | 12 | `uc-term-bridge`, `uc-slice-anatomy`, `uc-3-slices`, `uc-state-ladder`, `uc-release-vote` | `uc-act-3-bridge`, `uc-act-3-slices`, `uc-act-3-states` |
| `05-delivery.mdx` | `delivery` | Increments, Scrum, and Kanban | 8 | `uc-increments`, `uc-slice-states`, `uc-kanban-flow`, `uc-adapt-detail` | `uc-act-4-increments`, `uc-act-4-kanban` |
| `06-stories-vs-uc.mdx` | `stories-vs-uc` | User stories vs. Use-Case 2.0 | 6 | `uc-shared-dna`, `uc-added-value`, `uc-fit-matrix` | `uc-act-5-fit` |
| `07-comparing-approaches.mdx` | `comparing` | Working with Event Storming and DDD | 6 | `uc-three-lenses`, `uc-language-limit`, `uc-not-a-context` | `uc-act-5-language`, `uc-epilogue-compare` |
| `08-next-steps.mdx` | `next-steps` | Starting Monday morning | 4 | `uc-monday-steps`, `uc-resources` | `uc-epilogue-next` |

### 90-Minute Extended Slides (`variant="90"`, +30 min total, placed in relevant sections)
- `uc-exercise-uc4-uc6` (in `04-slicing.mdx`, `minutes={12}`): Hands-on room exercise slicing
  `UC-4` (Req B) or `UC-6` (Req C).
- `uc-infra-deep-dive` (in `03-flows.mdx`, `minutes={6}`): Deep dive on Special Requirements
  (`SR1`-`SR4`) vs. Infrastructure Use Case `UC-I1` (Access & Audit).
- `uc-scaling-and-realizations` (in `05-delivery.mdx`, `minutes={7}`): Scaling In/Out/Up and how
  engineers use Use-Case Realizations ("how") without pulling POs into technical diagrams.
- `uc-slices-across-contexts` (in `07-comparing-approaches.mdx`, `minutes={5}`): Tracing
  `Slice 3.1` across 4 DDD bounded contexts.

### Backup Slides (`99-backup.mdx`, `variant: 'backup'`, `minutes: 0`)
- `uc-backup-1-vs-2`: Myth-buster table comparing Use-Case 1.0 (1990s Waterfall) vs. Use-Case 2.0.
- `uc-backup-terminology`: Full translation table across Use-Case 2.0, Scrum/Jira, and BDD/Gherkin.
- `uc-backup-waterfall`: Turning up narrative detail for Waterfall or third-party vendor governance.
- `uc-backup-business-uc`: Business Use Cases vs. System Use Cases (recursive usage).

## Verification

```sh
pnpm test
pnpm check
pnpm lint
pnpm format:check
pnpm build
pnpm test:e2e
pnpm deck:uc:pdf
pnpm deck:uc:pdf:notes
mise run all
```

## Acceptance Criteria

1. `tests/unit/integrity.test.ts` passes: `>= 20` unique Use-Case 2.0 slide IDs, every slide has
   `<Notes>`, core deck totals exactly `60` minutes, every `story="..."` target exists, and zero
   content-lint errors occur.
2. `tests/e2e/deck.spec.ts` passes for Use-Case 2.0: keyboard navigation, `?variant=90`,
   overview/blank/help, isolated bidirectional sync with DDD and Event Storming open at the same
   time, and zero slide overflow across all `?variant=90` slides.
3. `/use-case-2/` Overview renders the live 60-minute agenda computed from `useCaseDeck`.
4. `pnpm deck:uc:pdf` writes `exports/use-case-2-deck.pdf` and `pnpm deck:uc:pdf:notes` writes
   `exports/use-case-2-deck-notes.pdf`.
5. `/use-case-2/deck/` and `/use-case-2/deck/presenter/` stay `<= 10 KiB` gz JS with zero Svelte
   runtime and pass axe checks in both themes.
6. `mise run all` exits with code `0`.

## Non-Goals

- Do not create `/use-case-2/cheat-sheet/` yet (handled in Step 05).
- Do not modify `/event-storming/` or `/ddd/` pages yet (handled in Step 05).

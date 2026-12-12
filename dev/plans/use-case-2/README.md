# Plan: Add Use-Case 2.0 Approach to HarborWatch

## 1. Goal

Add **Use-Case 2.0** (based on Jacobson, Spence, and Kerr, `dev/use-case_2.0_the_hub.pdf`) as a
third peer product discovery and modeling approach in the HarborWatch Product Owner workshop
portal, alongside Event Storming and Domain-Driven Design (DDD), using the exact same fictional
Port Vellmar 09:14 scenario (*Northern Star* entering restricted area `RA-07`).

## 2. Scope

### In Scope
- Register `use-case-2` as a top-level peer approach (`Use-Case 2.0`, route `/use-case-2`, icon
  `layers`) in `src/lib/approaches.ts` and `src/lib/content/links.ts`.
- Deliver five user-facing pages plus presenter view under `/use-case-2/`:
  - `/use-case-2/` -- Overview page (6 principles, the hub, why POs use it, terminology bridge,
    60-minute agenda, and peer connections).
  - `/use-case-2/explorer/` -- Interactive Use-Case & Slice Explorer (Big-Picture Map with human +
    machine actors, `UC-3` Flow-to-Slice Tracer with cumulative state meter, Scrum Increments vs.
    Kanban Delivery View, plus optional Event Storming Hot-Spot and DDD-Context toggle lenses).
  - `/use-case-2/story/` -- 10-minute scrollytelling walk (7 acts, stepper mode via `S`, synced to
    a compact progressive scene).
  - `/use-case-2/deck/` and `/use-case-2/deck/presenter/` -- 60-minute presenter-led deck,
    `?variant=90` extended slides, backup slides, isolated presenter sync (`deckId="use-case-2"`),
    and PDF export scripts.
  - `/use-case-2/cheat-sheet/` -- Single-page printable A4 handout and PDF export script.
- Add Requirements D (Infrastructure Technician) and E (Communications Operator) from
  `dev/bussiness.txt` sec 15 to `src/content/shared/data/requirements.yaml`.
- Update home page (`/`), 404 page, and cross-approach links on `/event-storming` and `/ddd` to
  present three peer approaches ordered `Event Storming` -> `Use-Case 2.0` -> `Domain-Driven
  Design`.
- Keep all interactive Use-Case 2.0 pages on zero-Svelte vanilla TypeScript (`<= 10 KiB` gzipped
  JS) with full no-JS HTML readability, offline compliance, reduced-motion support, and WCAG AA
  accessibility in both `reading` and `projector` themes.
- Update `README.md`, `CONTRIBUTING.md`, `src/content/README.md`, unit/integrity tests, Playwright
  E2E suites, and PDF export tooling.

### Out of Scope
- Modifying `/event-storming/board` to add a Use-Case 2.0 overlay toggle (Event Storming board
  stays unchanged).
- Separate `/use-case-2/glossary` or `/use-case-2/faq` pages (covered concisely on Overview and
  Cheat Sheet).
- Svelte 5 islands for Use-Case 2.0 (vanilla TypeScript controller pattern matches Event Storming
  and stays under the 10 KiB JS budget).
- Deep UML diagramming, Use-Case Realization sequence diagrams in the 60-minute core, or
  non-HarborWatch case studies.

## 3. Evaluation Against Guiding Principles (`dev/principles/README.md`)

1. **Clarity Over Completeness**:
   - The 60-minute core focuses on what Product Owners own: the 6 principles, big-picture use-case
     map, concise bulleted Basic + Alternative Flows, vertical Use-Case Slices with upfront test
     cases, Use-Case & Slice state ladders, Scrum/Kanban flow, and User Stories vs. Use-Case 2.0.
   - Technical and advanced topics (Infrastructure Use Case `UC-I1` deep dive, Use-Case
     Realizations, Scaling In/Out/Up, Waterfall vendor governance) move to `?variant=90` or backup
     slides.
   - Terminology clarity: keeps the paper's exact terms (`Use Case`, `Story`, `Use-Case Slice`),
     introduces `Story` as "a scenario (story) through the flows" on first mention, and provides a
     4-row translation table (`Use-Case Slice ~= Scrum User Story`).
2. **Learning by Example**:
   - Uses the exact frozen cast from `src/content/shared/data/cast.yaml` (`Northern Star`,
     `VR-1182`, `T-204`, `T-311`, `RA-07`, `CS-03`, `CAM-E2`, `NW-5531`, `VOR-118`, `COM-881`,
     `INC-0042`) and all 6 roles from `src/content/shared/data/roles.yaml`.
   - `UC-3: Handle Navigation Warning` reuses `req-a` (`AC1`-`AC8`) and maps all 19 Event Storming
     hot spots so POs can compare DDD, Event Storming, and Use-Case 2.0 on the exact same problem.
   - Explicitly demonstrates both strengths (machine actor `CS-03` in `UC-2`, active scope control
     at `Sufficient Stories Fulfilled`) and limitations (single-glossary collisions on `vessel`,
     `available`, and `resolved` where DDD steps in).
3. **Exploration Over Prescription**:
   - Registers Use-Case 2.0 as an equal peer alongside Event Storming and DDD with no mandatory
     sequence.
   - Includes the SME-access vs. error-severity decision grid (paper pp. 27-28) showing explicitly
     when plain User Stories are lighter and preferable.

## 4. Architecture Impact

```text
  src/lib/
    approaches.ts                  Add 'use-case-2' (order: event-storming, use-case-2, ddd)
    content/links.ts               Add /use-case-2/* routes + useCaseUrl / sliceUrl builders
    use-case-2/
      types.ts                     Shared contracts for actors, use cases, slices, increments
      explorer.ts (+ .test.ts)     Pure state logic + DOM controller for /use-case-2/explorer
      story-scene.ts (+ .test.ts)  Scene mapper for /use-case-2/story sticky visual

  src/content/
    shared/data/requirements.yaml  Add req-d and req-e from dev/bussiness.txt sec 15
    use-case-2/
      data/                        comparisons.yaml, actors.yaml, use-cases.yaml,
                                   slices.yaml, increments.yaml
      story/                       7 MDX files (00-prologue .. 06-epilogue)
      deck/                        10 MDX files (00-opening .. 08-next-steps + 99-backup)
    content.config.ts              Register 7 new collections

  src/components/use-case-2/       UseCaseMap, SliceTracer, DeliveryView, Explorer,
                                   StoryScene, UseCaseSlide
  src/pages/use-case-2/            index, explorer, story, deck/index, deck/presenter, cheat-sheet
  src/pages/                       index.astro, 404.astro, event-storming/index.astro,
                                   ddd/index.astro (3-approach nav and peer cross-links)
  scripts/export-pdf.ts            Add use-case-2 deck and cheat-sheet targets
  package.json                     Add deck:uc:pdf, deck:uc:pdf:notes, cheatsheet:uc:pdf
  tests/                           Extend integrity.test.ts and all Playwright e2e specs
```

## 5. Deliverables and Step Sequence (Outside-In)

| Step | File | Deliverable | Depends On | Effort |
| --- | --- | --- | --- | :---: |
| 01 | `01-contracts-and-portal-entry.md` | Contracts, 3-approach registry/home page, `/use-case-2/` Overview | None | M |
| 02 | `02-explorer-and-domain-model.md` | `/use-case-2/explorer/`, Port Vellmar UC data model, `req-d`/`req-e`, pure logic + tests | 01 | L |
| 03 | `03-scrollytelling-story.md` | `/use-case-2/story/`, 7-act MDX story, synced sticky scene + tests | 02 | M |
| 04 | `04-presenter-deck-and-exports.md` | `/use-case-2/deck/` + `/presenter/`, 60/90-min + backup MDX, Overview agenda, PDF export | 03 | L |
| 05 | `05-cheat-sheet-cross-links-and-docs.md` | `/use-case-2/cheat-sheet/` (1-page A4), peer cross-links on ES/DDD, repo docs | 04 | M |
| 06 | `06-manual-verification.md` | Live visual, projector, dual-window sync, print, and facilitator dry-run checks | 05 | S |

## 6. Success Criteria

1. `mise run all` (`pnpm format:check && pnpm verify`) exits with code `0` after every step `01`
   through `05`.
2. All 6 new routes (`/use-case-2/`, `/use-case-2/explorer/`, `/use-case-2/story/`,
   `/use-case-2/deck/`, `/use-case-2/deck/presenter/`, `/use-case-2/cheat-sheet/`) load with zero
   console/page errors, zero external network requests, fictional disclaimer on reading pages, and
   full readability with JavaScript disabled.
3. JS size budgets hold: `/use-case-2/` and `/use-case-2/cheat-sheet/` <= 5 KiB gz (zero Svelte
   runtime); `/use-case-2/explorer/`, `/use-case-2/story/`, `/use-case-2/deck/`, and
   `/use-case-2/deck/presenter/` <= 10 KiB gz (zero Svelte runtime).
4. `/use-case-2/deck/` totals exactly 60 minutes in default mode, adds extended slides in
   `?variant=90`, has zero slide overflow at `1600x900` inside `1280x720` and `1920x1080`, and
   syncs bidirectionally with `/use-case-2/deck/presenter/` without cross-talk to open DDD or
   Event Storming decks.
5. `/use-case-2/cheat-sheet/` prints on exactly 1 A4 page in Chromium PDF output.
6. All axe WCAG 2.0/2.1 AA checks pass in both `reading` and `projector` themes across all new
   routes.
7. Content integrity tests pass: unique IDs, valid cross-references, speaker notes on every slide,
   zero gendered pronouns, zero implementation jargon in story/deck body, fictional names only.

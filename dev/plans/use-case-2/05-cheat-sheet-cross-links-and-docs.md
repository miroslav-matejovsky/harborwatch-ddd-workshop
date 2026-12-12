---
title: "05 - Printable A4 Cheat Sheet, Peer Cross-Links, and Documentation"
dependencies: ["04"]
effort: "M"
complexity: "low"
---

## Objective

Deliver the single-page printable A4 handout at `/use-case-2/cheat-sheet/` (with PDF export and
automated 1-page A4 print verification), add reciprocal peer cross-links on Event Storming and DDD
pages, and synchronize repository documentation (`README.md`, `CONTRIBUTING.md`,
`src/content/README.md`).

## Target Artifacts

- Create `src/pages/use-case-2/cheat-sheet.astro`
- Modify `src/lib/content/links.ts` (add `'/use-case-2/cheat-sheet'` to `Route`)
- Modify `src/lib/approaches.ts` (append `{ route: '/use-case-2/cheat-sheet', label: 'Cheat sheet' }`
  to `use-case-2` `navItems`)
- Modify `src/pages/use-case-2/index.astro` (add link/reference to `/use-case-2/cheat-sheet/`)
- Modify `scripts/export-pdf.ts` (add `'use-case-2'` to `cheatSheetTargets`)
- Modify `package.json` (add `"cheatsheet:uc:pdf": "node scripts/export-pdf.ts cheat-sheet --approach=use-case-2"`)
- Modify `src/pages/event-storming/index.astro` (add Use-Case 2.0 peer link under "Where Event
  Storming leads next")
- Modify `src/content/event-storming/deck/07-next-methodology.mdx` (name `/use-case-2` alongside
  DDD on `es-one-wall-many-paths` without exceeding stage height)
- Modify `src/content/event-storming/story/06-epilogue.mdx` (add quiet `LinkButton` to
  `/use-case-2` alongside DDD on `es-epilogue-next`)
- Modify `src/pages/ddd/index.astro` (add Use-Case 2.0 companion card in `modes` array and link
  in "Reading on your own")
- Modify `README.md`, `CONTRIBUTING.md`, `src/content/README.md`
- Modify `tests/e2e/helpers.ts`, `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`,
  `tests/e2e/budget.spec.ts`, `tests/e2e/reference.spec.ts`

## Implementation Tasks

1. **Build `/use-case-2/cheat-sheet.astro`**:
   - Mirror the structure and `@media print` A4 CSS of `src/pages/ddd/cheat-sheet.astro` (`size: A4`,
     `margin: 10mm`, 2-column grid, print button hidden in print media).
   - Populate all five blocks strictly from `useCaseComparisons` and `useCases` collections (zero
     hand-typed duplicated facts):
     1. **Six principles** (compact 2-column list).
     2. **Translating the words** (4-row bridge: `Use Case`, `Story`, `Use-Case Slice`,
        `Increment` vs. Scrum/BDD).
     3. **The two state ladders**: Use-Case states (`Goal Established -> Story Structure
        Understood -> Simplest Story Fulfilled -> Sufficient Stories Fulfilled -> All Stories
        Fulfilled`) and Slice states (`Scoped -> Prepared -> Analyzed -> Implemented -> Verified`).
     4. **Slice card checklist** (4 required fields: story/value name, flows covered, upfront test
        cases, estimate + priority).
     5. **When to use it**: Compact 2x2 grid (`SME access` x `Error severity`) + one-line pairing
        tip with Event Storming and DDD.
   - Register `'/use-case-2/cheat-sheet'` in `src/lib/content/links.ts`, `src/lib/approaches.ts`,
     and `src/pages/use-case-2/index.astro`.
2. **Add PDF export script for Cheat Sheet**:
   - Update `cheatSheetTargets` in `scripts/export-pdf.ts` with:
     `'use-case-2': { route: '/use-case-2/cheat-sheet/', file: 'exports/use-case-2-cheat-sheet.pdf' }`.
   - Add `"cheatsheet:uc:pdf"` script to `package.json`.
3. **Add reciprocal peer cross-links across Event Storming and DDD**:
   - `src/pages/event-storming/index.astro`: Add a list item under "Where Event Storming leads
     next" linking to `/use-case-2` (turning the event timeline and hot spots into use cases,
     alternative flows, and thin testable slices).
   - `src/content/event-storming/story/06-epilogue.mdx`: Add a quiet `<LinkButton
     href={routeUrl('/use-case-2')} icon="layers" variant="quiet">Continue into Use-Case
     2.0</LinkButton>` next to the DDD button.
   - `src/content/event-storming/deck/07-next-methodology.mdx`: Mention Use-Case 2.0 on
     `es-one-wall-many-paths` as a concrete next path for slicing flows and upfront test cases
     (verify slide does not overflow `1600x900`).
   - `src/pages/ddd/index.astro`: Add a `Use-Case 2.0 (companion)` mode card (`route:
     '/use-case-2'`, `icon: 'layers'`) next to Event Storming.
   - Do NOT modify `/event-storming/board`.
4. **Update repository documentation**:
   - `README.md`: Update intro sentence ("three complementary approaches -- Event Storming,
     Use-Case 2.0, and Domain-Driven Design"), add `/use-case-2/*` rows to the route table, add
     `deck:uc:pdf`, `deck:uc:pdf:notes`, and `cheatsheet:uc:pdf` to the scripts table, and update
     Presenting and Project layout sections.
   - `CONTRIBUTING.md`: Update top-level approaches list (`event-storming`, `use-case-2`, `ddd`),
     content layout, and `deckId` list.
   - `src/content/README.md`: Add `### use-case-2/` section documenting `data/`, `story/`, and
     `deck/` ownership rules.
5. **Add E2E verification for Cheat Sheet and all links**:
   - `tests/e2e/helpers.ts`, `tests/e2e/a11y.spec.ts`: add `'use-case-2/cheat-sheet/'`.
   - `tests/e2e/routes.spec.ts`: add `'use-case-2/cheat-sheet/'` to no-JS check.
   - `tests/e2e/budget.spec.ts`: add `'use-case-2/cheat-sheet/index.html'` to `staticPages`
     (`<= 5 KiB` gz, zero Svelte runtime).
   - `tests/e2e/reference.spec.ts`: add Playwright test `'the Use-Case 2.0 cheat sheet prints on
     one A4 page'` mirroring lines 155-162 (Chromium `page.pdf({ format: 'A4', ... })`, asserting
     `pages === 1`).

## Technical Details

### Final `use-case-2` `navItems` in `src/lib/approaches.ts`

```ts
navItems: [
  { route: '/use-case-2', label: 'Overview' },
  { route: '/use-case-2/story', label: 'Story' },
  { route: '/use-case-2/deck', label: 'Deck' },
  { route: '/use-case-2/explorer', label: 'Explorer' },
  { route: '/use-case-2/cheat-sheet', label: 'Cheat sheet' },
],
```

### Print budget guard
Keep `/use-case-2/cheat-sheet.astro` print typography at `8.4pt-8.6pt`, line-height `1.3`, block
padding `2.5mm 3.5mm`, and `break-inside: avoid` on `.block` so all 5 blocks fit on one A4 page
with margin to spare and never spill onto page 2.

## Verification

```sh
pnpm test
pnpm check
pnpm lint
pnpm format:check
pnpm build
pnpm test:e2e
pnpm cheatsheet:uc:pdf
mise run all
```

## Acceptance Criteria

1. `/use-case-2/cheat-sheet/` prints on exactly `1` A4 page in `tests/e2e/reference.spec.ts` and
   `pnpm cheatsheet:uc:pdf` writes `exports/use-case-2-cheat-sheet.pdf`.
2. `/use-case-2/cheat-sheet/` stays `<= 5 KiB` gz JS with zero Svelte runtime, works with JS off,
   and passes axe checks in both `reading` and `projector` themes.
3. Event Storming Overview, Story Epilogue, Deck slide `es-one-wall-many-paths`, and DDD Overview
   all cross-link cleanly to `/use-case-2/`, and `tests/e2e/links.spec.ts` + `deck.spec.ts`
   overflow checks pass with zero errors.
4. `README.md`, `CONTRIBUTING.md`, and `src/content/README.md` accurately list all 3 approaches,
   all 6 `/use-case-2/*` routes, and all new PDF export scripts.
5. `mise run all` exits with code `0`.

## Non-Goals

- Do not modify `/event-storming/board`.
- Do not run live interactive browser verification during automated steps (recorded in Step 06).

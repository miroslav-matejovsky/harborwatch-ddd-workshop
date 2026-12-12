# Plan: Multi-Approach Portal Refactoring and Standalone Event Storming

## Goal

Convert HarborWatch from a single-methodology Domain-Driven Design site into a
multi-approach Product Owner workshop portal hosting two peer approaches on the shared
Port Vellmar 09:14 scenario:
1. **Domain-Driven Design (DDD)** under `/ddd/...` with minimal edits to existing DDD
   materials.
2. **Event Storming** extracted from DDD into a standalone, methodology-neutral approach
   under `/event-storming/...` with its own overview, interactive board, dedicated
   scrollytelling story, and dedicated 60/90-minute presenter-led slide deck.

## Scope

### In Scope
- Multi-approach portal index at `/` introducing HarborWatch, Event Storming, and DDD,
  their purposes, and how they compare and connect.
- Two-tier navigation in `SiteHeader.astro` (sticky top approach bar + non-sticky approach
  sub-bar) and methodology-neutral site chrome in `BaseLayout.astro`.
- Relocation of existing DDD pages under `/ddd/` (`/ddd/`, `/ddd/story/`, `/ddd/deck/`,
  `/ddd/deck/presenter/`, `/ddd/glossary/`, `/ddd/contexts/`, `/ddd/cheat-sheet/`,
  `/ddd/faq/`) with all links updated centrally via `src/lib/content/links.ts`.
- Parameterization of the shared Deck engine (`DeckPage.astro`, `PresenterPage.astro`,
  scoped BroadcastChannel and storage keys, per-deck story links, multi-approach PDF export)
  and Story engine (`initStoryShell`).
- Extraction and adaptation of Event Storming into `/event-storming/` (overview),
  `/event-storming/board/` (methodology-neutral 6-step discovery core + Step 7 optional
  DDD lens overlay toggle), `/event-storming/story/` (dedicated 10-minute story), and
  `/event-storming/deck/` + `/event-storming/deck/presenter/` (dedicated slide deck).
- Reorganization of `src/content/` into `shared/`, `ddd/`, and `event-storming/` with zero
  edits inside existing DDD MDX/YAML files (aside from 4 `routeUrl` keys in `13-close.mdx`
  and minor Event Storming link wording in `07-epilogue.mdx`, `cheat-sheet.astro`, and
  `faq.yaml`).
- Full test suite updates (unit integrity, link checker, routes, offline, no-JS, WCAG AA
  axe checks in both themes, 1600x900 slide overflow checks, and gzipped JS budgets) and
  synchronized documentation (`README.md`, `CONTRIBUTING.md`, `src/content/README.md`).

### Out of Scope
- Use-Case 2.0 content, routes, diagrams, or overlays (explicitly excluded from this plan).
- Redesign of existing DDD diagrams, Svelte islands, domain rules (`src/lib/domain/*`),
  or DDD slide/story narratives.
- Runtime network dependencies, backend services, or client-side router frameworks.

## Evaluation Against Guiding Principles (`dev/principles/README.md`)

1. **Clarity Over Completeness:**
   - The `/` portal index explains the purpose of each approach in plain PO language without
     listing all 14+ sub-routes at once.
   - Core Event Storming (Steps 1-6) removes DDD-specific jargon (context badges on Step 1
     stickies and tactical Aggregates) from discovery and places DDD modeling behind an
     explicit opt-in lens toggle.
   - New Event Storming story and deck follow the existing plain-language and no-jargon
     content lint rules (`tests/unit/integrity.test.ts`).
2. **Learning by Example:**
   - Both DDD and standalone Event Storming reuse the exact same Port Vellmar 09:14
     Northern Star scenario, frozen cast (`cast.yaml`), actors (`roles.yaml`), events,
     commands, policies, and `<HarborMap />` SVG from one content source.
3. **Exploration Over Prescription:**
   - Both approaches are equal top-level peers (`/event-storming/` and `/ddd/`) rather than
     nesting Event Storming under DDD.
   - Event Storming frames its outputs as inputs to DDD or other product methodologies,
     making the DDD lens explicitly optional.

## Architecture Impact

```text
Routes (under BASE, default /harborwatch):
/                                 Portal index (shared scenario + approach comparison)
/ddd/                             DDD landing (moved from old index.astro)
/ddd/story/                       DDD scrollytelling story
/ddd/deck/                        DDD 60/90-min slide deck
/ddd/deck/presenter/              DDD presenter view (channel: harborwatch-deck:ddd)
/ddd/glossary/                    DDD glossary and concepts
/ddd/contexts/                    DDD bounded contexts explorer
/ddd/cheat-sheet/                 DDD printable A4 sheet
/ddd/faq/                         DDD PO FAQ
/event-storming/                  Event Storming landing + live 60-min agenda
/event-storming/story/            Event Storming 10-min story (sticky synced board)
/event-storming/deck/             Event Storming 60/90-min slide deck
/event-storming/deck/presenter/   Event Storming presenter view (channel: ...:event-storming)
/event-storming/board/            Interactive board (neutral core + DDD lens) + hot spots
/404/                             Portal 404 page

Content ownership (after Step 06):
src/content/
+-- shared/data/                  cast, roles, scenario, requirements, events, commands, policies
+-- ddd/
|   +-- data/                     14 DDD YAML files (contexts, glossary, faq, ...)
|   +-- concepts/                 10 DDD concept MDX files
|   +-- story/                    8 DDD story MDX files
|   +-- deck/                     15 DDD deck MDX files
+-- event-storming/
    +-- data/                     board, hotspots
    +-- steps/                    7 board step MDX files + 90-workshop.mdx
    +-- story/                    7 Event Storming story MDX files
    +-- deck/                     10 Event Storming deck MDX files
```

## Deliverables and Step Order (Outside-In)

```text
01-portal-shell-and-ddd-routes
  |
  v
02-shared-deck-and-story-engines
  |
  v
03-standalone-event-storming-board
  |
  +---> 04-event-storming-story
  |       |
  |       v
  |     05-event-storming-deck
  |       |
  +-------+---> 06-content-storage-and-docs
                  |
                  v
                07-manual-verification
```

1. `01-portal-shell-and-ddd-routes.md` - Define approach and route contracts, build `/`
   portal index and two-tier navigation, move DDD pages under `/ddd/...`.
2. `02-shared-deck-and-story-engines.md` - Extract reusable `DeckPage` / `PresenterPage`
   with scoped sync/storage, split generic `initStoryShell`, parameterize PDF export; wire
   DDD pages to them.
3. `03-standalone-event-storming-board.md` - Separate Event Storming into `/event-storming/`
   and `/event-storming/board/` with methodology-neutral core steps (1-6) and explicit DDD
   lens overlay toggle (Step 7).
4. `04-event-storming-story.md` - Build dedicated Event Storming story at
   `/event-storming/story/` driven by `initStoryShell` and sticky `<Board />`.
5. `05-event-storming-deck.md` - Build dedicated Event Storming 60/90-min + backup deck
   and presenter view at `/event-storming/deck/` and `/event-storming/deck/presenter/`.
6. `06-content-storage-and-docs.md` - Reorganize `src/content/` into `shared/`, `ddd/`,
   and `event-storming/`, update `src/content.config.ts`, `tests/unit/integrity.test.ts`,
   and project docs (`README.md`, `CONTRIBUTING.md`, `src/content/README.md`).
7. `07-manual-verification.md` - Document live browser, projector, dual-deck presenter,
   PDF, and offline manual verification tasks in root `.todo`.

## Success Criteria

1. `pnpm verify` (`astro check`, `svelte-check`, `eslint`, `vitest`, `astro build`,
   `playwright test`) exits with code 0 after every implementation step (01 through 06).
2. `pnpm format:check` exits with code 0 after Step 06, and `mise run all` passes before
   completion.
3. Zero broken internal `#hash` links across all built pages in `dist/` (`tests/e2e/links.spec.ts`).
4. Zero WCAG 2.1 AA axe violations across all routes in both `reading` and `projector`
   themes (`tests/e2e/a11y.spec.ts`).
5. Every route loads with zero console/page errors, zero external network requests, and
   remains readable with JavaScript disabled (`tests/e2e/routes.spec.ts`).
6. Every route meets gzipped JS budgets (`<= 5 KiB` static, `<= 10 KiB` script-only,
   `<= 40-60 KiB` island pages, `<= 15 KiB` per Svelte island in `tests/e2e/budget.spec.ts`).
7. Every slide in both `/ddd/deck/?variant=90` and `/event-storming/deck/?variant=90` fits
   inside `1600x900` without overflow (`tests/e2e/deck.spec.ts`).
8. Both `/ddd/deck/` and `/event-storming/deck/` sync independently with their own presenter
   views without cross-talk over BroadcastChannel or shared localStorage keys.
9. PDF exports succeed for both decks (`ddd` and `event-storming`, with and without notes)
   and the DDD cheat sheet (`exports/`).
10. Existing DDD MDX content files (`src/content/ddd/story/00..06`,
    `src/content/ddd/deck/00..12,99`, `src/content/ddd/concepts/*`) have zero behavioral
    or narrative regressions.

# Evidence: Current Repository Architecture

Snapshot date: 2026-12-12
Branch: mirmat-wip (commit c2df99b)

This document records the exact structure and single-approach assumptions found in the
repository today. Every claim in the main study traces back to files and line numbers here.

## 1. Current Routes (9 active routes + 404)

All routes sit flat under BASE (default `/harborwatch`, `astro.config.ts:11`):

- `/` (`src/pages/index.astro`)
  DDD landing page ("Domain-Driven Design for Product Owners", "One world, many models").
  Renders 6 mode cards (`src/pages/index.astro:18-55`) and the 60-minute DDD agenda from
  `getCollection('deck')` (`src/pages/index.astro:13-17`).
- `/story` (`src/pages/story.astro`)
  DDD scrollytelling walkthrough (Prologue + Acts I-VI + Epilogue).
- `/deck` (`src/pages/deck/index.astro`)
  DDD presenter-led deck (60-minute, `?variant=90`, backup slides, `?print=1`, `?embed=1`).
- `/deck/presenter` (`src/pages/deck/presenter.astro`)
  Presenter view (current/next iframes, notes, timer, pace, parking lot).
- `/glossary` (`src/pages/glossary.astro`)
  Terms per context, "is not" distinctions, domain events, 10 DDD concepts, DDD plain words.
- `/contexts` (`src/pages/contexts.astro`)
  Bounded contexts, LensSwitcher, WhoOwnsQuiz, Candidate Context Map, Subdomains, Patterns,
  Aggregates.
- `/event-storming` (`src/pages/event-storming.astro`)
  Interactive 8-step Event Storming board, 19 hot spots, and a short workshop guide.
- `/cheat-sheet` (`src/pages/cheat-sheet.astro`)
  One printable A4 page for DDD.
- `/faq` (`src/pages/faq.astro`)
  13 DDD questions Product Owners ask.
- `/404` (`src/pages/404.astro`)
  Links back to `/` and `/glossary`.

## 2. Content Collections (`src/content.config.ts`)

23 YAML files in `src/content/data/` and 4 MDX folders in `src/content/`.
Only two files in the repository reference `src/content/` file paths directly:
- `src/content.config.ts:16,209,369,381,393`
- `tests/unit/integrity.test.ts:11-22,39,69,142`

All pages and components access content via collection names (`getCollection`, `list`,
`index`, `get` in `src/lib/content/data.ts`), never by raw file path.

### Classification of current content by ownership

A. Shared HarborWatch Product World (currently carrying DDD metadata fields):
- `src/content/data/cast.yaml`
  11 fictional identifiers (`northern-star`, `vr-1182`, `t-204`, `t-311`, `ra-07`, `cs-03`,
  `cam-e2`, `nw-5531`, `vor-118`, `com-881`, `inc-0042`). Has `contexts: reference('contexts')[]`.
- `src/content/data/roles.yaml`
  6 business actors (Maritime Traffic Operator, Surveillance Operator, Communications
  Operator, Harbor Coordinator, Infrastructure Technician, System Administrator). Zero DDD
  schema references.
- `src/content/data/scenario.yaml`
  11 chronological steps from 07:30 to 09:50. References `context`, `actor`, `commands`,
  `events`, `concepts`.
- `src/content/data/requirements.yaml`
  Requirements A, B, C (with Req A highlights and 8 acceptance criteria). References
  `contexts`, `events`, `policies`.
- `src/content/data/events.yaml` (27 events), `commands.yaml` (8 commands),
  `policies.yaml` (9 policies). Used by both DDD and Event Storming. Each schema currently
  requires `context: reference('contexts')` (`src/content.config.ts:110,126,139`).

B. DDD-Specific Content (14 YAML files + 3 MDX folders):
- YAML: `contexts.yaml`, `subdomains.yaml`, `relations.yaml`, `patterns.yaml`,
  `aggregates.yaml`, `consistency.yaml`, `glossary.yaml`, `distinctions.yaml`,
  `vocabulary.yaml`, `quiz.yaml`, `same-or-new.yaml`, `takeaways.yaml`, `checklist.yaml`,
  `faq.yaml`.
- MDX: `src/content/concepts/*.mdx` (10 files), `src/content/story/*.mdx` (8 files),
  `src/content/deck/*.mdx` (15 files).

C. Event Storming Content (2 YAML files + 1 MDX folder):
- YAML: `board.yaml` (106 lines), `hotspots.yaml` (19 questions).
- MDX: `src/content/event-storming/*.mdx` (9 files: `01-events.mdx` through
  `08-boundaries.mdx` plus `90-workshop.mdx`).

## 3. Link Centralization

A grep across `src/` and `src/content/` found zero hardcoded internal route hrefs and zero
markdown internal links in `src/content/`. Every page, component, and MDX file routes through
typed builders in `src/lib/content/links.ts`:
- `routeUrl(route)` (`src/lib/content/links.ts:25`)
- `slideUrl(slideId, fragment?)` (`src/lib/content/links.ts:30-31`) -> `/deck/#...`
- `storyStepUrl(stepId)` (`src/lib/content/links.ts:33`) -> `/story/#...`
- `glossaryUrl(termId)` (`src/lib/content/links.ts:34`) -> `/glossary/#...`
- `conceptUrl(conceptId)` (`src/lib/content/links.ts:35`) -> `/glossary/#concept-...`
- `contextUrl(contextId)` (`src/lib/content/links.ts:36`) -> `/contexts/#...`
- `hotspotUrl(number)` (`src/lib/content/links.ts:37`) -> `/event-storming/#hotspot-...`
- `eventUrl(eventId)` (`src/lib/content/links.ts:38`) -> `/glossary/#event-...`
- `faqUrl(faqId)` (`src/lib/content/links.ts:39`) -> `/faq/#...`

## 4. Single-Approach Hardcodings in Shared Engines and UI

### A. Deck Engine
Pure logic in `src/lib/deck/navigation.ts` (variants, fragments, hash sync, keyboard/clicker
mapping, planned timing cues) has no DDD assumptions. The following items are hardcoded to a
single deck:
1. `src/lib/deck/navigation.ts:158`: `export const CHANNEL = 'harborwatch-deck'`. Used by
   both `src/lib/deck/controller.ts:114` and `src/lib/deck/presenter.ts:73`. Multiple decks
   would cross-talk over the same BroadcastChannel if opened in the same browser.
2. `src/lib/deck/presenter.ts:27-28`: `PARKING_KEY = 'hw-parking-lot'` and
   `TIMER_KEY = 'hw-presenter-timer'` are global across all decks.
3. `src/lib/deck/controller.ts:219,222`: Fallback URL `'../deck/presenter/'` and single popup
   name `'harborwatch-presenter'`.
4. `src/pages/deck/index.astro:15,37,68`: Hardcodes `getCollection('deck')`,
   `data-presenter-url={routeUrl('/deck/presenter')}`, and `<a href={routeUrl('/')}>Home</a>`.
5. `src/pages/deck/presenter.astro:13`: Hardcodes `data-deck-url={routeUrl('/deck')}`.
6. `src/components/deck/Slide.astro:8,59`: Hardcodes `href={storyStepUrl(story)}`, so any
   `<Slide story="...">` always links to DDD's `/story/`.
7. `scripts/export-pdf.ts:14,44-65`: Supports only two hardcoded targets: `'deck'` (`/deck/`)
   and `'cheat-sheet'` (`/cheat-sheet/`).

### B. Story Engine
Pure step logic (`src/lib/steps/engine.ts`) and the key-value scene bus (`src/lib/scene.ts`)
are completely approach-agnostic and already shared between `/story` and `/event-storming`.
The following items are DDD-story-specific:
1. `src/pages/story.astro:19-109`: Hardcodes `getCollection('story')`, the `<GodVessel />`
   prologue sticky scene, and the `<HarborMap />` + lens label + `<EventRail />` acts sticky
   scene.
2. `src/lib/story/controller.ts:15-60,73`: Combines generic scroll/stepper/hash/progress logic
   with DDD-specific DOM updates (`svg.harbor`, `[data-vessel-label]`, `[data-story-lens]`,
   `[data-event-rail]`, `data-scenario-order`, `data-contexts`, and screen-reader wording
   `"Northern Star is now: ..."` at line 73).
3. `src/components/story/Step.astro:7-8,22,46-50`: Hardcodes `await get('concepts', concept)`
   and `conceptUrl(conceptEntry.id)` (links into DDD `/glossary/#concept-...`).

### C. Navigation, Branding, and Layout Chrome
1. `src/components/ui/SiteHeader.astro:11-18,26`: Hardcodes DDD tagline
   `"One world, many models"` and 6 flat nav items (`Story`, `Deck`, `Glossary`, `Contexts`,
   `Event Storming`, `Cheat sheet`).
2. `src/layouts/BaseLayout.astro:19,53-63`: Hardcodes title suffix `"One World, Many Models"`,
   footer copy `"invented for teaching Domain-Driven Design"`, and footer links to `/faq` and
   `/cheat-sheet`.
3. `src/pages/event-storming.astro:135-144`: Sticky board container uses `top: 3.8rem` and
   `max-height: 52vh`, tuned specifically for the current single-row `SiteHeader`.

### D. Tests and Quality Budgets
1. `tests/unit/integrity.test.ts:20-27,52-55,109-137`: Hardcodes single `story` and `deck`
   folders, validates `<Slide story="...">` against DDD `storyStepIds`, and asserts 10
   DDD-specific interactive slide IDs (`the-0914-question`, `GodVessel`, etc.).
2. `tests/e2e/helpers.ts:3-13`: Manual `routes` list used by `tests/e2e/routes.spec.ts`.
3. `tests/e2e/a11y.spec.ts:5`: Separate manual `pages` list tested with axe in `reading` and
   `projector` themes.
4. `tests/e2e/links.spec.ts:31,50-58`: Hardcodes `route.endsWith('/deck/')` and reads only
   `dist/deck/index.html` to verify deck slide hashes.
5. `tests/e2e/budget.spec.ts:45-92`: Enforces strict gzipped JS budgets (`<= 5 KiB` static
   pages, `<= 10 KiB` script-only pages like `event-storming` and `deck/presenter`,
   `<= 40-60 KiB` island pages, `<= 15 KiB` per Svelte island) and asserts exact island count
   (`expect(islands.length).toBe(9)` at line 86).
6. `tests/e2e/routes.spec.ts:21,37-71`: Hardcodes disclaimer check routes and no-JS assertions.

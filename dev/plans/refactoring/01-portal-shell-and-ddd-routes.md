---
title: "01 - Portal shell, approach contracts, and DDD route relocation"
dependencies: []
effort: "M"
complexity: "medium"
---

## Objective

Define the multi-approach registry and uniform route contracts, replace `/` with a
multi-approach portal index introducing Event Storming and Domain-Driven Design, implement
two-tier navigation in `SiteHeader.astro`, and relocate all existing DDD pages under
`/ddd/...` without modifying DDD workshop narratives or interactive diagrams.

## Target Artifacts

- Create:
  - `src/lib/approaches.ts`
  - `src/lib/approaches.test.ts`
  - `src/pages/ddd/index.astro`
- Move (preserve contents, update `approach` and `current` layout props and internal `routeUrl` calls):
  - `src/pages/story.astro` -> `src/pages/ddd/story.astro`
  - `src/pages/deck/index.astro` -> `src/pages/ddd/deck/index.astro`
  - `src/pages/deck/presenter.astro` -> `src/pages/ddd/deck/presenter.astro`
  - `src/pages/glossary.astro` -> `src/pages/ddd/glossary.astro`
  - `src/pages/contexts.astro` -> `src/pages/ddd/contexts.astro`
  - `src/pages/cheat-sheet.astro` -> `src/pages/ddd/cheat-sheet.astro`
  - `src/pages/faq.astro` -> `src/pages/ddd/faq.astro`
- Modify:
  - `src/lib/content/links.ts`
  - `src/lib/content/links.test.ts`
  - `src/components/ui/SiteHeader.astro`
  - `src/layouts/BaseLayout.astro`
  - `src/layouts/ReferenceLayout.astro`
  - `src/pages/index.astro`
  - `src/pages/event-storming.astro`
  - `src/pages/404.astro`
  - `src/components/diagrams/ContextMap.astro`
  - `src/content/deck/13-close.mdx`
  - `scripts/export-pdf.ts`
  - `tests/e2e/helpers.ts`
  - `tests/e2e/routes.spec.ts`
  - `tests/e2e/links.spec.ts`
  - `tests/e2e/a11y.spec.ts`
  - `tests/e2e/budget.spec.ts`
  - `tests/e2e/deck.spec.ts`
  - `tests/e2e/story.spec.ts`
  - `tests/e2e/reference.spec.ts`

## Implementation Tasks

1. **Write failing unit tests for approach contracts and relocated DDD links (TDD):**
   - Create `src/lib/approaches.test.ts` verifying that `APPROACHES` contains `'event-storming'`
     and `'ddd'`, every approach has a unique `id` and `baseRoute`, `getApproach(id)` returns
     the matching definition, and `getApproach` throws for an unknown ID.
   - Update `src/lib/content/links.test.ts` so `storyStepUrl`, `slideUrl`, `glossaryUrl`,
     `conceptUrl`, `contextUrl`, and `faqUrl` expect `/ddd/...` prefixes while `hotspotUrl`
     stays `${base}/event-storming/#hotspot-7` in this step.
2. **Define route and approach contracts:**
   - Update `Route` union in `src/lib/content/links.ts` to:
     `'/' | '/ddd' | '/ddd/story' | '/ddd/deck' | '/ddd/deck/presenter' | '/ddd/glossary' | '/ddd/contexts' | '/ddd/cheat-sheet' | '/ddd/faq' | '/event-storming'`.
   - Update `slideUrl`, `storyStepUrl`, `glossaryUrl`, `conceptUrl`, `contextUrl`,
     `eventUrl`, and `faqUrl` in `src/lib/content/links.ts` to use `/ddd/...` routes.
   - Create `src/lib/approaches.ts` exporting `ApproachId`, `ApproachNavItem`,
     `ApproachDefinition`, `APPROACHES`, and `getApproach`.
3. **Implement two-tier header and neutral portal layout chrome:**
   - Update `src/components/ui/SiteHeader.astro` to accept
     `{ approach?: ApproachId; current?: Route }`:
     - Row 1 (sticky, `z-index: 30`): Brand `HarborWatch` with subtitle
       `Product discovery & modeling`, `<nav aria-label="Approaches">` listing `Overview`
       (`/`), `Event Storming` (`/event-storming`), and `DDD` (`/ddd`), plus `<ThemeToggle />`.
     - Row 2 (non-sticky sub-bar rendered only when `approach` is set):
       `<nav aria-label="${def.name} pages">` listing `def.navItems` with
       `aria-current="page"` on `current === item.route`.
   - Update `src/layouts/ReferenceLayout.astro` to accept optional `approach?: ApproachId`
     and typed `current?: Route`, forwarding `approach` to both `SiteHeader` and `BaseLayout`.
   - Update `src/layouts/BaseLayout.astro`:
     - Accept optional `approach?: ApproachId`.
     - Format `<title>`: `'HarborWatch: Product Discovery & Modeling'` when `title === 'HarborWatch'`,
       `${title} | ${approachName} | HarborWatch` when `approach` is set, else
       `${title} | HarborWatch`.
     - Update footer disclaimer text to `"invented for teaching product discovery and modeling approaches"`.
     - Render approach footer links (`FAQ` and `Cheat sheet` for `'ddd'`; `Overview` link to `/`
       otherwise).
4. **Relocate existing DDD pages under `src/pages/ddd/`:**
   - Move `src/pages/index.astro` body into `src/pages/ddd/index.astro` with
     `approach="ddd"` and `current="/ddd"`. Keep the DDD hero, blockquote, mode cards
     (updating their routes to `/ddd/story`, `/ddd/deck`, `/ddd/glossary`, `/ddd/contexts`,
     `/ddd/cheat-sheet`, and keeping Event Storming framed as a companion standalone link to
     `/event-storming`), 60-minute DDD agenda, and "Where to start" paths.
   - Move `story.astro`, `deck/index.astro`, `deck/presenter.astro`, `glossary.astro`,
     `contexts.astro`, `cheat-sheet.astro`, and `faq.astro` into `src/pages/ddd/`.
   - Pass `approach="ddd"` and updated `current` (`/ddd/...`) on every moved `ReferenceLayout`
     page.
   - Update `src/pages/ddd/story.astro:55` (`routeUrl('/ddd/deck')`),
     `src/pages/ddd/deck/index.astro:37,68` (`routeUrl('/ddd/deck/presenter')`,
     `routeUrl('/ddd')`), `src/pages/ddd/deck/presenter.astro:13` (`routeUrl('/ddd/deck')`),
     `src/components/diagrams/ContextMap.astro:65` (`routeUrl('/ddd/contexts')`), and
     `src/content/deck/13-close.mdx:34-36` (`routeUrl('/ddd/glossary')`,
     `routeUrl('/ddd/contexts')`, `routeUrl('/ddd/story')`, `routeUrl('/ddd/cheat-sheet')`).
   - Update `src/pages/event-storming.astro` to pass `approach="event-storming"` and
     `current="/event-storming"`.
   - Update `src/pages/404.astro` to link to `/`, `/ddd`, and `/event-storming`.
5. **Build the new multi-approach portal index at `src/pages/index.astro`:**
   - Hero section: HarborWatch 09:14 Northern Star scenario summary + reused `<HarborMap />`.
   - Framing callout: plain-language statement reflecting Principle 3 (different questions
     need different tools; no single methodology answers everything).
   - Approach cards rendered from `APPROACHES` (`Event Storming` and `Domain-Driven Design`),
     each showing purpose, "Best when" guidance, and direct links to its overview and key
     modes.
   - Plain-language comparison table ("How they compare and work together"): primary question
     answered, starting point, main output for a PO, and how Event Storming and DDD connect.
   - "How to use this portal" grid: reading on your own vs. running a presenter-led session.
6. **Update PDF export script and E2E test suite for relocated DDD routes:**
   - Update `scripts/export-pdf.ts:48,59` to navigate to `/ddd/deck/` and `/ddd/cheat-sheet/`.
   - Update `tests/e2e/helpers.ts` (`routes` array: `'./'`, `'ddd/'`, `'ddd/story/'`,
     `'ddd/deck/'`, `'ddd/deck/presenter/'`, `'ddd/glossary/'`, `'ddd/contexts/'`,
     `'ddd/cheat-sheet/'`, `'ddd/faq/'`, `'event-storming/'`).
   - Update `tests/e2e/a11y.spec.ts`, `tests/e2e/routes.spec.ts` (including no-JS checks for
     `/` portal copy and `/ddd/...` routes), `tests/e2e/links.spec.ts:51,56`
     (`ddd/deck/index.html` and `/ddd/deck/#`), `tests/e2e/budget.spec.ts` (adding
     `'ddd/index.html'` to static `<= 5 KiB` list and prefixing DDD routes with `ddd/`),
     `tests/e2e/deck.spec.ts`, `tests/e2e/story.spec.ts`, and `tests/e2e/reference.spec.ts`.

## Technical Details

### `src/lib/approaches.ts` Contract
```ts
import type { IconName } from '@/components/ui/Icon.astro';
import type { Route } from '@/lib/content/links';

export type ApproachId = 'event-storming' | 'ddd';

export interface ApproachNavItem {
  route: Route;
  label: string;
}

export interface ApproachDefinition {
  id: ApproachId;
  name: string;
  shortName: string;
  icon: IconName;
  baseRoute: Route;
  tagline: string;
  purpose: string;
  bestWhen: string;
  primaryQuestion: string;
  startingPoint: string;
  poOutput: string;
  navItems: readonly ApproachNavItem[];
}

export const APPROACHES: readonly ApproachDefinition[] = [
  {
    id: 'event-storming',
    name: 'Event Storming',
    shortName: 'Event Storming',
    icon: 'sticky',
    baseRoute: '/event-storming',
    tagline: 'Put the business story on a wall of stickies',
    purpose: 'Discover what happens over time and surface missing business decisions across roles.',
    bestWhen: 'Starting discovery, aligning teams on a flow, or uncovering hidden assumptions.',
    primaryQuestion: 'What happens over time, and where do people disagree?',
    startingPoint: 'Past-tense business events on a timeline',
    poOutput: 'Shared timeline and a prioritized backlog of open decisions (hot spots)',
    navItems: [{ route: '/event-storming', label: 'Board' }],
  },
  {
    id: 'ddd',
    name: 'Domain-Driven Design',
    shortName: 'DDD',
    icon: 'map',
    baseRoute: '/ddd',
    tagline: 'One world, many models',
    purpose: 'Clarify ubiquitous language, model boundaries, business invariants, and ownership.',
    bestWhen: 'Terms collide across teams, models grow tangled, or ownership rules are unclear.',
    primaryQuestion: 'Which words mean what, and which part of the product owns each rule?',
    startingPoint: 'Language, boundaries, and business invariants',
    poOutput: 'Bounded contexts, per-context glossary, and testable acceptance criteria',
    navItems: [
      { route: '/ddd', label: 'Overview' },
      { route: '/ddd/story', label: 'Story' },
      { route: '/ddd/deck', label: 'Deck' },
      { route: '/ddd/glossary', label: 'Glossary' },
      { route: '/ddd/contexts', label: 'Contexts' },
      { route: '/ddd/cheat-sheet', label: 'Cheat sheet' },
      { route: '/ddd/faq', label: 'FAQ' },
    ],
  },
];

export function getApproach(id: ApproachId): ApproachDefinition {
  const found = APPROACHES.find((a) => a.id === id);
  if (!found) throw new Error(`Unknown approach "${id}".`);
  return found;
}
```

### Sticky Header Rule (`SiteHeader.astro`)
- Wrap Row 1 inside `.site-header` (`position: sticky; top: 0; z-index: 30;`).
- Render Row 2 as a sibling `<nav class="sub-nav" aria-label={...}>` outside `.site-header`
  so Row 2 scrolls normally and does not reduce sticky clearance for `.es-sticky`
  (`top: 3.8rem`) or `.story-scene` (`top: 4.5rem`).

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
2. `dist/index.html` renders the multi-approach portal index containing both "Event Storming"
   and "Domain-Driven Design" headings, approach cards, and the comparison table, with
   gzipped JS `<= 5 KiB` and zero Svelte runtime.
3. `dist/ddd/index.html`, `dist/ddd/story/index.html`, `dist/ddd/deck/index.html`,
   `dist/ddd/deck/presenter/index.html`, `dist/ddd/glossary/index.html`,
   `dist/ddd/contexts/index.html`, `dist/ddd/cheat-sheet/index.html`, and
   `dist/ddd/faq/index.html` all build and pass `routes.spec.ts`, `links.spec.ts`,
   `a11y.spec.ts` (reading + projector themes), and `budget.spec.ts`.
4. Zero files under `src/content/story/00..06`, `src/content/deck/00..12,99`, or
   `src/content/concepts/` are modified.
5. `SiteHeader.astro` renders Row 1 on `/` without Row 2, and renders both Row 1 and Row 2
   on `/ddd/` and `/event-storming/` with valid `aria-current="page"`.

## Non-Goals

- Generalizing the Deck or Story controllers for multiple decks/stories (Step 02).
- Decoupling Event Storming board steps or adding Event Storming Story/Deck (Steps 03-05).
- Moving files inside `src/content/` (Step 06).
- Adding Use-Case 2.0 routes or copy.

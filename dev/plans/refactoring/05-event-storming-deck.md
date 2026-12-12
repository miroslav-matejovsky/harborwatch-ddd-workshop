---
title: "05 - Dedicated Event Storming slide deck and presenter view"
dependencies: ["02", "03", "04"]
effort: "L"
complexity: "medium"
---

## Objective

Create a dedicated 60-minute (plus 90-minute extended and backup) presenter-led Event
Storming workshop deck at `/event-storming/deck/` and `/event-storming/deck/presenter/`
using `DeckPage.astro` and `PresenterPage.astro` (`deckId="event-storming"`), complete with
methodology-neutral diagram variants, PDF export support, automated 1600x900 overflow
verification, and dual-deck BroadcastChannel isolation tests.

## Target Artifacts

- Create:
  - `src/pages/event-storming/deck/index.astro`
  - `src/pages/event-storming/deck/presenter.astro`
  - `src/components/event-storming/EventStormingSlide.astro`
  - `src/content/event-storming/deck/00-opening.mdx`
  - `src/content/event-storming/deck/01-why.mdx`
  - `src/content/event-storming/deck/02-events.mdx`
  - `src/content/event-storming/deck/03-timeline.mdx`
  - `src/content/event-storming/deck/04-mechanics.mdx`
  - `src/content/event-storming/deck/05-disruptions.mdx`
  - `src/content/event-storming/deck/06-hotspots.mdx`
  - `src/content/event-storming/deck/07-next-methodology.mdx`
  - `src/content/event-storming/deck/08-facilitation.mdx`
  - `src/content/event-storming/deck/99-backup.mdx`
- Modify:
  - `src/content.config.ts`
  - `src/components/diagrams/EventWall.astro`
  - `src/components/diagrams/CommandEventPolicy.astro`
  - `src/lib/content/links.ts`
  - `src/lib/approaches.ts`
  - `src/pages/event-storming/index.astro`
  - `src/pages/event-storming/story.astro`
  - `src/content/event-storming/story/06-epilogue.mdx`
  - `src/pages/index.astro`
  - `scripts/export-pdf.ts`
  - `package.json`
  - `tests/unit/integrity.test.ts`
  - `tests/e2e/helpers.ts`
  - `tests/e2e/routes.spec.ts`
  - `tests/e2e/links.spec.ts`
  - `tests/e2e/a11y.spec.ts`
  - `tests/e2e/budget.spec.ts`
  - `tests/e2e/deck.spec.ts`
  - `tests/e2e/story.spec.ts`

## Implementation Tasks

1. **Write failing unit and E2E tests for the Event Storming deck and dual-deck isolation (TDD):**
   - Extend `tests/unit/integrity.test.ts`:
     - Load `mdx('event-storming/deck')` and assert:
       - `esSlideIds.length >= 20` and all slide IDs are unique.
       - Every `<Slide>` in `event-storming/deck` contains `<Notes>`.
       - Every `<Slide story="...">` in `event-storming/deck` resolves in `esStoryStepIds`.
       - Sum of `minutes` across `variant: '60'` files equals `60`.
       - All `<Id>`, `<Ev>`, `<Cmd>` refs exist, and content lint rules (no gendered
         pronouns, no implementation jargon, fictional-only) pass.
   - Extend `tests/e2e/links.spec.ts`:
     - Update the slide-hash check (`links.spec.ts:50-58`) to inspect BOTH
       `dist/ddd/deck/index.html` (for `/ddd/deck/#...`) and
       `dist/event-storming/deck/index.html` (for `/event-storming/deck/#...`).
   - Extend `tests/e2e/deck.spec.ts` with tests for `/event-storming/deck/`:
     - Keyboard/clicker navigation, `?variant=90` extra slides, overview/blank/help.
     - Bidirectional sync between `/event-storming/deck/` and `/event-storming/deck/presenter/`.
     - **Dual-deck isolation test:** open `/ddd/deck/` and `/event-storming/deck/` +
       `/event-storming/deck/presenter/` in the same Playwright browser context; advance
       `/event-storming/deck/presenter/` with `PageDown`; assert `/event-storming/deck/`
       advances while `/ddd/deck/` remains on `#title`.
     - **1600x900 overflow check:** iterate every slide in `/event-storming/deck/?variant=90`
       at its last fragment on a `1280x720` viewport and assert `overflows` is empty.
   - Extend `tests/e2e/story.spec.ts` to verify every `[data-story-link]` on
     `/event-storming/deck/` resolves to a `[data-step]` element on `/event-storming/story/`.
2. **Add `eventStormingDeck` collection and neutral diagram variants:**
   - In `src/content.config.ts`, define and export `eventStormingDeck` with the same schema
     as `deck` (`order`, `section`, `title`, `minutes`, `variant: z.enum(['60', '90', 'backup'])`),
     loading `*.mdx` from `./src/content/event-storming/deck`.
   - In `src/components/diagrams/EventWall.astro`, add optional prop `neutral?: boolean`
     (default `false`). When `neutral` is `true`, omit `sub={c?.data.name}` and
     `family={c?.data.family}` on `<StickyNote />`.
   - In `src/components/diagrams/CommandEventPolicy.astro`, add optional prop
     `neutral?: boolean` (default `false`). When `neutral` is `true`, omit `family` on
     event stickies and render neutral wording in the `Who` table row:
     Command: `"A person or rule triggers it"`, Event: `"Recorded when a business fact happens"`,
     Policy: `"An automatic or manual reaction rule responds"`.
   - Create `src/components/event-storming/EventStormingSlide.astro`:
     ```astro
     ---
     import type { ComponentProps } from 'astro/types';
     import Slide from '@/components/deck/Slide.astro';

     type Props = Omit<ComponentProps<typeof Slide>, 'storyRoute'>;
     ---

     <Slide {...Astro.props} storyRoute="/event-storming/story">
       <slot />
     </Slide>
     ```
3. **Author the 10 Event Storming deck MDX files (60 min total + 90-min extras + backup):**
   Every slide sets `id` (prefixed `es-`), `title`, appropriate `layout` and `density`,
   `<Notes>`, and `story="..."` where linked to `eventStormingStory`:
   - `00-opening.mdx` (`order: 0, section: 'opening', minutes: 0, variant: '60'`):
     `es-title` ("Put the story on the wall"), `es-how-we-work` (uses `<HarborMap />`).
   - `01-why.mdx` (`order: 1, section: 'why', minutes: 5, variant: '60'`):
     `es-kickoff-problem` (`story="es-prologue-1"`), `es-what-it-is` (what Event Storming is
     and is not).
   - `02-events.mdx` (`order: 2, section: 'events', minutes: 8, variant: '60'`):
     `es-orange-stickies` (`story="es-act-1-events"`), `es-ask-events` (`<Ask minutes={3}>`),
     `es-event-wall` (`density="dense"`, renders `<EventWall neutral />`).
   - `03-timeline.mdx` (`order: 3, section: 'timeline', minutes: 8, variant: '60'`):
     `es-order-timeline` (`story="es-act-2-timeline"`), `es-pivotal-gap` (09:31 warning
     resolved vs. 09:50 incident closed, `story="es-act-2-pivotal"`).
   - `04-mechanics.mdx` (`order: 4, section: 'mechanics', minutes: 10, variant: '60'`):
     `es-legend` (`density="compact"`, renders `<EventStormingLegend mode="neutral" compact />`),
     `es-cep` (`density="compact"`, renders `<CommandEventPolicy neutral />`,
     `story="es-act-3-policies"`), `es-read-models` (`variant="90", minutes={3}`: what
     operators need on screen to make a decision).
   - `05-disruptions.mdx` (`order: 5, section: 'disruptions', minutes: 9, variant: '60'`):
     `es-externals` (`story="es-act-4-externals"`), `es-ask-disruptions` (`<Ask minutes={2}>`
     revealing 4 neutral disruption stickies: `TrackLost`, `DeviceFaultDetected`,
     `AreaRestrictionExpired`, `CommunicationEndpointUnavailable`,
     `story="es-act-4-disruptions"`).
   - `06-hotspots.mdx` (`order: 6, section: 'hotspots', minutes: 8, variant: '60'`):
     `es-pink-stickies` (`story="es-act-5-hotspots"`), `es-ask-prioritize` (`<Ask minutes={2}>`
     showing 4 real HarborWatch hot spots and asking POs which needs a decision first,
     `story="es-act-5-decisions"`).
   - `07-next-methodology.mdx` (`order: 7, section: 'next-methodology', minutes: 6, variant: '60'`):
     `es-three-levels` (Big Picture vs. Process Modeling vs. Design-Level: knowing when to
     stop), `es-one-wall-many-paths` (`story="es-epilogue-ddd-lens"`, comparing feeding the
     wall into DDD, backlog refinement, or other methodologies), `es-ddd-lens-deep-dive`
     (`variant="90", minutes={4}`: what the DDD lens adds on top of the neutral wall).
   - `08-facilitation.mdx` (`order: 8, section: 'facilitation', minutes: 6, variant: '60'`):
     `es-run-it` (30-min quick start vs. 2-3 hour session, participants, ground rules),
     `es-next-steps` (`<Ask minutes={2}>`, links to `/event-storming/board`,
     `/event-storming/story`, `/ddd`), `es-qa`.
   - `99-backup.mdx` (`order: 99, section: 'backup', minutes: 0, variant: 'backup'`):
     `es-backup-remote` (remote vs. physical wall tips), `es-backup-antipatterns` (3 common
     traps: debating instead of parking hot spots, jumping to solutions, single-role rooms),
     `es-backup-faq` (common PO questions about Event Storming).
4. **Create `/event-storming/deck/` and `/event-storming/deck/presenter/` pages and wire navigation:**
   - Create `src/pages/event-storming/deck/index.astro` calling `<DeckPage>` with
     `deckId="event-storming"`, `presenterRoute="/event-storming/deck/presenter"`,
     `homeRoute="/event-storming"`, `homeLabel="Event Storming"`, and
     `components={{ ...contentComponents, Ev: NeutralEventName, ...deckComponents, Slide: EventStormingSlide }}`.
   - Create `src/pages/event-storming/deck/presenter.astro` calling `<PresenterPage>` with
     `deckId="event-storming"`, `deckRoute="/event-storming/deck"`.
   - Add `'/event-storming/deck'` and `'/event-storming/deck/presenter'` to `Route` in
     `src/lib/content/links.ts`.
   - Update `event-storming` `navItems` in `src/lib/approaches.ts` to:
     `Overview` (`/event-storming`), `Story` (`/event-storming/story`), `Deck`
     (`/event-storming/deck`), `Board` (`/event-storming/board`).
   - Update `src/pages/event-storming/index.astro` to render the live 60-minute session
     agenda from `getCollection('eventStormingDeck')` plus `"Open the deck"` CTA.
   - Update `src/pages/event-storming/story.astro` header actions and
     `src/content/event-storming/story/06-epilogue.mdx` to include a `"Open the deck"` link
     to `routeUrl('/event-storming/deck')`.
   - Update `src/pages/index.astro` Event Storming card to include direct links to Overview,
     Story, Deck, and Board.
5. **Enable Event Storming PDF export and update E2E rosters/budgets:**
   - Add `'event-storming': { route: '/event-storming/deck/', prefix: 'event-storming-deck' }`
     to `deckTargets` in `scripts/export-pdf.ts`.
   - Add convenience scripts to `package.json`:
     - `"deck:es:pdf": "node scripts/export-pdf.ts deck --approach=event-storming"`
     - `"deck:es:pdf:notes": "node scripts/export-pdf.ts deck --approach=event-storming --notes"`
   - Add `'event-storming/deck/'` and `'event-storming/deck/presenter/'` to
     `tests/e2e/helpers.ts`, `tests/e2e/a11y.spec.ts` (`'event-storming/deck/'`),
     `tests/e2e/routes.spec.ts` (including no-JS readable-slides check for
     `event-storming/deck/`), and `tests/e2e/budget.spec.ts` (both script-only `<= 10 KiB gz`,
     zero Svelte runtime).

## Technical Details

### Scoped Sync and Storage for Event Storming Deck
- `src/pages/event-storming/deck/index.astro` renders `<DeckPage deckId="event-storming" ... />`.
- `src/pages/event-storming/deck/presenter.astro` renders `<PresenterPage deckId="event-storming" ... />`.
- BroadcastChannel name: `harborwatch-deck:event-storming` (isolated from `harborwatch-deck:ddd`).
- Presenter storage keys: `localStorage['hw-parking-lot:event-storming']` and
  `sessionStorage['hw-presenter-timer:event-storming']`.
- Presenter popup window name: `harborwatch-presenter-event-storming`.

### `scripts/export-pdf.ts` Targets Map
```ts
const deckTargets: Record<string, { route: string; prefix: string }> = {
  ddd: { route: '/ddd/deck/', prefix: 'ddd-deck' },
  'event-storming': { route: '/event-storming/deck/', prefix: 'event-storming-deck' },
};
```

### Budget and Overflow Constraints
- Event Storming deck uses zero Svelte islands (`EventWall`, `CommandEventPolicy`,
  `EventStormingLegend`, `StickyNote`, and `HarborMap` are pure Astro components), keeping
  `dist/event-storming/deck/index.html` and `dist/event-storming/deck/presenter/index.html`
  within the `<= 10 KiB` gzipped script-only budget.
- Heavy slides (`es-event-wall`, `es-legend`, `es-cep`) set `density="dense"` or
  `density="compact"` to stay inside the `1600x900` stage without clipping.

## Verification

```sh
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
pnpm deck:pdf
pnpm deck:es:pdf
pnpm deck:es:pdf:notes
```

## Acceptance Criteria

1. `pnpm verify` exits with code 0.
2. `dist/event-storming/deck/index.html` and `dist/event-storming/deck/presenter/index.html`
   each ship `<= 10 KiB` gzipped JS and zero Svelte runtime (`tests/e2e/budget.spec.ts`).
3. Every slide in `/event-storming/deck/?variant=90` fits within `1600x900` with zero
   horizontal or vertical clipping (`tests/e2e/deck.spec.ts`).
4. Advancing `/event-storming/deck/presenter/` moves `/event-storming/deck/` and does NOT
   change slide position on an open `/ddd/deck/` tab (`tests/e2e/deck.spec.ts`).
5. Every `"See it in the story"` link in `/event-storming/deck/` lands on a matching
   `[data-step]` on `/event-storming/story/` (`tests/e2e/story.spec.ts`).
6. `pnpm deck:es:pdf` writes `exports/event-storming-deck.pdf` and `pnpm deck:es:pdf:notes`
   writes `exports/event-storming-deck-notes.pdf` without errors.
7. `tests/unit/integrity.test.ts` confirms 60-minute total duration, `<Notes>` on every
   slide, unique IDs, valid refs, and clean content lint for `eventStormingDeck`.

## Non-Goals

- Reorganizing `src/content/` folders into `shared/`, `ddd/`, and `event-storming/` (Step 06).
- Updating `README.md` and `CONTRIBUTING.md` (Step 06).

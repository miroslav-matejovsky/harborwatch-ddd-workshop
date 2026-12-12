# Contributing

Run `pnpm verify` before opening a pull request. It is what CI runs.

## Approaches and Navigation

- Top-level approaches (`event-storming`, `use-case-2`, `ddd`) are registered once in `src/lib/approaches.ts`.
- All typed routes and cross-link builders live in `src/lib/content/links.ts`. Every internal link must go through `routeUrl(...)` or a typed helper so `BASE_URL` works at both `/` and `/harborwatch`.

## Content

- **Layered content source.** See [src/content/README.md](src/content/README.md) for the exact layout:
  - `src/content/shared/data/*.yaml` holds facts shared by all approaches (cast, roles, scenario, requirements, events, commands, policies).
  - `src/content/ddd/` holds DDD YAML data (`data/`), `concepts/`, `story/`, and `deck/`.
  - `src/content/event-storming/` holds Event Storming YAML data (`data/`), board `steps/`, `story/`, and `deck/`.
  - `src/content/use-case-2/` holds Use-Case 2.0 YAML data (`data/`), `story/`, and `deck/`.
  - Pages and components read from Astro collections defined in `src/content.config.ts`; never repeat facts by hand.
- **Never type an identifier by hand** if it exists in a collection. In MDX use the inline components: `<Id ref="t-204" />`,
  `<Term id="status" />`, `<Ev id="NavigationWarningRaised" />`, `<Cmd id="OpenIncident" />`, `<Ctx id="vessel-tracking" />`.
  Event Storming pages pass `NeutralEventName` as `Ev` so event pills stay methodology-neutral without DDD context badges.
- **YAML order matters.** The loader adds an `order` field from each entry's position in its file, so lists render in
  the order they are written.
- **Ids are permanent.** Deck slide ids, story step ids, glossary ids and context ids appear in URLs and in links
  shared after the session. Rename one only together with every link to it; `tests/unit/integrity.test.ts` and
  `tests/e2e/links.spec.ts` catch broken references.
- **Language.** Plain words for Product Owners; no implementation jargon in stories and decks (speaker notes
  may use it). Use the role name or _they/them_ for people, never gendered pronouns. Stay fictional: no real ports,
  vessels, registries or companies. The content lint tests enforce the basics.
- **Every slide has speaker notes** (`<Notes>`), and every heavy slide sets `density`.

## Components

- **Interactive pieces are Svelte 5 islands** in `src/components/islands/`, and each one is used through its Astro
  wrapper in `src/components/interactive/`. The wrapper picks the data from the collections, sets `client:visible`,
  and provides the no-JavaScript fallback. MDX imports the wrapper, never the island.
- **Every interactive piece works by keyboard** and has a reduced-motion version (`prefersReducedMotion` from
  `svelte/motion` in islands, `@media (prefers-reduced-motion: reduce)` in CSS).
- **Visuals have a text alternative** (a caption, a details table or an accessible name), and **color is never the
  only signal**: context families also carry an icon and a name, classifications a border style, freshness a word.
- **Islands size themselves with container queries.** Each island sits in a `.island-frame`
  (`container-type: inline-size`). Inside decks, sizes are in `em` so they scale with the slide.
- **Avoid class names that are also Tailwind utilities** (`ring`, `sticky`, `border`, `shadow`, `container`…). Tailwind
  generates styles for them, and they leak into scoped components. Prefer specific names such as `orbit` or
  `sticky-note`.
- **No network at runtime.** Fonts come from the Astro Fonts API at build time; no CDN scripts, no analytics. The e2e
  offline test fails if a page requests anything outside the site.

## Decks and Stories

- Decks use the shared `DeckPage.astro` and `PresenterPage.astro` components with a unique `deckId` (`ddd`, `event-storming`, or `use-case-2`), which scopes BroadcastChannel (`harborwatch-deck:<deckId>`) and presenter storage keys (`hw-parking-lot:<deckId>`, `hw-presenter-timer:<deckId>`).
- Slides are `<Slide id layout title …>` blocks in `src/content/ddd/deck/*.mdx`, `src/content/event-storming/deck/*.mdx`, or `src/content/use-case-2/deck/*.mdx`; `<Reveal>` adds a fragment.
- Story pages use `initStoryShell` from `src/lib/story/controller.ts`. Story steps are `<Step id scene={…}>` blocks in `src/content/ddd/story/*.mdx`, `src/content/event-storming/story/*.mdx`, or `src/content/use-case-2/story/*.mdx`. The `scene` object holds only what changes; the controller merges steps up to the active one.

## Tests

- Unit tests sit next to the code (`*.test.ts`) or in `tests/unit/`.
- E2E tests in `tests/e2e/` run against the built site. Wait for an island to hydrate before clicking it (islands
  load when visible): use the `hydrated` helper in `tests/e2e/helpers.ts`.

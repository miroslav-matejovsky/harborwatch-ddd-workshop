# Contributing

Run `pnpm verify` before opening a pull request. It is what CI runs.

## Content

- **One content source.** Contexts, glossary terms, events, commands, policies, the cast of identifiers, hot spots,
  takeaways and the Event Storming board live in `src/content/data/*.yaml`. The story, deck, concepts and Event
  Storming steps are MDX in `src/content/`. Pages and components read from the collections; they never repeat the
  content.
- **Never type an identifier by hand** if it exists in a collection. In MDX use the inline components: `<Id ref="t-204" />`,
  `<Term id="status" />`, `<Ev id="NavigationWarningRaised" />`, `<Cmd id="OpenIncident" />`, `<Ctx id="vessel-tracking" />`.
  In code use the link builders in `src/lib/content/links.ts` (`glossaryUrl`, `contextUrl`, `storyStepUrl`, `slideUrl`…), which
  also handle the base path.
- **YAML order matters.** The loader adds an `order` field from each entry's position in its file, so lists render in
  the order they are written.
- **Ids are permanent.** Deck slide ids, story step ids, glossary ids and context ids appear in URLs and in links
  shared after the session. Rename one only together with every link to it; `tests/unit/integrity.test.ts` and
  `tests/e2e/links.spec.ts` catch broken references.
- **Language.** Plain words for Product Owners; no implementation jargon in the story and the deck (speaker notes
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
  (`container-type: inline-size`). Inside the deck, sizes are in `em` so they scale with the slide.
- **Avoid class names that are also Tailwind utilities** (`ring`, `sticky`, `border`, `shadow`, `container`…). Tailwind
  generates styles for them, and they leak into scoped components. Prefer specific names such as `orbit` or
  `sticky-note`.
- **No network at runtime.** Fonts come from the Astro Fonts API at build time; no CDN scripts, no analytics. The e2e
  offline test fails if a page requests anything outside the site.

## Deck and story

- Slides are `<Slide id layout title …>` blocks in `src/content/deck/*.mdx`; `<Reveal>` adds a fragment (it isn't
  called `Fragment` because that name clashes with MDX). A fragment's `scene="key:value"` writes to the scene bus,
  which islands such as the God Vessel listen to.
- Story steps are `<Step id scene={…}>` blocks in `src/content/story/*.mdx`. The `scene` object holds only what
  changes; the controller merges the steps up to the active one.

## Tests

- Unit tests sit next to the code (`*.test.ts`) or in `tests/unit/`.
- E2E tests in `tests/e2e/` run against the built site. Wait for an island to hydrate before clicking it (islands
  load when visible): use the `hydrated` helper in `tests/e2e/helpers.ts`.

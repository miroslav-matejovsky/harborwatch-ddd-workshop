# 10: App Shell and Landing Page

**Goal:** the layouts, navigation and cross-linking that every route uses, plus the landing page.

**Depends on:** 07, 08 · **Milestone:** M3 Session MVP

---

## Layouts (`src/layouts/`)
- [x] `BaseLayout`: `<head>` (title, description, fonts, theme), skip link, theme attribute, view-transition CSS, fictional disclaimer in the footer (§20).
- [x] `ReferenceLayout`: top navigation (Story, Deck, Glossary, Contexts, Event Storming, Cheat sheet), readable content width. *(FAQ and cheat sheet are also linked from every page footer; the FAQ stays out of the main nav to keep it to the six modes)*
- [x] `DeckLayout`: full screen, no site chrome. *(`/deck` uses `BaseLayout` directly, without the site header)*
- [x] `StoryLayout`: sticky scene + steps column, event rail slot. *(built into `story.astro` + `src/styles/story.css` (one page uses it, so no separate layout))*
- [x] `PrintLayout`: print-only styles for the cheat sheet and the deck PDF. *(print rules in `deck.css` (`?print=1` and `@media print`) and in the cheat-sheet page, rather than a layout)*

## Landing page `/`
- [x] The core message: *"One real world does not require one universal software model."*
- [x] The corollary: *most important DDD decisions are business decisions, so they belong to you.*
- [x] A choice between the story (pre-read, ~10 minutes) and the deck.
- [x] The session agenda (from the deck collection's section data). *(from the deck collection's `title` and `minutes` (60-minute variant))*
- [x] Links to the reference pages and the Event Storming page.

## Cross-linking (`src/lib/content/links.ts`)
- [x] Typed URL builders: `slideUrl(id)`, `storyStepUrl(id)`, `glossaryUrl(term)`, `contextUrl(id)`, `hotspotUrl(n)`. Ids are typed from the collections, so a broken link fails `astro check` or a test. *(`src/lib/content/links.ts`. Ids are `string`, not typed from the collections; broken ids are caught by `tests/unit/integrity.test.ts` and the built-site hash-link checker in `tests/e2e/links.spec.ts` instead)*
- [x] All builders respect `import.meta.env.BASE_URL` (needed if we host under a subpath, see 17).
- [x] Components: "See it in the story" (on slides), "Concept card" (on story steps). *(`Slide story="…"` renders the link; `Step concept="…"` renders the concept link)*

## Global behavior
- [x] Theme toggle (reading / projector high contrast), remembered locally.
- [x] Keyboard help overlay on `?` listing the shortcuts of the current mode. *(`KeyboardHelp` with per-page shortcut lists; the deck has its own)*
- [x] `404.astro` with links back to the main routes.
- [x] Page titles and meta descriptions per route; no tracking.

---

## Done when
- Every route uses a layout, navigation works by keyboard, cross-link builders are tested, and the landing page reads well on a projector and on a laptop.

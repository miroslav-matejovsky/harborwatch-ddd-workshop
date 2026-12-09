# 10: App Shell and Landing Page

**Goal:** the layouts, navigation and cross-linking that every route uses, plus the landing page.

**Depends on:** 07, 08 · **Milestone:** M3 Session MVP

---

## Layouts (`src/layouts/`)
- [ ] `BaseLayout`: `<head>` (title, description, fonts, theme), skip link, theme attribute, view-transition CSS, fictional disclaimer in the footer (§20).
- [ ] `ReferenceLayout`: top navigation (Story, Deck, Glossary, Contexts, Event Storming, Cheat sheet), readable content width.
- [ ] `DeckLayout`: full screen, no site chrome.
- [ ] `StoryLayout`: sticky scene + steps column, event rail slot.
- [ ] `PrintLayout`: print-only styles for the cheat sheet and the deck PDF.

## Landing page `/`
- [ ] The core message: *"One real world does not require one universal software model."*
- [ ] The corollary: *most important DDD decisions are business decisions, so they belong to you.*
- [ ] A choice between the story (pre-read, ~10 minutes) and the deck.
- [ ] The session agenda (from the deck collection's section data).
- [ ] Links to the reference pages and the Event Storming page.

## Cross-linking (`src/lib/content/links.ts`)
- [ ] Typed URL builders: `slideUrl(id)`, `storyStepUrl(id)`, `glossaryUrl(term)`, `contextUrl(id)`, `hotspotUrl(n)`. Ids are typed from the collections, so a broken link fails `astro check` or a test.
- [ ] All builders respect `import.meta.env.BASE_URL` (needed if we host under a subpath, see 17).
- [ ] Components: "See it in the story" (on slides), "Concept card" (on story steps).

## Global behavior
- [ ] Theme toggle (reading / projector high contrast), remembered locally.
- [ ] Keyboard help overlay on `?` listing the shortcuts of the current mode.
- [ ] `404.astro` with links back to the main routes.
- [ ] Page titles and meta descriptions per route; no tracking.

---

## Done when
- Every route uses a layout, navigation works by keyboard, cross-link builders are tested, and the landing page reads well on a projector and on a laptop.

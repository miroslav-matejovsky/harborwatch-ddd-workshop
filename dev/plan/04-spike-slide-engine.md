# 04: Spike: Slide Engine

**Goal:** decide between embedding Reveal.js and building a small custom deck (open decision #10). The deciding features are the **presenter view** and **PDF export** ([evaluation/02](../evaluation/02-presentation-formats.md#points-to-watch-decide-during-implementation-spikes-not-now)).

**Depends on:** 03 · **Milestone:** M1 De-risk · **Timebox:** 2 days

---

## Requirements the winner must meet

| # | Requirement | Must / nice |
|---|---|---|
| 1 | Keyboard and presentation clicker navigation (arrows, PageUp/PageDown, space) | Must |
| 2 | A hash URL per slide, so story steps and other pages can deep-link | Must |
| 3 | Step reveals inside a slide (fragments) | Must |
| 4 | Speaker notes per slide | Must |
| 5 | Presenter window synced with the audience window: current and next slide, notes, timer, planned timing cue | Must |
| 6 | 16:9 stage that scales to any projector resolution | Must |
| 7 | PDF export, one slide per page, notes optional | Must |
| 8 | Svelte islands work inside slides (lens switcher, lifecycle game) and keep their state while navigating | Must |
| 9 | Slides authored in MDX from a content collection, using our own components | Must |
| 10 | Works offline from a static build | Must |
| 11 | Accessible: real headings, focus management, reduced motion | Must |
| 12 | Overview / jump-to-slide (for backup slides) | Nice |
| 13 | 60- and 90-minute variants from the same source | Nice |

## Option A: Reveal.js 6 embedded on `/deck`
- [ ] Load Reveal as an ES module in a `<script>` on the deck page; render MDX slides into `.reveal .slides > section`. *(not tried: Option B met every requirement in the prototype, so the Reveal branch was skipped (see Decision))*
- [ ] Check: speaker-notes plugin in a popup window; whether it runs with our static build and island hydration. *(skipped, see above)*
- [ ] Check: PDF via `?print-pdf` + Playwright `page.pdf()`. *(skipped, see above)*
- [ ] Check: Reveal's theme CSS vs. Tailwind preflight and our tokens; how much of Reveal's styling we'd end up overriding. *(skipped, see above)*
- [ ] Check: do Reveal's DOM transforms or scaling break hydrated islands or their focus handling? *(skipped, see above)*

## Option B: Custom minimal deck
- [x] Slides as `<section>` elements rendered by Astro from MDX; a small TS module in `src/lib/deck/` owns navigation state (slide index, fragment index, hash sync). *(`src/lib/deck/navigation.ts` (pure, unit-tested) + `controller.ts` (DOM))*
- [x] Presenter page `/deck/presenter` renders the same slides scaled down and stays in sync through `BroadcastChannel('harborwatch-deck')` (same origin, works offline, no server). *(same-origin iframes of `/deck/?embed=1` for current and next slide, so islands render exactly as on the projector)*
- [x] 16:9 stage via CSS `aspect-ratio` and container query units, scaled with a CSS transform to fit. *(fixed 1600×900 stage scaled with a `--deck-scale` transform; sizes inside slides in `em`)*
- [x] Print stylesheet (`@page { size: 16in 9in; }`, one section per page) + a Playwright script for the PDF. *(`@page { size: 1600px 900px }` and `scripts/export-pdf.ts` (`pnpm deck:pdf`, `deck:pdf:notes`))*
- [x] Estimate the remaining effort for overview mode, timer and variants. *(built instead of estimated: overview, timer, pace cue and variants are in 12)*

## Prototype content (same for both)
Three slides: a title slide, a diagram slide with two fragments, and a slide with an embedded Svelte island and notes.

---

## Evaluation
- [x] Fill the requirements table with ✔ / ✖ / effort for each option. *(all 13 met by Option B, see Decision)*
- [x] Measure JS shipped on `/deck` for each option. *(about 46 KiB gzip including every island (loaded as each becomes visible), plus 6 KiB inline)*
- [ ] Try both with a real clicker and a second screen if available. *(not possible here: PageUp/PageDown/B/period are handled and tested in Playwright; try a real clicker and second screen before the session)*

## Output
- A short decision note at the bottom of this file, and decision #10 closed in [evaluation/33](../evaluation/33-risks-and-open-questions.md).
- Keep the winning prototype as the starting point for step 12; delete the other.

**Leaning (to be confirmed by the spike):** custom. Our needs are bounded and well known, and the deck has to integrate deeply with content collections, islands and story cross-links; that is where an embedded engine tends to fight back.

## Decision
**Custom minimal deck (Option B), decided 2026-12-09; closes decision #10.**

| # | Requirement | Custom deck |
|---|---|---|
| 1 | Keyboard and clicker | ✔ arrows, PageUp/PageDown, space, Home/End, B/period, plus swipe |
| 2 | Hash URL per slide | ✔ `#slide-id` and `#slide-id/fragment` |
| 3 | Fragments | ✔ `<Reveal>` (fade, highlight, scene) and `items` for list-by-list reveals |
| 4 | Speaker notes | ✔ `<Notes>` per slide; `?notes=1` shows them inline |
| 5 | Presenter window | ✔ current and next slide, notes, timer, planned cue and pace, parking lot; `BroadcastChannel` both ways |
| 6 | 16:9 scaling | ✔ |
| 7 | PDF export | ✔ one slide per page (45 pages for 45 slides), notes optional |
| 8 | Islands keep state | ✔ every slide stays in the DOM; only visibility changes |
| 9 | MDX slides from a collection | ✔ `src/content/deck/*.mdx` with our components |
| 10 | Offline | ✔ |
| 11 | Accessible | ✔ real headings, `aria-roledescription="slide"`, live region, focus kept on the deck, reduced motion; axe-clean in both themes |
| 12 | Overview | ✔ `O`, with backup slides at the end |
| 13 | 60/90 variants | ✔ `?variant=90`, from per-slide `variant` |

Why not Reveal: the deck needed our own MDX components, islands that keep state, a presenter view showing real islands, and PDF export. A small engine (about 800 lines of TypeScript across navigation, controller and presenter) covered all of that without overriding a theme or fighting its DOM transforms. Reveal was not prototyped; reconsider only if the custom deck grows features it doesn't have (for example, auto-animate between slides).

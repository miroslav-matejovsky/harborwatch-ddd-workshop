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
- [ ] Load Reveal as an ES module in a `<script>` on the deck page; render MDX slides into `.reveal .slides > section`.
- [ ] Check: speaker-notes plugin in a popup window; whether it runs with our static build and island hydration.
- [ ] Check: PDF via `?print-pdf` + Playwright `page.pdf()`.
- [ ] Check: Reveal's theme CSS vs. Tailwind preflight and our tokens; how much of Reveal's styling we'd end up overriding.
- [ ] Check: do Reveal's DOM transforms or scaling break hydrated islands or their focus handling?

## Option B: Custom minimal deck
- [ ] Slides as `<section>` elements rendered by Astro from MDX; a small TS module in `src/lib/deck/` owns navigation state (slide index, fragment index, hash sync).
- [ ] Presenter page `/deck/presenter` renders the same slides scaled down and stays in sync through `BroadcastChannel('harborwatch-deck')` (same origin, works offline, no server).
- [ ] 16:9 stage via CSS `aspect-ratio` and container query units, scaled with a CSS transform to fit.
- [ ] Print stylesheet (`@page { size: 16in 9in; }`, one section per page) + a Playwright script for the PDF.
- [ ] Estimate the remaining effort for overview mode, timer and variants.

## Prototype content (same for both)
Three slides: a title slide, a diagram slide with two fragments, and a slide with an embedded Svelte island and notes.

---

## Evaluation
- [ ] Fill the requirements table with ✔ / ✖ / effort for each option.
- [ ] Measure JS shipped on `/deck` for each option.
- [ ] Try both with a real clicker and a second screen if available.

## Output
- A short decision note at the bottom of this file, and decision #10 closed in [evaluation/33](../evaluation/33-risks-and-open-questions.md).
- Keep the winning prototype as the starting point for step 12; delete the other.

**Leaning (to be confirmed by the spike):** custom. Our needs are bounded and well known, and the deck has to integrate deeply with content collections, islands and story cross-links; that is where an embedded engine tends to fight back.

## Decision
_(fill in after the spike)_

# 15: Event Storming Page (`/event-storming`)

**Goal:** a self-paced page where the Port Vellmar board builds up one layer at a time, following the workshop steps in §16 ([evaluation/20](../evaluation/20-event-storming.md#the-event-storming-page)).

**Depends on:** 05 (step engine), 08, 09 (sticky kit) · **Milestone:** M4 After the session

---

## Board walkthrough (step engine, stepper mode available)

| Step | Appears on the board |
|---|---|
| 1 | Orange event stickies, unordered |
| 2 | Events in timeline order |
| 3 | Blue commands and yellow actors |
| 4 | Lilac policies |
| 5 | Pale-yellow aggregates |
| 6 | Pink external systems and sources |
| 7 | Hot-pink hot spots |
| 8 | Candidate context boundaries drawn around clusters (hypotheses, compared with §6) |

- [x] Board layout: decide between SVG and CSS grid. It is wide, so it needs a plan for small screens (horizontal scroll with a mini-map, or a zoomed-out overview plus focus per step). *(**decided: absolutely positioned HTML stickies on a CSS cell grid** (positions as `--col`/`--row` custom properties), reusing `StickyNote`. Small screens: the board scrolls sideways in a focusable region, a *Fit the board to the screen* toggle zooms it out, and on phones it starts at 70% with icon-only step buttons)*
- [x] All stickies come from the events, commands, policies, hot spots and contexts collections; positions come from a small layout file, not hand-written markup. *(positions in `src/content/data/board.yaml`; labels from the collections)*
- [x] Step 1 → 2 reorders the same stickies (reuse the movement technique from the God Vessel). *(CSS transform transition between a deterministic scatter and the timeline; instant under reduced motion)*

## After the walkthrough
- [x] The legend as a side key, visible throughout.
- [x] The 16 expected hot spots, each linked to its concept or glossary entry. *(each with its § sources and links to concepts and glossary terms; `#hotspot-N` anchors)*
- [x] **Disruption variant** toggle: adds DeviceFaultDetected, TrackLost, AreaRestrictionExpired… and the new hot spots they raise. *(adds the disruption events and their hot spots to the board; the hot-spot list marks them)*
- [x] "How to run a real workshop": participants, format, ground rules, what to take away. *(`src/content/event-storming/90-workshop.mdx`)*
- [x] Closing questions; an offer of a hands-on workshop (wording depends on decision #12). *(closing questions included; the workshop offer is phrased as a question ("Would a hands-on workshop on your own area be useful?") until decision #12 is made)*

## Cross-links
- [x] Pointer slide in the deck's closing section; link from the story epilogue. *(slide `next-steps` and story step `epilogue-event-storming`)*

Stretch: the drag-to-order exercise ([18](18-stretch-features.md)).

---

## Done when
- The board builds correctly forwards and backwards (scroll and stepper), the disruption toggle works, the page is usable on a laptop and readable on a phone, and it passes axe.

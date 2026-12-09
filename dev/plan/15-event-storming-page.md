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

- [ ] Board layout: decide between SVG and CSS grid. It is wide, so it needs a plan for small screens (horizontal scroll with a mini-map, or a zoomed-out overview plus focus per step).
- [ ] All stickies come from the events, commands, policies, hot spots and contexts collections; positions come from a small layout file, not hand-written markup.
- [ ] Step 1 → 2 reorders the same stickies (reuse the movement technique from the God Vessel).

## After the walkthrough
- [ ] The legend as a side key, visible throughout.
- [ ] The 16 expected hot spots, each linked to its concept or glossary entry.
- [ ] **Disruption variant** toggle: adds DeviceFaultDetected, TrackLost, AreaRestrictionExpired… and the new hot spots they raise.
- [ ] "How to run a real workshop": participants, format, ground rules, what to take away.
- [ ] Closing questions; an offer of a hands-on workshop (wording depends on decision #12).

## Cross-links
- [ ] Pointer slide in the deck's closing section; link from the story epilogue.

Stretch: the drag-to-order exercise ([18](18-stretch-features.md)).

---

## Done when
- The board builds correctly forwards and backwards (scroll and stepper), the disruption toggle works, the page is usable on a laptop and readable on a phone, and it passes axe.

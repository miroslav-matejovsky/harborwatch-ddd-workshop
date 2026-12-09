# 12: Deck and Presenter View

**Goal:** the deck that carries the 60-minute presenter-led session: about 35 slides, speaker notes, backup slides, a synced presenter view and a PDF export ([evaluation/03](../evaluation/03-narrative-and-session-plan.md#deck-structure-deck-60-minute-session)).

**Depends on:** 04 (engine decision), 09, 10, 11 · **Milestone:** M3 Session MVP · **This is the core of the session.**

---

## Engine (finish what the spike started)
- [x] Navigation, fragments, hash per slide, clicker support.
- [x] Overview / jump mode (for reaching backup slides on request). *(`O`; the presenter view also has a jump list)*
- [x] Variants: each slide has `variant: 60 | 90 | backup`; `/deck` shows the 60-minute set, `/deck?variant=90` adds the extended slides, backup slides follow the closing slide. *(45 slides in the 60-minute set)*
- [x] Embedded islands keep their state when leaving and returning to a slide.

## Slide components (`src/components/deck/`)
- [x] `Slide`, `Notes`, `Fragment`. *(`Fragment` is called `Reveal`, because MDX reserves `Fragment`)*
- [x] Layouts: title, statement, diagram, two-column comparison, quotation (§ sources), question to the room, demo, section divider. *(plus `density` (compact, dense) for the heavier slides)*
- [x] "See it in the story" link on slides that have a matching story step.

## Content (`src/content/deck/*.mdx`, one file per section)

| # | Section | Slides | Min |
|---|---|---|---|
| 0 | Title, agenda, how we'll work | 2 | — |
| 1 | Why we're here: the 09:14 question, the God Vessel, the core message | 3 | 3 |
| 2 | One vessel, many models (lens switcher) | 1 | 5 |
| 3 | Ubiquitous Language | 3 | 6 |
| 4 | Bounded Contexts (incl. red-vessel trap, "Who owns this?") | 4 | 8 |
| 5 | Subdomains | 2 | 3 |
| 6 | Context Map | 1 | 2 |
| 7 | Entities & Value Objects | 3 | 4 |
| 8 | Aggregates & Invariants (lifecycle game) | 3 | 5 |
| 9 | Repositories | 1 | 1 |
| 10 | Domain Events & Policies | 3 | 4 |
| 11 | Consistency & Time | 2 | 3 |
| 12 | Your role: Requirement A | 4 | 8 |
| 13 | Takeaways, next steps (pointer to `/event-storming`), Q&A | 3 | 8 |
| — | Backup: Requirements B and C, context-map patterns, subdomain ↔ context mapping, internal vs. integration events, FAQ answers | ~8 | — |

- [x] Write the slides section by section, visuals from the kit (09) and islands (11); text kept short. *(sections 0–13 plus nine backup slides; slide counts per section close to the table above)*
- [x] Speaker notes for every slide: 2–4 talking points, the HarborWatch example (cast ids), the "why it matters to you" line, the question to the room, a transition sentence, and a cumulative timing cue ("should be at 22:00 here") ([evaluation/03](../evaluation/03-narrative-and-session-plan.md#speaker-notes)). *(every slide has notes (enforced by a unit test). The cumulative timing cue is computed from section minutes by `plannedCues` and shown in the presenter view, so the notes don't repeat it)*
- [x] Opening: reuse the `GodVessel` island directly in the slide rather than embedding the story page. *(slide `god-vessel`; the break-apart is a fragment)*

## Presenter view `/deck/presenter`
- [x] Current slide, next slide preview, notes, elapsed timer, planned timing cue with ahead/behind indicator.
- [x] Sync with the audience window (from the spike; `BroadcastChannel`). Either window can drive. *(covered by `tests/e2e/deck.spec.ts`)*
- [x] Optional: a parking-lot text box saved in `localStorage`, for questions to follow up on.

## PDF export
- [x] Print stylesheet: one slide per page, 16:9, islands rendered in their static state, fragments all visible. *(`?print=1`, and `@media print`)*
- [x] `scripts/export-pdf.ts` (Playwright `page.pdf()`), run as `pnpm deck:pdf`; optional variant with notes. *(`pnpm deck:pdf` (45 pages), `deck:pdf:notes`, and `--variant=90`)*

---

## Done when
- A full 60-minute rehearsal runs on two screens (audience + presenter) with a clicker, on a projector or at projector resolution, and lands within ±3 minutes.
- The PDF export contains every main and backup slide and is readable.
- Every slide has notes; every interactive moment from the 60-minute catalog in [evaluation/30](../evaluation/30-engagement-and-discussion.md#catalog-of-interactive-moments) has a slide.

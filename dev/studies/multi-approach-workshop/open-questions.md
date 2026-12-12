# Open Questions: Multi-Approach Workshop Portal

Questions to resolve before turning this study into an implementation plan in `dev/plans/`.

## 1. Should existing DDD pages move under `/ddd/` or stay at the root?

- **Context:**
  Today DDD pages live at `/story/`, `/deck/`, `/glossary/`, `/contexts/`, `/cheat-sheet/`,
  and `/faq/`. Every link inside `src/` and `src/content/` uses `src/lib/content/links.ts`,
  so moving the 7 Astro page wrappers into `src/pages/ddd/` does not require rewriting DDD
  MDX or YAML content. Keeping them at the root avoids moving any DDD page files, but makes
  DDD look like the default approach while new approaches live under `/event-storming/` and
  `/use-case-2/`.
- **Recommendation:**
  Move DDD pages under `/ddd/` (Option R2) so every approach follows the same URL pattern
  (`/<approach>/`, `/<approach>/story/`, `/<approach>/deck/`). Add Astro static redirects
  only if existing links have already been shared externally.
- **Why it is important:**
  Sets the permanent URL layout, prevents future route collisions (such as multiple cheat
  sheets or FAQs), and aligns with Principle 3 (Exploration Over Prescription).

## 2. How far should Event Storming be decoupled from DDD on the interactive board?

- **Context:**
  The current Event Storming board mixes methodology-neutral discovery (events, timeline,
  actors, commands, read models, policies, external systems, hot spots) with two DDD-specific
  steps (Step 5: Aggregates; Step 8: Candidate Bounded Contexts) and shows DDD context labels
  on orange event stickies from Step 1.
- **Recommendation:**
  Use Option ES-1: keep the core discovery walk (Steps 1-6) methodology-neutral (no DDD
  context labels on Step 1 stickies), and turn DDD (Aggregates + Candidate Contexts) and
  Use-Case 2.0 (Goals + Flows + Thin Slices) into optional overlay lenses on the completed
  board. Label hot-spot links to DDD clearly as cross-approach links.
- **Why it is important:**
  Determines whether a Product Owner using Event Storming with Use-Case 2.0 encounters DDD
  jargon (like Aggregates) mid-walkthrough, and how visually clear the bridge between
  Event Storming and downstream methods is.

## 3. Should Event Storming have both a Story page and a separate Board page?

- **Context:**
  Unlike DDD's `/story/`, the current `/event-storming/` page already combines scroll-driven
  steps with a sticky interactive board, 19 hot spots, and a workshop guide. As a standalone
  approach, Event Storming now needs its own story and slide deck.
- **Recommendation:**
  Keep `/event-storming/story/` as a focused ~10-minute narrative (how a HarborWatch team
  runs discovery on the 09:14 scenario, using the board as its sticky visual) and keep
  `/event-storming/board/` as a direct interactive explorer + full hot-spot decision backlog
  + facilitation guide for live team workshops.
- **Why it is important:**
  Decides whether POs get a clean pre-read story separate from the reference workshop board
  (matching DDD's `/story` vs `/contexts` split) or a single combined page.

## 4. Which navigation bar layout do you prefer across approaches?

- **Context:**
  The current header holds 6 links in one sticky row. With 3+ approaches (each having a
  story, deck, and reference pages), one flat row will overflow. Two non-JS patterns work
  cleanly:
  - Option N1 (Two-tier): Top sticky bar switches approaches (`Overview | Event Storming |
    DDD | Use-Case 2.0`); a non-sticky sub-bar below shows the active approach's pages.
  - Option N2 (Single-row scoped): Top bar shows `HarborWatch / <Approach>` plus only that
    approach's pages, with a back link to `/`.
- **Recommendation:**
  Option N1 with only Row 1 sticky. It enables 1-click comparison across approaches without
  stealing vertical viewport height from the sticky Event Storming board or scrollytelling
  harbor map.
- **Why it is important:**
  Affects every page layout, mobile header behavior, and the sticky offset of the Event
  Storming board and story scenes.

## 5. Should `src/content/` stay in place for DDD or be reorganized into `shared/` + approach folders?

- **Context:**
  Only `src/content.config.ts` and `tests/unit/integrity.test.ts` read `src/content/` file
  paths directly. Moving existing files into `src/content/shared/` and `src/content/ddd/`
  changes zero lines inside DDD MDX or YAML files, while keeping `src/content/data/`,
  `deck/`, and `story/` in place minimizes git file-move diff.
- **Recommendation:**
  Reorganize into `src/content/shared/`, `src/content/ddd/`, `src/content/event-storming/`,
  and `src/content/use-case-2/` (Option C2) so shared HarborWatch facts vs. approach-owned
  content are unmistakably clear before adding Use-Case 2.0 and future approaches.
- **Why it is important:**
  Sets the file-organization convention that every future approach will copy.

## 6. What is the minimum deliverable set for Use-Case 2.0 in the first iteration?

- **Context:**
  DDD currently has 7 pages (Overview, Story, Deck, Glossary, Contexts, Cheat sheet, FAQ)
  plus 9 interactive Svelte islands. Building all of those for Use-Case 2.0 up front would be
  a large scope and risk violating Principle 1 (Clarity Over Completeness).
- **Recommendation:**
  Start Use-Case 2.0 with:
  1. Overview page (`/use-case-2/`)
  2. Dedicated 10-minute Story (`/use-case-2/story/`) on the 09:14 scenario and Requirement A
  3. Dedicated 60-minute Deck + Presenter view (`/use-case-2/deck/`, `/presenter/`)
  4. One focused interactive island (Slice Explorer) and optionally a printable A4 cheat sheet.
  Add FAQ or deeper reference pages only after testing the core workshop with POs.
- **Why it is important:**
  Keeps the first multi-approach iteration small, testable, and focused on real PO value.

## 7. Should there be a shared HarborWatch scenario intro page, or is `/` enough?

- **Context:**
  Every approach uses the same HarborWatch setting (Port Vellmar, 09:14, Northern Star,
  RA-07, 6 business roles, Requirement A). Today the scenario is introduced on `/` and inside
  DDD's prologue.
- **Recommendation:**
  Introduce the shared scenario briefly in the `/` hero and let each approach's Story
  prologue re-anchor the 09:14 moment in 2-3 sentences so each story remains self-contained
  when sent as a standalone workshop pre-read. Do not add a separate `/scenario/` page yet
  (YAGNI).
- **Why it is important:**
  Ensures a presenter can send a single story link (for example `/use-case-2/story/`) as a
  pre-read without requiring POs to read two pages first.

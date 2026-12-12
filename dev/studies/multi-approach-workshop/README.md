# Study: Multi-Approach Workshop Portal (DDD, Event Storming, Use-Case 2.0)

Status: Study complete, no code changes made.
Snapshot date: 2026-12-12 (branch `mirmat-wip`, commit `c2df99b`).

Evidence files:
- `evidence/current-architecture.md`
- `evidence/event-storming-coupling.md`
- `open-questions.md`

Guiding principles evaluated against (`dev/principles/README.md`):
- P1: Clarity Over Completeness (plain language, progressive detail, accessible to POs)
- P2: Learning by Example (consistent HarborWatch scenario across methodologies)
- P3: Exploration Over Prescription (tools to compare, not one mandatory methodology)

## 1. Goal and Constraints

Transform the HarborWatch DDD workshop into a multi-approach workshop portal for Product
Owners that:
1. Introduces multiple discovery and modeling approaches on the index page (starting with
   Event Storming, Domain-Driven Design, and Use-Case 2.0) and explains their purposes.
2. Extracts Event Storming out of DDD as a standalone, methodology-neutral approach that
   supports DDD, Use-Case 2.0, and other methodologies.
3. Gives each approach its own dedicated interactive story and presenter-led slide deck
   (plus presenter view and PDF export).
4. Reuses the same fictional HarborWatch scenario (Port Vellmar, 09:14, Northern Star
   entering restricted area RA-07) across all approaches so POs can compare them directly.
5. Keeps impact on existing DDD materials minimal.

## 2. Key Findings from the Codebase

Every finding below is documented in `evidence/current-architecture.md` and
`evidence/event-storming-coupling.md`:

1. **Links are already centralized.** Zero hardcoded internal route hrefs exist in `src/`
   or `src/content/`. Every cross-link flows through `src/lib/content/links.ts`. This keeps
   route restructuring low-risk.
2. **Content paths are isolated.** Only two files (`src/content.config.ts` and
   `tests/unit/integrity.test.ts`) read `src/content/` paths directly. All pages and
   components query Astro collections by name.
3. **Core logic is already mostly approach-agnostic.** `src/lib/deck/navigation.ts`,
   `src/lib/steps/engine.ts`, `src/lib/scene.ts`, `HarborMap.astro`, and `StickyNote.astro`
   have no DDD lock-in. Only a small set of global keys and page wrappers are hardcoded to
   one deck/story (BroadcastChannel name, localStorage/sessionStorage keys, `Slide.astro`
   story link, `Step.astro` concept lookup, `story/controller.ts` DOM adapter).
4. **DDD barely depends on Event Storming.** 7 of 8 DDD story files, 11 of 15 DDD deck
   files, all 10 concept files, and 14 of 15 DDD YAML files do not reference Event Storming
   at all. Remaining references are mostly closing cross-links and speaker notes.
5. **Event Storming is currently coupled to DDD in 7 specific ways.** Most notably: orange
   event stickies show DDD context names from Step 1, Step 5 teaches DDD Aggregates, Step 8
   frames boundaries only as DDD Bounded Contexts, and all 19 hot spots link directly to
   DDD glossary/concept anchors without framing.
6. **Tests enforce strict offline, a11y, link, and JS budgets.** `budget.spec.ts` asserts
   exact Svelte island counts and tight gzipped JS limits (<= 5 KiB static, <= 10 KiB
   script-only, <= 15 KiB per island). New approaches should stay Astro-first with small,
   targeted islands.

## 3. Decision 1: URL and Route Architecture

Three structural options were evaluated.

### Option R1: Keep DDD at Existing Root Routes, Prefix New Approaches
```text
/                         -> Portal index (introduces all approaches)
/ddd/                     -> DDD overview (current index.astro hero + agenda)
/story/                   -> DDD story (unchanged)
/deck/, /deck/presenter/  -> DDD deck (unchanged)
/glossary/, /contexts/, /cheat-sheet/, /faq/ -> DDD reference pages (unchanged)

/event-storming/          -> Event Storming overview
/event-storming/story/    -> Event Storming story
/event-storming/deck/     -> Event Storming deck (+ /presenter/)
/event-storming/board/    -> Interactive board + hot spots + guide

/use-case-2/              -> Use-Case 2.0 overview
/use-case-2/story/        -> Use-Case 2.0 story
/use-case-2/deck/         -> Use-Case 2.0 deck (+ /presenter/)
```

### Option R2: Uniform Approach Namespaces (Recommended)
```text
/                         -> Portal index (introduces HarborWatch + all approaches)

/event-storming/          -> Event Storming overview
/event-storming/story/    -> Event Storming story (10-min pre-read)
/event-storming/deck/     -> Event Storming deck (+ /presenter/)
/event-storming/board/    -> Interactive Event Storming board + hot spots + guide

/ddd/                     -> DDD overview (current index.astro hero + agenda)
/ddd/story/               -> DDD story
/ddd/deck/                -> DDD deck (+ /presenter/)
/ddd/glossary/            -> DDD glossary
/ddd/contexts/            -> DDD bounded contexts explorer
/ddd/cheat-sheet/         -> DDD printable A4 cheat sheet
/ddd/faq/                 -> DDD FAQ

/use-case-2/              -> Use-Case 2.0 overview
/use-case-2/story/        -> Use-Case 2.0 story (10-min pre-read)
/use-case-2/deck/         -> Use-Case 2.0 deck (+ /presenter/)
/use-case-2/cheat-sheet/  -> Use-Case 2.0 printable A4 cheat sheet (optional)
```

### Option R3: Separate Astro Sites or Repositories per Approach
Rejected. Breaks shared HarborWatch data (`cast.yaml`, `roles.yaml`, `scenario.yaml`,
`HarborMap.astro`), prevents side-by-side comparison on one offline laptop build, and
duplicates deck/story/theme infrastructure across sites.

### Evaluation of R1 vs. R2

| Criterion                   | R1 (DDD at root)                | R2 (Uniform prefixes)            |
| --------------------------- | ------------------------------- | -------------------------------- |
| Disruption to DDD content   | None                            | Almost none (file moves only;    |
|                             |                                 | 0 edits in 18+ DDD MDX files     |
|                             |                                 | because links use `links.ts`)    |
| Disruption to DDD tests     | Minimal                         | Mechanical route prefix updates  |
| Existing external bookmarks | Preserved automatically         | Broken unless static redirects   |
|                             |                                 | added in `astro.config.ts`       |
| Principle 3 (Equal tools)   | Weak (DDD owns root `/story`,   | Strong (every approach is an     |
|                             | `/deck`, `/glossary`)           | equal peer under `/<approach>/`) |
| Principle 1 (Clarity)       | Confusing URLs when switching   | Predictable pattern for POs and  |
|                             | between `/story` and `/uc2/...` | presenters (`/<approach>/deck/`) |
| Future route collisions     | High (only one `/cheat-sheet`,  | None (each approach can own its  |
|                             | `/glossary`, `/faq`)            | own `/cheat-sheet`, `/faq`, ...) |

**Recommendation: Option R2 (Uniform Approach Namespaces).**
Because `src/lib/content/links.ts` centralizes every link in `src/` and `src/content/`,
moving the 7 DDD page wrappers into `src/pages/ddd/` touches almost zero DDD content files
while giving every approach equal standing (Principle 3) and preventing route collisions.
Per `AGENTS.md`, the repository is in its experimentation phase and favors clean architecture
over legacy URL compatibility. If old links must keep working, Astro static `redirects` can
map `/story/` -> `/ddd/story/` (and peers) in `astro.config.ts` without touching DDD content.

Note: If zero URL movement on DDD is strictly required, Option R1 remains viable as a
fallback with the same engine architecture.

## 4. Decision 2: Portal Index and Navigation

### Portal Index Page (`/`)
The current `src/pages/index.astro` moves to `/ddd/` (preserving the existing DDD hero,
mode cards, and 60-minute session agenda almost verbatim). The new `/` becomes a concise
multi-approach guide aligned with Principles 1, 2, and 3:

```text
+-------------------------------------------------------------------------+
| [HarborWatch]  Product discovery & modeling   Overview | ES | DDD | UC2 |
+-------------------------------------------------------------------------+
| HERO: One fictional harbor, multiple ways to understand it              |
| Left: Port Vellmar, 09:14. Northern Star enters RA-07.                  |
|       Different questions call for different tools. Explore the same    |
|       product scenario through three complementary approaches.          |
| Right: <HarborMap /> (reused as-is)                                     |
+-------------------------------------------------------------------------+
| CHOOSE AN APPROACH (3 equal cards, extensible grid)                     |
|                                                                         |
| +--------------------+ +--------------------+ +--------------------+    |
| | Event Storming     | | DDD                | | Use-Case 2.0       |    |
| | Discover events,   | | Untangle language, | | Turn user goals    |    |
| | timelines, rules,  | | model boundaries,  | | into flows and     |    |
| | and open decisions | | and ownership.     | | thin delivery      |    |
| | across roles.      | |                    | | slices.            |    |
| |                    | |                    | |                    |    |
| | Best when: ...     | | Best when: ...     | | Best when: ...     |    |
| | [Overview]         | | [Overview]         | | [Overview]         |    |
| | [Story] [Deck]     | | [Story] [Deck]     | | [Story] [Deck]     |    |
| +--------------------+ +--------------------+ +--------------------+    |
+-------------------------------------------------------------------------+
| HOW THEY COMPARE AND WORK TOGETHER (plain-language table)               |
| - Primary question each answers                                         |
| - Starting point (facts / boundaries / user goals)                      |
| - Main PO output (decision backlog / language+rules / slices)           |
| - Typical flow: Event Storming discovers -> DDD models boundaries OR    |
|   Use-Case 2.0 slices delivery (not mutually exclusive)                 |
+-------------------------------------------------------------------------+
| HOW TO USE THIS PORTAL                                                  |
| - Reading on your own: each approach has a 10-minute story              |
| - Running a workshop: each approach has a presenter-led deck (P, T, O)  |
+-------------------------------------------------------------------------+
```

### Navigation Options

Three navigation patterns were evaluated for `SiteHeader.astro`:

- **Option N1: Two-Tier Navigation (Portal Bar + Approach Sub-Bar)**
  - Row 1 (always visible): Brand (`HarborWatch`) + `Overview` | `Event Storming` | `DDD` |
    `Use-Case 2.0` + `ThemeToggle`.
  - Row 2 (shown only on approach pages): That approach's own links, e.g.:
    - Inside DDD: `Overview | Story | Deck | Glossary | Contexts | Cheat sheet | FAQ`
    - Inside Event Storming: `Overview | Story | Deck | Board`
    - Inside Use-Case 2.0: `Overview | Story | Deck | Cheat sheet`
  - Pros: Zero JS, clear WCAG landmarks (`aria-label="Approaches"` and
    `aria-label="<Approach> pages"`), 1-click switching across approaches (Principle 3),
    scales cleanly to 4-5 approaches.
  - Watch-out: Adds ~2.5rem height on desktop; `.es-sticky` in `event-storming.astro:137`
    (`top: 3.8rem`) and `scroll-margin-top` offsets need adjustment (or only Row 1 stays
    sticky while Row 2 scrolls away, which saves sticky vertical space!).

- **Option N2: Single-Row Approach-Scoped Header**
  - On `/`: Shows `HarborWatch` + approach links (`Event Storming`, `DDD`, `Use-Case 2.0`).
  - Inside an approach: Shows `HarborWatch / <Approach>` + that approach's pages in one row,
    with a small "All approaches" back link.
  - Pros: Zero extra vertical height (sticky board and scrollytelling keep full viewport).
  - Cons: Switching between DDD and Use-Case 2.0 takes two clicks (via `/`).

- **Option N3: Dropdown Menus in Top Bar**
  - Rejected. Requires JS or complex focus/Escape handling for WCAG keyboard compliance,
    clashes with the zero-JS static reading experience tested in `routes.spec.ts:33-71`.

**Recommendation: Option N1 with non-sticky Row 2 (or sticky Row 1 only).**
Row 1 keeps instant 1-click approach switching (Principle 3) and zero JS; letting Row 2
scroll naturally avoids eating sticky viewport space on the Event Storming board and story
pages. (If minimal visual chrome is preferred, Option N2 is a clean alternative; listed in
`open-questions.md`.)

Also update `BaseLayout.astro`:
- Title template (`BaseLayout.astro:19`): use `"HarborWatch: Product Discovery & Modeling"` on
  `/` and `"<Page> | <Approach> | HarborWatch"` on approach pages.
- Footer disclaimer (`BaseLayout.astro:53-56`): change "invented for teaching Domain-Driven
  Design" to "invented for teaching product discovery and modeling approaches".
- Footer utility links (`BaseLayout.astro:61-62`): point to active approach's FAQ/cheat sheet
  when available, or portal overview on `/`.

## 5. Decision 3: Extracting and Adapting Event Storming

Current state (`evidence/event-storming-coupling.md`): Event Storming is a single board page
embedded in DDD, mixing Big Picture discovery (Steps 1-4, 6-7) with DDD Design-Level steps
(Step 5 Aggregates, Step 8 Candidate Bounded Contexts) and stamping DDD contexts onto Step 1
event stickies.

### How to Adapt the Board (3 Options)

- **Option ES-1: Neutral Discovery Core + Optional Methodology Lenses (Recommended)**
  - Core board walk (Steps 1-6) is 100% methodology-neutral (Big Picture + Process Modeling):
    1. Write down what happened (orange events, **without** DDD context names/colors stamped
       on them during discovery).
    2. Put them in order (timeline + pivotal events + optional disruptions toggle).
    3. Who triggered it and what did they see? (actors, commands, read models).
    4. Whenever... then... (policies / reaction rules).
    5. What comes from outside? (external systems & sources).
    6. Mark the questions (19 hot spots: open business decisions).
  - Final step / board toggle (**"Where do you go next?" Lenses**):
    - **Plain grouping (default)**: Logical workflow phases / areas of responsibility.
    - **DDD lens (overlay toggle)**: Reveals existing `board.yaml` Aggregates (old Step 5)
      and Candidate Bounded Context boundaries (old Step 8) + event context color stripes,
      linking into `/ddd/contexts/`.
    - **Use-Case 2.0 lens (overlay toggle)**: Highlights Actors + User Goals (candidate Use
      Cases), Basic Flow vs. Alternative/Exception Flows (disruptions & hot spots), and
      Candidate Thin Slices, linking into `/use-case-2/`.
  - Hot spots (`hotspots.yaml`): Keep all 19 HarborWatch questions. Render DDD concept and
    glossary links under an explicit "Explore in DDD:" label (and later add optional
    "Explore in Use-Case 2.0:" links) instead of unlabeled links.
  - Inline `<Ev id="..." />` (`EventName.astro`): Add optional `neutral?: boolean` prop
    (defaults to `false` so DDD stays unchanged; set to `true` in Event Storming MDX so event
    pills do not leak DDD context family borders/tooltips).
  - Workshop guide (`90-workshop.mdx`): Update takeaways to show how one workshop wall feeds
    DDD, Use-Case 2.0, or direct backlog refinement.

- **Option ES-2: Minimal Textual Reframing Only**
  - Keep exact 8 steps and `board.yaml`. Hide DDD context names on orange stickies until
    Step 8 via CSS. Soften wording in `05-aggregates.mdx` ("Rule guardians / Aggregates")
    and `08-boundaries.mdx` ("Groupings / candidate boundaries").
  - Pros: Smallest diff; `board.ts` and `reference.spec.ts` barely change.
  - Cons: Step 5 ("Aggregates") remains a DDD-specific tactical concept in the middle of a
    standalone Event Storming flow (tension with Principle 1 and Principle 3).

- **Option ES-3: Remove Aggregates and Context Boundaries from the Board Completely**
  - Keep only Big Picture steps (1-6) and drop Aggregates and Context Boundaries from
    `board.yaml`.
  - Pros: Purest Big Picture Event Storming.
  - Cons: Discards already-built educational material showing how Event Storming leads into
    DDD boundaries, weakening the bridge from DDD to Event Storming.

### Evaluation of ES-1 vs. ES-2 vs. ES-3

| Criterion                   | ES-1 (Neutral + Lenses) | ES-2 (Reword only) | ES-3 (Strip DDD) |
| --------------------------- | ----------------------- | ------------------ | ---------------- |
| Principle 1 (Clarity)       | High (no DDD jargon in  | Medium (Aggregates | High             |
|                             | core discovery steps)   | still in Step 5)   |                  |
| Principle 2 (Same example)  | High (1 wall -> 2+      | Medium             | Medium (loses    |
|                             | downstream models)      |                    | DDD bridge)      |
| Principle 3 (No prescription)| High (shows ES feeds   | Low-Medium         | High             |
|                             | DDD, UC2, or backlog)   |                    |                  |
| Reuse of existing `board.yaml`| 100% preserved        | 100% preserved     | Partial loss     |
| Engineering effort          | Medium                  | Low                | Low              |

**Recommendation: Option ES-1** (can be delivered incrementally: neutralize stickies and
reframe Step 5/8 as DDD lens first, then add the Use-Case 2.0 lens once UC2 content exists).

### Dedicated Event Storming Story and Deck
To match the requirement that every approach has its own dedicated story and slides:

1. **Event Storming Story (`/event-storming/story/`)** - ~10-minute scrollytelling read:
   - Narrative arc: How a cross-functional HarborWatch team (PO, Traffic Operator, Architect,
     QA) walks into a room with conflicting assumptions about the 09:14 scenario and leaves
     with a shared timeline and a prioritized backlog of 19 business decisions.
   - Reuses `<Board />` (or a compact synced board view) as the sticky aside, driven by the
     shared step engine!
   - Epilogue shows the *same wall* handing off into three choices: DDD (if model boundaries
     and language collide), Use-Case 2.0 (if slicing incremental delivery is the priority),
     or direct backlog refinement.
   - Note: Open question #3 in `open-questions.md` evaluates keeping `/event-storming/board/`
     as a separate interactive sandbox vs. merging the board walkthrough into the story.

2. **Event Storming Deck (`/event-storming/deck/` + `/presenter/`)** - 60-min (+ 90-min):
   - Teaches POs how to participate in and facilitate Event Storming on HarborWatch:
     - Why timelines beat ticket ping-pong
     - Sticky grammar (orange events in past tense first)
     - Ordering the 09:14 timeline and spotting hidden gaps (09:31 warning != 09:50 incident)
     - Actors, commands, read models, and "whenever... then..." policies
     - Disruptions and hot spots (turning debates into PO decisions)
     - Big Picture vs. Process Modeling vs. Design-Level (knowing when to stop)
     - Carrying the wall forward into DDD, Use-Case 2.0, or sprint stories
     - Facilitation playbook (30-min quick start, remote/physical tips, anti-patterns)
   - Reuses `StickyNote`, `EventStormingLegend`, `EventWall`, `CommandEventPolicy`, and
     the shared deck/presenter engine.

## 6. Decision 4: Dedicated Story, Deck, and Engines per Approach

### Generalizing the Existing Engines (Minimal, Targeted Refactors)

Based on `evidence/current-architecture.md` Section 4, only **5 small refactors** are
needed to support unlimited approaches with zero duplication of presentation logic:

1. **Approach Registry (`src/lib/approaches.ts`)**
   - Single typed source of truth listing registered approaches: `id`, `slug`, `name`,
     `shortName`, `tagline`, `purpose`, `bestWhen`, `navItems`, `deckRoute`, `storyRoute`.
   - Consumed by `SiteHeader.astro`, `index.astro`, `links.ts`, and E2E route lists so
     navigation, links, and tests never drift out of sync.

2. **Deck Engine Generalization**
   - Extract `src/components/deck/DeckPage.astro` and `PresenterPage.astro` from the current
     `src/pages/deck/index.astro` and `presenter.astro` (which become thin 10-line wrappers).
   - Parameterize `data-deck-id` on `[data-deck]` and `[data-presenter]`:
     - BroadcastChannel name: `harborwatch-deck:${deckId}` (replacing global `CHANNEL` in
       `src/lib/deck/navigation.ts:158`).
     - Storage keys in `src/lib/deck/presenter.ts:27-28`: `hw-parking-lot:${deckId}` and
       `hw-presenter-timer:${deckId}`.
     - Popup window name: `harborwatch-presenter-${deckId}`.
   - Update `Slide.astro:59` so `story` resolves against the deck's configured story route
     (e.g., via optional `storyBase` prop or a per-approach thin wrapper passed into MDX
     `components`), defaulting to DDD's story route so existing DDD slides need zero edits.
   - Update `scripts/export-pdf.ts` to accept an approach argument (e.g.,
     `node scripts/export-pdf.ts deck --approach=use-case-2 [--notes] [--variant=90]`).

3. **Story Engine Generalization**
   - Split `src/lib/story/controller.ts` into:
     - `initStoryShell(root, onSceneChange?)`: generic scroll tracking, stepper mode (`S` key
       + clicker keys), hash sync, progress bar, screen-reader live updates, and `setScene()`
       scene-bus publishing (reusing `src/lib/steps/engine.ts` and `src/lib/scene.ts`).
     - `applyDddHarborScene(...)`: the existing DDD harbor/lens/event-rail DOM updater.
   - Update `Step.astro:22,46-50` so `concept` lookup is optional/parameterizable (accepting
     either a DDD `concept` id for backwards compatibility OR explicit `conceptLabel` +
     `conceptHref` for other approaches).
   - Each approach renders its own sticky visual aside inside the shared two-column
     `.story-scroller` layout from `src/styles/story.css`:
     - DDD: `<GodVessel />` (prologue) + `<HarborMap />` + `<EventRail />` (acts) - unchanged.
     - Event Storming: `<Board />` (steps progress as you scroll).
     - Use-Case 2.0: `<HarborMap />` (framing) + Use-Case Model / Flow & Slice Highlighter.

4. **Typed Link Builders (`src/lib/content/links.ts`)**
   - Extend `Route` (or add approach-aware builders `approachUrl(id, sub?)`,
     `deckUrl(id)`, `storyUrl(id, step?)`, `slideUrl(slideId, fragment?, approach?)`) while
     keeping existing DDD helper names (`glossaryUrl`, `contextUrl`, `conceptUrl`, `faqUrl`)
     working transparently.

5. **Parameterized Tests**
   - `tests/unit/integrity.test.ts`: Loop deck/story integrity checks (unique IDs, `<Notes>`
     on every slide, valid `story="..."` links, no gendered pronouns, no real ports/vessels)
     across all registered approaches; keep DDD-specific interactive-slide list scoped to DDD.
   - `tests/e2e/links.spec.ts`: Scan every built `*/deck/index.html` instead of only one.
   - `tests/e2e/helpers.ts`, `a11y.spec.ts`, `budget.spec.ts`, `routes.spec.ts`: Derive route
     coverage from the approach list and enforce the same offline, WCAG AA, no-JS, and JS
     budget guarantees on every new approach.

### What Use-Case 2.0 Looks Like on HarborWatch (Principle 2 Validation)

Using the exact same Port Vellmar 09:14 scenario and Requirement A demonstrates clear
contrast without inventing a second fictional domain:

- **Shared data reused without duplication**:
  - `roles.yaml` (all 6 actors: Maritime Traffic Operator, Surveillance Operator,
    Communications Operator, Harbor Coordinator, Infrastructure Technician, System Admin)
  - `cast.yaml` (`northern-star`, `t-204`, `t-311`, `ra-07`, `cs-03`, `cam-e2`, `nw-5531`,
    `vor-118`, `com-881`, `inc-0042`) via `<Id ref="..." />`
  - `requirements.yaml` (Requirement A-E user-story text)
  - `HarborMap.astro` (same Port Vellmar geography)

- **Use-Case 2.0 Story (`/use-case-2/story/`)** - ~10-minute read:
  - Prologue: The flat backlog trap. A single user story (Requirement A) or a pile of 40
    disconnected tickets loses the big picture of how operators respond at 09:14.
  - Act I: Capture the Big Picture (Actors from `roles.yaml` + Use Cases as goals, e.g.,
    "Respond to Restricted Area Entry", "Perform Visual Observation", "Manage Incident").
  - Act II: Tell the Story as Flows (Basic Flow = 09:14 happy path; Alternative Flows =
    unidentified track T-311, expired area RA-07, duplicate alert, stale sensor data,
    camera CAM-E2 unavailable).
  - Act III: Slice for Incremental Delivery (the "2.0" shift):
    - Slice 1 (Walking skeleton): Basic entry warning for identified vessel inside active RA-07.
    - Slice 2 (Safe operator loop): Acknowledgment + duplicate suppression.
    - Slice 3 (Real-world edge cases): Unidentified tracks (T-311) + staleness visibility.
    - Slice 4 (Lifecycle & expiry): Warning resolution + area expiry handling.
  - Act IV: Test Cases and Progress (each slice carries concrete test cases; tracking use-case
    states from Goal Established -> Sliced -> Slice Fulfilled -> Complete).
  - Epilogue: What Use-Case 2.0 solves well (goal-driven slicing, keeping big picture + agile
    increments together) and where Event Storming or DDD help (uncovering cross-domain events
    or untangling colliding terminology like `status`).

- **Use-Case 2.0 Deck (`/use-case-2/deck/` + `/presenter/`)** - 60-min (+ 90-min):
  - Mirrors the proven HarborWatch workshop rhythm (interactive PO questions every ~8 mins,
    plain language, speaker notes, timing cues, backup slides):
    - Why user stories lose the big picture (and why old heavy use cases failed)
    - Use-Case 2.0 essentials: Actors, Goals, Flows, and Slices
    - Exercise 1: Map the 09:14 HarborWatch goals (Actors -> Use Cases)
    - Exercise 2: Separate Basic Flow from Alternative Flows on Requirement A
    - Exercise 3: Cut Requirement A into 3-4 thin vertical Slices for Sprint 1 vs. Sprint 2
    - Connecting slices to test cases and acceptance criteria
    - Comparing tools: When to reach for Use-Case 2.0 vs. Event Storming vs. DDD.

- **Optional interactive piece (within 15 KiB island budget)**:
  - A small Svelte island (`SliceExplorer.svelte`) where POs click Slice 1 / Slice 2 / Slice 3
    / Slice 4 on "Respond to Restricted Area Entry" and watch which steps of the Basic Flow,
    which Alternative Flows, and which Test Cases light up for each release.

## 7. Decision 5: Content Directory Organization

Two layouts were evaluated for `src/content/`:

### Option C1: Keep Existing DDD Paths in Place, Namespace New Approaches
```text
src/content/
  data/             # Existing 23 YAML files (shared + DDD + ES)
  concepts/         # Existing DDD concepts
  story/            # Existing DDD story
  deck/             # Existing DDD deck
  event-storming/
    steps/ (or root) # Existing ES board steps
    story/          # New ES story MDX
    deck/           # New ES deck MDX
  use-case-2/
    data/           # New UC2 YAML (use-cases, flows, slices, faq, takeaways)
    story/          # New UC2 story MDX
    deck/           # New UC2 deck MDX
```

### Option C2: Explicit `shared/` + Per-Approach Folders (Recommended)
```text
src/content/
  shared/           # HarborWatch world: cast, roles, scenario, requirements,
                    # events, commands, policies
  ddd/
    data/           # contexts, subdomains, glossary, faq, takeaways, ...
    concepts/       # 10 DDD concept MDX files
    story/          # 8 DDD story MDX files
    deck/           # 15 DDD deck MDX files
  event-storming/
    data/           # board, hotspots, takeaways, ...
    steps/          # 01-events..90-workshop
    story/          # New ES story MDX
    deck/           # New ES deck MDX
  use-case-2/
    data/           # use-cases, flows, slices, takeaways, faq, ...
    story/          # New UC2 story MDX
    deck/           # New UC2 deck MDX
```

### Evaluation of C1 vs. C2

- **C1** has zero file moves for DDD (smallest git diff), but leaves `src/content/data/` as
  an unlabeled mix of shared HarborWatch facts, DDD models, and Event Storming board layout.
  Adding a 3rd or 4th approach makes ownership unclear.
- **C2** separates shared HarborWatch facts from methodology-specific data cleanly. Because
  only `src/content.config.ts` and `tests/unit/integrity.test.ts` reference file paths
  (`evidence/current-architecture.md` Section 2), moving existing DDD files into
  `src/content/ddd/` requires **zero edits inside any DDD MDX or YAML file**, and collection
  names can stay backward-compatible (or be cleanly prefixed if preferred).

**Recommendation:** Either C1 (for absolute minimum git churn in Phase 1) or C2 (cleaner
long-term ownership with zero edits to DDD file contents). C2 is cleaner as soon as 3
approaches exist; surfaced in `open-questions.md` #5.

Note on shared YAML schemas (`events.yaml`, `commands.yaml`, `policies.yaml`, `cast.yaml`,
`scenario.yaml`, `requirements.yaml`): keep their existing `context` fields intact so DDD
schemas do not break; non-DDD approaches simply ignore DDD-only fields when rendering.

## 8. Blast Radius on Existing DDD Materials

Summary of impact on existing DDD files across both route options:

| Existing DDD Asset                        | Option R1 (DDD at root) | Option R2 (DDD under `/ddd/`) |
| ----------------------------------------- | ----------------------- | ----------------------------- |
| `src/content/story/00..06` (7 MDX files)  | 0 edits                 | 0 edits                       |
| `src/content/story/07-epilogue.mdx`       | 0-1 line (ES link copy) | 0-1 line (ES link copy)       |
| `src/content/deck/01..09, 11, 99` (11 MDX)| 0 edits                 | 0 edits                       |
| `src/content/deck/00, 10, 12` (3 MDX)     | 0 edits (notes ok)      | 0 edits (notes ok)            |
| `src/content/deck/13-close.mdx`           | 0-1 line (ES link)      | 4 `routeUrl` keys updated     |
| `src/content/concepts/*.mdx` (10 files)   | 0 edits                 | 0 edits                       |
| 14 DDD YAML files (`contexts`, `glossary`,| 0 edits                 | 0 edits                       |
| `subdomains`, `quiz`, `takeaways`, ...)   |                         |                               |
| `src/content/data/faq.yaml`               | 0-2 lines (ES wording)  | 0-2 lines (ES wording)        |
| `src/pages/story.astro`, `deck/*`,        | Thin wrapper update     | Move to `src/pages/ddd/` +    |
| `glossary`, `contexts`, `cheat-sheet`,    | for nav prop only       | thin wrapper update           |
| `faq` (7 page files)                      |                         |                               |
| `src/components/diagrams/*`, `islands/*`  | 0 edits                 | 0 edits                       |
| `src/lib/domain/*`                        | 0 edits                 | 0 edits                       |

Existing DDD workshop content, interactive islands, diagrams, and domain logic stay over
95% untouched under both R1 and R2.

## 9. Recommended Staged Implementation Sequence

When moving from study to an active plan (`dev/plans/`), execute in 4 small, independently
verifiable phases (`pnpm verify` passes after every phase):

1. **Phase 1: Generalize Shared Engines (Zero User-Visible Change to DDD)**
   - Create `src/lib/approaches.ts` registry.
   - Extract `DeckPage.astro` and `PresenterPage.astro`; scope BroadcastChannel and storage
     keys by `deckId`; allow `Slide.astro` to accept a story route base; parameterize
     `scripts/export-pdf.ts`.
   - Split `initStoryShell` from the DDD harbor scene adapter in `src/lib/story/controller.ts`;
     make `Step.astro` concept linking optional/configurable.
   - Add `neutral` prop to `EventName.astro`.

2. **Phase 2: Multi-Approach Portal Index and Navigation**
   - Introduce two-tier (or chosen) navigation in `SiteHeader.astro` and neutral portal
     branding/disclaimer in `BaseLayout.astro`.
   - Move current DDD landing page to `/ddd/` (and optionally move DDD pages under `/ddd/`
     if Option R2 is selected).
   - Build new `/` portal index introducing HarborWatch, Event Storming, DDD, and
     Use-Case 2.0 (marking unfinished approaches clearly or landing after Phase 3/4).

3. **Phase 3: Standalone Event Storming Extraction + ES Story & Deck**
   - Decouple `Board.astro` and `event-storming/*.mdx` from DDD defaults (Option ES-1:
     neutral orange stickies + core steps 1-6 + DDD lens overlay preserving existing
     Aggregates & Candidate Contexts; label DDD cross-links on hot spots clearly).
   - Create Event Storming overview (`/event-storming/`), dedicated Story
     (`/event-storming/story/`), and dedicated 60/90-min Deck + Presenter view
     (`/event-storming/deck/`, `/event-storming/deck/presenter/`).
   - Extend unit integrity, a11y, link, offline, no-JS, and JS-budget tests.

4. **Phase 4: Add Use-Case 2.0 Approach**
   - Author Use-Case 2.0 YAML data (`use-cases`, `flows`, `slices`, `takeaways`, `faq`)
     reusing `roles.yaml`, `cast.yaml`, `requirements.yaml`, and `HarborMap.astro`.
   - Build `/use-case-2/` overview, `/use-case-2/story/`, `/use-case-2/deck/` (+ presenter),
     and optional interactive Slice Explorer island (<= 15 KiB gz).
   - Add Use-Case 2.0 overlay lens to the Event Storming board so POs can toggle between
     Plain, DDD, and Use-Case 2.0 views on the exact same sticky wall.
   - Update `/` comparison table and verify full `pnpm verify` + PDF exports.

## 10. Risks and Watch-Outs

- **Sticky viewport height on Event Storming board (`src/pages/event-storming.astro:135-144`)**:
  Adding a second sticky header row would shrink the already tight `52vh` board scroll area.
  Mitigation: keep only the top bar sticky (or use single-row approach-scoped header).
- **JS bundle budget (`tests/e2e/budget.spec.ts`)**:
  Static/script-only routes must stay `<= 5-10 KiB` gzipped; Svelte islands must stay
  `<= 15 KiB` each; `budget.spec.ts:86` hardcodes `expect(islands.length).toBe(9)` and must
  be updated when adding new islands.
- **Content consistency across approaches (Principle 2)**:
  Keep identifiers (`cast.yaml`), actors (`roles.yaml`), and the 09:14 timeline consistent
  across DDD, Event Storming, and Use-Case 2.0 by always using `<Id ref="..." />` and
  shared YAML collections rather than copying text by hand.
- **Scope creep (Principle 1: Clarity Over Completeness)**:
  Avoid building every reference page (glossary, contexts-equivalent, FAQ, cheat sheet) for
  every new approach up front. Prioritize Overview + Story + Deck first, and add reference
  pages only where they add clear value for POs.

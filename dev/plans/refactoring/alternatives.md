# Alternatives Considered

This document records the architectural alternatives evaluated before locking the
implementation plan in `dev/plans/refactoring/`. Source evidence lives in
`dev/studies/multi-approach-workshop/`.

## 1. URL Structure for Existing DDD Pages

### Selected: Uniform Approach Namespaces (`/ddd/...` and `/event-storming/...`)
- **How it works:** Move DDD pages into `src/pages/ddd/` and update `src/lib/content/links.ts`.
  Portal overview lives at `/`.
- **Pros:** Equal top-level status for every approach (Principle 3); predictable
  `/<approach>/{,story,deck}` pattern; no future collision on `/cheat-sheet`, `/glossary`,
  or `/faq`; zero edits in 18+ DDD MDX files because all links use `links.ts`.
- **Cons:** Existing root bookmarks (`/story/`, `/deck/`) change URLs; requires updating
  route strings in Playwright tests.

### Rejected Alternative A: Keep DDD at Root (`/story`, `/deck`, ...) + Prefix Only New Approaches
- **Pros:** Zero file moves for DDD pages; preserves old bookmarks automatically.
- **Cons:** Permanent URL asymmetry (`/story` vs `/event-storming/story`); signals DDD as
  the default methodology (conflicts with Principle 3); blocks future approaches from
  having clean peer routes like `/cheat-sheet`.

### Rejected Alternative B: Separate Astro Apps per Approach
- **Pros:** Full build isolation.
- **Cons:** Duplicates layouts, styles, deck/story engines, and shared HarborWatch data
  (`cast.yaml`, `roles.yaml`, `HarborMap.astro`); breaks single offline build (`pnpm build
  && pnpm preview`).

## 2. Navigation Pattern

### Selected: Two-Tier Header (Sticky Top Approach Bar + Non-Sticky Sub-Bar)
- **How it works:** Row 1 stays sticky with `HarborWatch` brand, top-level links
  (`Overview`, `Event Storming`, `DDD`), and `ThemeToggle`. Row 2 renders below only on
  approach pages and scrolls away naturally.
- **Pros:** Zero JavaScript (works in no-JS mode); clean WCAG landmark separation; 1-click
  switching between approaches; preserves sticky viewport height for `.es-sticky` and
  `.story-scene`.
- **Cons:** Adds ~2.5rem height at the top of approach pages before scrolling.

### Rejected Alternative A: Single-Row Approach-Scoped Header
- **Pros:** Same vertical height as current header.
- **Cons:** Switching from DDD to Event Storming requires returning to `/` first (two clicks).

### Rejected Alternative B: Dropdown Menus in a Single Header Bar
- **Pros:** Compact horizontal footprint.
- **Cons:** Requires JavaScript or `<details>` keyboard/Escape state management; harder to
  pass WCAG keyboard expectations and no-JS reading tests.

## 3. Event Storming Decoupling Depth

### Selected: Neutral Discovery Core (Steps 1-6) + Explicit DDD Lens Overlay (Step 7)
- **How it works:** Orange event stickies hide DDD context labels and family borders by
  default; core Event Storming ends at Step 6 (Hot Spots). Aggregates and Candidate Bounded
  Contexts stay in `board.yaml` marked `lens: ddd` and are revealed only when the user
  checks the explicit "Show DDD lens" toggle (introduced in Step 7).
- **Pros:** Zero DDD jargon during core discovery (Principle 1); preserves 100% of existing
  `board.yaml` aggregate and boundary data; demonstrates visually how one discovery wall
  feeds a downstream methodology (Principle 2 and Principle 3); pure CSS toggling keeps
  board page JS under 10 KiB gz.
- **Cons:** Requires updating `board.yaml` step numbers (1-7 instead of 1-8) and adjusting
  board E2E tests.

### Rejected Alternative A: Minimal Text Rewording Only (Keep Aggregates as Step 5)
- **Pros:** Smallest diff on `board.yaml` and `board.ts`.
- **Cons:** Leaves DDD tactical Aggregates inside the middle of a standalone Event Storming
  walkthrough, confusing POs who do not use DDD.

### Rejected Alternative B: Delete Aggregates and Boundaries from Event Storming Completely
- **Pros:** Purest Big Picture Event Storming.
- **Cons:** Throws away existing teaching material that bridges Event Storming into DDD.

## 4. Per-Deck Story Links and Neutral Event Rendering in Astro MDX

### Selected: Explicit Thin Astro Wrapper Components (`EventStormingSlide.astro`, `NeutralEventName.astro`)
- **How it works:** `Slide.astro` gains `storyRoute?: Route` (default `'/ddd/story'`), and
  `EventName.astro` gains `neutral?: boolean` (default `false`). Event Storming pages pass
  6-line Astro wrappers via MDX `components={{ Slide: EventStormingSlide, Ev: NeutralEventName }}`.
- **Pros:** 100% explicit, compile-time checked by `astro check`, works independently of
  `Astro.url.pathname`, zero edits needed in DDD MDX files, zero risk of authors forgetting
  `storyRoute` or `neutral` on individual tags.
- **Cons:** Adds two tiny (~8-line) `.astro` wrapper files.

### Rejected Alternative A: URL Pathname Sniffing Inside `Slide.astro` and `EventName.astro`
- **Pros:** Fewer wrapper files.
- **Cons:** Implicit magic; brittle if rendered in `/dev/styleguide/` or moved to a
  different route prefix.

### Rejected Alternative B: Repeating `storyRoute="..."` and `neutral` on Every MDX Tag
- **Pros:** No wrapper components.
- **Cons:** Noisy MDX authoring; easy to omit on one slide and silently link to the wrong
  story.

## 5. Content Directory Layout (`src/content/`)

### Selected: Explicit `shared/`, `ddd/`, and `event-storming/` Folders (Step 06)
- **How it works:** Separate shared HarborWatch YAML (`cast`, `roles`, `scenario`,
  `requirements`, `events`, `commands`, `policies`) into `src/content/shared/data/`,
  DDD files into `src/content/ddd/`, and Event Storming files into `src/content/event-storming/`.
- **Pros:** Clear ownership boundary; only `src/content.config.ts` and
  `tests/unit/integrity.test.ts` reference file paths directly, so zero lines inside DDD
  MDX or YAML files change; scalable template for future approaches.
- **Cons:** Git file-move diff in Step 06.

### Rejected Alternative A: Leave DDD Content at `src/content/{data,deck,story,concepts}`
- **Pros:** Fewer `git mv` operations.
- **Cons:** `src/content/data/` stays a mixed bag of shared domain facts, DDD-only tables,
  and Event Storming board coordinates, making future additions harder to navigate.

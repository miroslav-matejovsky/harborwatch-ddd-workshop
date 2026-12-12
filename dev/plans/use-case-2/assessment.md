# Feasibility, Risks, Dependencies, Validation, and Rollback

## 1. Feasibility

**High feasibility.** The HarborWatch codebase was already refactored into a multi-approach portal
when Event Storming was added as a peer to DDD:
- `src/lib/approaches.ts` and `src/components/ui/SiteHeader.astro` dynamically render top-level
  navigation, sub-navigation, home page cards, and the home page comparison table from `APPROACHES`.
- `DeckPage.astro` and `PresenterPage.astro` accept a `deckId` prop that isolates
  `BroadcastChannel` (`harborwatch-deck:<deckId>`) and `localStorage` keys automatically.
- `src/lib/story/controller.ts` (`initStoryShell`) already powers both `/ddd/story/` and
  `/event-storming/story/`.
- `src/components/ui/Icon.astro` already ships the `layers` icon (no new SVG asset required).
- `src/content/shared/data/` holds frozen cast, roles, scenario, events, commands, policies, and
  requirements; all DDD requirement components fetch by explicit ID, so adding `req-d` and `req-e`
  is non-breaking.
- `scripts/export-pdf.ts` already supports `--approach=<name>` via `deckTargets` and
  `cheatSheetTargets` maps.

## 2. Dependencies

### Internal Dependencies
- Existing shared collections in `src/content/shared/data/` (`cast`, `roles`, `scenario`,
  `requirements`, `events`, `commands`, `policies`).
- Existing Event Storming hot spots (`src/content/event-storming/data/hotspots.yaml`) and DDD
  contexts (`src/content/ddd/data/contexts.yaml`) referenced by optional cross-lens badges in
  `/use-case-2/explorer/`.
- Existing Astro layouts and shared components (`ReferenceLayout.astro`, `DeckPage.astro`,
  `PresenterPage.astro`, `Slide.astro`, `Step.astro`, `NeutralEventName.astro`, `LinkButton.astro`,
  `Badge.astro`, `SectionHeading.astro`, `Source.astro`).

### External / Toolchain Dependencies
- Existing repo toolchain configured in `.mise/config.toml` (Node 26, pnpm 12, Playwright Chromium).
- No new npm packages or runtime dependencies are introduced.
- Zero runtime network dependencies (offline constraint enforced by `tests/e2e/routes.spec.ts`).

## 3. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | :---: | :---: | --- |
| Slide text overflows `1600x900` stage on dense slides (flow table, comparison table, 2x2 matrix) | Medium | High | Use `density="dense"` where appropriate, keep outlines concise (Principle 1), and enforce Playwright zero-overflow test on `?variant=90` at `1280x720` in Step 04 |
| Cheat sheet spills onto 2 A4 pages when printed | Medium | Medium | Reuse `/ddd/cheat-sheet/` compact 2-column `@media print` grid and enforce Chromium `pages === 1` test in `tests/e2e/reference.spec.ts` in Step 05 |
| Adding 3rd approach crowds `/` hero or `SiteHeader` on narrow viewports | Medium | Medium | Switch `/` hero actions to clean responsive layout, verify 3-card grid wrapping, and run axe + visual checks on desktop and mobile widths |
| `shared/data/requirements.yaml` additions fail schema validation or break DDD links | Low | Medium | Supply valid `primary` and `supporting` context references from `dev/bussiness.txt` sec 15 (`device-health`, `communications`); verify with `pnpm check && pnpm test` in Step 02 |
| Explorer vanilla JS exceeds 10 KiB gz budget or breaks no-JS readability | Low | High | Render all 3 views as semantic static HTML tables/lists enhanced by progressive attributes in `src/lib/use-case-2/explorer.ts`; enforce `budget.spec.ts` (`<= 10 KiB`, no Svelte runtime) and `routes.spec.ts` no-JS assertions in Step 02 |
| Content lint violations (gendered pronouns, implementation jargon, real ports/vessels) | Low | Low | Include all `src/content/use-case-2/**` files in `tests/unit/integrity.test.ts` content lint arrays in Steps 01-04 |
| Cross-talk between open presenter decks | Low | High | Use unique `deckId="use-case-2"` and add 3-tab Playwright isolation test (DDD + Event Storming + Use-Case 2.0 open simultaneously) in Step 04 |

## 4. Validation Strategy

Every implementation step (`01` through `05`) is verified independently before proceeding:
1. **Unit & Content Integrity** (`pnpm test`):
   - `src/lib/approaches.test.ts`: 3 approaches registered in order with unique IDs and routes.
   - `src/lib/use-case-2/explorer.test.ts`: Pure state functions (cumulative Use-Case state ladder,
     active flow highlighting, slice filtering, Kanban stage grouping).
   - `src/lib/use-case-2/story-scene.test.ts`: Scene attribute transitions for all story acts.
   - `tests/unit/integrity.test.ts`: Unique YAML/step/slide IDs, cross-references (flows, slices,
     actors, cast, hotspots, contexts, requirements, deck-to-story), speaker notes on every slide,
     exact 60-minute core deck duration, plain-language content lint.
2. **Static Type & Code Quality** (`pnpm format:check && pnpm check && pnpm lint`):
   - Astro + Svelte type checking, ESLint, and Prettier formatting.
3. **Build & Browser E2E** (`pnpm build && pnpm test:e2e`):
   - `routes.spec.ts`: Zero errors, offline-only, fictional disclaimer, full no-JS rendering.
   - `budget.spec.ts`: <= 5 KiB gz static pages, <= 10 KiB gz vanilla interactive pages, zero Svelte
     runtime on all `/use-case-2/*` pages.
   - `a11y.spec.ts`: Zero WCAG 2.0/2.1 AA violations in `reading` and `projector` themes.
   - `reference.spec.ts`: Explorer view switching, map selection, `UC-3` slice tracing, cumulative
     state meter, Scrum/Kanban toggle, Hot-Spot and DDD lens toggles, hash loading, and 1-page A4
     PDF cheat sheet check.
   - `story.spec.ts`: Hash landing, sticky scene updates, stepper mode clicker keys, deck-to-story
     link validity.
   - `deck.spec.ts`: Keyboard navigation, `?variant=90`, overview/blank/help, isolated bidirectional
     presenter sync, zero slide overflow at `1600x900`.
   - `links.spec.ts`: Zero broken internal `#hash` links across all built HTML pages.
4. **Full Gate** (`mise run all`): Must pass cleanly at the end of every implementation step.
5. **Manual & Live Verification** (`06-manual-verification.md`): Documented as root `.todo` items
   for human verification on a live local server and projector.

## 5. Rollback

Because Use-Case 2.0 lives primarily in isolated directories (`src/content/use-case-2/`,
`src/components/use-case-2/`, `src/lib/use-case-2/`, `src/pages/use-case-2/`), rollback is clean
and low-risk:
1. Revert the small shared-file edits (`src/lib/approaches.ts`, `src/lib/content/links.ts`,
   `src/content.config.ts`, `src/content/shared/data/requirements.yaml`, `src/pages/index.astro`,
   `src/pages/404.astro`, cross-links on ES/DDD pages, `scripts/export-pdf.ts`, `package.json`,
   test files, docs).
2. Remove the four isolated `use-case-2` directories.
3. Run `mise run all` to confirm the two-approach portal passes all checks.

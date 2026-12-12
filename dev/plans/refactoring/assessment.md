# Assessment: Feasibility, Risks, Dependencies, Validation, and Rollback

## Feasibility

High. Evidence from `dev/studies/multi-approach-workshop/evidence/` confirms:
- Zero hardcoded internal route hrefs exist anywhere in `src/` or `src/content/`; all links
  go through `src/lib/content/links.ts`.
- Only two files (`src/content.config.ts` and `tests/unit/integrity.test.ts`) read
  `src/content/` file paths directly.
- Pure engines (`src/lib/deck/navigation.ts`, `src/lib/steps/engine.ts`, `src/lib/scene.ts`)
  and visual primitives (`HarborMap.astro`, `StickyNote.astro`) already have zero DDD lock-in.
- Existing automated guardrails (`astro check`, `svelte-check`, `eslint`, `vitest`,
  Playwright E2E, axe WCAG AA, hash-link checker, offline checker, no-JS checker, 1600x900
  slide overflow checker, gzipped JS budget checker) catch regressions immediately.

## Risks and Mitigations

| ID | Risk | Impact | Likelihood | Mitigation |
| -- | ---- | ------ | ---------- | ---------- |
| R1 | Two-tier header shrinks sticky height on `/event-storming/board/` and stories | Medium | Medium | Keep Row 1 sticky (`z-index: 30`) and Row 2 static so sticky elements keep full clearance (`top: 3.8rem` / `4.5rem`). Verify in Playwright desktop + mobile viewports and Step 07 manual check. |
| R2 | Two open decks cross-talk over BroadcastChannel or overwrite presenter timer/parking lot | High | Low (once fixed) | Scope channel name (`harborwatch-deck:${deckId}`), `PARKING_KEY`, `TIMER_KEY`, and popup window name by `data-deck-id` in Step 02. Add automated two-deck isolation test in Step 05 (`tests/e2e/deck.spec.ts`). |
| R3 | New Event Storming slides overflow `1600x900` stage on `1280x720` or `1920x1080` | Medium | Medium | Run the automated slide overflow loop in `tests/e2e/deck.spec.ts` against `/event-storming/deck/?variant=90` (all slides at last fragment) and set `density="compact"` or `"dense"` on heavy slides. |
| R4 | New Event Storming story or board exceeds `10 KiB` gzipped script-only JS budget | Medium | Low | Reuse zero-framework TypeScript controllers (`initStoryShell`, `applyBoardState`) and pure CSS `[data-ddd-lens]` toggling; add no Svelte runtime to Event Storming pages. Enforced by `tests/e2e/budget.spec.ts`. |
| R5 | Broken `#hash` links after relocating DDD routes under `/ddd/` or moving board to `/event-storming/board/` | High | Medium | Update `src/lib/content/links.ts` in Step 01 and Step 03; run `tests/e2e/links.spec.ts` on built `dist/` HTML after every step. |
| R6 | `src/dev-pages/styleguide.astro` breaks when `EventStormingLegend` or `EventName` props change | Low | Medium | Keep all new component props optional with backwards-compatible defaults (`neutral = false`, `mode = 'all'`). Verify with `DEV_ROUTES=1 pnpm build` and styleguide axe test in Step 03 and Step 06. |
| R7 | Moving files in Step 06 breaks Astro content cache (`.astro/`) or Vitest glob paths | Low | Medium | Run `pnpm astro sync` (or clean `.astro/` before `pnpm check`) and verify `tests/unit/integrity.test.ts` reads every moved folder explicitly. |
| R8 | Event Storming story/deck accidentally includes DDD jargon, gendered pronouns, or real maritime names | Medium | Medium | Include `eventStormingStory` and `eventStormingDeck` in `tests/unit/integrity.test.ts` content lint checks (`uses no gendered pronouns`, `keeps implementation jargon out`, `stays fictional`) and enforce `<Notes>` on every slide. |

## Dependencies

- Local toolchain pinned in `mise.toml` (Node 26, pnpm 12).
- Chromium installed for Playwright E2E and PDF export (`pnpm exec playwright install chromium`).
- No external packages or npm dependency additions are required for any step in this plan.
- Step execution order is strictly linear for 01 -> 02 -> 03 -> 04 -> 05 -> 06 -> 07
  (Step 05 references `eventStormingStory` step IDs created in Step 04 via `<Slide story="...">`).

## Validation Strategy

Every implementation step (01 through 06) is verified independently before moving on:
1. **Static & type checks:** `pnpm check` (`astro check` + `svelte-check --fail-on-warnings`)
   and `pnpm lint` (`eslint .`).
2. **Unit & content integrity tests:** `pnpm test` (`vitest run`), including new tests for
   approach registry, link builders, scoped deck channels, generic story shell, and
   Event Storming content integrity/lint.
3. **Production build:** `pnpm build` (plus `DEV_ROUTES=1 pnpm build` in Steps 03 and 06 to
   validate `/dev/styleguide/`).
4. **End-to-end tests:** `pnpm test:e2e` (Playwright):
   - Every route loads offline with zero console/page errors and works without JavaScript
     (`tests/e2e/routes.spec.ts`).
   - Every internal `#hash` link and deck slide link resolves (`tests/e2e/links.spec.ts`).
   - Zero WCAG 2.1 AA axe violations in `reading` and `projector` themes
     (`tests/e2e/a11y.spec.ts`).
   - Strict gzipped JS byte budgets (`tests/e2e/budget.spec.ts`).
   - Interactive behavior for both DDD and Event Storming decks, presenter views, stories,
     and the decoupled Event Storming board (`deck.spec.ts`, `story.spec.ts`, `reference.spec.ts`).
5. **PDF export verification:** `node scripts/export-pdf.ts deck --approach=ddd`,
   `--approach=event-storming` (with and without `--notes`), and `cheat-sheet` (Step 02 and Step 05).
6. **Final gate:** `pnpm format:check` and `mise run all` after Step 06.
7. **Manual verification (Step 07):** Recorded in root `.todo` for human review on local preview
   and exported PDFs.

## Rollback Strategy

- Because each step leaves `pnpm verify` green and touches a well-bounded surface, any
  incomplete step can be reverted cleanly with `git checkout -- <step-files>` (or removing
  untracked files added in that step) without affecting prior completed steps.
- Existing DDD content files remain untouched in content throughout Steps 01-05 and are only
  relocated (pure file moves) in Step 06, making reversion of Step 06 a trivial reverse move.
- No database migrations, external services, or irreversible state changes exist.

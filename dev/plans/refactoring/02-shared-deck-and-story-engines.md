---
title: "02 - Parameterized Deck and Story engines"
dependencies: ["01"]
effort: "M"
complexity: "medium"
---

## Objective

Extract reusable `DeckPage.astro` and `PresenterPage.astro` components with per-deck
BroadcastChannel and storage isolation, parameterize `Slide.astro` story links and
`scripts/export-pdf.ts`, and separate generic story scroll/stepper orchestration
(`initStoryShell`) from the DDD harbor scene updater, wiring all existing DDD deck and
story pages to use these generalized engines immediately.

## Target Artifacts

- Create:
  - `src/components/deck/DeckPage.astro`
  - `src/components/deck/PresenterPage.astro`
- Modify:
  - `src/lib/deck/navigation.ts`
  - `src/lib/deck/navigation.test.ts`
  - `src/lib/deck/controller.ts`
  - `src/lib/deck/presenter.ts`
  - `src/components/deck/Slide.astro`
  - `src/pages/ddd/deck/index.astro`
  - `src/pages/ddd/deck/presenter.astro`
  - `src/lib/story/controller.ts`
  - `src/pages/ddd/story.astro`
  - `scripts/export-pdf.ts`
  - `src/lib/content/links.ts`
  - `src/lib/content/links.test.ts`

## Implementation Tasks

1. **Write failing unit tests for scoped deck channels and parameterized URL builders (TDD):**
   - Extend `src/lib/deck/navigation.test.ts` to assert:
     - `deckChannel('ddd')` returns `'harborwatch-deck:ddd'`.
     - `deckChannel('event-storming')` returns `'harborwatch-deck:event-storming'`.
     - `presenterStorageKeys('ddd')` returns distinct `parking` (`'hw-parking-lot:ddd'`) and
       `timer` (`'hw-presenter-timer:ddd'`) keys per deck ID.
   - Extend `src/lib/content/links.test.ts` to assert:
     - `storyStepUrl('act-3-ack')` defaults to `/ddd/story/#act-3-ack`.
     - `storyStepUrl('es-1', '/event-storming')` (or explicit route argument) builds
       `${base}/event-storming/#es-1`.
     - `slideUrl('god-vessel', 2, '/ddd/deck')` builds `${base}/ddd/deck/#god-vessel/2`.
2. **Scope Deck sync channel and presenter storage by `deckId`:**
   - In `src/lib/deck/navigation.ts`:
     - Export `deckChannel(deckId: string): string` returning `harborwatch-deck:${deckId}`.
     - Export `presenterStorageKeys(deckId: string): { parking: string; timer: string }`
       returning `{ parking: 'hw-parking-lot:' + deckId, timer: 'hw-presenter-timer:' + deckId }`.
     - Remove unused global `CHANNEL` constant (update callers in `controller.ts` and
       `presenter.ts` in the same step).
   - In `src/lib/deck/controller.ts`:
     - Read `const deckId = root.dataset.deckId ?? 'ddd';`.
     - Create `new BroadcastChannel(deckChannel(deckId))`.
     - Open presenter popup with window name `harborwatch-presenter-${deckId}`.
   - In `src/lib/deck/presenter.ts`:
     - Read `const deckId = root.dataset.deckId ?? 'ddd';`.
     - Use `deckChannel(deckId)` for BroadcastChannel and `presenterStorageKeys(deckId)` for
       `localStorage` parking lot and `sessionStorage` timer.
3. **Parameterize `Slide.astro` and extract `DeckPage.astro` and `PresenterPage.astro`:**
   - In `src/lib/content/links.ts`:
     - Update `storyStepUrl(stepId: string, route: Route = '/ddd/story'): string` and
       `slideUrl(slideId: string, fragment?: number, route: Route = '/ddd/deck'): string`.
   - In `src/components/deck/Slide.astro`:
     - Add optional prop `storyRoute?: Route` (default `'/ddd/story'`).
     - Render `href={storyStepUrl(story, storyRoute)}` on `<a class="story-link">`.
   - Create `src/components/deck/DeckPage.astro`:
     - Props: `deckId: string`, `title: string`, `description: string`, `heading: string`,
       `presenterRoute: Route`, `homeRoute: Route`, `homeLabel?: string`,
       `sections: { id: string; data: { title: string; minutes: number; variant: '60' | '90' | 'backup' }; Content: AstroComponentFactory }[]`,
       `components: Record<string, unknown>`.
     - Sets `data-deck`, `data-deck-id={deckId}`, `data-presenter-url={routeUrl(presenterRoute)}`,
       renders stage, controls (`Home` link pointing to `routeUrl(homeRoute)`), progress bar,
       live region, `KeyboardHelp`, and `<script>` invoking `initDeck(root)`.
   - Create `src/components/deck/PresenterPage.astro`:
     - Props: `deckId: string`, `title: string`, `description: string`, `deckRoute: Route`.
     - Sets `data-presenter`, `data-deck-id={deckId}`, `data-deck-url={routeUrl(deckRoute)}`,
       renders current/next iframes, timer, notes, controls, parking lot, `KeyboardHelp`,
       styles, and `<script>` invoking `initPresenter(root)`.
   - Replace `src/pages/ddd/deck/index.astro` and `src/pages/ddd/deck/presenter.astro` bodies
     with thin wrappers calling `DeckPage` and `PresenterPage` (`deckId="ddd"`).
4. **Split generic story shell from DDD harbor scene adapter:**
   - In `src/lib/story/controller.ts`:
     - Export `StoryShellOptions`:
       ```ts
       export interface StoryShellOptions {
         onScene?: (scene: SceneState, step: HTMLElement, index: number) => void;
         announce?: (step: HTMLElement, index: number, total: number, scene: SceneState) => string;
       }
       ```
     - Export `initStoryShell(root: HTMLElement, options: StoryShellOptions = {})` containing
       all approach-agnostic behavior: collecting `[data-step]` elements, parsing `data-scene`,
       scroll tracking at 55% viewport line, stepper mode toggle (`[data-stepper-toggle]`,
       `?stepper=1`, `S` hotkey, clicker keys), hash sync, `[data-story-progress]` update,
       `[data-wide-active]` toggle, `setScene(scene)` call, `options.onScene?.(...)`, and
       `[data-story-live]` announcement.
     - Export `initDddStory(root: HTMLElement)` that calls `initStoryShell(root, { onScene, announce })`
       with the existing HarborMap SVG, lens banner, EventRail highlight/scroll, and
       `"Northern Star is now: ..."` screen-reader announcement.
     - Move the `S` key listener from inline `<script>` in `src/pages/ddd/story.astro` into
       `initStoryShell` so every future story gets identical stepper shortcut behavior.
   - Update `src/pages/ddd/story.astro` `<script>` to call `initDddStory(root)`.
5. **Parameterize `scripts/export-pdf.ts` by approach:**
   - Parse `--approach=<id>` CLI flag (default `'ddd'`).
   - Support a typed route map inside `scripts/export-pdf.ts`:
     `const deckTargets: Record<string, { route: string; prefix: string }> = { ddd: { route: '/ddd/deck/', prefix: 'ddd-deck' } };`
     (Step 05 adds `'event-storming'` to this map when that route exists).
   - Keep `node scripts/export-pdf.ts deck` working (exports `exports/ddd-deck.pdf`, or
     `exports/ddd-deck-90-notes.pdf` with flags) and `node scripts/export-pdf.ts cheat-sheet`
     exporting `exports/ddd-cheat-sheet.pdf` from `/ddd/cheat-sheet/`.
   - Fail fast with an explicit error message if an unknown `--approach` value is passed.

## Technical Details

### Scoped Presenter Sync & Storage
- `src/pages/ddd/deck/index.astro` sets `data-deck-id="ddd"`.
- `src/pages/ddd/deck/presenter.astro` sets `data-deck-id="ddd"`.
- Both open `new BroadcastChannel('harborwatch-deck:ddd')`.
- `presenter.ts` persists parking lot under `localStorage['hw-parking-lot:ddd']` and timer
  under `sessionStorage['hw-presenter-timer:ddd']`.

### `initStoryShell` Live-Region Default
- When `options.announce` is not provided, default announcement is:
  `Step ${index + 1} of ${total}. ${title}`.
- `initDddStory` supplies the custom `announce` callback preserving the existing
  `Northern Star is now: ${scene['label']}.` suffix.

## Verification

```sh
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
pnpm deck:pdf
pnpm cheatsheet:pdf
```

## Acceptance Criteria

1. `pnpm verify` exits with code 0.
2. `src/lib/deck/navigation.test.ts` verifies `deckChannel` and `presenterStorageKeys`
   produce distinct values for distinct `deckId` inputs.
3. `src/pages/ddd/deck/index.astro` and `src/pages/ddd/deck/presenter.astro` render via
   `DeckPage.astro` and `PresenterPage.astro` with `data-deck-id="ddd"`.
4. `tests/e2e/deck.spec.ts` (including two-window presenter sync, 90-minute variant,
   overview/blank/help, reduced motion, and 1600x900 overflow check) passes unchanged on
   `/ddd/deck/`.
5. `tests/e2e/story.spec.ts` (hash load, stepper mode via `PageDown`/`PageUp` and `S` key,
   story links from deck, AckDemo, SameOrNew) passes on `/ddd/story/`.
6. `pnpm deck:pdf` writes `exports/ddd-deck.pdf` and `pnpm cheatsheet:pdf` writes
   `exports/ddd-cheat-sheet.pdf` (1 page A4) without errors.
7. `tests/e2e/budget.spec.ts` passes with no JS budget increase above existing thresholds.

## Non-Goals

- Creating Event Storming Story or Deck pages yet (Steps 04 and 05).
- Adding `--approach=event-storming` to `scripts/export-pdf.ts` before `/event-storming/deck/`
  exists (Step 05).
- Modifying `Board.astro` or `board.yaml` (Step 03).

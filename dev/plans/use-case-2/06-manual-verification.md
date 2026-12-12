---
title: "06 - Manual Verification and Facilitator Dry Run"
dependencies: ["05"]
effort: "S"
complexity: "low"
---

## Objective

Complete human-in-the-loop visual, projector, dual-window presenter, mobile, print, and workshop
facilitation verification against a locally served preview build, recording remaining live
verification items in the repository root `.todo` file (per `AGENTS.md`: automated agents do not
start and verify on real running systems unless explicitly asked).

## Target Artifacts

- Modify `.todo` at repository root (add the concrete live verification checklist below upon
  completing Step 05, and remove items as each live check is signed off)
- Verify generated PDF artifacts in `exports/`:
  - `exports/use-case-2-deck.pdf`
  - `exports/use-case-2-deck-notes.pdf`
  - `exports/use-case-2-cheat-sheet.pdf`

## Implementation Tasks

1. **Confirm automated pre-flight gate is green**:
   - Verify `mise run all` exited `0` after Step 05.
   - Verify PDF export commands succeeded:
     - `pnpm deck:uc:pdf`
     - `pnpm deck:uc:pdf:notes`
     - `pnpm cheatsheet:uc:pdf`
2. **Record live verification checklist in root `.todo`**:
   Add the following explicit items to `.todo` for human verification using `pnpm preview`:
   - **Home page and 3-approach navigation** (`/`): Check desktop (`1440px`), laptop (`1280px`),
     and mobile (`375px`) layouts for `SiteHeader` wrapping, 3-card `.approach-grid`, hero CTAs,
     and 3-row comparison table.
   - **Interactive Explorer** (`/use-case-2/explorer/`):
     - Walk View 1 (Big-Picture Map): click every use case (`UC-1`..`UC-7`, `UC-I1`), confirm
       machine/infra badges are readable without relying on color alone.
     - Walk View 2 (`UC-3` Flow & Slice Tracer): trace `Slice 3.1` through `3.7`, confirm active
       flows, test cases (`AC1`-`AC8`), and state ladder (`Simplest Story Fulfilled` ->
       `Sufficient Stories Fulfilled` -> `All Stories Fulfilled`) update clearly.
     - Walk View 3 (Delivery View): toggle Scrum Increments vs. Kanban board, verify WIP limits
       and slice cards align cleanly.
     - Toggle Event Storming Hot-Spot lens and DDD-Context lens on and off; confirm links jump to
       the right anchors on `/event-storming/board` and `/ddd/contexts`.
   - **10-Minute Story** (`/use-case-2/story/`):
     - Read end-to-end in scroll mode (~10 minutes) and press `S` to step through with a clicker
       or arrow keys; verify sticky scene transitions stay legible.
   - **Presenter Deck & Dual-Window Sync** (`/use-case-2/deck/` + `/use-case-2/deck/presenter/`):
     - Open `/use-case-2/deck/` on external projector/window, press `P` for presenter view, press
       `T` for high-contrast projector theme, `O` for overview, `B` for blank, `?` for help.
     - Open `/ddd/deck/` and `/event-storming/deck/` in separate tabs at the same time and confirm
       advancing `/use-case-2/deck/presenter/` never moves the other two decks.
     - Check `?variant=90` extended slides and backup slides for visual polish and zero text
       clipping.
   - **Printable A4 Cheat Sheet & PDF Exports**:
     - Open `exports/use-case-2-cheat-sheet.pdf` and verify it fits cleanly on 1 A4 page with
       readable text and no cut-off borders.
     - Open `exports/use-case-2-deck.pdf` and `exports/use-case-2-deck-notes.pdf` to verify
       fallback slide exports are clean and complete.
   - **Facilitator Dry Run**:
     - Rehearse the 60-minute core deck using the presenter timer and confirm pacing matches the
       planned 60-minute schedule and plain-language PO tone.
3. **Clean up completed plan**:
   - Once Steps 01-05 are implemented and all live checks in `.todo` are signed off, remove
     `dev/plans/use-case-2/` (per `dev/plans/README.md`: completed plans are removed).

## Technical Details

Preview command for the human verifier:
```sh
pnpm build && pnpm preview
```
Local URL (default `BASE=/harborwatch`):
- `http://localhost:4321/harborwatch/`
- `http://localhost:4321/harborwatch/use-case-2/`
- `http://localhost:4321/harborwatch/use-case-2/story/`
- `http://localhost:4321/harborwatch/use-case-2/deck/`
- `http://localhost:4321/harborwatch/use-case-2/deck/presenter/`
- `http://localhost:4321/harborwatch/use-case-2/explorer/`
- `http://localhost:4321/harborwatch/use-case-2/cheat-sheet/`

## Verification

- All automated checks already passed via `mise run all`.
- Human sign-off of every item in root `.todo` against `pnpm preview` and the generated PDFs in
  `exports/`.

## Acceptance Criteria

1. Root `.todo` contains every live verification item listed above before sign-off.
2. Human verifier confirms zero layout defects, zero projector readability defects, isolated
   3-deck presenter sync, clean 1-page A4 print output, and realistic 60-minute pacing.
3. All items in `.todo` are checked off and `dev/plans/use-case-2/` is removed once complete.

## Non-Goals

- Do not add automated code changes in this step unless a manual check discovers a defect (log
  confirmed defects under `dev/issues/` or fix them with regression tests before sign-off).

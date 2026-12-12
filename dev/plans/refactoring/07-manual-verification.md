---
title: "07 - Manual verification checklist (root .todo)"
dependencies: ["06"]
effort: "S"
complexity: "low"
---

## Objective

Document all required live-environment, visual, projector, dual-deck presenter, PDF, and
offline verification tasks in the repository root `.todo` file for human sign-off, without
automated agents starting or verifying against a real running system.

## Target Artifacts

- Create or update:
  - `.todo` (at repository root)

## Implementation Tasks

1. **Record the manual verification checklist in `.todo` at the repository root:**
   Write concrete, checkable manual verification items covering:
   - **Local preview startup:** Run `pnpm build && pnpm preview` and open
     `http://localhost:4321/harborwatch/`.
   - **Portal index (`/`):**
     - Confirm hero, HarborMap, Event Storming and DDD cards, comparison table, and "How to
       use this portal" read cleanly in both `reading` and `projector` (`T` key) themes on
       desktop (1280x720, 1920x1080) and phone (375px width).
   - **Two-tier navigation and sticky clearance:**
     - Switch between `/`, `/event-storming/`, `/event-storming/board/`,
       `/event-storming/story/`, `/ddd/`, `/ddd/story/`, `/ddd/contexts/`.
     - Confirm Row 1 stays sticky while Row 2 scrolls away, and confirm neither the Event
       Storming sticky board nor the story sticky aside is clipped behind the header.
   - **Standalone Event Storming board (`/event-storming/board/`):**
     - Walk Steps 1 through 7 with buttons, scroll, and keyboard.
     - Confirm orange event stickies show no DDD context labels or family stripes by default.
     - Toggle `"Show the disruptions"` on/off and confirm disruption stickies and hot spots
       appear/disappear cleanly.
     - Toggle `"Show DDD lens"` on/off and confirm Aggregates, Candidate Bounded Contexts,
       and context labels appear/disappear cleanly.
     - Click a hot-spot sticky on the board and confirm smooth jump to `#hotspot-<n>` with
       `"In DDD:"` cross-links working.
   - **Event Storming story (`/event-storming/story/`):**
     - Scroll from Prologue through Epilogue and confirm the sticky board transitions across
       Steps 1-7, toggles disruptions in Act IV-V, and toggles the DDD lens in the Epilogue.
     - Press `S` to enter stepper mode and step through with arrow keys / clicker (`PageDown`
       / `PageUp`).
   - **Dual-deck presenter sync isolation:**
     - Open `/ddd/deck/` and press `P` to open `/ddd/deck/presenter/`.
     - In a second tab, open `/event-storming/deck/` and press `P` to open
       `/event-storming/deck/presenter/`.
     - Advance slides, toggle blank screen (`B`), start timer, and write text in the parking
       lot in Event Storming presenter view.
     - Confirm `/event-storming/deck/` follows every action while `/ddd/deck/` and
       `/ddd/deck/presenter/` remain completely unaffected (independent slide, timer, and
       parking lot).
   - **Event Storming deck visual review (`/event-storming/deck/` and `?variant=90`):**
     - Step through every slide in both `reading` and `projector` themes on `1280x720` and
       `1920x1080`; check legibility, speaker notes, timing cues, and backup slides (`O` key).
   - **Exported PDFs:**
     - Run `pnpm deck:pdf`, `pnpm deck:pdf:notes`, `pnpm cheatsheet:pdf`, `pnpm deck:es:pdf`,
       and `pnpm deck:es:pdf:notes`.
     - Visually inspect all five PDF files in `exports/` (one slide per page on decks,
       readable notes on notes PDFs, single A4 page on DDD cheat sheet).
   - **Offline laptop check:**
     - Load `/` over `http://localhost:4321/harborwatch/`, disconnect network (or set
       DevTools Network to Offline for non-localhost / inspect Network tab), and navigate all
       routes confirming zero external requests and loaded local fonts.

## Technical Details

- Per `AGENTS.md` (Testing section): automated coding agents must never start and verify on
  real running systems unless explicitly asked; live verification items belong in root `.todo`.
- Per `dev/plans/README.md`: manual verification is kept as the final dedicated step of the
  plan and checked off by a human reviewer.

## Verification

```sh
test -f .todo
```

Inspect `.todo` to confirm every manual checklist section above is present and actionable.

## Acceptance Criteria

1. `.todo` exists at the repository root and contains all 9 manual verification areas listed
   in Implementation Tasks.
2. Each item in `.todo` specifies the exact route or command and the observable expected
   result.
3. No dev server or background preview process is left running.

## Non-Goals

- Executing live manual browser checks inside an automated agent session.
- Modifying any source code or tests in this step.

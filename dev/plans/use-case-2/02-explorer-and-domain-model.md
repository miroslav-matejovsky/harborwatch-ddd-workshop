---
title: "02 - Interactive Explorer and Port Vellmar Data Model"
dependencies: ["01"]
effort: "L"
complexity: "high"
---

## Objective

Deliver the interactive `/use-case-2/explorer/` page backed by the complete Port Vellmar 09:14
Use-Case 2.0 data model (`UC-1`..`UC-7` + `UC-I1`, `UC-3` Basic Flow + Alternative Flows `A1`-`A9`
+ Special Requirements `SR1`-`SR4`, slices `1.1`..`7.2`, increments 1-4, Kanban stages, and shared
`req-d`/`req-e`), powered by a zero-Svelte vanilla TypeScript controller (`<= 10 KiB` gz JS) with
full no-JS HTML fallback and optional Event Storming Hot-Spot and DDD-Context toggle lenses.

## Target Artifacts

- Modify `src/content/shared/data/requirements.yaml` (add `req-d` and `req-e` from
  `dev/bussiness.txt` sec 15)
- Create `src/content/use-case-2/data/actors.yaml`
- Create `src/content/use-case-2/data/use-cases.yaml`
- Create `src/content/use-case-2/data/slices.yaml`
- Create `src/content/use-case-2/data/increments.yaml`
- Modify `src/content.config.ts` (register `useCaseActors`, `useCases`, `useCaseSlices`,
  `useCaseIncrements`)
- Create `src/lib/use-case-2/explorer.ts` (pure state functions + DOM controller `initExplorer`)
- Create `src/lib/use-case-2/explorer.test.ts` (unit tests for pure state logic)
- Create `src/components/use-case-2/UseCaseMap.astro` (View 1: Big-Picture Map + inspector cards)
- Create `src/components/use-case-2/SliceTracer.astro` (View 2: `UC-3` Basic/Alt Flows + Special
  Requirements + Slice selector + sticky-note Slice Card + 5-state Use-Case meter)
- Create `src/components/use-case-2/DeliveryView.astro` (View 3: Scrum Increments 1-4 vs. Kanban
  WIP-limited slice flow)
- Create `src/components/use-case-2/Explorer.astro` (composes views, view tabs, and optional
  Hot-Spot / DDD-Context lens toggles)
- Create `src/pages/use-case-2/explorer.astro`
- Modify `src/lib/content/links.ts` (add `'/use-case-2/explorer'` to `Route`, export `useCaseUrl`
  and `sliceUrl` helpers)
- Modify `src/lib/approaches.ts` (append `{ route: '/use-case-2/explorer', label: 'Explorer' }` to
  `use-case-2` `navItems`)
- Modify `src/pages/use-case-2/index.astro` (add action button linking to `/use-case-2/explorer/`)
- Modify `tests/unit/integrity.test.ts` (validate all UC cross-references: actors, flows, slices,
  increments, cast IDs, requirements, hot spots, contexts)
- Modify `tests/e2e/helpers.ts`, `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`,
  `tests/e2e/budget.spec.ts`, `tests/e2e/reference.spec.ts`

## Implementation Tasks

1. **Write pure-logic unit tests first (TDD)**:
   - Create `src/lib/use-case-2/explorer.test.ts` testing:
     - `activeFlowsForSlices(slices, selectedIds)`: returns the union of basic steps, alternative
       flows, and special requirements covered by selected slices.
     - `computeUseCaseState(slices, selectedIds)`: returns `'story-structure-understood'` when 0
       slices selected, `'simplest-story-fulfilled'` once Slice `3.1` is included,
       `'sufficient-stories-fulfilled'` once Slices `3.1`-`3.4` are included, and
       `'all-stories-fulfilled'` once all `UC-3` slices (`3.1`-`3.7`) are included.
     - `resolveExplorerHash(hash)`: maps `#uc-3` to `{ view: 'map', useCaseId: 'uc-3' }`,
       `#slice-3-1` to `{ view: 'tracer', sliceId: 'slice-3-1' }`, `#delivery` to
       `{ view: 'delivery' }`.
   - Run `pnpm test` and confirm failures before implementing `explorer.ts`.
2. **Add Requirements D and E to shared catalog**:
   - Append `req-d` and `req-e` to `src/content/shared/data/requirements.yaml` matching
     `dev/bussiness.txt` sec 15.
3. **Create the Port Vellmar Use-Case 2.0 YAML data files and schemas**:
   - Write `actors.yaml`, `use-cases.yaml`, `slices.yaml`, and `increments.yaml` with the exact
     Port Vellmar data defined in Technical Details below.
   - Register the four collections in `src/content.config.ts` with Zod schemas validating required
     fields and `reference(...)` pointers (`roles`, `requirements`, `hotspots`, `contexts`).
4. **Implement `src/lib/use-case-2/explorer.ts`**:
   - Implement exported pure helpers (`activeFlowsForSlices`, `computeUseCaseState`,
     `resolveExplorerHash`) and DOM controller `initExplorer(root: HTMLElement)`:
     - Handles view tabs (`map`, `tracer`, `delivery`) with ARIA `role="tablist"` / `role="tab"` /
       `aria-selected` + ArrowLeft/ArrowRight keyboard navigation.
     - Handles Big-Picture use-case selection updating the detail inspector card.
     - Handles `UC-3` slice selection (both single-slice inspection and cumulative "Add up to this
       slice" mode) highlighting Basic Flow steps, Alternative Flows, Special Requirements, Slice
       Card, and advancing the 5-state Use-Case meter.
     - Handles Scrum Increments vs. Kanban toggle inside Delivery View.
     - Handles optional `[data-hotspot-lens-toggle]` and `[data-ddd-lens-toggle]` checkboxes
       toggling `[data-hotspot-lens]` and `[data-ddd-lens]` attributes on `[data-uc-explorer]`,
       announcing changes in `[data-uc-live]` (`aria-live="polite"`).
     - Handles initial `location.hash` and `hashchange`, and sets `root.dataset.ready = ''`.
5. **Build Astro components and `/use-case-2/explorer.astro`**:
   - Build `UseCaseMap.astro`, `SliceTracer.astro`, `DeliveryView.astro`, `Explorer.astro`, and
     `src/pages/use-case-2/explorer.astro`.
   - Ensure full no-JS fallback: when `<html class="js">` is absent, all three sections render
     sequentially as readable HTML lists/tables without hiding panels behind JS tabs.
   - Ensure color is never the only signal: machine actors carry a `[Machine]` badge and dashed
     border; `UC-I1` carries an `[Infra]` badge; active flows use check icons + `Included` text;
     open PO decisions use dashed borders + `PO decision` badge; slice states carry explicit text
     labels.
   - Avoid Tailwind utility class collisions (`ring`, `sticky`, `border`, `shadow`, `container`);
     prefix custom classes with `uc-`.
6. **Wire navigation and tests**:
   - Add `'/use-case-2/explorer'`, `useCaseUrl(id)`, and `sliceUrl(id)` in
     `src/lib/content/links.ts`; add Explorer to `approaches.ts` and `src/pages/use-case-2/index.astro`.
   - Extend `tests/unit/integrity.test.ts` to assert:
     - Every slice `useCase` exists in `use-cases.yaml`.
     - Every flow ID listed in a slice's `flows` exists in its parent use case (`basicFlow`,
       `altFlows`, or `specialReqs`).
     - Every `increment` slice reference exists in `slices.yaml`.
     - Every `actor` role ref exists in `roles.yaml`, every `hotspots` ref exists in
       `hotspots.yaml`, every `contexts` ref exists in `contexts.yaml`, every `requirement` ref
       exists in `requirements.yaml`.
   - Add Playwright E2E tests in `helpers.ts`, `routes.spec.ts` (including no-JS check),
     `a11y.spec.ts`, `budget.spec.ts` (`use-case-2/explorer/index.html` <= 10 KiB gz, no Svelte
     runtime), and `reference.spec.ts` (view tabs, map selection, `UC-3` slice tracing + state
     meter, Scrum/Kanban toggle, Hot-Spot and DDD lens toggles, hash landing `#uc-3` and
     `#slice-3-1`).

## Technical Details

### Additions to `src/content/shared/data/requirements.yaml`

- `req-d`:
  - `label: Requirement D`
  - `text: As an infrastructure technician, I want to identify unavailable monitoring equipment so that maintenance activities can be prioritized.`
  - `primary: device-health`
  - `supporting: [device-management, operational-visualization]`
- `req-e`:
  - `label: Requirement E`
  - `text: As a communications operator, I want to establish a communication session with an authorized communication party so that operational information can be exchanged.`
  - `primary: communications`
  - `supporting: [identity-access, incident-management]`

### Port Vellmar Data Specification (`src/content/use-case-2/data/`)

#### `actors.yaml` (9 actors: 6 shared human roles + 3 machine/external actors)
- Human roles (each linked via `roleRef` to `src/content/shared/data/roles.yaml`):
  `harbor-coordinator`, `maritime-traffic-operator`, `surveillance-operator`,
  `communications-operator`, `infrastructure-technician`, `system-administrator`.
- Machine / external actors (`kind: 'machine'` or `'external'`):
  - `coastal-sensor`: `Coastal Sensor (CS-03)` (`kind: 'machine'`, `castRef: 'cs-03'`) -- initiates
    `UC-2`, participates in `UC-7`.
  - `surveillance-camera`: `Surveillance Camera (CAM-E2)` (`kind: 'machine'`, `castRef: 'cam-e2'`)
    -- secondary actor in `UC-4` and `UC-7`.
  - `vessel-party`: `Vessel / Radio Party (Northern Star)` (`kind: 'external'`,
    `castRef: 'northern-star'`) -- secondary actor in `UC-5`.

#### `use-cases.yaml` (8 use cases: `uc-1`..`uc-7` + `uc-i1`)

| ID | Name | Primary Actor | Secondary Actors | Priority / Release / Size / Complexity | Req Ref | Hot Spots | DDD Contexts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `uc-1` | Manage Restricted Area | `harbor-coordinator` | `[]` | MUST / R1 / Small / Low | -- | `hs-11`, `hs-12` | `geographic-area-management` |
| `uc-2` | Track Maritime Traffic | `coastal-sensor` | `[]` | MUST / R1 / Large / High | -- | `hs-1`, `hs-17`, `hs-18`, `hs-19` | `sensor-observation`, `vessel-tracking`, `vessel-registry` |
| `uc-3` | Handle Navigation Warning (`hero: true`) | `maritime-traffic-operator` (`triggerNote: Triggered by vessel movement updates into an active area`) | `[]` | MUST / R1 / Large / High | `req-a` | `hs-2`..`hs-7`, `hs-11`, `hs-12`, `hs-15`..`hs-18` | `navigation-safety`, `vessel-tracking`, `geographic-area-management`, `operational-visualization` |
| `uc-4` | Perform Visual Observation | `surveillance-operator` | `[surveillance-camera]` | SHOULD / R1 / Medium / Medium | `req-b` | `hs-13` | `visual-surveillance`, `device-health`, `device-management`, `vessel-tracking` |
| `uc-5` | Establish Vessel Communication | `communications-operator` | `[vessel-party]` | SHOULD / R1 / Medium / Low | `req-e` | `hs-14` | `communications`, `identity-access` |
| `uc-6` | Manage Operational Incident | `harbor-coordinator` | `[]` | MUST / R1 / Medium / Medium | `req-c` | `hs-8`, `hs-9`, `hs-10` | `incident-management`, `identity-access`, `operational-visualization` |
| `uc-7` | Monitor Equipment Health | `infrastructure-technician` | `[coastal-sensor, surveillance-camera]` | SHOULD / R1 / Medium / Medium | `req-d` | `hs-13`, `hs-17` | `device-health`, `device-management`, `operational-visualization` |
| `uc-i1` | Enforce Access and Audit Trail (`infrastructure: true`) | `system-administrator` | `[]` | MUST / R1 / Medium / Medium | -- | `hs-8`, `hs-15` | `identity-access`, `audit` |

#### `uc-3` Flows and Special Requirements (embedded in `use-cases.yaml`)
- **Basic Flow (`BF-1`..`BF-8`)**:
  1. `BF-1`: System receives movement update placing monitored vessel (`Northern Star` / `T-204`)
     inside active restricted area (`RA-07`, rev 2).
  2. `BF-2`: System confirms `RA-07` is active and no warning is already active for this vessel and
     area.
  3. `BF-3`: System raises navigation warning (`NW-5531`, severity High) referencing `RA-07` rev 2
     and `T-204`.
  4. `BF-4`: System displays `NW-5531` in the Maritime Traffic Operator's view with severity and
     track information age.
  5. `BF-5`: Maritime Traffic Operator inspects the situation and acknowledges `NW-5531`.
  6. `BF-6`: System records acknowledgment while keeping `NW-5531` active.
  7. `BF-7`: `Northern Star` leaves `RA-07` and movement updates confirm the vessel is outside.
  8. `BF-8`: System resolves `NW-5531` and records the resolution reason.
- **Alternative Flows (`A1`..`A9`)**:
  - `A1`: Area is inactive or outside validity period (branches at `BF-2` -> no warning; `AC2`).
  - `A2`: Warning already active for vessel and area (branches at `BF-2` -> suppress duplicate;
    `AC3`, `hs-6`).
  - `A3`: Unidentified track (`T-311`) enters area (branches at `BF-1` -> PO decision on warning
    and severity; `AC4`, `hs-3`, `poDecision: true`).
  - `A4`: Track data is stale or uncertainty straddles boundary (branches at `BF-2`/`BF-4` -> PO
    decision on acceptable age and fault indicator; `AC5`, `hs-4`, `hs-5`, `hs-17`,
    `poDecision: true`).
  - `A5`: Duplicate acknowledgment attempt (branches at `BF-5`/`BF-6` -> refused, no state change;
    `AC6`).
  - `A6`: Restricted area expires while vessel is still inside (branches at `BF-7` -> PO decision
    on auto-resolve reason; `AC8`, `hs-12`, `poDecision: true`).
  - `A7`: Restricted area revised while warning is active (branches at `BF-4`..`BF-7` ->
    re-evaluate against new revision; `hs-11`, `poDecision: true`).
  - `A8`: Track lost and reappears while warning is active (branches at `BF-7` -> PO reactivation
    rule; `hs-18`, `poDecision: true`).
  - `A9`: Operator disputes warning as false alarm (branches at `BF-5` -> record corrective fact
    without deleting history; `hs-16`, `poDecision: true`).
- **Special Requirements (`SR1`..`SR4`)**:
  - `SR1` (Freshness): Display track information age on every warning; flag data older than PO
    threshold as degraded (`hs-5`).
  - `SR2` (Alert latency): Warning appears on operator view within PO latency target after
    qualifying track update.
  - `SR3` (Auditability): All warning state transitions are immutable and timestamped (`hs-16`).
  - `SR4` (Authorization): Only authorized operator roles may acknowledge a warning (`hs-15`, links
    to `uc-i1`).

#### `slices.yaml` (19 slices across `uc-1`..`uc-7`)
- `uc-3` detailed slices (each carries `flows[]`, `tests[]`, `estimate`, `increment`, `release`,
  `kanbanStage`, `kanbanSubstate`, `ucStateMilestone`):
  - `slice-3-1` (`3.1`): Raise and show warning on active area entry | `flows: [BF-1, BF-2, BF-3, BF-4, A1]` | tests: `AC1` (09:14 raise), `AC2` (16:05 inactive) | `est: 5` | `inc-1` / `R1` | Kanban: `live` | `milestone: 'simplest-story-fulfilled'`
  - `slice-3-2` (`3.2`): Suppress duplicates and allow single acknowledgment | `flows: [BF-2, BF-5, BF-6, A2, A5, SR4]` | tests: `AC3` (no duplicate), `AC6` (ack != resolve, 2nd ack refused) | `est: 5` | `inc-2` / `R1` | Kanban: `live`
  - `slice-3-3` (`3.3`): Resolve warning when vessel exits area | `flows: [BF-7, BF-8]` | tests: `AC7` (09:31 exit + PO flicker window) | `est: 3` | `inc-2` / `R1` | Kanban: `live`
  - `slice-3-4` (`3.4`): Warn on unidentified tracks entering restricted area | `flows: [BF-1, BF-2, BF-3, BF-4, A3]` | tests: `AC4` (`T-311` enters `RA-07`) | `est: 3` | `inc-3` / `R1` | Kanban: `system-doing` | `milestone: 'sufficient-stories-fulfilled'`
  - `slice-3-5` (`3.5`): Flag stale data and sensor faults (`CS-03`) | `flows: [BF-2, BF-4, A4, SR1]` | tests: `AC5` (stale age badge + `CS-03` fault) | `est: 8` | `inc-4` / `R1` | Kanban: `prep-doing`
  - `slice-3-6` (`3.6`): Handle area expiry and live revisions during warning | `flows: [BF-4, BF-7, BF-8, A6, A7]` | tests: `AC8` (`RA-07` expires while inside; rev 2 -> rev 3) | `est: 5` | `r2-backlog` / `R2` | Kanban: `input`
  - `slice-3-7` (`3.7`): Handle lost-track reactivation and false-alarm dispute | `flows: [BF-5, BF-7, BF-8, A8, A9, SR3]` | tests: `T-204` lost/reappears; false alarm recorded without deletion | `est: 5` | `r2-backlog` / `R2` | Kanban: `input` | `milestone: 'all-stories-fulfilled'`
- Companion slices (concise summary rows for increments & Kanban):
  - `slice-1-1` (Publish `RA-07`, `inc-1`, `live`), `slice-1-2` (Revise & expire area, `r2-backlog`, `input`)
  - `slice-2-1` (Ingest healthy `CS-03` -> `T-204`, `inc-1`, `live`), `slice-2-2` (Maintain unidentified `T-311`, `inc-3`, `system-doing`), `slice-2-3` (Lost tracks & rejected observations, `r2-backlog`, `input`)
  - `slice-4-1` (Request & record `VOR-118` via `CAM-E2`, `inc-2`, `live`), `slice-4-2` (Reject unavailable/unauthorized cameras, `inc-4`, `prep-done`), `slice-4-3` (Mid-session camera failure `hs-13`, `r2-backlog`, `input`)
  - `slice-5-1` (Start, log, end radio session `COM-881`, `inc-3`, `dev-done`), `slice-5-2` (Unreachable communication endpoint, `r2-backlog`, `input`)
  - `slice-6-1` (Open & assign `INC-0042` with references, `inc-3`, `dev-doing`), `slice-6-2` (Record outcome & enforce closure rules `hs-9`, `inc-4`, `prep-done`), `slice-6-3` (Reopen closed incident `hs-10`, `r2-backlog`, `input`)
  - `slice-7-1` (Surface device faults & unavailable status, `inc-4`, `dev-doing`), `slice-7-2` (Track device recovery & maintenance, `r2-backlog`, `input`)

#### `increments.yaml` (5 entries: `inc-1`..`inc-4` + `r2-backlog`)
- `inc-1`: Increment 1 -- Thin end-to-end safety thread (`slice-1-1`, `slice-2-1`, `slice-3-1`)
- `inc-2`: Increment 2 -- Operator response loop (`slice-3-2`, `slice-3-3`, `slice-4-1`)
- `inc-3`: Increment 3 -- Coordination and unidentified craft (`slice-2-2`, `slice-3-4`, `slice-5-1`, `slice-6-1`)
- `inc-4`: Increment 4 -- Resilience and Release 1 candidate (`slice-3-5`, `slice-4-2`, `slice-6-2`, `slice-7-1`)
- `r2-backlog`: Deferred to Release 2 (`slice-1-2`, `slice-2-3`, `slice-3-6`, `slice-3-7`, `slice-4-3`, `slice-5-2`, `slice-6-3`, `slice-7-2`)

## Verification

```sh
pnpm test
pnpm check
pnpm lint
pnpm format:check
pnpm build
pnpm test:e2e
mise run all
```

## Acceptance Criteria

1. `src/lib/use-case-2/explorer.test.ts` passes all unit tests covering flow union, 5-state
   Use-Case ladder transitions, and hash resolution.
2. `tests/unit/integrity.test.ts` passes with every Use-Case, Actor, Flow, Slice, Increment,
   Requirement (`req-a`..`req-e`), Hot-Spot, and Context reference validated.
3. `/use-case-2/explorer/` switches between Map, Flow & Slice Tracer, and Delivery View
   (Scrum/Kanban) via mouse and keyboard, updates the `UC-3` state meter accurately, and toggles
   Hot-Spot and DDD-Context lenses on and off.
4. Direct hash loads (`#uc-3`, `#slice-3-1`, `#delivery`) activate the right view and target item.
5. With JavaScript disabled, all three explorer sections render completely and readably.
6. `/use-case-2/explorer/` stays `<= 10 KiB` gz JS with zero Svelte runtime and passes axe checks
   in both `reading` and `projector` themes.
7. `mise run all` exits with code `0`.

## Non-Goals

- Do not create `/use-case-2/story/`, `/use-case-2/deck/`, or `/use-case-2/cheat-sheet/` yet.
- Do not modify `/event-storming/board`.

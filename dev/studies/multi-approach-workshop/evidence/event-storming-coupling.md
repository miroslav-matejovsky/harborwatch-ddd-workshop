# Evidence: Event Storming and DDD Coupling Audit

Snapshot date: 2026-12-12
Branch: mirmat-wip (commit c2df99b)

This document lists every concrete coupling between Event Storming and Domain-Driven Design
in the current codebase, in both directions, plus shared UI primitives.

## 1. Outbound Coupling: Event Storming -> DDD

These are the exact places where current Event Storming files assume DDD concepts, contexts,
or DDD pages:

1. Step 1-2 orange event stickies display DDD bounded context names and family colors
   - `src/components/event-storming/Board.astro:43-47`:
     Looks up `e = events.get(d.ref)` and `c = contexts.get(e.data.context.id)`, then sets
     `sub = c?.data.name` and `family = c?.data.family`.
   - Effect: Every orange event sticky reveals the DDD bounded context from Step 1 onward,
     before Step 8 ("Draw candidate boundaries") and even when used outside DDD.

2. Inline `<Ev>` component stamps DDD context family and tooltip
   - `src/components/content/EventName.astro:10-15`:
     Reads `ctx = await get('contexts', event.data.context.id)` and renders
     `data-family={ctx.data.family}` and `title="${event.data.happened} (${ctx.data.name})"`.
   - Used in `src/content/event-storming/01-events.mdx:5` and `02-timeline.mdx:5`.

3. Step 5 introduces DDD tactical Aggregates inside the core Event Storming walk
   - `src/content/event-storming/05-aggregates.mdx:5-7`:
     Teaches pale-yellow "aggregates" (`NavigationWarning`, `Incident`) and consistency
     boundaries.
   - `src/content/data/board.yaml:50-58`: 8 `kind: aggregate` stickies at `step: 5`.
   - `src/components/stickies/EventStormingLegend.astro:14`: Lists `Aggregate` unconditionally.

4. Step 8 frames boundaries strictly as DDD Candidate Bounded Contexts
   - `src/content/event-storming/08-boundaries.mdx:5`:
     "These are candidate bounded contexts: hypotheses to compare with the case study's
     eleven contexts (Section 6), not decisions."
   - `src/content/data/board.yaml:84-94`: 10 `kind: boundary` items referencing
     `context: reference('contexts')`.
   - `src/components/event-storming/Board.astro:59-63`: Renders boundary labels and colors
     from `contexts.get(d.context.id)`.

5. Hot spots link directly into DDD glossary and DDD concepts
   - `src/content/data/hotspots.yaml`: All 19 entries have `concepts: [...]` (referencing
     `src/content/concepts/*.mdx`, e.g. `aggregates`, `bounded-contexts`, `context-mapping`,
     `entities`, `value-objects`) and `terms: [...]` (referencing `glossary.yaml`).
   - `src/pages/event-storming.astro:16,23-24,97-102`: Renders direct `conceptUrl(c.id)` and
     `glossaryUrl(t.id)` links under each hot spot without indicating they are DDD references.
   - `src/content/data/hotspots.yaml:4,12,20,34,...`: `sources` cite `dev/bussiness.txt`
     sections (e.g. `6.3`, `10.2`).

6. Page framing and workshop guide assume DDD context
   - `src/pages/event-storming.astro:38-39`:
     "How would a team discover all of this together? ... Scroll through the eight steps of
     Section 16 and watch the board build up."
   - `src/content/event-storming/90-workshop.mdx:5,19-20`:
     References Section 16 and lists "Updates to the glossary" and "Candidate context
     boundaries to validate later" as outputs, with no mention of Use-Case 2.0 or other
     downstream approaches.

7. Underlying event/command/policy schemas require a DDD `context` reference
   - `src/content.config.ts:110,126,139`: `events`, `commands`, `policies` all require
     `context: reference('contexts')`.
   - Note: This is a data-model convenience, not a blocker. Event Storming components can
     simply ignore `context` unless a DDD lens is enabled.

## 2. Inbound Coupling: DDD -> Event Storming

Every single reference to Event Storming inside existing DDD materials:

| File                                | Lines        | Kind of reference                                           |
| ----------------------------------- | ------------ | ----------------------------------------------------------- |
| `src/pages/index.astro`             | 44-48, 156   | Mode card + reading path link (replaced by portal index)    |
| `src/components/ui/SiteHeader.astro`| 16           | Top nav link (replaced by multi-approach nav)               |
| `src/content/story/07-epilogue.mdx` | 40-43        | Final `<Step id="epilogue-event-storming">` + button link   |
| `src/content/deck/00-opening.mdx`   | 29           | Bullet mentioning "story, glossary, contexts, Event Storming" |
| `src/content/deck/10-events.mdx`    | 49           | Speaker note only ("The Event Storming page is built...")   |
| `src/content/deck/12-requirement.mdx` | 46         | Speaker note only ("all eight are on the Event Storming...")|
| `src/content/deck/13-close.mdx`     | 23, 33, 41   | `story="epilogue-event-storming"`, link, and speaker note   |
| `src/pages/cheat-sheet.astro`       | 78           | Footer sentence ("More: story, glossary, contexts and...")  |
| `src/content/data/faq.yaml`         | 50, 55       | Answers #10 and #11 mention Event Storming                  |

### DDD files with ZERO Event Storming dependencies
- `src/content/story/00-prologue.mdx` through `06-act-6.mdx` (7 of 8 story files)
- `src/content/deck/01-why.mdx` through `09-repositories.mdx`, `11-consistency.mdx`,
  `99-backup.mdx` (11 of 15 deck files)
- `src/content/concepts/*.mdx` (all 10 concept files)
- `src/pages/glossary.astro`, `src/pages/contexts.astro`, `src/pages/faq.astro`
- 14 DDD-specific YAML files (all except `faq.yaml` lines 50 and 55)

Conclusion: Existing DDD materials are only lightly linked to Event Storming (mostly in
closing slides, epilogue CTA, speaker notes, and two FAQ answers). Keeping those as cross-links
to the standalone Event Storming approach preserves DDD's flow with almost zero content edits.

## 3. Shared UI Primitives (Must Stay Shared)

Several components and tokens with "sticky" or "hotspot" names are used by DDD too and must
remain in shared folders (`src/components/`, `src/styles/global.css`), NOT moved inside an
Event-Storming-only directory:

- `src/components/stickies/StickyNote.astro`: Used by `Board.astro`, `EventStormingLegend.astro`,
  `src/content/deck/10-events.mdx:10,38-41`, `EventWall.astro`, `CommandEventPolicy.astro`.
- `src/styles/global.css:58` (`--color-sticky-hotspot` and other sticky color tokens): Used by
  `StickyNote.astro`, `GodVessel.svelte:228,276`, `RequirementHighlight.astro:73-74`,
  `Badge.astro:42`.
- `src/components/harbor/HarborMap.astro`: Pure geography + equipment + vessel SVG. Zero DDD
  context zones (comment at line 5: "Contexts are never drawn as zones here"). Directly
  reusable across the portal index, DDD, Event Storming, and Use-Case 2.0.
- `src/lib/steps/engine.ts` and `src/lib/scene.ts`: Approach-agnostic step/scroll/scene logic.

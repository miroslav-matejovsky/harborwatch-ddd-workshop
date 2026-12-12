---
title: "03 - 10-Minute Scrollytelling Story"
dependencies: ["02"]
effort: "M"
complexity: "medium"
---

## Objective

Deliver the ~10-minute scrollytelling walk at `/use-case-2/story/` (Prologue + Acts I-V + Epilogue)
powered by `initStoryShell` and synced to a compact sticky visual panel showing how Port Vellmar
09:14 evolves from 47 disconnected tickets into a Big-Picture Use-Case Map, `UC-3` flows, thin
testable slices, Release 1 increments, Kanban flow, and honest comparison with User Stories and DDD.

## Target Artifacts

- Create `src/lib/use-case-2/story-scene.ts` (`parseStoryScene` + `applyStoryScene` DOM updater)
- Create `src/lib/use-case-2/story-scene.test.ts` (unit tests for scene transitions and badge text)
- Create `src/components/use-case-2/StoryScene.astro` (compact sticky right-hand scene panel
  rendering progressive visual views from `useCases`, `slices`, `increments`, and `useCaseComparisons`)
- Create 7 MDX story files under `src/content/use-case-2/story/`:
  - `00-prologue.mdx`
  - `01-act-1.mdx`
  - `02-act-2.mdx`
  - `03-act-3.mdx`
  - `04-act-4.mdx`
  - `05-act-5.mdx`
  - `06-epilogue.mdx`
- Modify `src/content.config.ts` (register `useCaseStory` collection)
- Create `src/pages/use-case-2/story.astro`
- Modify `src/lib/content/links.ts` (add `'/use-case-2/story'` to `Route`)
- Modify `src/lib/approaches.ts` (insert `{ route: '/use-case-2/story', label: 'Story' }` in
  `use-case-2` `navItems` before `Explorer`)
- Modify `src/pages/use-case-2/index.astro` (add primary `Read the story` action button)
- Modify `tests/unit/integrity.test.ts` (validate unique story step IDs >= 15, MDX tags, content
  lint)
- Modify `tests/e2e/helpers.ts`, `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`,
  `tests/e2e/budget.spec.ts`, `tests/e2e/story.spec.ts`

## Implementation Tasks

1. **Write unit tests for scene mapping first (TDD)**:
   - Create `src/lib/use-case-2/story-scene.test.ts` testing `parseStoryScene(raw)` and
     `sceneBadgeLabel(state)` for all 8 scene panels (`tickets`, `big-picture`, `flows`, `slices`,
     `increments`, `kanban`, `fit-matrix`, `language-limit`) plus highlight options (`slice`,
     `ucState`, `focus`).
   - Run `pnpm test` and confirm failures before writing `story-scene.ts`.
2. **Implement `src/lib/use-case-2/story-scene.ts` and `StoryScene.astro`**:
   - `applyStoryScene(panel: HTMLElement, state: StorySceneState)` toggles `[data-active-scene]` on
     the container and marks matching child panels, active flows, active slice cards, and Use-Case
     state badge without importing any Svelte runtime.
   - `StoryScene.astro` renders compact, accessible HTML panels derived from the collections
     registered in Steps 01 and 02 (no hardcoded duplicated facts).
3. **Write the 7-act MDX story (`src/content/use-case-2/story/*.mdx`)**:
   - Register `useCaseStory` in `src/content.config.ts` (`order`, `act`, `title`).
   - Author 7 MDX files containing 16-18 `<Step id="uc-..." scene="...">` blocks using `<Id>`,
     `<Ev>` (via `NeutralEventName`), and links to `/use-case-2/explorer/` (see Technical Details).
   - Keep prose strictly plain-language, free of gendered pronouns (`they/them` or role names),
     free of implementation jargon, and using only frozen fictional cast IDs.
4. **Build `/use-case-2/story.astro`**:
   - Mirror `src/pages/event-storming/story.astro`: `ReferenceLayout` (`approach="use-case-2"`,
     `current="/use-case-2/story"`, `wide`, `shortcuts` for `S`, arrows, PageUp/PageDown),
     `<article class="story uc-story" data-story data-uc-story>`, stepper toggle button, progress
     bar, prologue + scrollable acts + sticky `<StoryScene />`, and `initStoryShell` script calling
     `applyStoryScene`.
   - Pass `{ ...contentComponents, Ev: NeutralEventName, ...storyComponents }` to MDX rendering.
5. **Wire routes and tests**:
   - Add `'/use-case-2/story'` to `links.ts`, `approaches.ts` (`Overview`, `Story`, `Explorer`),
     and `src/pages/use-case-2/index.astro`.
   - Extend `tests/unit/integrity.test.ts`:
     - Add `ucStory = mdx('use-case-2/story')` to `allMdx` and content-lint checks.
     - Assert `ucStoryStepIds.length >= 15` and all IDs unique.
   - Extend Playwright specs:
     - `helpers.ts`, `a11y.spec.ts` (`use-case-2/story/`).
     - `routes.spec.ts` (fictional disclaimer, no-JS renders all 7 `.act` sections cleanly).
     - `budget.spec.ts` (`use-case-2/story/index.html` <= 10 KiB gz, zero Svelte runtime).
     - `story.spec.ts`: add `test.describe('use-case 2.0 story', ...)` verifying step hash landing
       (`#uc-act-3-slices` sets `[data-active-scene="slices"]` and `[data-active]` on step) and
       stepper mode (`?stepper=1#uc-act-4-increments` + `PageDown`/`PageUp` clicker navigation).

## Technical Details

### Story Acts and Permanent Step IDs (`src/content/use-case-2/story/`)

| File | Act | Title | Step IDs | Scene Values |
| --- | --- | --- | --- | --- |
| `00-prologue.mdx` | `prologue` | Forty-seven disconnected tickets | `uc-prologue-1`, `uc-prologue-2` | `scene: tickets` |
| `01-act-1.mdx` | `I` | Zoom out to the big picture | `uc-act-1-actors`, `uc-act-1-map`, `uc-act-1-machine` | `scene: big-picture; focus: actors/map/machine` |
| `02-act-2.mdx` | `II` | Tell the stories inside UC-3 | `uc-act-2-basic`, `uc-act-2-alternatives`, `uc-act-2-special` | `scene: flows; focus: basic/alt/special` |
| `03-act-3.mdx` | `III` | Slice for value and test upfront | `uc-act-3-bridge`, `uc-act-3-slices`, `uc-act-3-states` | `scene: slices; slice: 3.1/3.4` |
| `04-act-4.mdx` | `IV` | Deliver in increments, Scrum or Kanban | `uc-act-4-increments`, `uc-act-4-release`, `uc-act-4-kanban` | `scene: increments` -> `scene: kanban` |
| `05-act-5.mdx` | `V` | Know when it fits -- and where it stops | `uc-act-5-fit`, `uc-act-5-language` | `scene: fit-matrix` -> `scene: language-limit` |
| `06-epilogue.mdx` | `epilogue` | One scenario, three complementary lenses | `uc-epilogue-compare`, `uc-epilogue-next` | `scene: big-picture` |

Required pedagogical beats inside those steps:
- `uc-prologue-1`: PO opens HarborWatch backlog before Release 1 planning; Requirement A-E, bugs,
  and edge cases sit flat; nobody can see what is missing.
- `uc-act-1-machine`: Highlights `Coastal Sensor CS-03` initiating `UC-2` to prove Use-Case 2.0
  covers machine/sensor systems, not just human UIs.
- `uc-act-2-alternatives`: Contrasts 1-page bulleted flows (`BF-1`..`BF-8`, `A1`..`A9`) against
  heavy 1990s Waterfall specs (Principle 6: start with bare essentials).
- `uc-act-3-bridge`: Explicitly introduces `Story` as "a scenario (story) through the flows" and
  maps `Use-Case Slice ~= Scrum User Story`.
- `uc-act-3-states`: Shows `UC-3` advancing `Goal Established -> Simplest Story Fulfilled (3.1) ->
  Sufficient Stories Fulfilled (3.4/3.5)` while `3.6` and `3.7` defer cleanly to Release 2.
- `uc-act-5-fit`: Shows the SME-access x error-severity grid, emphasizing where plain User Stories
  are better.
- `uc-act-5-language`: Shows `vessel`, `available`, and `resolved` colliding across `UC-3`, `UC-4`,
  and `UC-6`, creating a non-prescriptive bridge into `/ddd`.

### No-JS behavior
Without `.js` on `<html>`, `StoryScene.astro` shows the `big-picture` summary statically while all
7 `.act` sections render linearly as a readable article (matching `/event-storming/story/`).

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

1. `src/lib/use-case-2/story-scene.test.ts` passes all unit tests.
2. `tests/unit/integrity.test.ts` passes with `>= 15` unique Use-Case 2.0 story step IDs, valid
   `<Id>` / `<Ev>` references, and zero content-lint errors.
3. `/use-case-2/story/#uc-act-3-slices` activates `#uc-act-3-slices` and updates the sticky visual
   scene to `slices`.
4. Stepper mode (`?stepper=1` or pressing `S`) steps cleanly with `PageDown`/`PageUp` and updates
   the URL hash.
5. With JavaScript disabled, all 7 `.act` sections are visible and readable.
6. `/use-case-2/story/` stays `<= 10 KiB` gz JS with zero Svelte runtime and passes axe checks in
   both themes.
7. `mise run all` exits with code `0`.

## Non-Goals

- Do not add `/use-case-2/deck/` or `/use-case-2/cheat-sheet/` yet.
- Do not modify `/event-storming/` or `/ddd/` pages yet.

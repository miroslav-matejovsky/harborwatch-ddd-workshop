---
title: "06 - Content storage reorganization and documentation sync"
dependencies: ["01", "02", "03", "04", "05"]
effort: "M"
complexity: "low"
---

## Objective

Reorganize `src/content/` into explicit `shared/`, `ddd/`, and `event-storming/` ownership
folders without modifying the text of existing DDD content files, update loader paths in
`src/content.config.ts` and `tests/unit/integrity.test.ts`, add `src/content/README.md`,
and synchronize `README.md` and `CONTRIBUTING.md` with the refactored multi-approach
portal structure.

## Target Artifacts

- Move (file moves only, zero content edits inside moved DDD files):
  - Shared HarborWatch YAML (`src/content/data/*.yaml` -> `src/content/shared/data/`):
    `cast.yaml`, `roles.yaml`, `scenario.yaml`, `requirements.yaml`, `events.yaml`,
    `commands.yaml`, `policies.yaml`
  - DDD YAML (`src/content/data/*.yaml` -> `src/content/ddd/data/`):
    `aggregates.yaml`, `checklist.yaml`, `consistency.yaml`, `contexts.yaml`,
    `distinctions.yaml`, `faq.yaml`, `glossary.yaml`, `patterns.yaml`, `quiz.yaml`,
    `relations.yaml`, `same-or-new.yaml`, `subdomains.yaml`, `takeaways.yaml`,
    `vocabulary.yaml`
  - DDD MDX folders:
    - `src/content/concepts/` -> `src/content/ddd/concepts/`
    - `src/content/story/` -> `src/content/ddd/story/`
    - `src/content/deck/` -> `src/content/ddd/deck/`
  - Event Storming YAML (`src/content/data/*.yaml` -> `src/content/event-storming/data/`):
    `board.yaml`, `hotspots.yaml`
  - Event Storming step MDX (`src/content/event-storming/*.mdx` ->
    `src/content/event-storming/steps/`):
    `01-events.mdx`, `02-timeline.mdx`, `03-commands.mdx`, `04-policies.mdx`,
    `05-externals.mdx`, `06-hotspots.mdx`, `07-lenses.mdx`, `90-workshop.mdx`
- Remove empty legacy directory:
  - `src/content/data/`
- Create:
  - `src/content/README.md`
- Modify:
  - `src/content.config.ts`
  - `src/lib/content/data.ts` (error message text at line 37 referencing `src/content/`)
  - `tests/unit/integrity.test.ts`
  - `README.md`
  - `CONTRIBUTING.md`

## Implementation Tasks

1. **Move content files into `shared/`, `ddd/`, and `event-storming/` folders:**
   - Move the 7 shared YAML files into `src/content/shared/data/`.
   - Move the 14 DDD YAML files into `src/content/ddd/data/`.
   - Move `src/content/concepts/`, `src/content/story/`, and `src/content/deck/` under
     `src/content/ddd/`.
   - Move `board.yaml` and `hotspots.yaml` into `src/content/event-storming/data/`.
   - Move the 8 Event Storming board-step MDX files (`01-events.mdx`..`07-lenses.mdx`,
     `90-workshop.mdx`) into `src/content/event-storming/steps/` (keeping
     `src/content/event-storming/story/` and `src/content/event-storming/deck/` in place).
   - Remove the now-empty `src/content/data/` directory.
2. **Update Astro collection loaders in `src/content.config.ts`:**
   - Replace the single `data(name)` helper with scoped helpers:
     - `sharedData(name)` -> `src/content/shared/data/${name}.yaml`
     - `dddData(name)` -> `src/content/ddd/data/${name}.yaml`
     - `esData(name)` -> `src/content/event-storming/data/${name}.yaml`
   - Update `glob` base paths:
     - `concepts`: `./src/content/ddd/concepts`
     - `deck`: `./src/content/ddd/deck`
     - `story`: `./src/content/ddd/story`
     - `eventStorming`: `./src/content/event-storming/steps`
     - Keep `eventStormingStory` (`./src/content/event-storming/story`) and
       `eventStormingDeck` (`./src/content/event-storming/deck`).
   - Keep all exported collection keys in `collections` identical so zero page or component
     imports break.
   - Update error message in `src/lib/content/data.ts:37` from `Check src/content/data.` to
     `Check src/content/.`.
3. **Update direct filesystem paths in `tests/unit/integrity.test.ts`:**
   - Map YAML lookups across `shared/data`, `ddd/data`, and `event-storming/data` via a
     small lookup map or directory scan so uniqueness and content-lint tests cover every
     YAML file across all three data folders.
   - Update MDX folder reads to `ddd/story`, `ddd/deck`, `ddd/concepts`,
     `event-storming/steps`, `event-storming/story`, and `event-storming/deck`.
4. **Add folder documentation and synchronize project docs:**
   - Create `src/content/README.md` documenting the three content layers (`shared/`, `ddd/`,
     `event-storming/`), what each folder owns, and the rule that shared HarborWatch facts
     stay in `shared/data/` while methodology-specific materials stay in their own folder.
   - Update `README.md`:
     - Update heading and intro to describe the HarborWatch multi-approach Product Owner
       workshop portal (Event Storming and Domain-Driven Design on the shared 09:14
       scenario).
     - Update the route table with `/`, `/event-storming/*`, and `/ddd/*`.
     - Update Scripts table (`pnpm deck:pdf`, `pnpm deck:es:pdf`, `pnpm cheatsheet:pdf`).
     - Update Presenting instructions and Project layout block to reflect `src/content/shared/`,
       `src/content/ddd/`, and `src/content/event-storming/`.
   - Update `CONTRIBUTING.md`:
     - Update `## Content` paths (`src/content/shared/data/`, `src/content/ddd/`,
       `src/content/event-storming/`), inline component usage (including neutral Event
       Storming wrappers), and `src/lib/approaches.ts` registration notes.
5. **Run full automated verification including dev routes and formatting check:**
   - Clear stale `.astro` cache if needed (`pnpm astro sync`), then run `pnpm format:check`,
     `pnpm verify`, `DEV_ROUTES=1 pnpm build`, `pnpm test:e2e tests/e2e/a11y.spec.ts`, and
     `mise run all`.

## Technical Details

### Final `src/content/` Directory Tree
```text
src/content/
+-- README.md
+-- shared/
|   +-- data/
|       +-- cast.yaml
|       +-- commands.yaml
|       +-- events.yaml
|       +-- policies.yaml
|       +-- requirements.yaml
|       +-- roles.yaml
|       +-- scenario.yaml
+-- ddd/
|   +-- concepts/        (10 MDX files)
|   +-- data/            (14 YAML files)
|   +-- deck/            (15 MDX files)
|   +-- story/           (8 MDX files)
+-- event-storming/
    +-- data/            (board.yaml, hotspots.yaml)
    +-- deck/            (10 MDX files)
    +-- steps/           (8 MDX files)
    +-- story/           (7 MDX files)
```

## Verification

```sh
pnpm astro sync
pnpm format:check
pnpm verify
DEV_ROUTES=1 pnpm build
pnpm test:e2e tests/e2e/a11y.spec.ts
mise run all
```

## Acceptance Criteria

1. `src/content/data/` no longer exists; all 23 YAML files reside in `src/content/shared/data/`
   (7 files), `src/content/ddd/data/` (14 files), or `src/content/event-storming/data/`
   (2 files).
2. `git diff` confirms zero textual edits inside moved files under `src/content/ddd/concepts/`,
   `src/content/ddd/story/00..06`, `src/content/ddd/deck/00..12,99`, and the 13 untouched
   DDD YAML files.
3. `src/content/README.md` exists and `README.md` + `CONTRIBUTING.md` list every route in
   `tests/e2e/helpers.ts` accurately.
4. `pnpm format:check`, `pnpm verify`, `DEV_ROUTES=1 pnpm build` + styleguide axe check,
   and `mise run all` all exit with code 0.

## Non-Goals

- Adding Use-Case 2.0 content folders or routes.
- Running live manual browser/projector verification (Step 07).

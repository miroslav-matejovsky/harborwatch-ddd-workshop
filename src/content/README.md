# Content Collections (`src/content/`)

HarborWatch stores all workshop facts and narratives in three ownership layers. Collection schemas and loaders are defined in `src/content.config.ts`.

## Folder Structure

### `shared/`
Shared Port Vellmar 09:14 scenario facts reused across every approach:
- `shared/data/cast.yaml`: frozen identifiers (`Northern Star`, `RA-07`, `CS-03`, `CAM-E2`, `T-204`, ...)
- `shared/data/roles.yaml`: operational and product roles
- `shared/data/scenario.yaml`: chronological 09:14 incident steps
- `shared/data/requirements.yaml`: example PO requirements
- `shared/data/events.yaml`: past-tense business events
- `shared/data/commands.yaml`: actor- or policy-issued commands
- `shared/data/policies.yaml`: automatic reaction rules

### `ddd/`
Domain-Driven Design materials under `/ddd/...`:
- `ddd/data/`: 14 DDD reference YAML files (`contexts`, `subdomains`, `glossary`, `distinctions`, `vocabulary`, `quiz`, `same-or-new`, `takeaways`, `checklist`, `faq`, `relations`, `patterns`, `aggregates`, `consistency`)
- `ddd/concepts/`: 10 DDD concept MDX cards
- `ddd/story/`: 8 scrollytelling acts for `/ddd/story/`
- `ddd/deck/`: 15 slide-deck sections for `/ddd/deck/`

### `event-storming/`
Standalone, methodology-neutral Event Storming materials under `/event-storming/...`:
- `event-storming/data/`: board layout (`board.yaml`) and open decision hot spots (`hotspots.yaml`)
- `event-storming/steps/`: 7 interactive board walkthrough steps + workshop facilitation guide (`90-workshop.mdx`)
- `event-storming/story/`: 7 scrollytelling acts for `/event-storming/story/`
- `event-storming/deck/`: 10 slide-deck sections (60-minute core, 90-minute extras, and backup slides) for `/event-storming/deck/`

## Ownership Rules

- Shared scenario facts stay in `shared/data/` so every approach teaches on the exact same Port Vellmar 09:14 story.
- Approach-specific narratives, decks, and reference tables stay inside their own approach folder (`ddd/` or `event-storming/`).
- `tests/unit/integrity.test.ts` validates unique IDs, cross-references, deck timing totals, speaker notes, and plain-language content lint across all three layers.

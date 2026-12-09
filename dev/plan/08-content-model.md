# 08: Content Model

**Goal:** one typed content source that the deck, the story, the reference pages and the Event Storming page all read from, so the formats can't drift apart (the main risk of the hybrid, [evaluation/02](../evaluation/02-presentation-formats.md#comparison-matrix)).

**Depends on:** 02, 03 · **Milestone:** M2 Building blocks · **Blocked by:** decision #11 (freeze cast identifiers and times)

---

## Principle: structured data is the single source

The deck and the story present the same concept differently, so one MDX body can't serve both. Instead:
- **Facts** (contexts, cast, events, glossary definitions, takeaways, quiz answers, hot spots) live once as structured, validated data.
- **Deck slides, story steps and Event Storming steps** are thin MDX that compose those facts with shared components (`<Term id="observation" />`, `<Id ref="nw-5531" />`, `<Takeaway concept="aggregates" />`).
- **Concept modules** (MDX) hold the long-form reference text plus their template fields in frontmatter.

## Collections (`src/content.config.ts`)

Loaders from `astro/loaders` (`file()` for YAML data, `glob()` for MDX), schemas with `z` from `astro/zod`, links with `reference()` from `astro:content`.

| Collection | Loader / format | Key fields |
|---|---|---|
| `contexts` | `file('data/contexts.yaml')` | id, name, family, icon, classification, owns[], doesNotOwn[], vessel representation (label + fields, for the lens switcher and God Vessel), subdomain ref |
| `subdomains` | YAML | id, name, class (core/supporting/generic), contexts[] (ref), mismatch notes |
| `cast` | YAML | id (`t-204`), display (`T-204`), kind, context ref, description |
| `roles` | YAML | Harbor Coordinator, Maritime Traffic Operator, … (§3) |
| `scenarioSteps` | YAML | order, time, title, context ref, commands[], events[], concepts[] |
| `events` | YAML | name, emitting context ref, consumers[], plain-language content, policies[], kind (internal/integration), disruption flag |
| `commands`, `policies` | YAML | name, issuing actor / "whenever… then…" text, context ref |
| `glossary` | YAML | term, per-context definitions (context ref + text), "is not" list, related terms |
| `concepts` | `glob('concepts/*.mdx')` | the template from [evaluation/README](../evaluation/README.md#concept-file-template): oneSentence, whyItMatters[], examples[], analogy, misconceptions[], prompts[], takeaway, timing (60/90), sources[] |
| `quiz` | YAML | "Who owns this?" items with answer ref; flag for the 5 used in 60 minutes |
| `sameOrNew` | YAML | scenarios and discussion points (no "right answer") |
| `hotspots` | YAML | the 16 hot spots: question, why, sources, related concept/term refs |
| `requirements` | YAML/MDX | Requirements A, B, C: text with highlighted terms, questions, owning context, acceptance criteria |
| `takeaways`, `checklist`, `faq` | YAML | the 8 takeaways (concept ref + story step ref), PO checklist, FAQ |
| `deck` | `glob('deck/*.mdx')` | section order, minutes, variant (60/90/backup); slides inside each file |
| `story` | `glob('story/*.mdx')` | act order, title, steps inside each file |
| `eventStorming` | `glob('event-storming/*.mdx')` | board step order, which layers appear |

## Tasks
- [x] Close decision #11: freeze cast identifiers and times from [evaluation/03](../evaluation/03-narrative-and-session-plan.md#cast-and-timeline-fictional). *(`src/content/data/cast.yaml`)*
- [x] Write the schemas first, with `reference()` between collections so broken links fail the build. *(`src/content.config.ts`; a YAML parser adds `order` from each entry's position, because collections come back sorted by id)*
- [x] Transcribe the data from `dev/evaluation/` and `dev/bussiness.txt` (the evaluation stays as design rationale; the content collections become the source of truth for what POs read). *(23 data collections plus MDX for concepts, story, deck and Event Storming)*
- [x] Content components: `<Id>`, `<Term>`, `<ContextName>`, `<EventName>`, `<Takeaway>`, `<Source section="7">` (renders "§7"). *(`<Id>`, `<Term>`, `<Ctx>`, `<Ev>`, `<Cmd>`, `<Takeaway>`, `<Source>`)*
- [x] Query helpers in `src/lib/content/` (for example "events emitted up to step N", "definitions of a term across contexts"). *(`data.ts` (`list`, `index`, `get`, `scenarioEvents`, `castDisplays`…) and `links.ts` (URL builders))*
- [x] Integrity tests (Vitest): every scenario step's events exist; every takeaway links to a concept and a story step; every hot spot links somewhere; every context has an icon and a family; the "Who owns this?" answers match the contexts' `owns` lists. *(`tests/unit/integrity.test.ts` + `reference()` in the schemas. The quiz answers are `reference('contexts')`, so a wrong context fails the build; whether an answer matches the free-text `owns` lists is a review step)*
- [x] Content lint tests: flag the words to avoid from the jargon policy ([evaluation/01](../evaluation/01-audience-and-learning-goals.md#words-to-avoid-or-use-sparingly)) and gendered pronouns for characters, with an allowlist for intentional uses. *(jargon (story and deck, outside notes), gendered pronouns, real-world names)*

## Done when
- All collections exist with MVP data, `astro check` is clean, the integrity and content-lint tests pass, and the styleguide can render a context card and an event sticky straight from the data.

## Notes
- The data set is small, so `glob({ deferRender: true })` and chunked storage aren't needed.
- Live collections aren't needed either: everything is known at build time.

# Alternatives and Trade-Offs

Design decisions evaluated before committing to this plan. Each selected option aligns with
`dev/principles/README.md` and was confirmed with the user.

## 1. Portal Scope for Use-Case 2.0

| Option | Routes (+ Presenter) | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| A. Minimal add-on | Overview, Cheat Sheet (2) | Smallest implementation effort | No workshop deck, no 10-min story, no interactive slicing; treats Use-Case 2.0 as secondary | Rejected (fails Principles 2 and 3) |
| B. Event-Storming parity + A4 Cheat Sheet | Overview, Explorer, Story, Deck (+ Presenter), Cheat Sheet (5) | Full workshop readiness (pre-read, 60/90-min deck, hands-on explorer, printable handout); lean nav; zero thin pages | Requires building 1 custom interactive explorer + deck + story | **Selected** |
| C. Full DDD parity | Overview, Explorer, Story, Deck (+ Presenter), Glossary, Cheat Sheet, FAQ (7) | Exact route count parity with DDD | Use-Case 2.0 introduces ~10 core terms; separate Glossary and FAQ pages would be thin and repetitive | Rejected (violates Principle 1 and YAGNI) |

## 2. Interactivity Stack for `/use-case-2/explorer/`

| Option | Stack | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| A. Vanilla TypeScript + Static Astro HTML | `src/lib/use-case-2/explorer.ts` driving static Astro markup (matches `/event-storming/board`) | Stays <= 10 KiB gz JS; zero Svelte runtime; instant no-JS static readability; simple unit testing of pure state functions | Deck slides use static/fragment reveals rather than embedding a live Svelte island | **Selected** |
| B. Svelte 5 islands (`SliceTracer.svelte`, `DeliveryView.svelte`) | Svelte islands in `src/components/islands/` + Astro wrappers + `<noscript>` fallbacks | Can embed live interactive widgets inside `/use-case-2/deck/` slides | Pulls Svelte client runtime onto Explorer and Deck pages (~40-60 KiB gz budget), duplicates `<noscript>` markup, heavier test hydration | Rejected (KISS; vanilla TS matches Event Storming parity cleanly) |

## 3. URL Slug and Approach Identifier

| Option | Slug / ID | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| A. `/use-case-2` (`use-case-2`) | Label `Use-Case 2.0` | Clean kebab-case matching `event-storming`; distinguishes 2.0 from Waterfall Use-Case 1.0 | Omits `.0` from URL | **Selected** |
| B. `/use-case-2-0` | Label `Use-Case 2.0` | Mirrors `2.0` literally | Awkward trailing `-0` in URLs and file paths | Rejected |
| C. `/use-cases` | Label `Use-Case 2.0` | Shortest URL | Blurs distinction from traditional 1990s Use-Case 1.0 | Rejected |

## 4. Handling the "Story" vs. "User Story" Terminology Clash

| Option | Wording Strategy | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| A. Keep authentic paper terms + explicit bridge | Use `Use Case`, `Story`, `Use-Case Slice`; introduce `Story` as "a scenario (story) through the flows" on first mention; show 4-row translation table (`Use-Case Slice ~= Scrum User Story`) | Matches `dev/use-case_2.0_the_hub.pdf` state names (`Simplest Story Fulfilled`, `Sufficient Stories Fulfilled`); teaches POs to navigate both worlds | Requires explicit explanation early in Story and Deck | **Selected** |
| B. Rename `Story` to `Scenario` everywhere | Replace paper wording with `Scenario` | Avoids clash with Scrum User Story and `/story` route | Diverges from source paper and state names | Rejected |

## 5. Actor Framing for `UC-2` and `UC-3`

| Option | Boundary | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| A. Split `UC-2: Track Maritime Traffic` (machine actor `CS-03`) and `UC-3: Handle Navigation Warning` (beneficiary actor `Maritime Traffic Operator`, triggered by vessel movement) | Two distinct use cases | Teaches machine-initiated use cases (`UC-2`) AND keeps `UC-3` aligned 1:1 with Requirement A ("As a maritime traffic operator...") | Needs 1-line note explaining that `UC-3` is triggered by track updates | **Selected** |
| B. Make `CS-03` primary actor of `UC-3` | Operator as secondary actor | Strictly follows physical trigger order | Feels unnatural to POs comparing against Requirement A | Rejected |
| C. Merge tracking and warnings into one mega use case | Single large use case | Fewer ovals on diagram | Blurs tracking vs. safety responsibilities and creates an oversized basic flow | Rejected |

## 6. Shared `requirements.yaml` Update for Requirements D and E

| Option | Data Placement | Pros | Cons | Decision |
| --- | --- | --- | --- | --- |
| A. Add `req-d` and `req-e` to `src/content/shared/data/requirements.yaml` | Single shared catalog of all 5 case-study requirements (`dev/bussiness.txt` sec 15) | Single content source; verified safe because DDD components fetch requirements by explicit ID | Touches one shared YAML file | **Selected** |
| B. Keep `req-d` and `req-e` inside `use-case-2/data/` only | Approach-local data | Leaves `shared/data/` untouched | Splits the 5 case-study requirements across two layers | Rejected |

## 7. Cross-Approach Lenses and Home Page Order

- **Cross-approach lenses**: Add optional Hot-Spot and DDD-Context toggle lenses on
  `/use-case-2/explorer/` plus peer links on `/event-storming` and `/ddd`, without altering
  `/event-storming/board`. Keeps Event Storming's tested board layout clean while enabling direct
  three-way comparison.
- **Home page order**: Order `APPROACHES` as `Event Storming` -> `Use-Case 2.0` ->
  `Domain-Driven Design` (discovery -> goals and slicing -> language and model boundaries), with
  explicit `connect-note` copy stating that teams can start with any approach (Principle 3).
- **Infrastructure Use Case `UC-I1`**: Show `UC-I1` as a labeled tile on the Big-Picture Map in
  the 60-minute core, teach step-level Special Requirements (`SR1`-`SR4`) on `UC-3`, and keep the
  `UC-I1` deep dive in `?variant=90` (Principle 1).

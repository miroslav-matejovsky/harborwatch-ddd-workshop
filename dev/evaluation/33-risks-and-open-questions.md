# 33: Risks, Open Questions and Decisions

## Decision log

### Decided (2026-12-09)
| # | Decision | Outcome | Consequences in this evaluation |
|---|---|---|---|
| 1 | Session length | **60 minutes**; 90 minutes acceptable as an extended variant | The 60-minute agenda and cut list are in [03](03-narrative-and-session-plan.md); the timings in each concept file give both plans |
| 2 | Delivery | **Presenter-led**: one presenter talks through the concepts and examples | The deck carries the session; speaker notes and the presenter view are part of the MVP; interactions are questions and demos ([30](30-engagement-and-discussion.md)) |
| 3 | Language | **English** | — |
| 4 | Event Storming | **Not in the session; a separate page** (`/event-storming`) | The page design is in [20](20-event-storming.md); one pointer slide in the deck |
| 5 | Fictional harbor | **Port Vellmar** | Cast in [03](03-narrative-and-session-plan.md) |
| 8 | Hosting and sharing | **GitHub Pages** via GitHub Actions + offline laptop build *(provisional)* | `astro.config.ts` defaults to the GitHub Pages project URL/base path (`SITE`/`BASE` env overrides), `trailingSlash: 'ignore'`, `.github/workflows/ci.yml` deploys on `main` and uploads PDFs; repo visibility and the one-time Pages Settings toggle remain with the owner ([plan/17](../plan/17-build-deploy-offline.md)) |
| 10 | Slide engine | **Custom minimal deck** (no Reveal.js) | `src/lib/deck/` handles navigation, fragments, `BroadcastChannel` presenter sync (with live slide iframes), overview, blank screen, variants and Playwright PDF export ([plan/04](../plan/04-spike-slide-engine.md)) |
| 11 | Cast identifiers and times | **Frozen** as proposed in [03](03-narrative-and-session-plan.md) | Stored once in `src/content/data/cast.yaml` and `scenario.yaml`; pages and MDX reference them via `<Id>` instead of typing them by hand ([plan/08](../plan/08-content-model.md)) |

### Implementation decisions closed during build (2026-12-09)
| Topic | Decision | Why | Plan |
|---|---|---|---|
| Story & Event Storming engine | **Custom scroll-position step engine** + Svelte `crossfade`/`animate:flip` + framework-free scene bus (`src/lib/scene.ts`); no Scrollama, GSAP or Nanostores | Pure `activeFromTops` and `sceneAt` make hash loads, stepper mode and stepping backwards deterministic without external runtime weight | [plan/05](../plan/05-spike-step-engine-and-god-vessel.md) |
| Deep-link URLs | **Hash fragments** (`/deck/#slide-id/n`, `/story/#step-id`, `/event-storming/#board-step-N`, `/event-storming/#hotspot-N`, `/glossary/#term`, `/contexts/#context-id`) | One static HTML page per mode works offline and prints cleanly; `history.replaceState` keeps browser history clean; verified by `tests/e2e/links.spec.ts` | [plan/02](../plan/02-project-structure.md), [plan/10](../plan/10-app-shell-and-landing.md) |
| Contexts page layout | **One `/contexts` page with anchors** instead of `/contexts/[id]` subpages | Thirteen short cards scan better side by side and stay on one page for printing and offline use | [plan/14](../plan/14-reference-pages.md) |
| Glossary ordering | **One alphabetical list** with per-context definitions side by side, instead of grouping by context | Multi-context terms like *observation* keep a single stable anchor (`/glossary/#observation`) instead of repeating under several contexts | [plan/14](../plan/14-reference-pages.md) |
| Slide fragment component | Named **`<Reveal>`** instead of `<Fragment>` | MDX reserves `Fragment` | [plan/12](../plan/12-deck.md) |
| Reopening event in the lifecycle game | Assumed **`IncidentReopened`** event when the presenter turns on the reopening policy toggle (hot spot 10) | §10.3 names no reopening event; it is emitted only by the interactive game when allowed by policy and deliberately kept out of the main `events` catalog | [plan/06](../plan/06-spike-lifecycle-game.md) |

### Derived from those decisions (confirm or override)
| Topic | Derived position | Why |
|---|---|---|
| Collecting answers | Aloud or by show of hands; no in-app polls in the MVP | The session is presenter-led |
| Depth of the tactical patterns | Short: about 10 minutes in total for entities, value objects, aggregates and repositories | The 60-minute budget |
| Backup slides | Yes: Requirements B and C, context-map patterns, subdomain-to-context mapping, internal vs. integration events, selected FAQ answers | They cover deep-dive questions without using session time |
| Role of the story | Prologue and lens switcher shown live; the rest is pre-read, post-read and the home of the depth that was cut | 60 minutes leaves no room to scroll through the whole story |

### Still open
| # | Decision | Options | Recommendation / current build |
|---|---|---|---|
| 6 | Setting and audience size | In a room with a projector / remote / hybrid | Built for 16:9 projector + reading themes; still check smallest slide text from the back row and test with the real clicker |
| 7 | Any code-like notation at all? | None / structured cards / pseudo-code | **None** (implemented with structured cards only, no code snippets) |
| 9 | Branding and visual style constraints | — | Placeholder palette and fonts live in `src/styles/global.css` and `astro.config.ts` so only token values need to change if branding arrives |
| 12 | A hands-on Event Storming workshop later? | Yes / no / on demand | On demand; `/event-storming` currently phrases the closing offer as a question |

---

## Presentation risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| **60 minutes is tight for eleven concepts** | A rushed tactical block, no room for questions | The strategic concepts get most of the time; the tactical concepts get about 10 minutes together; cut material lives on the reference pages and in backup slides; the Requirement A block is protected |
| **Too technical** | POs disengage and see DDD as "a dev thing" | Jargon policy ([01](01-audience-and-learning-goals.md)), harbor analogies, and a "what you decide" line for every concept |
| **Too abstract** | Concepts don't stick | *Northern Star* everywhere; the Requirement A walk-through ([21](21-from-requirement-to-model.md)) |
| **A presenter-led session becomes a monologue** | Passive audience | A question or demo at least every ~8 minutes; "ask before you click" in demos ([30](30-engagement-and-discussion.md)) |
| **POs conclude "this is for developers"** | No change in behavior | The core message *"DDD decisions are business decisions"*, plus a homework assignment |
| **Overselling DDD** | Loss of credibility | Quote §18 (*"intended outcomes, not automatic consequences"*) and show the costs honestly |
| **Scrollytelling is hard to present live** | Awkward pacing | Stepper mode; only the prologue and the lens switcher are shown live ([02](02-presentation-formats.md)) |
| **Motion and accessibility problems** | Excludes some participants | Reduced-motion fallbacks, keyboard navigation, contrast, text alternatives ([32](32-visual-language-and-diagrams.md)) |
| **The formats drift apart** (deck, story, Event Storming page) | Contradictory content, double maintenance | One content module per concept and shared diagram and sticky-note components |
| **The build effort grows** | Delays | Prototype the riskiest pieces first (God Vessel, lifecycle game) and keep an explicit stretch list |
| **Implying a real system** | Misunderstanding, legal or brand issues | The fictional harbor (Port Vellmar) and a stylized map, no real vendors or registries, the fictional disclaimer (§20) |
| **Debates over specific rules derail the session** | Lost time | The hot-spot parking lot; "it's your decision, after the session" |
| **Presenting the candidate context-map patterns as decisions** | Teaches the wrong lesson | Label them clearly as hypotheses (§11) |

---

## Gaps and ambiguities in the business document

These need a consistent position in the presentation content. Many also make good discussion material or hot spots on the Event Storming page.

| # | Gap | Where | Suggested handling in the presentation |
|---|---|---|---|
| 1 | **Subdomains and contexts don't map 1:1.** Vessel Registry, Sensor Observation, Geographic Area Management and Operational Visualization are not named subdomains; IAM and Audit have no contexts. Which contexts deliver "Maritime Awareness"? | §5 vs. §6 | Present it as a teaching point: the problem space differs from the solution space. A discussion question in the 90-minute variant; on `/contexts` otherwise ([12](12-subdomains-and-strategic-design.md)) |
| 2 | **Identity correlation** (track ↔ registered vessel): who owns it? | §6.3, §7 | A hot spot ([13](13-context-mapping.md), [20](20-event-storming.md)) |
| 3 | **How a track becomes a "Monitored Vessel".** All tracks? Only identified ones? | §6.4, §7 | A hot spot; part of the Requirement A refinement |
| 4 | **Approaching vs. entering** as the trigger for a warning | §2.2, §8 vs. §15 Req. A | A hot spot; used in the Requirement A walk-through |
| 5 | **Acknowledgment** is in the event list but not among the scenario steps | §8 vs. §9 | Added to the timeline at 09:15 ([03](03-narrative-and-session-plan.md)) |
| 6 | **Is warning resolution automatic or done by an operator?** | §8 step 9 ("may transition") | A hot spot; shown in the lifecycle game as configurable |
| 7 | **Incident closure conditions and reopening policy** are unspecified (on purpose) | §6.7, §10.3 | Shown as options in [16](16-aggregates-and-invariants.md); a discussion prompt |
| 8 | **The area is modified or expires while a warning is active** | §9 | A disruption beat for the story or the Event Storming page; AC8 in [21](21-from-requirement-to-model.md) |
| 9 | **Is Vessel Tracking core or supporting?** | §5.3 | Presented as a discussion rather than with an answer |
| 10 | **The context map omits Vessel Registry and the Device Management relationships** | §11 | Added as candidates, labeled as hypotheses ([13](13-context-mapping.md)) |
| 11 | **Who decides a camera is "authorized" for an operation?** (Access control? Device assignment?) | §6.5, §6.9 | A hot spot for Requirement B |
| 12 | **How Audit relates to domain events** (does it consume them? do events feed audit queries?) | §5.9, §9 | Mention briefly; out of scope in depth |
| 13 | **Policies for communication metadata** (what is recorded, retention, privacy) | §8 step 7 | A hot spot; repository decisions ([17](17-repositories.md)) |
| 14 | **No material on repositories at all** | — | The content has to be written from scratch; kept to one slide |

---

## Assumptions made in this evaluation
- The POs know the HarborWatch business document and its scenario well.
- A single presenter, familiar with the business document, delivers the session.
- The presentation does not need to show code.
- The Astro app is used for this presentation only, not as a reusable framework for other decks.
- The harbor name (Port Vellmar) is fixed; the other names, identifiers and times in the cast are placeholders until frozen.

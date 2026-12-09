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

### Derived from those decisions (confirm or override)
| Topic | Derived position | Why |
|---|---|---|
| Collecting answers | Aloud or by show of hands; no in-app polls in the MVP | The session is presenter-led |
| Depth of the tactical patterns | Short: about 10 minutes in total for entities, value objects, aggregates and repositories | The 60-minute budget |
| Backup slides | Yes: Requirements B and C, context-map patterns, subdomain-to-context mapping, internal vs. integration events, selected FAQ answers | They cover deep-dive questions without using session time |
| Role of the story | Prologue and lens switcher shown live; the rest is pre-read, post-read and the home of the depth that was cut | 60 minutes leaves no room to scroll through the whole story |

### Still open
| # | Decision | Options | Recommendation |
|---|---|---|---|
| 6 | Setting and audience size | In a room with a projector / remote / hybrid | Affects font sizes, the presenter view and how questions are taken |
| 7 | Any code-like notation at all? | None / structured cards / pseudo-code | **None**, structured cards at most |
| 8 | Hosting and sharing | Static host / offline laptop / internal | Both static hosting and offline use |
| 9 | Branding and visual style constraints | — | To be provided |
| 10 | Slide engine | Reveal.js embedded / custom minimal deck | Decide by a spike (presenter view and PDF export) |
| 11 | Cast identifiers and times | The proposal in [03](03-narrative-and-session-plan.md) | Freeze before writing content |
| 12 | A hands-on Event Storming workshop later? | Yes / no / on demand | On demand; the page supports either choice |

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

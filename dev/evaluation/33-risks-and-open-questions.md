# 33: Risks and Open Questions

## Presentation risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| **Too technical** | POs disengage and see DDD as "a dev thing" | Jargon policy ([01](01-audience-and-learning-goals.md)), harbor analogies, and a "what you decide" line for every concept |
| **Too abstract** | Concepts don't stick | *Northern Star* everywhere; the Requirement A walk-through ([21](21-from-requirement-to-model.md)) |
| **Too long or content-heavy** | Fatigue, rushed ending | MVP scope, a 90-minute plan with a cut list, repositories kept light |
| **POs conclude "this is for developers"** | No change in behavior | The core message *"DDD decisions are business decisions"*, plus a homework assignment |
| **Overselling DDD** | Loss of credibility | Quote §18 (*"intended outcomes, not automatic consequences"*) and show the costs honestly |
| **Scrollytelling is hard to present live** | Awkward pacing | Stepper mode, and the deck as the main live tool ([02](02-presentation-formats.md)) |
| **Motion and accessibility problems** | Excludes some participants | Reduced-motion fallbacks, keyboard navigation, contrast, text alternatives ([32](32-visual-language-and-diagrams.md)) |
| **The two formats drift apart** | Contradictory content, double maintenance | One content module per concept and shared diagram components |
| **The build effort grows** | Delays | Prototype the riskiest pieces first (God Vessel, lifecycle game) and keep an explicit stretch list |
| **Implying a real system** | Misunderstanding, legal or brand issues | A fictional harbor name and a stylized map, no real vendors or registries, the fictional disclaimer (§20) |
| **Debates over specific rules derail the session** | Lost time | The hot-spot parking lot; "it's your decision, after the session" |
| **Presenting the candidate context-map patterns as decisions** | Teaches the wrong lesson | Label them clearly as hypotheses (§11) |

---

## Gaps and ambiguities in the business document

These need a consistent position in the presentation content. Many also make excellent discussion or workshop material.

| # | Gap | Where | Suggested handling in the presentation |
|---|---|---|---|
| 1 | **Subdomains and contexts don't map 1:1.** Vessel Registry, Sensor Observation, Geographic Area Management and Operational Visualization are not named subdomains; IAM and Audit have no contexts. Which contexts deliver "Maritime Awareness"? | §5 vs. §6 | Present it as a teaching point: the problem space differs from the solution space. Use it as a discussion question ([12](12-subdomains-and-strategic-design.md)). |
| 2 | **Identity correlation** (track ↔ registered vessel): who owns it? | §6.3, §7 | A hot spot ([13](13-context-mapping.md), [20](20-event-storming.md)) |
| 3 | **How a track becomes a "Monitored Vessel".** All tracks? Only identified ones? | §6.4, §7 | A hot spot; part of the Requirement A refinement |
| 4 | **Approaching vs. entering** as the trigger for a warning | §2.2, §8 vs. §15 Req. A | A hot spot; used in the Requirement A walk-through |
| 5 | **Acknowledgment** is in the event list but not among the scenario steps | §8 vs. §9 | Added to the timeline at 09:15 ([03](03-narrative-and-session-plan.md)) |
| 6 | **Is warning resolution automatic or done by an operator?** | §8 step 9 ("may transition") | A hot spot; shown in the lifecycle game as configurable |
| 7 | **Incident closure conditions and reopening policy** are unspecified (on purpose) | §6.7, §10.3 | Shown as options in [16](16-aggregates-and-invariants.md); a discussion prompt |
| 8 | **The area is modified or expires while a warning is active** | §9 | A disruption beat for the story or workshop; AC8 in [21](21-from-requirement-to-model.md) |
| 9 | **Is Vessel Tracking core or supporting?** | §5.3 | Presented as a discussion rather than with an answer |
| 10 | **The context map omits Vessel Registry and the Device Management relationships** | §11 | Added as candidates, labeled as hypotheses ([13](13-context-mapping.md)) |
| 11 | **Who decides a camera is "authorized" for an operation?** (Access control? Device assignment?) | §6.5, §6.9 | A hot spot for Requirement B |
| 12 | **How Audit relates to domain events** (does it consume them? do events feed audit queries?) | §5.9, §9 | Mention briefly; out of scope in depth |
| 13 | **Policies for communication metadata** (what is recorded, retention, privacy) | §8 step 7 | A hot spot; repository decisions ([17](17-repositories.md)) |
| 14 | **No material on repositories at all** | — | The content has to be written from scratch; kept light |

---

## Decisions needed before the build

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | Session format and length | 90 min / 60 min / 2 × 75 min | **90 min**, with the 60-minute cut list ready |
| 2 | Delivery mode | Live / self-paced / both | **Both**: the deck live, the story as pre- and post-read |
| 3 | Setting and audience size | In a room with a projector / remote / hybrid | Affects polls, font sizes and the presenter view |
| 4 | Presentation language | English / another language / bilingual | English is assumed; confirm |
| 5 | Event Storming | Taster in the session / separate workshop / both | **Both**: a 15-minute taster plus a follow-up workshop |
| 6 | Fictional harbor name and cast | The proposal in [03](03-narrative-and-session-plan.md) | Freeze before writing content |
| 7 | Depth of the tactical patterns | Light / medium | Medium, with repositories light |
| 8 | Any code-like notation at all? | None / structured cards / pseudo-code | **None**, structured cards at most |
| 9 | How to collect votes | Show of hands / external tool / own backend | Show of hands for the MVP |
| 10 | Hosting and sharing | Static host / offline laptop / internal | Both static hosting and offline use |
| 11 | Branding and visual style constraints | — | To be provided |
| 12 | Presenter(s) | Who presents? | Affects how detailed the speaker notes need to be |
| 13 | Slide engine | Reveal.js embedded / custom minimal deck | Decide by a spike (presenter view and PDF export) |

---

## Assumptions made in this evaluation
- The POs know the HarborWatch business document and its scenario well.
- The presentation does not need to show code.
- The Astro app is used for this presentation only, not as a reusable framework for other decks.
- All names, identifiers and times in the cast are placeholders until frozen.

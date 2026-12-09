# 03: Narrative and Session Plan

## The structure: one journey

The business document already provides the storyline (§19):

> Observe a vessel → maintain its movement estimate → evaluate navigation conditions → notify an operator → request visual verification → establish communication → coordinate an incident → record the outcome.

From the operator's seat the journey **looks unified**, yet it involves several distinct business responsibilities. That tension is the dramatic engine of the presentation. Each DDD concept is introduced **at the scenario step where it naturally appears**, not as an abstract definition.

---

## Opening hook

### Main hook: the "God Vessel"
Show a single, huge card titled **`Vessel`** with about 35 fields drawn from every context:

> registry identifier · name · type · length · beam · last radar observation · measurement quality · estimated position · estimated speed · track quality · track state · inside restricted area? · warning status · warning severity · acknowledged by · acknowledged at · camera session · camera used · visual observation notes · radio channel · communication session status · incident number · incident role · assigned operator · incident status · health of the sensor that saw it · …

Ask the room two questions:
1. *"Who is allowed to change `status`?"*
2. *"What does `status` even mean here?"*

The answers ("everyone…", "it depends…") reveal the problem. Then the card **breaks apart** into six or seven smaller cards that fly into their contexts: Registered Vessel, Track T-204, Monitored Vessel, Visual Subject, Communication Party, Incident Participant.

Then the core line appears: **"One real world does not require one universal software model."**

### Alternative hook: a question
> *"At 09:14, Northern Star crossed into restricted area RA-07. Which part of HarborWatch **knows** that?"*

The answer: no single part fully knows it. Tracking holds an **estimate**, Navigation Safety makes an **evaluation**, and the operator sees a **warning**. Each lives in a different context.

The two hooks can be combined: open with the question, then show the God Vessel as the "naïve answer".

---

## Cast and timeline (fictional; freeze before the build)

### Cast
| Element | Representation | Context |
|---|---|---|
| Harbor | *Placeholder name, e.g. "Port Vellmar"* (choose a clearly fictional name) | — |
| Vessel *Northern Star* (§7) | Registered Vessel **VR-1182** | Vessel Registry |
| The observed object | Track **T-204** (§7) | Vessel Tracking |
| Temporary restriction | Geographic Area **RA-07 "East Basin Works Zone"**, revision 2, valid 08:00–16:00 | Geographic Area Management |
| Coastal sensor | Sensor **CS-03** | Sensor Observation (observations) / Device Management (the device) |
| Camera | **CAM-E2** | Visual Surveillance (resource) / Device Management (device) / Device Health (state) |
| Warning | Navigation Warning **NW-5531**, severity *High* | Navigation Safety |
| Visual request | Visual Observation Request **VOR-118** | Visual Surveillance |
| Radio contact | Communication Session **COM-881** | Communications |
| Incident | Incident **INC-0042** | Incident Management |

**People:** use the roles from §3: Harbor Coordinator, Maritime Traffic Operator, Surveillance Operator, Communications Operator and Infrastructure Technician. If first names are added for storytelling, refer to the characters by name or role, without gendered pronouns.

### Timeline
| Time | Scenario step (§8) | Context | Command → Event | Concept spotlight |
|---|---|---|---|---|
| 07:30 | 1. Area definition | Geographic Area Mgmt | `PublishRestrictedArea` → **RestrictedAreaPublished** | Value objects (boundary, validity period), the GeographicArea aggregate, identity across revisions |
| 09:12:05 | 2. Sensor observation | Sensor Observation | → **SensorObservationAccepted** | Ubiquitous language: an observation is not a vessel; value objects: timestamp, quality |
| 09:12:06 | 3. Tracking | Vessel Tracking | → **TrackStateUpdated** | Entity: T-204 keeps its identity; a track can exist without an identified vessel |
| 09:14 | 4. Navigation safety evaluation | Navigation Safety | (policy) → **NavigationWarningRaised** | Policy, the NavigationWarning aggregate, Monitored Vessel, interpretation of the area |
| 09:14 | 5. Operational visualization | Operational Visualization | — | Composition without owning rules; information age |
| 09:15 | *(added)* Acknowledgment | Navigation Safety | `AcknowledgeNavigationWarning` → **NavigationWarningAcknowledged** | Invariant: no double acknowledgment; acknowledging is not resolving |
| 09:17 | 6. Visual observation | Visual Surveillance | `RequestVisualObservation` → **VisualObservationRequested / Started / Recorded** | Visual Subject; resource eligibility (input from Device Health) |
| 09:19 | 7. Communication | Communications | `StartCommunicationSession` → **CommunicationSessionStarted** | Communication Party; the session aggregate |
| 09:22 | 8. Incident registration | Incident Management | `OpenIncident`, `AssignIncident` → **IncidentOpened**, **IncidentAssigned** | A warning is not an incident; references across contexts by identifier |
| 09:31 | 9a. Vessel leaves | Tracking → Navigation Safety | → **TrackStateUpdated** → **NavigationWarningResolved** | Resolution is a business-defined transition |
| 09:50 | 9b. Closure | Incident Management | `ResolveIncident`, `CloseIncident` → **IncidentResolved**, **IncidentClosed** | Resolving a warning does not close an incident; closure conditions |

*All times are illustrative. Acknowledgment is not an explicit step in §8, but its event appears in §9 and it is central to Requirement A and §10.2, so we add it.*

**Optional disruption beats** for later acts or the workshop: `DeviceFaultDetected` on CS-03 (the track degrades), `AreaRestrictionModified` (RA-07 is enlarged while the warning is active), `TrackLost` (the vessel is hidden behind a large ship).

---

## Story structure (scrollytelling, `/story`)

| Act | Title | Scenario steps | Concepts |
|---|---|---|---|
| Prologue | "The vessel that knew too much" | — | The God Vessel breaks apart; the core message |
| I | "Before anything moves" | 1 | Value objects, the GeographicArea aggregate, the first domain event |
| II | "Something is out there" | 2–3 | Ubiquitous language (observation ≠ track ≠ vessel), entity (T-204) |
| III | "Does it matter?" | 4–5, acknowledgment | Policy, the NavigationWarning aggregate, events, visualization composes without owning rules |
| IV | "Look and talk" | 6–7 | One vessel, many models (the lens switcher returns); "available" means different things |
| V | "Handle it formally" | 8 | A warning is not an incident; references between contexts |
| VI | "It's over… or is it?" | 9 | A resolved warning is not a closed incident; consistency and time |
| Epilogue | "The whole picture" | — | The full context map and event trail, subdomain classification, link to the takeaways |

A **persistent event rail** at the side collects one sticky per event. By the end it tells the whole story in past-tense business facts.

---

## Deck structure (`/deck`, live session)

About 45 slides including discussion slides:

| # | Section | Slides | Notes |
|---|---|---|---|
| 0 | Title, agenda, how we'll work (questions welcome, parking lot) | 3 | |
| 1 | Why we're here: the God Vessel problem | 3 | Hook, core message, "DDD decisions are business decisions" |
| 2 | Ubiquitous Language | 4 | |
| 3 | Bounded Contexts | 5 | Includes the lens switcher and the quiz |
| 4 | Subdomains & strategic focus | 3 | Includes the classification poll |
| 5 | Context Mapping | 3 | |
| 6 | Building blocks: Entities & Value Objects | 4 | |
| 7 | Aggregates & Invariants | 5 | Includes the "break the rule" game |
| 8 | Repositories | 1–2 | |
| 9 | Domain Events & Policies | 4 | |
| 10 | Consistency & Time | 3 | |
| 11 | Your role: from requirement to model | 4 | Requirement A walk-through |
| 12 | Event Storming taster | 2 | |
| 13 | Takeaways, Q&A, next steps | 3 | |

---

## Session plans

### Option 1: 90 minutes (recommended)

| Time | Block | Mode |
|---|---|---|
| 0–5 | Hook: the 09:14 question and the God Vessel | Story (stepper mode) |
| 5–15 | One vessel, many models: lens switcher and core message | Story → deck |
| 15–30 | Ubiquitous language and bounded contexts, with the "Who owns this?" quiz | Deck |
| 30–40 | Subdomains (classification poll) and the context map | Deck |
| 40–55 | Entities, value objects, aggregates ("break the rule" game), repositories (brief) | Deck + game |
| 55–65 | Domain events, policies, consistency and time | Deck (+ story Act VI) |
| 65–80 | Your role: Requirement A refinement and a short Event Storming taster | Deck + discussion |
| 80–90 | Takeaways, open Q&A, next steps | Deck |

### Option 2: 60 minutes (condensed)
- Send `/story` as a **pre-read** (about 10 minutes of reading).
- Cut context mapping to a single map slide and repositories to a single slide.
- Replace the Event Storming taster with an announcement of a follow-up workshop.
- Keep the God Vessel, the lens switcher, the "Who owns this?" quiz, the "break the rule" game, Requirement A and the takeaways.

### Option 3: two sessions of 75 minutes
- **Part 1, strategic:** hook, ubiquitous language, bounded contexts, subdomains, context map.
- **Part 2, tactical and hands-on:** entities, value objects, aggregates, repositories, events, consistency, Requirement A, then a 30–40 minute Event Storming exercise.

### Before and after
- **Before:** the `/story` link (optional pre-read).
- **After:** links to the deck, `/glossary` and the cheat sheet (see [31](31-key-takeaways.md)), plus an invitation to the Event Storming workshop.

### Interaction rhythm
Do not go longer than about **10 minutes without an interaction** (a question, poll, quiz, game or discussion prompt). The catalog of interactive moments is in [30](30-engagement-and-discussion.md).

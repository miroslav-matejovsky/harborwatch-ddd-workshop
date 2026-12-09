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

## Cast and timeline (fictional)

The harbor name is decided: **Port Vellmar**. Identifiers and times are placeholders until they are frozen.

### Cast
| Element | Representation | Context |
|---|---|---|
| Harbor | **Port Vellmar** (fictional) | — |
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

**Optional disruption beats** for the story or the Event Storming page: `DeviceFaultDetected` on CS-03 (the track degrades), `AreaRestrictionModified` (RA-07 is enlarged while the warning is active), `TrackLost` (the vessel is hidden behind a large ship).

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
| Epilogue | "The whole picture" | — | The full context map and event trail, subdomain classification, links to the takeaways and the Event Storming page |

A **persistent event rail** at the side collects one sticky per event. By the end it tells the whole story in past-tense business facts.

In the 60-minute session, only the **prologue** and the **lens switcher** are shown live. The rest of the story serves as an optional pre-read and a post-read, and it holds the depth that the session has to skip.

---

## Deck structure (`/deck`, 60-minute session)

About 35 slides. The presenter talks through the concepts and examples, so the slides stay visual and the talking points go in the speaker notes.

| # | Section | Slides | Minutes | Notes |
|---|---|---|---|---|
| 0 | Title, agenda, how we'll work (questions welcome, parking lot) | 2 | (inside the hook) | |
| 1 | Why we're here: the 09:14 question, the God Vessel, the core message | 3 | 3 | Story in stepper mode |
| 2 | One vessel, many models | 1 | 5 | Lens switcher (story or embedded component) |
| 3 | Ubiquitous Language | 3 | 6 | Observation × 4, the "is not" list, before and after |
| 4 | Bounded Contexts | 4 | 8 | Includes the red-vessel trap and 5 quick "Who owns this?" questions |
| 5 | Subdomains | 2 | 3 | The three classes and the HarborWatch board |
| 6 | Context Map | 1 | 2 | The patterns table lives on `/contexts` |
| 7 | Entities & Value Objects | 3 | 4 | |
| 8 | Aggregates & Invariants | 3 | 5 | The presenter plays the lifecycle game |
| 9 | Repositories | 1 | 1 | |
| 10 | Domain Events & Policies | 3 | 4 | |
| 11 | Consistency & Time | 2 | 3 | |
| 12 | Your role: Requirement A | 4 | 8 | |
| 13 | Takeaways, next steps (pointing to `/event-storming`, `/glossary`, `/story`), Q&A | 3 | 8 | About 5 minutes are reserved for Q&A |
| — | **Backup slides** (not presented unless asked) | ~8 | — | Requirements B and C, context-map patterns, subdomain-to-context mapping, internal vs. integration events, selected FAQ answers |

---

## Session plans

### Primary: 60 minutes, presenter-led

| Time | Block | Mode |
|---|---|---|
| 0–3 | Hook: the 09:14 question, then the God Vessel breaks apart | Story (stepper mode) |
| 3–8 | One vessel, many models: the lens switcher and the core message | Story or deck |
| 8–14 | Ubiquitous language | Deck |
| 14–22 | Bounded contexts, the red-vessel trap, quick "Who owns this?" | Deck |
| 22–27 | Subdomains and the context map (one or two slides each) | Deck |
| 27–37 | Entities, value objects, aggregates (lifecycle game demo), repositories | Deck + demo |
| 37–44 | Domain events, policies, consistency and time | Deck |
| 44–52 | Your role: refining Requirement A | Deck |
| 52–60 | Takeaways, next steps, Q&A | Deck |

**What is shortened, and where the full material lives instead:**

| Shortened or cut in 60 minutes | Where it lives |
|---|---|
| Subdomain classification poll; subdomain-to-context mapping | `/contexts`, backup slide |
| Context-map patterns and the candidate map details | `/contexts`, backup slide |
| "Same or new?" with three scenarios (one is asked aloud) | Story Act II |
| Validity-period builder | Story Act I |
| Internal vs. integration events (one sentence in the session) | Glossary, backup slide |
| Delay simulator (if built) | Story Act VI |
| Requirements B and C | Backup slides |
| Event Storming | `/event-storming` |

**Questions** are welcome throughout. The parking lot catches anything that would derail the session, and the backup slides cover the likely deep dives.

### Extended: 90 minutes
Same order as the 60-minute plan, with these additions:
- The subdomain classification poll and the subdomain-to-context mapping (+5 min)
- The context-map patterns table and the full candidate map (+6 min)
- All three "Same or new?" scenarios and the validity-period builder (+4 min)
- Internal vs. integration events and naming guidance (+3 min)
- A delay-simulator demo or "How old is too old?" discussion (+4 min)
- Requirements B and C after Requirement A (+4 min)
- A longer Q&A (+4 min)

### Before and after
- **Before:** the `/story` link as an optional pre-read (about 10 minutes of reading).
- **After:** links to the deck, `/glossary`, `/contexts`, `/event-storming` and the cheat sheet (see [31](31-key-takeaways.md)).

---

## Speaker notes

The presenter talks through the concepts and examples, so the deck carries the visuals and the notes carry the talk. Each slide's notes contain:

- **2–4 talking points**
- **The HarborWatch example to mention**, using the identifiers from the cast (T-204, NW-5531, INC-0042…)
- **The "why it matters to you" line** for the POs
- **A question to the room**, where one is planned (see [30](30-engagement-and-discussion.md))
- **A transition sentence** leading into the next slide
- **A timing cue**: cumulative minutes, for example "should be at 22:00 here"

The concept files supply this material: *Why it matters*, *HarborWatch examples*, *Harbor-world analogy* and *Discussion prompts* map directly onto the notes.

---

## Interaction rhythm
A presenter-led session doesn't have to be passive. Put a **question to the room or a short demo at least every ~8 minutes**, and keep each one to 1–2 minutes within the 60-minute budget. The catalog is in [30](30-engagement-and-discussion.md).

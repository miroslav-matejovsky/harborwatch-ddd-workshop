# 18: Domain Events

## In one sentence
A domain event is a **business fact**: something that happened which the business cares about, named in the past tense, such as *NavigationWarningRaised* or *IncidentClosed*.

**Plain phrase:** "a business fact, written down."

---

## Why it matters to Product Owners
- **Events are the most natural DDD concept for business people.** They describe the business as a story made of facts.
- **Policies** (*"whenever X happens, do Y"*) are how POs already express requirements, and policies map directly onto events.
- **Events give traceability.** Objective §2.5 asks for records of significant observations, warnings, acknowledgments, decisions and lifecycle transitions.
- **Events are the contracts between contexts.** Deciding what an event contains and who may rely on it is cross-context coordination (§14).

---

## Command, event and policy

| | **Command** | **Event** | **Policy** |
|---|---|---|---|
| What it is | A request to do something | A fact that happened | A reaction rule |
| Grammar | Imperative | Past tense | "Whenever… then…" |
| Can it fail? | Yes, it can be **rejected** | No, it has already happened | — |
| Example | `AcknowledgeNavigationWarning` | **NavigationWarningAcknowledged** | *"When a relevant navigation condition is detected, evaluate whether a warning must be raised."* (§16) |
| Who issues it | An actor (an operator) or a policy | An aggregate emits it | A context reacts with it |

---

## HarborWatch examples

### The scenario told as events (§8, §9)
| Time | Context | Event |
|---|---|---|
| 07:30 | Geographic Area Mgmt | RestrictedAreaPublished |
| 09:12 | Sensor Observation | SensorObservationAccepted |
| 09:12 | Vessel Tracking | TrackStateUpdated |
| 09:14 | Navigation Safety | NavigationWarningRaised |
| 09:15 | Navigation Safety | NavigationWarningAcknowledged |
| 09:17 | Visual Surveillance | VisualObservationRequested → VisualObservationStarted → VisualObservationRecorded |
| 09:19 | Communications | CommunicationSessionStarted |
| 09:22 | Incident Management | IncidentOpened, IncidentAssigned |
| 09:31 | Navigation Safety | NavigationWarningResolved |
| 09:50 | Incident Management | IncidentResolved, IncidentClosed |

Read aloud, this list tells the operator's story. That is the test of good event names.

### Example policies (§16, plus additions)
- When a relevant navigation condition is detected, evaluate whether a warning must be raised.
- When an operator requests a visual observation, verify that the resource is eligible.
- When an incident is assigned, update its responsibility information.
- When closure of an incident is requested, verify the closure conditions.
- *(Addition)* When *DeviceAvailabilityChanged* reports a camera as unavailable, stop offering it for new observation sessions.
- *(Addition)* When *AreaRestrictionExpired* occurs, re-evaluate the active warnings that refer to that area.

### Naming guidance
- Use the **past tense**, in **business language**, from the perspective of the context that emits the event.
- **Prefer specific to generic:** *IncidentAssigned*, not *IncidentUpdated*.
- **Discussion point:** *TrackStateUpdated* is a frequent, generic update. Is it a business event or a stream of data? Navigation Safety may care more about specific facts such as *TrackCreated* or *TrackLost*. This is a good conversation about which changes mean something to the business. The document lists it only as an illustration (§9).

### Internal vs. integration events (§9)
- **Internal events** are used inside one context and can change freely.
- **Integration events** are published to other contexts. They are **contracts**: stable, versioned and minimal (Principle 7).
- Example: inside Navigation Safety, *NavigationWarningRaised* may carry rule configuration and the inputs to the evaluation. The **integration** version carries only the warning identifier, the monitored vessel reference, the area reference, the severity and the time raised, which is enough for Visualization and Incident Management.
- **For POs:** integration events are **promises to other capabilities**, and changing them requires coordination.

### Events and time
Each event records **when it happened**, and possibly **when it became known**. Late events are the subject of [19](19-consistency-and-time.md).

---

## Harbor-world analogy
**The ship's deck log** is a chronological list of facts in the past tense, each with a time: *"09:14 entered restricted area RA-07. 09:15 warning acknowledged."* Nobody edits earlier entries; a correction is written as a **new** entry. Domain events work the same way.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "An event is a notification or alert to a user." | An event is a fact. Whether anyone is notified is decided by a *policy*. |
| "Every change should be published to everyone." | Only integration events that other contexts need are published (§9). |
| "Events are a technical messaging feature." | They are business facts first. Messaging is how they are implemented. |
| "Events and commands are the same." | Commands can be rejected. Events cannot be undone, only compensated for by new events. |
| "A wrong warning should simply be deleted." | Record a new fact instead (for example, resolved with a reason). **How a false alarm is recorded is a PO decision.** |

---

## How to show it

**Story:** an **event rail** at the side of the page collects an orange sticky for each event as the steps progress. Each sticky is marked with the context that emitted it. By the end, the rail is the whole story told in events.

**Deck:**
1. Definition, with the deck-log analogy
2. Command, event and policy
3. The scenario told as events
4. Internal vs. integration events
5. Naming: do and don't

**Interactive element:** an **event timeline**. Hovering over an event shows the context that emitted it, the consumers, the minimal content described in plain words, and the policy that reacts to it.

---

## Discussion prompts
- Read the event list aloud. Does it tell the story an operator would tell? What is missing?
- Which policies exist in people's heads but aren't written down anywhere?
- How should we record a false alarm?
- Which events do auditors care about?

---

## Takeaway
> **Domain events are business facts in the past tense. They connect contexts, trigger policies and leave a record of what happened, and they are written in your language.**

## Depth & timing
Deep to medium.
- **60-minute plan:** about 4 minutes, on three slides: the definition with the deck-log analogy, command vs. event vs. policy, and the scenario told as events. Internal vs. integration events get one sentence and a backup slide.
- **90-minute plan:** about 10 minutes, with all five slides.

## Sources
§8, §9, §12, §16, §2.5, §14, §17 (Principles 5, 7).

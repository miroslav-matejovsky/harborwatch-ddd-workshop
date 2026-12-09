# 20: Event Storming

> **Decided:** Event Storming is **not** part of the 60-minute session. It gets its own self-paced page, **`/event-storming`**, linked from the closing slide and the story's epilogue. This file describes the content of that page.

## In one sentence
Event Storming is a collaborative workshop in which business and technical people lay out a business process on a wall as a timeline of domain events, then add commands, actors, policies, aggregates and open questions. It is the fastest way to build a shared understanding and to discover boundaries.

---

## Why it matters to Product Owners
- §16 lists **Product Owners first** among the participants.
- It is where most of their DDD contribution happens in practice: telling the business story, naming the facts, and surfacing rules and exceptions.
- **What it produces:** a shared understanding, a list of **hot spots** (open business decisions) and **candidate bounded contexts**. *"The initial context boundaries are hypotheses"* (§16).
- **What the page offers:** POs can see how the Port Vellmar scenario would be explored in a workshop without the session spending time on it, and decide whether a hands-on workshop on their own area would help.

---

## Sticky-note legend (a common convention; we fix our final colors in [32](32-visual-language-and-diagrams.md))

| Color / shape | Element | HarborWatch example |
|---|---|---|
| Orange | **Domain event** | NavigationWarningRaised |
| Blue | **Command** | AcknowledgeNavigationWarning |
| Small yellow | **Actor** | Maritime Traffic Operator |
| Lilac | **Policy** | "When an operator requests a visual observation, verify that the resource is eligible" |
| Large pale yellow | **Aggregate** | NavigationWarning |
| Large pink | **External system / source** | Coastal sensor, an external vessel registry source |
| Green | **Read model** (information someone needs to decide) | The operator's view of monitored vessels with warnings |
| Hot pink, rotated | **Hot spot** (question, conflict, risk) | "Approaching or entering?" |

---

## Workshop steps (§16)
1. Identify the significant business events.
2. Arrange them in the order of the business process.
3. Identify the commands that cause state changes.
4. Identify the actors who issue the commands.
5. Identify the policies that react to events.
6. Identify the aggregates that enforce the invariants.
7. Identify the external systems and information sources.
8. Identify ambiguous terminology.
9. Identify business decisions and unresolved questions.
10. Propose candidate bounded contexts.

---

## Seed content for the scenario ("A vessel enters a temporarily restricted harbor area")

### Events (in rough chronological order)
RestrictedAreaPublished · SensorObservationAccepted · TrackCreated · TrackStateUpdated · NavigationWarningRaised · NavigationWarningAcknowledged · VisualObservationRequested · VisualObservationStarted · VisualObservationRecorded · VisualObservationCompleted · CommunicationSessionStarted · IncidentOpened · IncidentAssigned · CommunicationSessionEnded · NavigationWarningResolved · IncidentResolved · IncidentClosed

**Disruption events** (for the disruption variant): DeviceFaultDetected · DeviceAvailabilityChanged · TrackLost · AreaRestrictionModified · AreaRestrictionExpired · SensorObservationRejected · CommunicationEndpointUnavailable

### Commands
PublishRestrictedArea · AcknowledgeNavigationWarning · RequestVisualObservation · StartCommunicationSession · OpenIncident · AssignIncident · ResolveIncident · CloseIncident

### Policies
See [18](18-domain-events.md) for the list from §16 and our additions.

---

## Expected hot spots

| # | Hot spot | Why it matters |
|---|---|---|
| 1 | **Who links a track to a registered vessel?** | Identity correlation is not specified anywhere (§6.3, §7) |
| 2 | **Approaching or entering?** What triggers a warning? | §2.2 and §8 say "approaching", while Requirement A says "enters" |
| 3 | **An unidentified track enters the area.** Do we warn? With what severity? | A track may exist without a confirmed identity (§6.3) |
| 4 | **The uncertainty straddles the boundary.** Inside or outside? | A track is an estimate, not the truth (§6.3) |
| 5 | **Acceptable information age** for evaluation and display | §12 |
| 6 | **Duplicate warnings** for the same vessel and area | §10.2 |
| 7 | **Is a warning resolved automatically or by an operator?** | §8 step 9 says "may transition" |
| 8 | **Who decides an incident is needed?** Only the coordinator? | §8 step 8 |
| 9 | **What are the incident closure conditions?** | §6.7 leaves them to harbor policy |
| 10 | **Reopening policy** | §10.3 |
| 11 | **The area is revised while a warning is active.** Re-evaluate? Which revision does the warning refer to? | §6.11, §9 |
| 12 | **The area expires while the vessel is inside.** Is the warning resolved? With what reason? | §9 |
| 13 | **A camera becomes unavailable during a session** | §6.5, §6.10 |
| 14 | **Policies for communication metadata** (what is recorded, retention) | §8 step 7 |
| 15 | **Who may acknowledge?** Which roles? | §3, §5.8 |
| 16 | **How is a false alarm recorded?** | §2.5 traceability |

---

## The `/event-storming` page

### Structure: the board builds up step by step
The page is a short scrollytelling of its own. The board for the Port Vellmar scenario builds up one layer at a time, following the workshop steps in §16.

| Step | What appears on the board | What the text explains |
|---|---|---|
| 1 | Orange event stickies, unordered | Start with what happens, in the past tense |
| 2 | The events in timeline order | Putting them in order reveals gaps and disagreements |
| 3 | Blue commands and yellow actors | Who triggers what |
| 4 | Lilac policies | The "whenever… then…" rules, including the ones that live only in people's heads |
| 5 | Large pale-yellow aggregates | Where the rules are guarded |
| 6 | Large pink external systems and sources | Coastal sensors, an external registry source |
| 7 | Hot-pink hot spots | Open business decisions (the table above) |
| 8 | Candidate context boundaries drawn around clusters | Hypotheses (§16), compared with the contexts in §6 |

### After the walkthrough, the page continues with
- **The legend**, kept visible as a side key throughout
- **The expected hot spots**, each linked to the concept file or glossary entry where it is discussed
- **A disruption variant**: a toggle adds the disruption events (DeviceFaultDetected, TrackLost, AreaRestrictionExpired…) to show how the board grows and which new hot spots appear
- **How to run a real workshop** (below)
- *(Stretch)* **A drag-to-order exercise**: shuffled event stickies to put in order, then a "compare with our version" reveal. Without a backend this works for one person at a time.

### Reuse
The page uses the same step mechanism, sticky-note components and stepper mode as the story. It can therefore be presented live if a workshop is scheduled later.

---

## If a hands-on workshop is held later

- **Participants:** POs, maritime domain experts, architects, developers, QA, operations (§16).
- **Format:** 2–3 hours, a facilitator, a physical wall or a digital whiteboard. A 30–40 minute quick start (put the shuffled events in order, then add hot spots) works as an introduction.
- **Ground rules:** everyone writes; events come first; disagreements become hot spots rather than debates; no laptops during the exploration phase.
- **What to take away afterwards:**
  - A photo or export of the event timeline
  - A **hot-spot list**, which becomes a backlog of business decisions with an owner for each
  - Updates to the glossary (see [10](10-ubiquitous-language.md))
  - Candidate context boundaries to validate later

---

## How to show it
- **Deck:** one pointer slide in the closing section: *"How would we discover all this together? → `/event-storming`"*.
- **Page:** as described above.
- **Story:** the epilogue links to the page.

---

## Questions at the end of the page
- Which hot spot worries you most?
- Which hot spots could you resolve yourself, and which need domain experts?
- Would a hands-on workshop on your own area be useful?

---

## Takeaway
> **Event Storming turns what is in people's heads into a shared wall of facts and questions. POs bring the business story, and the boundaries emerge from it.**

## Sources
§16, §6, §8, §9, §10, §12.

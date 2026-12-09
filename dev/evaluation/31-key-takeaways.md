# 31: Key Takeaways

The closing summary. It appears as the final deck slides, the story's epilogue, and a printable one-page cheat sheet.

---

## The eight takeaways

| # | Takeaway | HarborWatch anchor | What you do |
|---|---|---|---|
| 1 | **One real world, many models.** | *Northern Star* is a registered vessel, a track, a monitored vessel, a visual subject, a communication party and an incident participant. | Don't ask for "the vessel". Ask *which representation, in which context?* |
| 2 | **Words are part of the model.** | "Observation" means four different things in four contexts. | Name the context. Use one term per concept, and no synonyms in acceptance criteria. |
| 3 | **Bounded contexts are boundaries of meaning, not microservices or teams.** | Navigation Safety decides whether a warning is valid; Visualization only displays it. | Phrase requirements so that rules live where they belong (the red-vessel trap). |
| 4 | **Invest where we win.** | Navigation Safety and Maritime Awareness are core; IAM is generic. | Use core, supporting and generic in prioritization and make-or-buy decisions. |
| 5 | **Contracts between contexts are product agreements.** | Incident Management *references* warnings; it doesn't own them. | Negotiate what flows between contexts. Reference rather than take ownership. |
| 6 | **Identity, values and rules are business decisions.** | Same or new track? A valid period? No double acknowledgment? | Write invariants as acceptance criteria. |
| 7 | **Business facts drive collaboration.** | *NavigationWarningRaised → … → IncidentClosed* tells the story. | Write "whenever… then…" policies down explicitly. |
| 8 | **Time and staleness are product decisions.** | A 90-second-old position must not look current. | Define the acceptable information age and the behavior during failures. |

**Bonus (and caveat):** *Boundaries are hypotheses.* Validate them through Event Storming and real feedback, and expect to adjust them (§16, Principle 11).

---

## Distinctions to remember (§13)

- An **observation** is not a **track**.
- A **track** is not necessarily an **identified vessel**.
- A **warning** is not necessarily an **incident**.
- **Acknowledging** a warning does not **resolve** it.
- **Resolving** a warning does not **close** an incident.
- A **healthy** device does not guarantee **accurate** measurements.

---

## PO checklist for every new requirement
1. Which context is primary, and which support it?
2. Which terms are ambiguous? Use the context's terms.
3. Which rules must always hold?
4. Which facts (events) result, and who needs them?
5. Which reaction rules (policies) apply?
6. How fresh must the information be, and what happens if it isn't?
7. Which decisions are still open, and who owns each?

---

## DDD in plain words (the cheat sheet's center)

| Term | In plain words | HarborWatch example |
|---|---|---|
| Ubiquitous Language | The agreed words, used everywhere within a context | "Monitored Vessel" in Navigation Safety |
| Bounded Context | A boundary of meaning | Navigation Safety |
| Subdomain | A business problem area: core, supporting or generic | Navigation Safety (core) |
| Context Map | Who depends on whom, and through which contract | Tracking → Navigation Safety |
| Entity | A thing with an identity that lasts | Track T-204 |
| Value Object | A well-defined, always-valid value | Validity Period 08:00–16:00 |
| Aggregate | A consistency boundary with one guardian | NavigationWarning |
| Invariant | A rule that must always hold | No double acknowledgment |
| Repository | The records office: the whole thing, by identity | "Give me INC-0042" |
| Domain Event | A business fact in the past tense | NavigationWarningRaised |
| Command | A request that may be refused | AcknowledgeNavigationWarning |
| Policy | A "whenever… then…" rule | When a camera goes offline, stop offering it |

**Cheat sheet layout (A4 landscape):** the core message at the top; the "plain words" table in the center; the distinctions and the PO checklist in the side columns; a small context map in the footer.

---

## Closing slide

> **"One real world does not require one universal software model."**
>
> Each representation exists for a different business purpose.
> You provide the business knowledge that makes those distinctions.

**Next steps on the slide:**
- Bring one story through the checklist to your next refinement.
- Walk through the Event Storming page (`/event-storming`) to see how we would explore the scenario together.
- Explore `/glossary` and `/story` at your own pace.

---

## How to show it

**Deck (3 slides):** the eight takeaways (possibly revealed one by one), the distinctions and the checklist, then the closing slide with next steps.

**Story epilogue:** the final scene zooms out to show every context, the complete event rail and the context map. The eight takeaways appear one per scroll step, each linked back to the moment in the story where it was shown.

**Printable:** a cheat-sheet route with a print stylesheet that produces the A4 page above.

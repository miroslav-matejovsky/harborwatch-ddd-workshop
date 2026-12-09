# 14: Entities

## In one sentence
An entity is something the business tracks as *"the same thing"* over time. It is defined by its **identity**, not by its current attributes.

**Plain phrase:** "a thing with an identity that lasts."

---

## Why it matters to Product Owners
- **Deciding what counts as "the same" is a business decision.** It has no technical answer.
- Identity rules affect **history, traceability, reporting and duplicate handling**.
- Questions such as *"Is this the same incident?"* or *"Is a reacquired track the same track?"* go to POs and domain experts, not to developers.

---

## HarborWatch examples

| Entity | Context | What changes | What stays |
|---|---|---|---|
| Track **T-204** | Vessel Tracking | Estimated position, velocity and quality on every update | The identity T-204 |
| Navigation Warning **NW-5531** | Navigation Safety | Status: raised → acknowledged → resolved | The warning itself |
| Incident **INC-0042** | Incident Management | Assignment, status, actions, resolution | The incident |
| Geographic Area **RA-07** | Geographic Area Mgmt | The boundary is revised (revision 1 → revision 2), and the validity period may change | The same area, with its revisions tracked (§6.11) |
| Communication Session **COM-881** | Communications | Session status | The session |
| Registered Vessel **VR-1182** | Vessel Registry | The name may change | The registry identity |
| Device **CAM-E2** | Device Management | Configuration | The device |

### Identity belongs to a context
*Northern Star* has a **registry identifier** (VR-1182), a **track identifier** (T-204), a **monitoring reference**, a **visual subject reference**, a **communication party reference** and an **incident participant reference**. These are **not the same identity**. They are linked through explicit references, which is what §8 step 8 calls *"context-appropriate identifiers"*.

### Not everything needs an identity
A position, a validity period or a severity level is a **value**, not an entity (see [15](15-value-objects.md)).

---

## "Same or new?": identity questions for POs

| Scenario | Why it is a business decision |
|---|---|
| T-204 is lost for 3 minutes behind a container ship, then a contact reappears nearby. Is it the same track or a new one? | Affects history, warnings already linked to T-204, and the track lifecycle (*TrackLost*, the reactivation rule in §10.1) |
| RA-07's boundary is enlarged. Is it a new revision of the same area, or a new area? | Affects which warnings refer to which revision (§6.11) |
| Two operators open an incident for the same situation a minute apart. Are they duplicates? Should they be merged? | Affects accountability and traceability |
| A vessel is renamed. Is it the same registered vessel? | Affects registry history and references (§6.1) |
| A camera is replaced by an identical model on the same mast. Is it the same device or a new one? | Affects maintenance history and health records |

**Present these as policy questions without a single "correct" answer.** The point is that POs own the answers.

---

## Harbor-world analogy
**A ship keeps its permanent identification number** through repainting, renaming, re-flagging and changes of owner. The business still treats it as *the same ship*. That identity, which outlasts every change in attributes, is what makes something an entity.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "An entity is a database row or table." | It is a modeling concept about identity and lifecycle. |
| "Same attributes means the same thing." | Two tracks at the same position are still two tracks, for example two vessels side by side. |
| "One identifier should work across all contexts." | Each context has its own identity scheme, and correlation between them is explicit. |
| "Identity is a technical detail." | When something counts as *the same* is a business rule. |

---

## How to show it

**Story (Act II):** T-204 moves across the harbor. The label **"T-204"** stays pinned to it while the position and speed values tick over and are *replaced*: *the values change, the identity stays*. The story ends the step with the "lost and reacquired" question.

**Deck:**
1. Definition, with the ship-identity analogy
2. The table of entities with what changes and what stays
3. **The identity badges diagram**: *Northern Star* with six context-specific identifier badges
4. The "Same or new?" vote slide

**Interactive element:** a **"Same or new?" vote**. Three scenarios, each followed by its discussion points; there are no "right answers" to reveal.

---

## Discussion prompts
- Where in our product do duplicates cause problems today?
- When should a lost track become a *new* track?
- Which identifiers do operators actually use when they talk to each other?

---

## Takeaway
> **An entity is defined by who it is, not by what it currently looks like. Deciding when something is "the same" is a business rule.**

## Depth & timing
Medium.
- **60-minute plan:** about 2 minutes: the identity badges, plus one "same or new?" scenario (the lost track) asked aloud. The other scenarios stay in story Act II.
- **90-minute plan:** about 5 minutes, with the full three-scenario vote.

## Sources
§6 (identifier concepts in each context), §7, §8 (step 8), §10.1, §10.5, §6.11.

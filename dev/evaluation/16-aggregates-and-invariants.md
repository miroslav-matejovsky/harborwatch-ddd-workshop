# 16: Aggregates and Invariants

## In one sentence
An aggregate is a cluster of things that must change together to keep a business rule true. It has one **root** that guards the rules, and every change goes through that root.

- **Plain phrase:** "a consistency boundary" or "the rule guardian."
- **Invariant:** *a business rule that must be true at all times and immediately, not eventually.*

---

## Why it matters to Product Owners
- **Invariants are business rules**, and POs and domain experts define them.
- The question *"Must this be true instantly, or is a short delay acceptable?"* **decides where aggregate boundaries go**, and it is a business question.
- It explains why some requests that sound simple are hard. For example, *"block incident closure until the warning in Navigation Safety is resolved"* crosses a boundary (see below).
- It turns vague expectations into **testable acceptance criteria**.

---

## HarborWatch aggregates (§10)

| Aggregate root | Context | What it guards | Example invariant |
|---|---|---|---|
| **Track** | Vessel Tracking | Identity, lifecycle, movement state | A terminated track cannot accept ordinary movement updates without an explicitly defined reactivation process |
| **NavigationWarning** | Navigation Safety | Status, acknowledgment, lifecycle transitions | A warning cannot be acknowledged twice as two independent transitions; repeated requests are handled consistently |
| **Incident** | Incident Management | Lifecycle, assignment, resolution | A closed incident cannot return to active unless a reopening policy permits it; it cannot close unless its closure conditions are met (§6.7) |
| **CommunicationSession** | Communications | Lifecycle, endpoints | A completed session cannot be modified as if it were still active; it must refer to a valid endpoint (§6.6) |
| **GeographicArea** | Geographic Area Mgmt | Revisions, validity | A published revision must have a valid geographical definition and a consistent validity period |

---

## Close look 1: the NavigationWarning lifecycle

```
          ┌──────────────┐  acknowledge   ┌──────────────┐
 raise ──►│    Raised    │───────────────►│ Acknowledged │
          └──────┬───────┘                └──────┬───────┘
                 │ conditions satisfied          │ conditions satisfied
                 ▼                               ▼
          ┌──────────────────────────────────────────────┐
          │                   Resolved                   │
          └──────────────────────────────────────────────┘
```
*(Whether "Raised → Resolved" without an acknowledgment is allowed is itself a business decision.)*

**The double-click scenario:** two operators press *Acknowledge* at 09:15:02 and 09:15:03.
- Result: **one** transition and **one** *NavigationWarningAcknowledged* event.
- The second operator sees *"Already acknowledged by the Maritime Traffic Operator at 09:15:02."* This is neither an error nor a second event.
- **POs decide** what the second operator sees and whether the second attempt is recorded for audit.

**Acknowledging is not resolving:** after the acknowledgment, the vessel is still inside RA-07, so the warning stays *active (acknowledged)*. It resolves only when the business conditions are satisfied (§6.4, §8 step 9).

**Questions for POs:**
- Can a warning that resolved before anyone acknowledged it still require an acknowledgment, for traceability?
- If the vessel re-enters the area, is that the same warning reopened, or a new warning?
- Which roles may acknowledge a warning?

---

## Close look 2: incident closure and the cross-boundary trap

**The rule someone wants:** *"An incident cannot be closed while the related navigation warning is still active."*

**The problem:** the warning lives in a **different aggregate, in a different context**. No single consistent step can check both (Principle 6; §12: *"These actions do not necessarily belong to one distributed transaction."*).

**Options, all of them business choices:**
| Option | How it works | Trade-off |
|---|---|---|
| a) The incident keeps its own record | Incident Management records "related warning resolved" when it learns of *NavigationWarningResolved* | The record can lag slightly behind reality |
| b) Explicit confirmation | Closure requires the responsible operator to record in the incident that the situation is over | Relies on human judgment, which can be audited |
| c) Close, then review | Closure is allowed, and a policy flags incidents closed while a related warning was active | Doesn't block operations, but needs a follow-up process |

§8 step 9 says *"The incident remains independently managed"*, which points toward (a) or (b).

**Lesson:** when a rule spans two aggregates, either **the boundary is wrong**, or the rule **can tolerate a delay** and becomes a *policy* that reacts to events (see [18](18-domain-events.md)).

---

## Design guidance in PO language
- **Keep aggregates small.** Include only what must be consistent *immediately*.
- **Refer to other aggregates by identifier.** INC-0042 *references* NW-5531; it does not contain it.
- **One change, one aggregate.** Changes that span aggregates are coordinated through events and policies.

**Anti-example: the "Harbor" aggregate.** Picture every vessel, area, warning and incident inside one consistency boundary. Each change would block every other change, so an operator acknowledging a warning could hold up incident updates. **It is the universal model in disguise.**

---

## Harbor-world analogy
**An incident folder with a single custodian.** You cannot slip a page into someone else's folder. You hand it to the custodian, who checks that it fits the rules (*"this incident is closed; reopening needs approval"*) before filing it. The custodian is the aggregate root, and the folder is the boundary.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "An aggregate is a group of related tables" or "everything about a vessel" | §10: *"An aggregate is not simply a collection of related database tables."* It exists to protect invariants. |
| "Bigger aggregates are safer." | Bigger means more contention, slower changes and more coupling. |
| "Every rule must be enforced instantly." | Many can be eventual. Deciding which is a business call. |

---

## How to show it

**Story (Act III):** the warning card shows its lifecycle. At 09:15 two acknowledgment clicks are animated: one lands, the other bounces back with its message.

**Deck:**
1. Definitions of aggregate and invariant
2. The table of five aggregates
3. The warning state machine and the double-click scenario
4. The cross-boundary trap and the three options
5. Small aggregates, reference by identifier, and the "Harbor" anti-example

**Interactive element (MVP): "Try to break the rules".** A lifecycle playground for NavigationWarning, and optionally Incident.
- Buttons: *Raise*, *Acknowledge (operator A)*, *Acknowledge (operator B)*, *Vessel leaves area*, *Open incident*, *Close incident*, *Reopen incident*.
- Invalid actions return messages in business language, for example *"A closed incident cannot be reactivated unless the reopening policy permits it."*
- An event log panel shows which events were emitted and which were not.
- **In the presenter-led session**, the presenter plays the game and asks the room to predict what happens before each click: *"Operator B now presses Acknowledge. What should happen?"*

---

## Discussion prompts
- Name a rule in your area that must **always** hold. What breaks if it is false for 5 seconds? For 5 minutes?
- What exactly are INC closure conditions? (§6.7 leaves them to the harbor's policies, so let's define them.)
- Who may reopen a closed incident, and for how long after closure?

---

## Takeaway
> **Aggregates protect the rules that must always be true. Keep boundaries small, with one guardian each; everything else works together through events.**

## Depth & timing
Medium (the invariants in depth, the mechanics briefly).
- **60-minute plan:** about 5 minutes, on three slides: the definition with the table of aggregates; the warning lifecycle, with the double-click scenario played live in the game; and the cross-boundary trap.
- **90-minute plan:** about 10 minutes, adding the design guidance and the "Harbor" anti-example.

## Sources
§10 (all subsections), §6.4, §6.6, §6.7, §8 (step 9), §12, §17 (Principles 4, 6).

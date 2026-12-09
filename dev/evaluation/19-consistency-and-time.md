# 19: Consistency and Time

## In one sentence
Inside an aggregate, rules hold instantly. Across contexts, information takes time to arrive. The business must therefore decide **how old is too old**, and what should happen when information is late, duplicated, out of order or missing.

**Plain phrase:** "becomes consistent shortly afterwards, not instantly, and we decide how long 'shortly' may be."

---

## Why it matters to Product Owners
§12 is explicit:

> *"The business must define acceptable information age, uncertainty handling, and behavior during partial failures."*

These are **product decisions with safety implications**, not technical details that engineers settle on their own.

---

## Two kinds of consistency

| Inside an aggregate | Across contexts |
|---|---|
| **Immediate** | **Eventual** (shortly afterwards) |
| *Example:* a warning cannot be acknowledged twice | *Example:* Visualization shows the warning a moment after it is raised; Incident Management learns about the resolution later |
| Enforced by the aggregate | Managed through events, policies and contracts |

---

## What can go wrong, illustrated in HarborWatch

| Problem | HarborWatch example |
|---|---|
| **Delay** | Tracking updates arrive 90 seconds late. Navigation Safety evaluates an old position, and Visualization shows the vessel outside RA-07 when it is already inside. |
| **Out of order** | Two track updates arrive swapped, and the vessel appears to jump backwards. |
| **Duplicates** | *NavigationWarningRaised* is delivered twice. Does the operator see two warnings? Does the incident reference it twice? |
| **Missing information or partial failure** | Coastal sensor CS-03 develops a fault (*DeviceFaultDetected*). Tracking continues on predictions, the track quality drops, and eventually *TrackLost*? |
| **Clocks disagree** | The restriction ends at 16:00, but by whose clock? Sensor timestamps and server time may differ. |
| **Uncertainty** | The uncertainty around the estimated position overlaps the area boundary. Is the vessel inside or outside? |

### The guiding principle
> *"For safety-relevant information, the platform must not silently assume that delayed information is current."* (§12)

Every safety-relevant item on screen should show **its age and its source**. Staleness should be **visible, never hidden**.

---

## Decision checklist for POs (per type of information)

| Decision | Example question |
|---|---|
| **Acceptable information age** | How old may a track position be before navigation evaluation treats it as stale? |
| **Behavior when information is stale** | Suppress the warning, raise it with an "uncertain" flag, or escalate? |
| **Handling uncertainty** | Warn when the uncertainty area overlaps the boundary, or only when the estimate itself is inside? |
| **Handling duplicates** | What should the operator see when the same fact arrives twice? (Ideally: nothing changes.) |
| **Ordering** | Does "latest" mean the most recent by event time or by arrival time? |
| **Behavior during failures** | When Device Health cannot be reached, show the last known status with its age, or "unknown"? |
| **Time source** | Which clock defines validity periods? UTC for storage and local time for display? |
| **Freshness indicators** | Where must operators see how old the information is? |

*These are left open deliberately. They make good material for a follow-up workshop with domain experts.*

### Turning a decision into acceptance criteria
> **Given** the latest information for track T-204 is older than the acceptable age for navigation evaluation,
> **when** Navigation Safety evaluates the active restrictions,
> **then** *[the behavior the POs decided]*, **and** the operator view shows the information's age.

---

## Harbor-world analogy
**A position report plotted on the board.** By the time a ship's radioed position is written up, the ship has moved on. Traditional operators knew to note *when* the report was received. HarborWatch must do the same, in a systematic way.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "Eventual consistency means unreliable." | It is explicit and bounded, and *we* define how "eventual" it may be. |
| "Just put everything in one transaction." | That couples everything, breaks down under failures, and works against independent evolution (§2.6). |
| "The engineers will handle it." | Engineers implement it, but **the business defines the acceptable behavior** (§12). |
| "Showing the information's age confuses operators." | Hiding staleness is the dangerous option (§12). |

---

## How to show it

**Story (Act VI):** the timeline splits into lanes for **"what happened"** and **"what each context knows"**, with visible lag between them. A **freshness badge** on the vessel ticks up ("12 s ago", "45 s ago") when updates stall.

**Deck:**
1. Two kinds of consistency
2. What can go wrong, shown as six icons with their HarborWatch examples
3. The quotation from §12
4. The PO decision checklist

**Interactive element (stretch): a delay simulator.**
- A slider adds delay between Tracking and Navigation Safety, or between Tracking and Visualization.
- Toggles inject duplicate or out-of-order delivery.
- The result is shown in the operator view, with information-age badges and the effect on the warning.

---

## Discussion prompts
- For each type of information on the operator's screen, how old is too old?
- When the sensor fails, what should the operator see?
- Is a warning based on a stale position better or worse than no warning at all?

---

## Takeaway
> **Across contexts, information takes time to arrive. How old is too old, and what happens then, is a business decision that you must make explicitly.**

## Depth & timing
Medium (the decisions in depth).
- **60-minute plan:** about 3 minutes, on two slides: what can go wrong, with the §12 quote, and the PO decision checklist. The checklist comes back as AC5 in the Requirement A walk-through.
- **90-minute plan:** about 8 minutes, with a delay-simulator demo (if built) or a "How old is too old?" discussion.

## Sources
§12, §2.6, §6.3, §6.10, §9, §10.

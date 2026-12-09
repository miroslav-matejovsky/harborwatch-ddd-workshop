# 17: Repositories

## In one sentence
A repository is where the model goes to **retrieve a whole aggregate by its identity** and to put it away again, without caring how or where it is stored.

**Plain phrase:** "the records office."

---

## Why it matters to Product Owners (being honest)
Repositories are **the least PO-relevant concept** in this presentation. POs will hear the word, though, and a few real business questions sit behind it:

- **Lookups use business identity**, so identity rules matter (see [14](14-entities.md)).
- **All or nothing.** You always get the complete, consistent *INC-0042*, never half an incident.
- **Searches for screens and reports** (*"all open incidents assigned to me"*, *"warnings in the last 24 hours"*, *"devices unavailable right now"*) are often served by **separate views optimized for reading**, not by repositories. This is one reason Operational Visualization *composes* information from other contexts (§6.8).
- **Retention, archiving, history and protection against modification** are business and compliance decisions (§5.9).

---

## HarborWatch examples
- **Incident repository:** "Give me INC-0042." "Store INC-0042 after the assignment."
- **Navigation warning repository:** "Give me NW-5531."
- **Track repository:** "Give me T-204."
- There is **one repository per aggregate type**, not one per table and not one per screen.

### The decisions POs actually make
| Decision | Example question |
|---|---|
| Retention | How long are closed incidents, terminated tracks and communication metadata kept? (§5.9; §8 step 7: "according to applicable policies") |
| Protection | Can the record of a closed incident ever be modified? By whom? (§5.9: "protect audit records from unauthorized modification") |
| Searches | What do operators need to find quickly, and how old may the results be? This feeds the design of the read views. |
| References after archiving | What happens to an incident that references an expired area revision or a terminated track? |

---

## Harbor-world analogy
**The harbor records office.** You hand in file number *INC-0042* and get the complete folder back. You return it after adding a page. The clerk decides which shelf it goes on and how it is stored; you don't need to know.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "A repository is the database." | It is a model-level abstraction. Storage is a technical detail behind it. |
| "Every query goes through repositories." | Search and reporting views are often separate and optimized for reading. |
| "Repositories share data between contexts." | No. Each context's repositories serve only its own aggregates (Principle 6). |

---

## How to show it

**Story (optional, step 9b):** the closed incident folder slides into an archive cabinet carrying a retention tag.

**Deck (1–2 slides):**
1. The records-office analogy: "give me the whole thing by its identity"
2. Repository vs. read view, and the decisions that are yours (retention, searches, protection)

**Interactive element:** none. The concept doesn't benefit from one.

---

## Discussion prompts
- What do operators need to find quickly, and how old may the results be?
- What must never be changed after an incident is closed?
- How long must communication metadata be kept, and who decides?

---

## Takeaway
> **Repositories give the model whole, consistent aggregates by their identity. Your decisions are what must be findable, how long it is kept, and what can never be changed.**

## Depth & timing
Light.
- **60-minute plan:** about 1 minute, on one slide: the records-office analogy and the decisions that are yours.
- **90-minute plan:** about 3 minutes, on two slides.

## Sources
The business document has no explicit material on repositories, so this content has to be written for the presentation. Related sections: §5.9 (retention, protection), §6.8 (composition), §8 step 7 (metadata policies), §17 (Principle 6).

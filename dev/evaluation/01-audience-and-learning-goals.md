# 01: Audience and Learning Goals

## Who the audience is

HarborWatch Product Owners (§14) who:

- **Know the domain well.** They understand the operator roles (§3), the end-to-end journey (§8, §19), the business objectives (§2) and the operating reality of harbors.
- **Use product vocabulary every day.** User stories, acceptance criteria, backlogs, roadmaps, prioritization and stakeholder negotiation are familiar to them.
- **Know software architecture less well.** Data modeling, distributed systems and design patterns are not part of their daily work.

### What they care about
- Delivering business outcomes predictably
- Fewer misunderstandings between the business and development
- Understanding and reducing dependencies between capabilities and teams
- Prioritizing investment sensibly
- Safety, reliability and traceability (§2.2, §2.5)
- Being able to change the product without large coordinated releases (§2.6)

### What they may fear
- "DDD is a developer fad that will slow delivery."
- "This adds meetings and paperwork."
- "I'll be asked to make technical decisions I'm not qualified for."

**The reframing that answers all three:** DDD is not an architectural style that developers picked. It is a way of making business knowledge explicit, and Product Owners are its main source of that knowledge (§14, §20: *"Product Owners contribute the business knowledge required to establish these distinctions"*). The decisions we ask of them are business decisions, which they are best placed to make.

---

## What they need from DDD (and what they don't)

| They need | They don't need |
|---|---|
| Precise language and the habit of naming the context | How to implement aggregates or repositories |
| Boundaries and ownership: who decides what | Frameworks, persistence, messaging technology |
| Strategic classification: where to invest | Code, class diagrams, database schemas |
| Business rules expressed as invariants | Transaction mechanics |
| Events as business facts and policies as reaction rules | Event sourcing, CQRS |
| Consistency and staleness trade-offs they must decide on | Distributed-systems theory |

---

## Learning objectives

After the session a Product Owner can:

1. **Explain**, using *Northern Star*, why one universal "Vessel" model fails.
2. **Spot** an ambiguous term in a user story and name the context that gives it a precise meaning.
3. **Say** which bounded context owns a given business rule or piece of data.
4. **Distinguish** observation, track and vessel; warning and incident; acknowledge, resolve and close.
5. **Explain** core, supporting and generic subdomains and how the classification should influence investment.
6. **Express** a business invariant as acceptance criteria.
7. **Name** domain events in past-tense business language and recognize policies ("whenever… then…").
8. **List** the consistency and information-age decisions that belong to them.
9. **Hold a conversation with developers** about entities, value objects, aggregates and repositories without feeling lost.

**Priorities in the 60-minute plan:** objectives 1–4 and 6 get the most time. Objectives 5, 7, 8 and 9 are covered briefly, and the reference pages and backup slides reinforce them. Objective 8 comes back in the Requirement A walk-through (AC5).

---

## Depth per concept

| Concept | Depth | Why | Time share |
|---|---|---|---|
| Ubiquitous Language | **Deep** | POs co-own the language | High |
| Bounded Contexts | **Deep** | Boundary decisions are explicitly a PO activity (§14) | High |
| Subdomains | **Deep but short** | Capability prioritization (§14) | Medium |
| Context Mapping | Medium | Dependencies, contracts, roadmap coupling | Medium |
| Domain Events & Policies | **Deep** | Business facts, reaction rules, traceability | Medium-high |
| Consistency & Time | Medium, with the decisions covered in depth | Information age is a business decision (§12) | Medium |
| Aggregates & Invariants | Medium: the invariants in depth, the mechanics briefly | The invariants are business rules | Medium |
| Entities | Medium | Whether two things are "the same" is a business question | Low-medium |
| Value Objects | Medium | Validity rules, units, ranges | Low-medium |
| Repositories | **Light** | They will hear the word, but few decisions are theirs | Low |
| Event Storming | Not in the session; a separate self-paced page | The main discovery activity they would join later | None in the session |

---

## Deliberately out of scope

Domain services, factories, modules, CQRS, event sourcing, hexagonal or clean architecture, microservice design, messaging infrastructure and persistence technology.

If someone asks about one, answer: *"That's how engineers implement the boundary. What matters for you is the boundary itself."* Then park the question for a follow-up with the architects.

---

## Jargon policy

**Rule:** introduce each DDD term once with a plain-language phrase and a harbor analogy. After that, use the DDD term itself. POs will hear these terms from developers, so they should recognize them, but no term should appear without its anchor the first time.

### Translation table

| DDD term | Plain phrase for POs | Harbor anchor |
|---|---|---|
| Ubiquitous Language | The agreed words, used everywhere | Standard marine radio phrases |
| Bounded Context | A boundary of meaning: the area where a model applies | One of several maps of the same harbor |
| Subdomain (core / supporting / generic) | A business problem area, classified by strategic value | What a harbor authority keeps in-house, contracts out or buys |
| Context Map | The map of how models depend on each other | Relationships between harbor departments |
| Anti-Corruption Layer | A translation desk | An interpreter at the registry counter |
| Entity | Something with an identity that lasts | A ship keeps its permanent identification number through renaming |
| Value Object | A well-defined value, always valid | A wind reading: "045°, 12 knots" |
| Aggregate | A consistency boundary with one guardian | An incident folder with one custodian |
| Invariant | A rule that must always hold, immediately | — |
| Repository | The records office for one type of thing | Handing in a file number and getting the full folder back |
| Domain Event | A business fact, in the past tense | An entry in the ship's deck log |
| Command | A request that may be refused | An order given on the bridge |
| Policy | A "whenever… then…" rule | A standing order |
| Eventual consistency | Consistent shortly afterwards, not instantly | A position report plotted on the board after the ship has moved |
| Idempotent | Safe to repeat | Acknowledging twice changes nothing |
| Upstream / downstream | Supplier / consumer | — |

### Words to avoid or use sparingly
*class, object (in the code sense), table, schema, ORM, transaction* (say "in one step" or "all or nothing" instead), *idempotent* (say "safe to repeat"), *microservice* (mention it only to say "a bounded context is not automatically one").

---

## Success criteria for the session

- In the "Who owns this?" quiz near the end, most POs assign most items to the correct context.
- POs volunteer ambiguous terms from **their own** backlogs during the session.
- Afterwards, stories begin to name their context, and acceptance criteria use the context's terms. POs explore the Event Storming page, and some ask for a hands-on workshop.
- In follow-up conversations, POs separate *"acknowledged"* from *"resolved"* and *"warning"* from *"incident"* without being prompted.

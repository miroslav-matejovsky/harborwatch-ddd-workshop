# 21: From Requirement to Model

**Purpose:** show POs concretely how DDD changes their everyday work. We take **Requirement A** (§15) and refine it step by step. This is the most practical part of the session and the best answer to *"This is too theoretical."*

> **Requirement A:** "As a maritime traffic operator, I want to be notified when a monitored vessel enters an active restricted area so that I can assess the situation."

---

## Step 1: Find the words that hide decisions

| Phrase | Hidden question | Context that owns the answer |
|---|---|---|
| **"notified"** | Is the notification a navigation *warning* (a domain fact) plus a *presentation* policy? Through which channel? | Navigation Safety (the warning) + Operational Visualization (the presentation) |
| **"monitored vessel"** | Does it include **unidentified tracks**? A track can exist without a confirmed identity (§6.3). Is an unidentified object entering a restricted area *more* urgent or less? | Navigation Safety, Vessel Tracking |
| **"enters"** | The estimated position is inside? With what uncertainty? Or is it *approaching*, meaning a predicted entry within N minutes (§2.2, §8 "approaches")? | Navigation Safety |
| **"active"** | Within the validity period, by **whose clock**? Only published revisions? | Geographic Area Mgmt supplies; Navigation Safety interprets |
| **"restricted area"** | Which area classifications count? All of them, or only those configured for a rule? | Geographic Area Mgmt (classification), Navigation Safety (rule configuration) |
| **"assess the situation"** | What must be visible: the area, the warning, the track quality, the age of the information, camera availability? | Operational Visualization composes it |

---

## Step 2: Assign responsibility

- **Primary context:** Navigation Safety (the rule and the warning).
- **Supporting contexts:** Vessel Tracking (movement estimate and quality), Geographic Area Management (area definition and validity), Operational Visualization (presentation).
- **Not involved:** Incident Management. *A warning is not an incident* (§11, §13).

---

## Step 3: Identify the aggregate, the events and the policy

- **Aggregate:** NavigationWarning.
- **Inputs:** *TrackStateUpdated* (Tracking); *RestrictedAreaPublished*, *AreaRestrictionModified* and *AreaRestrictionExpired* (Geographic Area Management).
- **Policy:** *"When a monitored vessel's estimated position is inside an active restricted area, according to the configured rule, raise a navigation warning, unless a warning is already active for that vessel and area."*
- **Event produced:** *NavigationWarningRaised*, which Operational Visualization consumes.

---

## Step 4: Write acceptance criteria in the ubiquitous language

*Illustrative criteria. Items marked **[PO decision]** are open hot spots.*

**AC1, raise:**
> **Given** restricted area RA-07 (revision 2) is active from 08:00 to 16:00, **and** monitored vessel *Northern Star* (track T-204) is outside it,
> **when** T-204's estimated position is updated to inside RA-07 at 09:14,
> **then** a navigation warning is raised for the monitored vessel, referencing RA-07 revision 2 and T-204,
> **and** the warning appears in the maritime traffic operator's view with its severity and the age of the underlying track information.

**AC2, inactive area:**
> **Given** RA-07's validity period ended at 16:00, **when** T-204 is inside RA-07 at 16:05, **then** no navigation warning is raised.

**AC3, no duplicates:**
> **Given** a warning is already active for *Northern Star* and RA-07, **when** further track updates place T-204 inside RA-07, **then** no additional warning is raised.

**AC4, unidentified object:**
> **Given** track T-311 has no confirmed registered vessel identity, **when** it enters RA-07, **then** *[PO decision: a warning is raised for the unidentified monitored object with severity X]*.

**AC5, stale information:**
> **Given** T-204's latest information is older than the acceptable age, **when** the restrictions are evaluated, **then** *[PO decision]*, **and** the information age is shown.

**AC6, acknowledging is not resolving:**
> **Given** the warning has been acknowledged, **when** T-204 remains inside RA-07, **then** the warning stays active (acknowledged) and is not resolved.

**AC7, resolution:**
> **Given** an active warning, **when** T-204 is estimated to be outside RA-07 *[PO decision: continuously for at least N seconds, to avoid flicker at the boundary]*, **then** the warning is resolved.

**AC8, the area expires while the vessel is inside:**
> **Given** an active warning, **when** RA-07's restriction expires, **then** *[PO decision: the warning is resolved with the reason "restriction expired"?]*.

---

## Step 5: The rewritten requirement

> *"As a maritime traffic operator, I want a **navigation warning** to be raised when a **monitored vessel, identified or not,** is **estimated to be inside**, or predicted to enter within *N* minutes, a restricted area that is **active at that time**, so that I can assess the situation."*
>
> *Linked: a decision log for hot spots 2, 3, 4, 5, 7 and 12 (see [20](20-event-storming.md)).*

### What changed for the PO
- The **context is named** (Navigation Safety).
- The **terms are precise** and come from the context's language.
- The **open decisions are explicit** instead of hidden in a developer's assumptions.
- The criteria describe **observable behavior, not implementation** (§14: "Defining observable business behavior rather than prescribing implementation details").

---

## Short examples for discussion (backup slides in the 60-minute plan)

### Requirement B (Visual Surveillance)
> "As a surveillance operator, I want to request a visual observation of a selected maritime object…"
- *"Selected maritime object"* becomes a **Visual Subject** in Visual Surveillance. Its position comes from Tracking.
- *Eligible resource* means **available** (Device Health) **and authorized and capable** (Device Management, access control). Recall that "available" means different things in different contexts ([10](10-ubiquitous-language.md)).
- **Hot spot:** what happens if CAM-E2 becomes unavailable during the session?

### Requirement C (Incident Management)
> "As a harbor coordinator, I want to register an operational incident and assign responsibility…"
- Can an incident be opened *from* a warning? Must every warning become an incident? **No** (§11).
- Who may open an incident? Identity and Access Management supplies the authorization, but the **rule** is an incident policy.
- *"Assign responsibility"*: one assignee, or several roles?
- **Invariant:** the closure conditions must be satisfied before closing ([16](16-aggregates-and-invariants.md)).

---

## PO checklist for any new requirement

1. **Which context is primary? Which ones support it?**
2. **Which terms are ambiguous?** Replace them with the context's terms.
3. **Which business rules must always hold?** (invariants)
4. **Which facts (events) result, and who needs them?**
5. **Which reaction rules (policies) apply?**
6. **How fresh must the information be, and what happens if it isn't?**
7. **Which decisions are still open?** (hot spots, with an owner for each)

> §15: *"A user story is not sufficient evidence for defining an aggregate, bounded context, or service boundary."* The checklist helps start the conversation, but domain discovery still has to happen.

---

## How to show it

**Deck (4 slides):**
1. Requirement A with the ambiguous words highlighted
2. The responsibility map (primary, supporting, not involved)
3. Selected acceptance criteria (AC1, AC3, AC6, AC4 as a decision)
4. Before and after, with the PO checklist

**Interactive element (optional): "Find the hidden decisions."** Click a highlighted word in the requirement to reveal its question and the context that owns it.

**Story:** not used. The story covers the same ground narratively in Act III.

---

## Takeaway
> **A good requirement names its context, uses that context's language, states its invariants and makes open decisions explicit. That is DDD in a PO's everyday work.**

## Depth & timing
Deep (the core of the "your role" block, and protected if the session runs late).
- **60-minute plan:** about 8 minutes: the highlighted requirement, the responsibility map, AC1, AC3, AC4 and AC6, and the before and after. Requirements B and C go into backup slides.
- **90-minute plan:** about 12 minutes, including Requirements B and C.

## Sources
§15 (Requirements A, B, C), §2.2, §6.3, §6.4, §6.11, §8, §11, §12, §13, §14.

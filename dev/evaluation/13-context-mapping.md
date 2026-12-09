# 13: Context Mapping

## In one sentence
A context map shows how bounded contexts depend on each other and how they collaborate: who supplies, who consumes, who adapts to whom, and through what contract.

**Plain phrase:** "the map of relationships and agreements between models."

---

## Why it matters to Product Owners
- **Relationships are dependencies** between capabilities, and often between teams and roadmaps.
- They determine **whose roadmap can block whose**.
- **Contracts between contexts are product agreements.** §14 lists "Cross-context coordination: clarifying the business contracts required between capabilities" as a PO activity.
- When a relationship pattern is chosen, it shapes **how much coordination future changes will need**.

---

## Upstream and downstream in plain words
- **Upstream** = the supplier. Its changes affect others.
- **Downstream** = the consumer. It depends on the supplier.
- **The direction of information flow is not the same thing as the relationship pattern.** The pattern is about power, coordination and translation (§11: patterns "cannot be determined solely from the direction of information flow").

---

## Relationship patterns in plain language

| Pattern | Plain meaning | When it fits | Implication for POs |
|---|---|---|---|
| **Partnership** | Two contexts succeed or fail together | Tightly coupled goals | Joint planning and releases |
| **Shared Kernel** | A small piece of model that both use | A genuinely shared, stable concept | Every change needs agreement from both sides, so keep it *tiny* |
| **Customer–Supplier** | The consumer's needs feed into the supplier's planning | The consumer has influence | The customer PO lobbies the supplier PO, and priorities are agreed |
| **Conformist** | The consumer accepts the supplier's model as it is | The supplier won't change, or it isn't worth negotiating | Fast, but the consumer inherits the supplier's language and limits |
| **Anti-Corruption Layer** | The consumer translates the supplier's model into its own | Protecting a core model from a foreign one | Protects your language, at the cost of building and maintaining the translation |
| **Open Host Service** | The supplier offers one well-defined service to many consumers | Many consumers | One contract instead of a bespoke integration for each consumer |
| **Published Language** | A shared, documented exchange format (an event or data format) | Stable cross-context contracts | Versioned; changes are coordinated |
| **Separate Ways** | No integration; each side solves the problem itself | Integration costs more than it brings | Sometimes the cheapest option |

---

## HarborWatch candidate map (hypotheses)

> §11 is explicit that patterns *"must be selected based on actual collaboration and dependency requirements."* The table below gives **candidates for discussion**, not decisions.

| Upstream → Downstream | What flows | Candidate pattern | Question for POs |
|---|---|---|---|
| Sensor Observation → Vessel Tracking | Accepted observations | Sensor Observation offers a **Published Language**; Tracking adds an **Anti-Corruption Layer** if sensor formats vary or the tracker is bought | Should Tracking be shielded from changes by sensor vendors? |
| Vessel Tracking → Navigation Safety | Estimated movement, track quality | **Customer–Supplier** (Navigation Safety needs uncertainty and freshness guarantees) | What must Tracking guarantee about information age and uncertainty? |
| Geographic Area Mgmt → Navigation Safety | Published area definitions | **Customer–Supplier** + **Published Language** for areas | Who prioritizes new area classifications? |
| Navigation Safety → Operational Visualization | Warnings | **Open Host Service / Published Language**, with Visualization as **Conformist** | Does Visualization ever need warning information that Navigation Safety doesn't publish? |
| Navigation Safety → Incident Management | Warning references | **Open Host Service / Published Language**; Incident Management stores references by identifier | Is a reference enough, or does the incident need a snapshot (for example, the severity at the time of opening)? |
| Visual Surveillance → Incident Management | References to recorded observations | Reference by identifier | Which evidence must an incident be able to show? |
| Communications → Incident Management | Session references | Reference by identifier | What communication metadata may be linked to an incident? |
| Device Health → Operational Visualization, Visual Surveillance | Availability | **Open Host Service / Published Language** | Visual Surveillance needs availability to decide eligibility (Requirement B) |
| Device Management → Device Health, Visual Surveillance | Inventory, capabilities | **Customer–Supplier** | Who defines new device capabilities? |
| Identity & Access → all contexts | Identities, roles, permissions | **Conformist** to a generic product, or an **Anti-Corruption Layer** | Accept the product's role model, or translate it into HarborWatch roles? |
| Vessel Registry → Navigation Safety, Communications, Incident Mgmt, Visualization | Registered vessel information | **Open Host Service**; possibly an **Anti-Corruption Layer** toward an external registry source | Which registry data is authoritative, and how fresh must it be? |

*§11 does not mention Vessel Registry or the Device Management relationships. They were added here from the context responsibilities (§6) and Requirement B (§15).*

### Principles the map makes visible
- **No context modifies another's state directly** (Principle 6). Requests go through the owner's commands or contracts.
- **Contracts expose as little as possible** (Principle 7). Integration events carry only what consumers need.
- **Reference, don't take ownership.** Incident Management holds *references* to warnings, observations and sessions, not their lifecycles (§11).

### Hot spot: identity correlation
**Who links Track T-204 to Registered Vessel VR-1182?** The business document doesn't say. The candidates are:
- Vessel Tracking, which enriches tracks with identity
- Navigation Safety, whose *Monitored Vessel* combines the two
- A dedicated correlation capability

This is a valuable discussion for POs and an open question (see [33](33-risks-and-open-questions.md)).

---

## Harbor-world analogy
The departments of a harbor authority:
- The registry office issues a **standard form** (Published Language).
- The vessel traffic service either **uses the forms as they are** (Conformist) or employs a **clerk who translates foreign shipping documents** into local forms (Anti-Corruption Layer).
- The dredging contractor and the harbor master **plan together** (Partnership or Customer–Supplier).

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "The arrows just show where data goes." | Patterns describe power, coordination and translation, not just flow direction (§11). |
| "One integration style fits everything." | The pattern is chosen per relationship. |
| "An Anti-Corruption Layer is waste." | It is insurance for the models we depend on most. |
| "Sharing a model saves effort." | A shared model links both sides' change plans. Keep shared parts tiny. |

---

## How to show it

**Story:** during the journey, event arrows animate between contexts. The epilogue shows the complete map.

**Deck:**
1. Upstream and downstream, in plain words
2. The patterns, with icons (two slides)
3. The HarborWatch candidate map
4. The identity-correlation hot spot

**Interactive element (stretch):** a **clickable context map**. Clicking an arrow shows what flows, the candidate pattern, the open question, and a "what if the upstream changes?" ripple highlight.

---

## Discussion prompts
- Which relationship causes the most coordination pain today?
- When Geographic Area Management changes area classifications, who needs to know?
- Should Navigation Safety adapt to Tracking's model, or translate it?
- Who should own the link between a track and a registered vessel?

---

## Takeaway
> **Contexts work together through explicit contracts. The context map shows who depends on whom, and that is where your roadmap negotiations happen.**

## Depth & timing
Medium.
- **60-minute plan:** about 2 minutes, on one slide: the HarborWatch map and the identity-correlation hot spot. The patterns table lives on `/contexts` and a backup slide.
- **90-minute plan:** about 8 minutes, with all four slides.

## Sources
§11, §12, §14 (cross-context coordination), §15 (Requirement B), §17 (Principles 5, 6, 7).

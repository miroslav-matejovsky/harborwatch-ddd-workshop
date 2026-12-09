# 12: Subdomains and Strategic Design

## In one sentence
Subdomains divide the business problem into areas. Classifying each as **core**, **supporting** or **generic** shows where to invest in order to differentiate, and where "good enough" or buying a product is the right choice.

**Plain phrase:** "which parts of the product deserve our best effort."

---

## Problem space vs. solution space
- **Subdomains** describe the *business problem* (§5): what the business must handle.
- **Bounded contexts** describe the *models we build* (§6): how we structure the solution.
- The two often line up, but **not always**, and the mismatches are worth teaching (see below).

---

## Definitions in PO language
| Class | Meaning | Investment posture |
|---|---|---|
| **Core** | What makes HarborWatch worth choosing over alternatives; the competitive advantage | Best people, deepest modeling, built in-house, most PO and domain-expert time |
| **Supporting** | Necessary and specific to the business, but not a differentiator | Build pragmatically with simpler models; could be outsourced |
| **Generic** | Problems that are already solved and look the same everywhere | Buy or adopt standard solutions; do not reinvent |

---

## Why it matters to Product Owners
- **Capability prioritization** is explicitly a PO activity (§14).
- It shapes **roadmap investment**: feature depth goes to the core, while supporting and generic areas stay "good enough".
- It frames **make-or-buy** conversations.
- It helps POs **push back** on custom requests in generic areas: *"Is customizing our login worth it?"*
- It sets expectations: core areas get more modeling effort and more Event Storming.

---

## HarborWatch classification (§5)

| Subdomain | Class | Why, under the fictional strategy | Implication |
|---|---|---|---|
| Maritime Awareness | **Core** | Building a coherent picture from uncertain sources is the product's promise | Deep modeling, top talent |
| Navigation Safety | **Core** | The quality of warnings (the right warnings, few false alarms) differentiates the product | Deep modeling, intensive PO and domain-expert collaboration |
| Vessel Tracking | **Core or Supporting** | Depends on strategy (§5.3). If tracking and fusion quality is a selling point, it is core. If a commodity tracker is bought, it is supporting, protected behind a translation layer. | A strategic decision to make explicitly |
| Visual Surveillance | Supporting | Needed, specific, not a differentiator | Pragmatic |
| Maritime Communications | Supporting | Needed, specific, not a differentiator | Pragmatic |
| Incident Management | Supporting | Essential to operations, but similar to incident handling elsewhere | Pragmatic; could even be adopted |
| Infrastructure Management | Supporting | Needed for operations | Pragmatic |
| Identity & Access Management | **Generic** | Solved problem | Buy or adopt a standard |
| Audit & Compliance Support | **Generic** | Critical, but does not differentiate | Standard solution, with care over retention and tamper protection |

### Key messages
- **Classification is a business strategy decision, not a property of the technology** (§5). POs and leadership own it.
- **Generic does not mean unimportant.** Audit directly supports objective §2.5 (Operational Traceability) and may be legally required. It is generic because it does not *differentiate*, not because it does not *matter*.
- **Classifications can change over time**, and Vessel Tracking is the live example.
- **Avoid gold-plating** supporting and generic areas. Investment goes where the business wins.

---

## Subdomain-to-context mapping (a teaching moment)

| Subdomain (§5) | Bounded context(s) (§6) | Observation |
|---|---|---|
| Maritime Awareness | Not 1:1. Candidates are Vessel Registry, Sensor Observation and Operational Visualization, and possibly part of Geographic Area Management | **Open question:** which contexts deliver the core "awareness" capability? |
| Navigation Safety | Navigation Safety (with Geographic Area Management supplying areas) | Close to 1:1 |
| Vessel Tracking | Vessel Tracking | 1:1 |
| Visual Surveillance | Visual Surveillance | 1:1 |
| Maritime Communications | Communications | 1:1 |
| Incident Management | Incident Management | 1:1 |
| Infrastructure Management | **Device Management + Device Health** | **One subdomain, two contexts** |
| Identity & Access Management | *No context listed* | Probably an external product |
| Audit & Compliance Support | *No context listed* | Cross-cutting; possibly external |

**Lesson:** one subdomain can be served by several contexts, and some contexts (Geographic Area Management, Vessel Registry) do not appear as named subdomains. That is normal, because the problem and the solution are structured differently. It also makes a good group exercise.

---

## Harbor-world analogy
A harbor authority **keeps pilots and the vessel traffic service in-house** (core: it would never outsource them), **contracts out dredging and maintenance** (supporting: needed, but others can do it), and **buys payroll software** (generic).

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "Core means the most technically complex." | Core means strategically differentiating. It is a business judgment. |
| "Generic means low quality is acceptable." | Generic means *don't build it yourself*, not *don't care*. |
| "The classification is decided once." | It changes as the strategy and the market change. |
| "Supporting areas don't need modeling." | They need *enough* modeling, just not the deepest. |

---

## How to show it

**Story:** kept light. In the epilogue the contexts glow with core, supporting or generic styling, shown with a border or badge style rather than color (see [32](32-visual-language-and-diagrams.md)).

**Deck:**
1. Problem space vs. solution space
2. The three classes and their investment posture
3. The HarborWatch classification board
4. The subdomain-to-context mapping, including the mismatches
5. "Generic does not mean unimportant"

**Interactive element (optional):** a **drag-to-classify poll**. POs first sort the subdomains into three columns themselves, then the document's classification is revealed, followed by a discussion of where they disagreed. Vessel Tracking is guaranteed to start a debate.

---

## Discussion prompts
- If a competitor offered better tracking, would customers switch? So is Tracking core?
- Which supporting area might we be over-investing in?
- What would we never outsource?
- Is Incident Management really supporting, or is coordination actually our differentiator?
- Which contexts deliver the "Maritime Awareness" core?

---

## Takeaway
> **Not every part of the product deserves the same investment. The core is where we win, supporting areas must work, and generic ones we buy. That is a business decision.**

## Depth & timing
Deep but short.
- **60-minute plan:** about 3 minutes: the three classes and the HarborWatch board, with "generic does not mean unimportant" said aloud. The subdomain-to-context mapping moves to `/contexts` and a backup slide.
- **90-minute plan:** about 8 minutes, including the classification poll and the mapping.

## Sources
§5 (all subsections), §6, §2.5, §14 (capability prioritization), §18 (product prioritization).

# 11: Bounded Contexts

## In one sentence
A bounded context is the explicit boundary within which one particular model, with its language, rules and meanings, is consistent and valid.

**Plain phrase:** "a boundary of meaning", or "the area where a model applies".

---

## Why it matters to Product Owners
- **Boundary decisions are explicitly a PO activity** (§14: "Identifying where responsibilities and business models should remain independent").
- **Boundaries determine where change stops spreading**, which is the basis of objective §2.6, Product Evolution.
- **They make it clear who decides what.** Navigation Safety decides whether a warning is valid, not Visualization (§8 step 5). Communications does not decide whether an incident is resolved (§6.6).
- **Each capability can evolve its own model** instead of negotiating one universal model with everyone else.

---

## HarborWatch examples

### The 11 proposed contexts: what each owns and what it does not

| Context | Owns | Explicitly does **not** own |
|---|---|---|
| Vessel Registry | Registered vessel information and identifiers | The vessel's current observed position (§6.1) |
| Sensor Observation | Observations: source, time, quality, uncertainty | Confirmed vessel identity (§6.2) |
| Vessel Tracking | Tracks and estimated movement states | Confirmed identity (a track can exist without one) and "physical truth" (§6.3) |
| Navigation Safety | Navigation rules, warnings, and the *interpretation* of areas for navigation | The area definitions themselves (§6.11) |
| Visual Surveillance | Observation requests, sessions, operator observations | Device configuration and health |
| Communications | Endpoints and sessions | Whether an incident is resolved (§6.6) |
| Incident Management | Incidents, assignment, actions, resolution | The warning lifecycle, surveillance sessions, communication state (§11) |
| Operational Visualization | Views, layers, workspaces | The business rules of the contexts it displays (§6.8) |
| Device Management | Inventory, configuration, capabilities | Health state |
| Device Health | Health state, faults, availability | Measurement accuracy ("healthy does not mean accurate", §6.10) |
| Geographic Area Management | Area definitions, revisions, validity periods | Navigation-specific interpretation (§6.11) |

### One vessel, many models (§7), the centerpiece
| Context | *Northern Star* is… | Relevant properties |
|---|---|---|
| Vessel Registry | Registered Vessel VR-1182 | Registry identifier, name, type, physical characteristics |
| Sensor Observation | (not known as a vessel) Observations from CS-03 | Observation identifier, sensor, timestamp, observed position, quality |
| Vessel Tracking | Track T-204 | Estimated position, estimated velocity, track quality, lifecycle state |
| Navigation Safety | Monitored Vessel | Monitoring reference, relevant movement state, applicable restrictions, active warnings |
| Visual Surveillance | Visual Subject | Subject reference, requested observation, session, observation status |
| Communications | Communication Party | Party reference, communication identity, sessions |
| Incident Management | Incident Participant | Incident reference, participant reference, role in the incident |

These representations are *related but not interchangeable*. **No single context owns every property of the real vessel** (§7).

### What a bounded context is **not** (§6, Principle 9)
It is not automatically a microservice, a deployment unit, a database, a team or a product. It is a **modeling decision**. Several contexts may be deployed together, and one team may own several contexts.

### Heuristics for finding boundaries
1. **The language shifts**: a word changes meaning, as "observation" and "available" do.
2. **The experts differ**: the person you would ask is different (an infrastructure technician vs. a traffic operator).
3. **The rules and lifecycles differ**: the warning lifecycle vs. the incident lifecycle.
4. **The rate of change differs**: device configuration changes occasionally and by hand, while health changes continuously and automatically.
5. **The consistency needs differ**: incident closure rules vs. how fresh the display must be.
6. **The reasons for change differ**: different stakeholders ask for changes.

**Counter-heuristic:** do not split things that must stay consistent together. Acknowledgment belongs with the warning, so a separate "Warning Acknowledgment" context would break the invariant. *"The objective is not to maximize the number of bounded contexts."* (§19)

### Worked example 1: Device Management vs. Device Health
One subdomain (Infrastructure Management, §5.7) is served by two contexts:
- **Device Management** answers *"What is this device, and how is it configured?"* Changes are occasional and made by technicians.
- **Device Health** answers *"Is it working right now?"* Changes are continuous and automatic.
- Different language (configuration and capability vs. fault and availability), different events, and an important distinction: *a healthy device does not necessarily produce accurate measurements*.

### Worked example 2: the red-vessel trap (a strong lesson for POs)
A PO asks the visualization team: *"Highlight vessels inside restricted areas in red."*
- If Visualization calculates "inside the area" itself, there are now **two definitions of "inside"**. Navigation Safety's definition considers the validity period, the uncertainty and the configured rules; the map's definition is plain geometry.
- **They will disagree at exactly the moment it matters.**
- A better requirement: *"Highlight monitored vessels that have an active navigation warning."* Visualization displays and Navigation Safety decides (§6.8, Principle 8).
- **Lesson: how a requirement is phrased determines where the rule ends up.**

### Worked example 3: definition vs. interpretation
Geographic Area Management owns *where and when* an area is defined. Navigation Safety owns *what that means for navigation* (§6.11). If a new capability, say a fishing-regulation module, needs the same areas, it can interpret them differently **without changing** Geographic Area Management.

---

## Harbor-world analogy
**Several maps of the same harbor:** the nautical chart, the berth-allocation plan, the utility and cable map, the evacuation plan. Each is correct, and each leaves out what it does not need. Merged into one map they would be unreadable. A bounded context is one of these maps, together with the rules for reading it.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "Bounded context = microservice." | No. Deployment is a separate decision (Principle 9). |
| "Bounded context = team." | Related but not identical (§14). |
| "More contexts make a better architecture." | No. Split only where meaning, rules or lifecycle really differ (§19). |
| "Contexts are fixed forever." | They are hypotheses, validated and refined over time (§16, Principle 11). |
| "We need one master vessel record." | No single context owns every vessel property (§7). |
| "Duplication across contexts is always bad." | Each context keeps what it needs in its own terms, so some duplication is deliberate. |

---

## How to show it

**Story:**
- The **God Vessel breaks apart** in the prologue.
- A **lens switcher** in Act IV: *Northern Star* sits in the center, surrounded by context "lenses". Choosing a lens shows that context's card and properties.
- *Visual caution:* do not draw contexts as zones on the harbor map, or they will be confused with geographic areas. Use lenses or panels around the scene instead.

**Deck:**
1. Definition, with the "many maps" analogy
2. The *Northern Star* × 7 table, or the lens switcher embedded in the slide
3. The "owns / does not own" table
4. What a context is not
5. Heuristics for boundaries
6. The red-vessel trap

**Interactive elements (MVP):** the **lens switcher**, and a **"Who owns this?" quiz**:

| Item | Owning context |
|---|---|
| Northern Star's length | Vessel Registry |
| Its current estimated speed | Vessel Tracking |
| The boundary of RA-07 | Geographic Area Management |
| Whether Northern Star is violating RA-07 | Navigation Safety |
| That CAM-E2 is offline | Device Health |
| CAM-E2's zoom capability | Device Management |
| Who is responsible for INC-0042 | Incident Management |
| The status of the radio session | Communications |
| Which map layers the operator has turned on | Operational Visualization |
| The measurement quality of a radar observation | Sensor Observation |

---

## Discussion prompts
- Where in today's product does one model try to serve too many purposes?
- Which of the 11 contexts would you merge or split, and why?
- Which context does most of your backlog belong to? Which of your stories span several contexts?

---

## Takeaway
> **A bounded context is a boundary of meaning. Inside it, words and rules are consistent. Across boundaries, models work together through explicit contracts, and no one owns "the whole vessel".**

## Depth & timing
Deep.
- **60-minute plan:** about 13 minutes in total. That is 5 minutes for the lens switcher, then 8 minutes for the context table, the red-vessel trap and five quick "Who owns this?" questions asked aloud.
- **90-minute plan:** about 15 minutes, with the full quiz and the heuristics slide.

## Sources
§4, §6, §7, §8 (step 5), §14, §17 (Principles 1, 2, 3, 6, 8, 9, 11), §19, §20.

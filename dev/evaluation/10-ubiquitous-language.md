# 10: Ubiquitous Language

## In one sentence
A ubiquitous language is a shared, precise vocabulary, agreed between business experts and developers and used the same way in conversations, stories, acceptance criteria and the software itself, **within one bounded context**.

**Plain phrase:** "the agreed words, used everywhere."

---

## Why it matters to Product Owners
- **POs co-author the language.** §14 lists "Ubiquitous language: establishing precise terminology with domain experts" as a PO activity.
- **Many requirement defects begin as a word** that means different things to different people.
- **When the software uses the same words as the backlog**, reviews, testing and acceptance are easier. A mismatch is an early warning that the model has drifted from the business.
- **Language is the first sign of a boundary.** When a word changes meaning, you have probably crossed into another bounded context (see [11](11-bounded-contexts.md)).

---

## HarborWatch examples

### 1. "Observation" means four different things
| Term | Context | Meaning |
|---|---|---|
| **Sensor Observation** | Sensor Observation | A measurement from monitoring equipment, with a source, time, quality and uncertainty. It does **not** imply a vessel identity (§6.2). |
| **Visual Observation** | Visual Surveillance | The recorded result of an authorized visual surveillance activity (§13). |
| **Operator Observation** | Visual Surveillance | What the operator reported seeing during an observation session (§6.5). |
| **Health Observation** | Device Health | A reading about the equipment's own condition (§6.10). |

A story that says *"show the latest observation"* is ambiguous until the context is named.

### 2. "Vessel" is not one thing (§7, §13)
Registered Vessel · Track (which is **not necessarily** a vessel) · Monitored Vessel · Visual Subject · Communication Party · Incident Participant.

### 3. Lifecycle words that sound alike but differ
- **Acknowledge** means a warning has been explicitly recognized.
- **Resolve** means the business conditions for resolution have been satisfied.
- **Close** means the incident's closure conditions have been satisfied.
- A *resolved* warning, a *resolved* incident and a *closed* incident are three different states.

### 4. "Available"
- **Device Health:** the equipment's *Availability Status*. Note that *healthy does not mean accurate* (§6.10).
- **Visual Surveillance:** a resource must be "available **and authorized** for the requested operation" (§6.5). Good health is necessary but not sufficient.
- **Communications:** communication availability, and the event *CommunicationEndpointUnavailable*.

### 5. "Active"
An *active* restriction is one inside its validity period. An *active* warning, an *active* incident and an *active* session are each defined by their own lifecycle.

### 6. "Session"
An **Observation Session** (Visual Surveillance) and a **Communication Session** (Communications) are different concepts with different rules.

### 7. The "is not" list (§13), which makes a strong slide on its own
- An observation **is not** a track.
- A track **is not necessarily** an identified vessel.
- A warning **is not necessarily** an incident.
- Acknowledging a warning **does not necessarily** resolve it.
- Resolving a navigation warning **does not automatically** close an incident.

### Before and after a user story
- **Before:** *"As an operator, I want to see the vessel's status."* Which representation of the vessel? Which status?
- **After:** *"As a maritime traffic operator, I want to see the active navigation warnings for a monitored vessel, including whether each has been acknowledged, so that I know which situations still need my attention."*

---

## Harbor-world analogy
**Marine radio communication.** Mariners already use standardized phrases and procedure words with exact meanings, because ambiguity at sea is dangerous. Distress, urgency and safety calls are not interchangeable. HarborWatch needs the same discipline in its software, with the difference that each bounded context has its own phrasebook.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "The ubiquitous language is one glossary for the whole company." | It is defined **per bounded context**. The same word can legitimately mean different things in different contexts. A product-wide glossary can exist as an *index* that points to definitions in each context. |
| "It's just naming, a cosmetic concern." | Names carry rules. Using the wrong word hides the wrong rule; treating "acknowledged" as "resolved" could hide an unsafe condition. |
| "Developers can rename things later." | Renaming late is expensive, and misaligned names have already spread into reports, interfaces and training material. |
| "Synonyms make writing less repetitive." | Within a ubiquitous language a synonym is a defect. Use **one term per concept per context**. |

---

## How to show it

**Story:** as *Northern Star* passes through each context, the label on the vessel icon changes: *Registered Vessel → Track T-204 → Monitored Vessel → Visual Subject → Communication Party → Incident Participant*. Later the word *"observation"* lights up in four places at once, each with its own definition.

**Deck:**
1. Definition, with the marine radio analogy
2. The "observation × 4" table
3. The "is not" list
4. The before-and-after user story
5. Practices for POs (below)

**Interactive element (MVP):** a **"Same word, different meaning" explorer**. Click a word (*observation, available, active, resolved, session, status*) to see each context's definition side by side. The same component powers `/glossary`.

**Quick quiz:** show a sentence such as *"The observation was rejected because the source was unknown."* and ask which context it belongs to (Sensor Observation).

---

## Practices for POs
- **Name the context** on every epic or story, for example with a tag.
- Keep a **glossary per context** together with domain experts, and review new terms during refinement.
- **No synonyms** in acceptance criteria.
- Treat vague words as red flags that need sharpening: *status, data, info, handle, process, update, manage*.
- When a word needs a qualifier to be clear ("the *radar* observation", "the *camera* observation"), the qualifier is often the name of a context.
- Listen for developers translating ("so in our system that means…"). It means the language is not yet shared.

---

## Discussion prompts
- Which word in your current backlog do people interpret differently?
- In our current product, does "resolved" mean the same thing for warnings and for incidents?
- When operators and engineers use different words for the same thing, who decides the official term?

---

## Takeaway
> **Words are part of the model. Within a context, one term means one thing. Across contexts, the same word may mean different things, and that is fine as long as it is explicit.**

## Depth & timing
Deep.
- **60-minute plan:** about 6 minutes, with three slides: the "observation × 4" table, the "is not" list, and the before-and-after story. The PO practices go into the speaker notes and the cheat sheet.
- **90-minute plan:** 10–12 minutes, adding the explorer demo and the practices slide.

## Sources
§4, §6 (every context's primary concepts), §7, §13, §14.

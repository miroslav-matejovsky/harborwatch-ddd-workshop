# 30: Engagement and Discussion

## Principles
- **An interaction at least every ~10 minutes:** a question, poll, quiz, game or discussion prompt.
- **Questions are welcome at any time.** A visible **parking lot** captures questions that would derail the session; follow up on all of them afterwards.
- **POs are the domain experts in the room.** Frame interactions as *"let's check the model together"*, never as gotcha quizzes.
- **"It depends, and you decide"** is a legitimate answer. Many questions are policy decisions; make that explicit rather than giving a fake "right answer".
- **Use their own backlogs.** The most memorable moment is a PO recognizing a problem from their own work.

---

## Catalog of interactive moments

| # | Moment | Concept | Format | Time | MVP? |
|---|---|---|---|---|---|
| 1 | *"At 09:14 Northern Star crossed into RA-07. Which part of HarborWatch knows that?"* | Hook | Open question | 2 min | Yes |
| 2 | God Vessel: *"Who may change `status`? What does it mean?"* | Bounded contexts | Open question + animation | 2 min | Yes |
| 3 | "Same word, different meaning" | Ubiquitous language | Explorer (observation, available, active, resolved…) | 3 min | Yes |
| 4 | "Who owns this?" (10 items) | Bounded contexts | Quiz | 5 min | Yes |
| 5 | Classify the subdomains | Strategic design | Drag-to-classify poll, then reveal | 5 min | Optional |
| 6 | "Same or new?" (lost track, revised area, duplicate incident) | Entities | Vote | 3 min | Yes |
| 7 | Build a validity period | Value objects | Mini builder | 2 min | Optional |
| 8 | "Try to break the rules" | Aggregates | Lifecycle game | 5 min | Yes |
| 9 | Read the event list aloud: what's missing? | Domain events | Discussion | 3 min | Yes |
| 10 | "How old is too old?" | Consistency & time | Delay simulator or discussion | 5 min | Stretch (discussion is MVP) |
| 11 | Find the hidden decisions in Requirement A | Application | Click-to-reveal or discussion | 8 min | Yes |
| 12 | Event Storming taster | Discovery | Order the events, add hot spots | 15 min | Optional |
| 13 | *"One thing you'll do differently next sprint"* | Close | Round or sticky note | 3 min | Yes |

### Collecting answers
The app is static, so it cannot collect votes without a backend. The options are:
1. **Show of hands or verbal answers.** Simple, and fine for groups of up to about 15.
2. **An external polling tool** linked from the slide.
3. **A small backend added later**, if repeated use justifies it.

Interactive components should work **without** vote collection. They demonstrate, while the room discusses.

---

## Prepared FAQ

| Question | Answer |
|---|---|
| **"Isn't DDD a developer thing? Why should I care?"** | The most important DDD decisions are business decisions: language, boundaries, rules, priorities, acceptable staleness. You are the main source of that knowledge (§14, §20). |
| **"Does every bounded context become a microservice or a team?"** | No. Contexts are modeling boundaries. Deployment and team structure are separate decisions (§6, Principle 9). |
| **"Will this slow us down?"** | There is an upfront cost to modeling. It pays off most in core areas; generic and supporting areas get a light touch. The aim is fewer misunderstandings and fewer changes that ripple across the platform (§18). |
| **"So who owns *the vessel*?"** | Nobody owns all of it. Each context owns its own representation (§7). |
| **"Can't we just have one company-wide glossary?"** | A product-wide *index* is fine, but definitions live per context. The same word may legitimately mean different things. |
| **"Why can't the UI just calculate it?"** | Then there would be two versions of the rule, and they will disagree at the critical moment. Visualization displays; the owning context decides (Principle 8). |
| **"What if we get the boundaries wrong?"** | Expect to. They are hypotheses, validated and adjusted over time (§16, Principle 11). |
| **"Is eventual consistency safe for safety-relevant information?"** | Only when it is explicit: the information's age is visible and the acceptable staleness is defined by the business (§12). Hidden staleness is what is unsafe. |
| **"Do I own a bounded context now?"** | Product ownership does not automatically mean technical ownership of a context (§14). |
| **"Does this mean more meetings?"** | Some focused discovery (Event Storming) replaces many rounds of clarification in tickets. |
| **"What should I do differently on Monday?"** | Name the context in stories, use its terms, write invariants as acceptance criteria, flag ambiguous words, and join an Event Storming session. |
| **"Is DDD guaranteed to deliver these benefits?"** | No. §18: *"These are intended outcomes, not automatic consequences."* They depend on discovery, discipline and ongoing validation. |
| **"Where does Identity & Access Management fit?"** | It is a generic subdomain, probably a bought product. HarborWatch contexts *use* it but don't remodel it (§5.8). |

---

## Handling difficult moments

| Situation | Response |
|---|---|
| *"This is too theoretical."* | Jump to the Requirement A walk-through ([21](21-from-requirement-to-model.md)). |
| *"We already do this."* | Great. Ask where, and ask to see their glossary. Build on it. |
| A debate about a specific business rule | Treat it as a hot spot: record it, assign an owner, and don't resolve it in the session. |
| A deep technical question | Park it and follow up with the architects. |
| Skepticism about the value | Acknowledge the costs (modeling effort, translation, explicit consistency handling). Then point to one concrete problem it prevents, such as the red-vessel trap ([11](11-bounded-contexts.md)). |
| Silence after a question | Point to a specific item in the scenario: *"Look at INC-0042. Can it be closed while NW-5531 is still active?"* |

---

## Discussion prompts by section
Each concept file contains its own prompts. The best of them for the live session:
- **Language:** *Which word in your backlog do people interpret differently?*
- **Contexts:** *Where does one model try to serve too many purposes today?*
- **Strategy:** *If a competitor offered better tracking, would customers switch?*
- **Aggregates:** *Name a rule that must always hold. What breaks if it's false for 5 minutes?*
- **Events:** *Which policies live in people's heads but aren't written down?*
- **Consistency:** *Is a warning based on stale information better than no warning?*

---

## Follow-up after the session
- **Homework:** each PO picks one current story, applies the PO checklist ([21](21-from-requirement-to-model.md)), and brings it to the next refinement.
- **Schedule** a full Event Storming workshop ([20](20-event-storming.md)).
- **Agree on glossary ownership** per context ([10](10-ubiquitous-language.md)).
- **Answer** every parking-lot question in writing.

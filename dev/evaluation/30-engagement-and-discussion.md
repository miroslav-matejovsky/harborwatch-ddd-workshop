# 30: Engagement and Discussion

The session is **presenter-led**: one presenter talks through the concepts and examples. Engagement therefore comes from short questions to the room and from demos the presenter drives, not from hands-on exercises. Event Storming is not part of the session; it has its own page ([20](20-event-storming.md)).

## Principles
- **A question to the room or a demo at least every ~8 minutes.** In the 60-minute plan, keep each one to 1–2 minutes.
- **Questions are welcome at any time.** A visible **parking lot** captures questions that would derail the session; follow up on all of them afterwards. Backup slides at the end of the deck cover the likely deep-dive questions.
- **POs are the domain experts in the room.** Frame questions as *"let's check the model together"*, never as gotcha quizzes.
- **"It depends, and you decide"** is a legitimate answer. Many questions are policy decisions; make that explicit rather than giving a fake "right answer".
- **Use their own backlogs.** The most memorable moment is a PO recognizing a problem from their own work.
- **Ask before you click.** In a demo (lens switcher, lifecycle game), ask the room what should happen before revealing it. Asking for a prediction turns a demo into a conversation.

---

## Catalog of interactive moments

| # | Moment | Concept | How it works when the presenter leads | 60 min | 90 min |
|---|---|---|---|---|---|
| 1 | *"At 09:14 Northern Star crossed into RA-07. Which part of HarborWatch knows that?"* | Hook | Question to the room | 1 min | 2 min |
| 2 | God Vessel: *"Who may change `status`? What does it mean?"* | Bounded contexts | Question, then the breaking-apart animation | 1 min | 2 min |
| 3 | "Same word, different meaning" | Ubiquitous language | The presenter clicks through *observation* and *resolved* in the explorer | 1 min | 3 min |
| 4 | "Who owns this?" | Bounded contexts | 5 items asked aloud (all 10 in the 90-minute variant) | 2 min | 5 min |
| 5 | Classify the subdomains | Strategic design | Not in the 60-minute plan; in the 90-minute variant, the room sorts them aloud before the reveal | — | 5 min |
| 6 | "Same or new?" | Entities | One scenario (the lost track) asked aloud; three in the 90-minute variant | 1 min | 3 min |
| 7 | Build a validity period | Value objects | Presenter demo, 90-minute variant only | — | 2 min |
| 8 | "Try to break the rules" | Aggregates | The presenter plays the lifecycle game; the room predicts each outcome | 2 min | 5 min |
| 9 | Read the event list aloud: what's missing? | Domain events | Question to the room | 1 min | 3 min |
| 10 | "How old is too old?" | Consistency & time | Question to the room (a delay-simulator demo in the 90-minute variant, if built) | 1 min | 5 min |
| 11 | Find the hidden decisions in Requirement A | Application | The presenter reveals each highlighted word and the room answers | 3 min | 8 min |
| 12 | *"One thing you'll do differently next sprint"* | Close | Quick round | 2 min | 3 min |

**Event Storming** is not run in the session. The closing slide points to `/event-storming`.

### Answers from the room
Answers are given aloud or by a show of hands, so no vote collection is needed. The interactive components work as demos run by the presenter. In-app polling is worth adding only if the app is later used for self-paced or much larger sessions.

---

## Prepared FAQ

These answers also serve as backup slides.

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
| **"Does this mean more meetings?"** | Some focused discovery, such as Event Storming, replaces many rounds of clarification in tickets. |
| **"What should I do differently on Monday?"** | Name the context in stories, use its terms, write invariants as acceptance criteria, flag ambiguous words, and walk through the Event Storming page. |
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
| Running over time | Shorten the tactical block (entities, value objects, repositories) to their slides alone and protect the Requirement A block. The skipped depth is on the reference pages. |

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
- **Share the links:** the deck, `/glossary`, `/contexts`, `/event-storming` and the cheat sheet.
- **Offer** a hands-on Event Storming workshop if there is interest ([20](20-event-storming.md)).
- **Agree on glossary ownership** per context ([10](10-ubiquitous-language.md)).
- **Answer** every parking-lot question in writing.

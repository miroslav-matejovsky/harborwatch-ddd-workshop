# HarborWatch: Presenting DDD to Product Owners (Evaluation)

This folder evaluates which Domain-Driven Design (DDD) concepts to present to the HarborWatch Product Owners and how to present them. It feeds the build of an interactive presentation. There is no code yet.

- **Source material:** [`../bussiness.txt`](../bussiness.txt), the fictional HarborWatch case study. References such as **§7** or **§10.2** point to its sections.
- **Audience:** Product Owners who already know the HarborWatch business domain well but are not software architects.
- **Session:** 60 minutes (a 90-minute variant is kept as an option), in English and presenter-led: one presenter talks through the concepts and examples.
- **Target product:** one web app, possibly built with Astro, that holds a **scrollytelling story**, a **slide deck** and reference pages, including a separate **Event Storming page**, on different routes.

---

## The core message

> **"One real world does not require one universal software model."** (§20)

Each section, diagram and interaction should support this message and the corollary that matters to Product Owners:

> **Most of the important DDD decisions are business decisions, so they belong to you.**

---

## Decisions so far

| Decision | Outcome |
|---|---|
| Session length | **60 minutes** preferred; 90 minutes acceptable as an extended variant |
| Delivery | **Presenter-led**: one presenter talks through the concepts and examples |
| Language | **English** |
| Event Storming | **Not part of the session**; it gets its own page (`/event-storming`) |
| Fictional harbor | **Port Vellmar** |

The remaining open decisions and the positions derived from these ones are in [33](33-risks-and-open-questions.md).

---

## Recommendations at a glance

1. **Use a hybrid format.** A scrollytelling story (`/story`) walks through the end-to-end journey with each concept shown at the step where it comes up. A slide deck (`/deck`) explains the concepts one by one with diagrams and carries the live session. A reference area (glossary, context map) and a separate **Event Storming page** (`/event-storming`) support the POs after the session. Both formats draw on **one content source**. See [02](02-presentation-formats.md).
2. **Plan for 60 minutes, presenter-led.** Strategic concepts get most of the time. Material that doesn't fit lives on the reference pages and in backup slides at the end of the deck. A 90-minute variant is kept as an option. See [03](03-narrative-and-session-plan.md).
3. **Start with strategic design and cover the tactical patterns second.** Ubiquitous language, bounded contexts and subdomains are where POs contribute most. Entities, value objects, aggregates and repositories come after. See [01](01-audience-and-learning-goals.md).
4. **Use one running example.** *Northern Star* enters the temporarily restricted area RA-07 in the fictional harbor of **Port Vellmar** (§8). Every concept is tied to a scenario step. See [03](03-narrative-and-session-plan.md).
5. **Translate the jargon and anchor every term.** Each term gets a plain phrase, an analogy from the harbor world, a HarborWatch example and a line on what it means for the POs.
6. **Add interactivity only where a concept involves change**, such as identity over time, lifecycle rules, events or delay. Keep static diagrams for comparisons and structure. In the session, the presenter drives the interactive pieces as demos.
7. **Build discussion into the talk.** Use short questions to the room, presenter-driven demos (lens switcher, "break the rule" game) and a prepared FAQ. See [30](30-engagement-and-discussion.md).
8. **Close with 8 takeaways and a PO checklist for new requirements.** See [31](31-key-takeaways.md).

---

## Evaluation summary

| Concept | Relevance to POs | Material in the business doc | Difficulty to present | Main format |
|---|---|---|---|---|
| Ubiquitous Language | **Very high**: POs co-own the language | Rich (§4, §6, §7, §13 "is not" list) | Low | Story + deck + glossary |
| Bounded Contexts | **Very high**: boundary decisions (§14) | Rich (§6, §7, §17) | Medium | Story (lens switcher) + deck |
| Subdomains / strategic design | **High**: prioritization, make-or-buy | Good (§5), with gaps that are useful to discuss | Low | Deck (the poll only in the 90-minute variant) |
| Context Mapping | Medium-high: dependencies between capabilities and teams | Partial (§11, patterns deliberately left open) | Medium-high | One deck slide + the `/contexts` explorer |
| Domain Events | **High**: business facts, policies, traceability | Rich (§8, §9, §16) | Low | Story (event rail) + deck |
| Consistency & Time | High: the business must define acceptable staleness (§12) | Good, framed as obligations (§12) | Medium | Deck + delay simulator (stretch) |
| Aggregates & Invariants | Medium-high: the invariants are business rules | Good (§10) | Medium-high | Deck + "break the rule" game |
| Entities | Medium: deciding what counts as the same thing is a business question | Implicit (identifiers throughout) | Low | Story + deck |
| Value Objects | Medium: validity, units, ranges | Implicit (validity period, quality, severity) | Low-medium | Deck + small builder |
| Repositories | **Low**: POs will hear the term but make few decisions | None, so the content has to be written from scratch | Medium (abstract) | One slide |
| Event Storming | High: where POs would take part directly (§16) | Good (§16) | Low | Separate `/event-storming` page, not in the session |

**Overall:** the business document is strong teaching material. §7 (one vessel, many models), §13 (the "is not" list), §8 (the end-to-end scenario), §10 (invariants) and §12 (consistency obligations) can go into the presentation almost unchanged. Repositories and value objects need content we write ourselves. The document leaves context-mapping patterns and several business rules open on purpose. That is useful, because those open questions become prompts for discussion and hot spots on the Event Storming page (see [33](33-risks-and-open-questions.md)).

---

## Files

### Framing
| File | Focus |
|---|---|
| [01-audience-and-learning-goals.md](01-audience-and-learning-goals.md) | PO profile, learning objectives, depth per concept, jargon policy, what is out of scope |
| [02-presentation-formats.md](02-presentation-formats.md) | Scrollytelling vs. slide deck vs. hybrid, route structure, which concept suits which format, fit with Astro |
| [03-narrative-and-session-plan.md](03-narrative-and-session-plan.md) | Story structure, opening hook, cast and timeline, deck outline, 60- and 90-minute agendas, speaker notes |

### Concepts (one file per concept, same template)
| File | Focus |
|---|---|
| [10-ubiquitous-language.md](10-ubiquitous-language.md) | Shared, precise vocabulary for each context |
| [11-bounded-contexts.md](11-bounded-contexts.md) | Boundaries of meaning; one vessel, many models |
| [12-subdomains-and-strategic-design.md](12-subdomains-and-strategic-design.md) | Core, supporting and generic subdomains; problem space vs. solution space |
| [13-context-mapping.md](13-context-mapping.md) | Relationships and contracts between contexts |
| [14-entities.md](14-entities.md) | Identity that lasts over time |
| [15-value-objects.md](15-value-objects.md) | Well-defined, always-valid values |
| [16-aggregates-and-invariants.md](16-aggregates-and-invariants.md) | Consistency boundaries and the rules they protect |
| [17-repositories.md](17-repositories.md) | Retrieving whole aggregates; the decisions POs make about it |
| [18-domain-events.md](18-domain-events.md) | Business facts, commands and policies |
| [19-consistency-and-time.md](19-consistency-and-time.md) | Delay, staleness and failure as product decisions |

### Application
| File | Focus |
|---|---|
| [20-event-storming.md](20-event-storming.md) | The separate Event Storming page: a step-by-step board, seed content, expected hot spots |
| [21-from-requirement-to-model.md](21-from-requirement-to-model.md) | Refining Requirement A step by step; PO checklist |

### Delivery
| File | Focus |
|---|---|
| [30-engagement-and-discussion.md](30-engagement-and-discussion.md) | Questions and demos in a presenter-led session, prepared FAQ, how to handle discussion |
| [31-key-takeaways.md](31-key-takeaways.md) | Closing summary, cheat sheet, next steps |
| [32-visual-language-and-diagrams.md](32-visual-language-and-diagrams.md) | Visual vocabulary, notation, diagram inventory |
| [33-risks-and-open-questions.md](33-risks-and-open-questions.md) | Decision log, remaining open decisions, presentation risks, gaps in the business doc |

---

## Concept file template

Every file in `10–19` uses the same sections, so each one can later become a single content module (for example, one MDX entry used by both the story and the deck):

1. **In one sentence**: a definition in PO-friendly words
2. **Why it matters to Product Owners**
3. **HarborWatch examples**: concrete examples from the business document
4. **Harbor-world analogy**
5. **Misconceptions to address**
6. **How to show it**: the story treatment, the deck treatment and any interactive element
7. **Discussion prompts**
8. **Takeaway**: the one line reused in the closing summary
9. **Depth & timing**: minutes in the 60-minute plan and in the 90-minute variant
10. **Sources**: sections of the business document

In a presenter-led session the deck carries the visuals and the speaker notes carry the talk. The "why it matters", "examples", "analogy" and "discussion prompts" sections are the raw material for those notes (see [03](03-narrative-and-session-plan.md#speaker-notes)).

---

## Suggested next steps

1. Settle the remaining open decisions in [33](33-risks-and-open-questions.md): the setting and audience size, hosting, branding and the slide-engine spike.
2. Freeze the cast identifiers and timeline ([03](03-narrative-and-session-plan.md)) and the visual language ([32](32-visual-language-and-diagrams.md)).
3. Prototype the two riskiest interactive pieces first: the "God Vessel → many models" sequence in the story and the warning-lifecycle game.
4. Turn the concept files into content modules. Then build the deck (with speaker notes and backup slides), the story and the Event Storming page from them.

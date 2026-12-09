# HarborWatch: Presenting DDD to Product Owners (Evaluation)

This folder evaluates which Domain-Driven Design (DDD) concepts to present to the HarborWatch Product Owners and how to present them. It feeds the build of an interactive presentation. There is no code yet.

- **Source material:** [`../bussiness.txt`](../bussiness.txt), the fictional HarborWatch case study. References such as **§7** or **§10.2** point to its sections.
- **Audience:** Product Owners who already know the HarborWatch business domain well but are not software architects.
- **Target product:** one web app, possibly built with Astro, that holds both a **scrollytelling story** and a **slide deck** on different routes.

---

## The core message

> **"One real world does not require one universal software model."** (§20)

Each section, diagram and interaction should support this message and the corollary that matters to Product Owners:

> **Most of the important DDD decisions are business decisions, so they belong to you.**

---

## Recommendations at a glance

1. **Use a hybrid format.** A scrollytelling story (`/story`) walks through the end-to-end journey with each concept shown at the step where it comes up. A slide deck (`/deck`) explains the concepts one by one with diagrams and is the main tool for live facilitation. A reference area (glossary, context map) supports the POs after the session. Both formats draw on **one content source**. See [02](02-presentation-formats.md).
2. **Start with strategic design and cover the tactical patterns second.** Ubiquitous language, bounded contexts and subdomains are where POs contribute most. Entities, value objects, aggregates and repositories come after. See [01](01-audience-and-learning-goals.md).
3. **Use one running example.** *Northern Star* enters the temporarily restricted area RA-07 (§8). Every concept is tied to a scenario step. See [03](03-narrative-and-session-plan.md).
4. **Translate the jargon and anchor every term.** Each term gets a plain phrase, an analogy from the harbor world, a HarborWatch example and a line on what it means for the POs.
5. **Add interactivity only where a concept involves change**, such as identity over time, lifecycle rules, events or delay. Keep static diagrams for comparisons and structure.
6. **Build discussion into the session.** Use quizzes, a "break the rule" game, a prepared FAQ and a short Event Storming taster. See [30](30-engagement-and-discussion.md).
7. **Close with 8 takeaways and a PO checklist for new requirements.** See [31](31-key-takeaways.md).

---

## Evaluation summary

| Concept | Relevance to POs | Material in the business doc | Difficulty to present | Main format |
|---|---|---|---|---|
| Ubiquitous Language | **Very high**: POs co-own the language | Rich (§4, §6, §7, §13 "is not" list) | Low | Story + deck + glossary |
| Bounded Contexts | **Very high**: boundary decisions (§14) | Rich (§6, §7, §17) | Medium | Story (lens switcher) + deck |
| Subdomains / strategic design | **High**: prioritization, make-or-buy | Good (§5), with gaps that are useful to discuss | Low | Deck + classification poll |
| Context Mapping | Medium-high: dependencies between capabilities and teams | Partial (§11, patterns deliberately left open) | Medium-high | Deck + clickable map |
| Domain Events | **High**: business facts, policies, traceability | Rich (§8, §9, §16) | Low | Story (event rail) + deck |
| Consistency & Time | High: the business must define acceptable staleness (§12) | Good, framed as obligations (§12) | Medium | Deck + delay simulator (stretch) |
| Aggregates & Invariants | Medium-high: the invariants are business rules | Good (§10) | Medium-high | Deck + "break the rule" game |
| Entities | Medium: deciding what counts as the same thing is a business question | Implicit (identifiers throughout) | Low | Story + deck |
| Value Objects | Medium: validity, units, ranges | Implicit (validity period, quality, severity) | Low-medium | Deck + small builder |
| Repositories | **Low**: POs will hear the term but make few decisions | None, so the content has to be written from scratch | Medium (abstract) | One or two slides only |
| Event Storming | High: where POs take part directly (§16) | Good (§16) | Low | Deck + workshop board (stretch) |

**Overall:** the business document is strong teaching material. §7 (one vessel, many models), §13 (the "is not" list), §8 (the end-to-end scenario), §10 (invariants) and §12 (consistency obligations) can go into the presentation almost unchanged. Repositories and value objects need content we write ourselves. The document leaves context-mapping patterns and several business rules open on purpose. That is useful, because those open questions become prompts for discussion and Event Storming (see [33](33-risks-and-open-questions.md)).

---

## Files

### Framing
| File | Focus |
|---|---|
| [01-audience-and-learning-goals.md](01-audience-and-learning-goals.md) | PO profile, learning objectives, depth per concept, jargon policy, what is out of scope |
| [02-presentation-formats.md](02-presentation-formats.md) | Scrollytelling vs. slide deck vs. hybrid, route structure, which concept suits which format, fit with Astro |
| [03-narrative-and-session-plan.md](03-narrative-and-session-plan.md) | Story structure, opening hook, cast and timeline, deck outline, session agendas |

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
| [20-event-storming.md](20-event-storming.md) | The workshop, seed content, expected hot spots |
| [21-from-requirement-to-model.md](21-from-requirement-to-model.md) | Refining Requirement A step by step; PO checklist |

### Delivery
| File | Focus |
|---|---|
| [30-engagement-and-discussion.md](30-engagement-and-discussion.md) | Interactive moments, prepared FAQ, how to handle discussion |
| [31-key-takeaways.md](31-key-takeaways.md) | Closing summary, cheat sheet, next steps |
| [32-visual-language-and-diagrams.md](32-visual-language-and-diagrams.md) | Visual vocabulary, notation, diagram inventory |
| [33-risks-and-open-questions.md](33-risks-and-open-questions.md) | Presentation risks, gaps in the business doc, decisions needed before the build |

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
9. **Depth & timing**
10. **Sources**: sections of the business document

---

## Suggested next steps

1. Resolve the open decisions in [33](33-risks-and-open-questions.md): session length, live vs. self-paced, language and whether to run a workshop.
2. Freeze the cast and timeline ([03](03-narrative-and-session-plan.md)) and the visual language ([32](32-visual-language-and-diagrams.md)).
3. Prototype the two riskiest interactive pieces first: the "God Vessel → many models" sequence in the story and the warning-lifecycle game.
4. Turn the concept files into content modules, then build the deck and the story from them.

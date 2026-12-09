# 02: Presentation Formats

This file compares three ways to present the material (scrollytelling, a slide deck, or both in one web app) and assesses Astro as the platform.

---

## Option A: Scrollytelling

**What it is:** a narrative page where scrolling moves the story forward. A sticky visual, here a stylized harbor scene, changes as text "steps" scroll past.

**Strengths**
- Excellent at showing **change over time**: a vessel moving, an identity persisting while values change, events building up, information arriving late.
- Each concept appears in context at the moment it becomes relevant, so the story stays tied to the journey.
- Works well for **self-paced reading** before and after the session, and is easy to share.
- Memorable. The "God Vessel" breaking apart into several models is the kind of visual that sticks.

**Weaknesses**
- **Harder to present live**: pacing depends on scrolling, and returning to a specific point is awkward.
- Weak for structured comparisons and reference (definitions, tables, pattern catalogs).
- Motion can be an accessibility problem (vestibular disorders); it needs a reduced-motion alternative.
- The highest build effort. Choreography is fragile across screen sizes and projectors.
- Hard to print or annotate.

**Best-fit concepts:** one vessel with many models, the end-to-end scenario, entity identity over time, domain events accumulating, delay and staleness.

---

## Option B: Slide deck

**What it is:** classic sequential slides with diagrams and speaker notes.

**Strengths**
- Familiar to the audience, and the **presenter controls the pace**.
- Easy to reference ("back to the context map slide") and to deep-link.
- Strong for definitions, comparisons (entity vs. value object), catalogs (context-map patterns), FAQs and takeaways.
- Speaker notes, printing and PDF export.
- The lowest build effort.

**Weaknesses**
- Passive and linear, and it tends toward walls of text.
- Weak at conveying dynamic behavior such as lifecycles, delay and identity over time.

**Best-fit concepts:** definitions, subdomain classification, the context map and its patterns, aggregate rules, consistency decisions, the requirement walk-through, takeaways.

---

## Option C: Hybrid in one web app (recommended)

Use the same content with two lenses on separate routes, plus a reference area.

| Route | Purpose | Primary use |
|---|---|---|
| `/` | Landing page: the core message, a choice between story and deck, the agenda | Both |
| `/story` | Scrollytelling: the *Northern Star* journey, with concepts shown in context | Pre-read, post-read and the live opening |
| `/deck` | Slide deck: concept by concept, with diagrams and discussion slides | Live facilitation |
| `/deck` presenter view | Speaker notes, timer, next-slide preview, synced with the audience window | Presenter |
| `/glossary` | The ubiquitous language per context, with "same word, different meaning" views | Reference |
| `/contexts` | A context-map explorer and a card for each context | Reference |
| `/event-storming` | Event Storming explained: the scenario board builds up step by step, with the legend, the expected hot spots and a guide to running a real workshop ([20](20-event-storming.md)) | Self-paced (not used in the session) |

**Cross-links:** each deck slide offers "see it in the story", a deep link to the matching story step. Each story step offers "concept card", a link to the slide or glossary entry.

**Stepper mode for the story:** arrow keys or a presentation clicker move the story forward one step at a time, and every step has its own URL hash. The presenter can then drive the story live like a deck. This removes most of scrollytelling's live-presentation weakness.

**Decided delivery:** a 60-minute, presenter-led session in English. The deck carries the session, and the story opens it: the God Vessel and the lens switcher, shown in stepper mode. Material that doesn't fit into 60 minutes moves to the reference routes (`/glossary`, `/contexts`, `/event-storming`), to the rest of the story, and to backup slides at the end of the deck. Because the presenter talks through the deck, the **presenter view with speaker notes** is part of the MVP.

### Comparison matrix

| Criterion | Scrollytelling | Slide deck | Hybrid |
|---|---|---|---|
| Live facilitation | Medium (strong with stepper mode) | Strong | Strong |
| Self-paced pre- and post-read | Strong | Medium | Strong |
| Showing change over time | Strong | Weak | Strong |
| Structured comparisons and definitions | Weak | Strong | Strong |
| Referencing and jumping back | Weak | Strong | Strong |
| Engagement and memorability | Strong | Medium | Strong |
| Printable / PDF | Weak | Strong | Strong (via the deck) |
| Accessibility risk | Medium-high (motion) | Low | Medium (mitigated) |
| Build effort | High | Low | High (reduced by sharing content) |

**Main risk of the hybrid:** the two formats drift apart and double the maintenance. **Mitigation:** one content module per concept and shared diagram components, so each format is only a different layout of the same source.

---

## Concept-to-format allocation

| Concept | Story (scrollytelling) | Deck | Interactive element | MVP? |
|---|---|---|---|---|
| Opening hook | The "God Vessel" card breaks apart into context-specific cards | Problem slide | Breaking-apart animation | **Yes** |
| Ubiquitous Language | The vessel's label changes as it passes through each context; "observation" lights up with four meanings | Definition, the "is not" list, a before/after story | "Same word, different meaning" explorer | **Yes** |
| Bounded Contexts | A lens switcher shows *Northern Star* through each context | Definition, what a context is and isn't, the "owns / doesn't own" table | Lens switcher, "Who owns this?" quiz | **Yes** |
| Subdomains | Epilogue: contexts glow by classification | Classification board, problem vs. solution space | Drag-to-classify poll | Optional |
| Context Mapping | Event arrows travel between contexts during the journey | The map and a pattern table | Clickable context map | Stretch |
| Entities | T-204 keeps its identity while its values change | Entity vs. value object, the identity badges | "Same or new?" vote | **Yes** (as static vote slides) |
| Value Objects | RA-07's validity period as a sealed, validated card | Value object anatomy, units | Validity-period builder | Optional |
| Aggregates & Invariants | Two operators acknowledge at once: one succeeds, one bounces | Rule table, state machine, the cross-boundary trap | "Break the rule" game | **Yes** |
| Repositories | (optional) The closed incident folder goes into the archive | One or two slides | None | **Yes** (slides only) |
| Domain Events | An event rail fills up as the journey progresses | Command, event and policy; internal vs. integration events | Event timeline with hover details | **Yes** (static rail) |
| Consistency & Time | Act VI: lanes for "what happened" vs. "what each context knows" | Decision checklist | Delay simulator | Stretch |
| Event Storming | — | One pointer slide in the closing section | `/event-storming` page: the board builds up step by step | **Yes** (the page); the drag-to-order exercise is a stretch |
| Requirement refinement | — | Highlighted requirement, acceptance criteria | Click a word to reveal the hidden decision | Optional |

**MVP scope:** the landing page; the full deck with speaker notes, backup slides and a presenter view; the story (prologue plus nine scenario steps plus epilogue, including the lens switcher); the warning-lifecycle game; the glossary; and the Event Storming page with its step-by-step board.
**Stretch:** the delay simulator, the clickable context map, the drag-to-order exercise on the Event Storming page, and in-app polls.

---

## Fit with Astro

### Why Astro fits
- **Content first.** Markdown or MDX content collections allow each concept to be **written once** and rendered by both the story and the deck, which addresses the main risk of the hybrid.
- **Islands architecture.** JavaScript ships only for the interactive pieces (lens switcher, lifecycle game, simulator). The rest stays static and fast.
- **Framework-agnostic islands.** Interactive components can use whichever UI framework the team knows best.
- **Static output.** The app can run **offline from a laptop**, which matters in meeting rooms with unreliable Wi-Fi, and can be served from any static host. The deck's print stylesheet gives a PDF.
- **Routing per mode** is natural (`/story`, `/deck`, `/glossary`, …), and view transitions make movement between slides and modes smooth.

### Points to watch (decide during implementation spikes, not now)
- **Astro has no built-in slide engine.** The options are:
  1. Embed an existing slide engine (for example Reveal.js) on the `/deck` route.
  2. Build a small custom deck: keyboard navigation, a hash URL per slide, speaker notes, a presenter window synced to the audience window, and a print stylesheet.
  3. Use a separate slide tool such as Slidev. **Rejected**, because it splits the presentation into a second app and duplicates content.

  The deciding features are **presenter view** and **PDF export**. A short spike should compare options 1 and 2.
- **Scrollytelling choreography:**
  - A step-trigger library based on IntersectionObserver (Scrollama or a small custom equivalent) handles sticky-graphic steps.
  - A heavier animation library (for example GSAP ScrollTrigger) is needed only if the choreography gets rich. Check its licensing at build time.
  - Native CSS scroll-driven animations should be a progressive enhancement only, because browser support is uneven. Verify support at build time.
- **Diagrams:** hand-built SVG components for the key visuals, so they can be themed, animated and given accessible text. Mermaid is acceptable for drafts and secondary diagrams.
- **Harbor map:** a stylized, clearly fictional SVG. Do not use real map tiles or a real port. This keeps the material in line with the fictional disclaimer (§20) and removes external dependencies.
- **Projector constraints:** a high-contrast theme, large type, a 16:9 deck, and a story that works at 1280×720.
- **Accessibility:** `prefers-reduced-motion` swaps animations for static frames; every interaction is keyboard-operable; diagrams carry text alternatives; information is never conveyed by color alone.

### Recommendation
Astro with MDX content collections, one lightweight UI framework for the islands, and either a custom minimal deck or Reveal.js (chosen by a spike). The story uses a step-trigger approach with a stepper mode and reduced-motion fallbacks.

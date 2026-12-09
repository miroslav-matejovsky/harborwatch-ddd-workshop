# 32: Visual Language and Diagrams

The same visual vocabulary applies across the story, the deck and the reference pages. A PO should recognize a context, an event or an aggregate at a glance, whichever route they are on.

---

## Visual principles

1. **One vocabulary everywhere.** Diagrams are shared components, so the story and the deck never drift apart.
2. **Never rely on color alone.** Every context has a color family, an icon and a text label, with contrast meeting at least WCAG AA.
3. **Northern Star has a single icon throughout.** Only its *label* changes from context to context. This is the visual signature of the whole presentation.
4. **Keep context visuals separate from geography.** Contexts are shown as lenses or panels *around* the harbor scene, never as zones on the map, so they aren't confused with geographic areas.
5. **Motion must have a purpose.** Animate only to show change (identity persisting, events flowing, lag). Every animation has a static equivalent for `prefers-reduced-motion`.
6. **Design for the projector.** Use large type, high contrast and a 16:9 deck, and make sure the story still reads at 1280×720.
7. **Make it obviously fictional.** Use a stylized harbor and a fictional name, with no real map tiles, real ports, real vendors or real registries (§20).

---

## Color system

### Context families (the final palette is decided during design)
| Family | Contexts | Suggested hue family |
|---|---|---|
| Observe & Track | Sensor Observation, Vessel Tracking, Vessel Registry | Blues and teals |
| Safety & Areas | Navigation Safety, Geographic Area Management | Coral and red |
| Operations | Visual Surveillance, Communications, Incident Management | Violet |
| Infrastructure | Device Management, Device Health | Green |
| Presentation | Operational Visualization | Slate |
| Generic | Identity & Access, Audit | Neutral grey |

### Classification shown by border style, not color
Showing classification this way keeps it independent of the context color.
- **Core:** thick solid border plus a "core" badge
- **Supporting:** regular solid border
- **Generic:** dashed grey border

### Event Storming colors are reserved for sticky notes
Orange (event), blue (command), small yellow (actor), lilac (policy), large pale yellow (aggregate), large pink (external system), green (read model), hot pink rotated (hot spot). These appear **only on square, slightly rotated sticky-note shapes**, which avoids clashes with the context colors. An event on the story's event rail is an orange sticky with a **colored left edge** marking the context that emitted it.

---

## Notation conventions

| Element | Notation |
|---|---|
| Bounded context | Rounded rectangle or "lens" in the family color, with an icon and name |
| Aggregate | A dashed boundary line around its contents; the root carries a "guardian" marker |
| Reference by identifier | A dotted arrow labeled with the identifier (for example `NW-5531`) |
| Domain event | Orange sticky, past-tense label, colored edge for the emitting context |
| Command | Blue sticky, imperative label |
| Policy | Lilac sticky, "Whenever… then…" |
| Hot spot | Hot-pink sticky rotated 45° |
| Context map relationship | Arrow marked **U** (upstream) and **D** (downstream), with a pattern tag (CS, CF, ACL, OHS/PL, SK, P) |
| Information age | A small freshness badge, for example "12 s ago", turning amber or red beyond the threshold |
| Restricted area | Hatched polygon on the harbor map with a clock badge showing the validity period |

### Suggested icons for the contexts
Vessel Registry: ledger · Sensor Observation: radar sweep · Vessel Tracking: dotted trail · Navigation Safety: shield with a warning mark · Visual Surveillance: camera or eye · Communications: radio waves · Incident Management: folder or clipboard · Operational Visualization: stacked layers · Device Management: wrench · Device Health: heartbeat line · Geographic Area Management: polygon with a pin · Identity & Access: key · Audit: stamp or log.

---

## Diagram inventory

| # | Diagram / visual | Concept | Story | Deck | Reference | Static or interactive | Priority |
|---|---|---|---|---|---|---|---|
| 1 | Stylized fictional harbor map (base scene) | All | ● | ○ | | Animated | **MVP** |
| 2 | The God Vessel card breaking apart | Bounded contexts | ● | ● | | Animated | **MVP** |
| 3 | Lens switcher: *Northern Star* × 7 contexts | Bounded contexts, language | ● | ● | ● | Interactive | **MVP** |
| 4 | "Same word, different meaning" matrix | Ubiquitous language | ○ | ● | ● | Interactive | **MVP** |
| 5 | The "is not" list | Ubiquitous language | ● | ● | ● | Static | **MVP** |
| 6 | Context table ("owns / does not own") | Bounded contexts | | ● | ● | Static | **MVP** |
| 7 | Subdomain classification board | Strategic design | ○ | ● | | Static (drag optional) | MVP static / stretch drag |
| 8 | Subdomain ↔ context mapping | Strategic design | | ● | ● | Static | MVP |
| 9 | HarborWatch context map | Context mapping | ● (epilogue) | ● | ● | Interactive in reference | MVP static / stretch interactive |
| 10 | Track T-204 identity over time | Entities | ● | ● | | Animated | **MVP** |
| 11 | Identity badges (*Northern Star* with six identifiers) | Entities | ○ | ● | | Static | MVP |
| 12 | Value object card (Validity Period) | Value objects | ● | ● | | Static (builder optional) | MVP static |
| 13 | Entity vs. value object comparison | Entities, value objects | | ● | ● | Static | MVP |
| 14 | Aggregate boundary diagram (Incident with references by identifier) | Aggregates | | ● | ● | Static | MVP |
| 15 | NavigationWarning state machine and game | Aggregates | ● | ● | | Interactive | **MVP** |
| 16 | Records-office analogy | Repositories | ○ | ● | | Static | MVP |
| 17 | Event rail / scenario event timeline | Domain events | ● | ● | ● | Animated or interactive | **MVP** |
| 18 | Command → event → policy diagram | Domain events | | ● | ● | Static | MVP |
| 19 | "What happened" vs. "what each context knows" lanes | Consistency & time | ● | ● | | Animated | MVP static / stretch animated |
| 20 | Delay simulator | Consistency & time | | ○ | ● | Interactive | Stretch |
| 21 | Event Storming legend (side key) | Event Storming | | | ● (`/event-storming`) | Static | **MVP** |
| 22 | Event Storming board building up step by step | Event Storming | | ○ (pointer slide) | ● (`/event-storming`) | Animated (step reveals) | **MVP** |
| 23 | Drag-to-order event exercise | Event Storming | | | ● (`/event-storming`) | Interactive | Stretch |
| 24 | Requirement A with highlighted words | Application | | ● | | Static (click-to-reveal optional) | MVP static |
| 25 | Eight takeaways and cheat sheet | Summary | ● | ● | ● (print) | Static | **MVP** |

● = primary use, ○ = optional or secondary.

---

## Accessibility checklist for every visual
- [ ] A text alternative or description for each diagram
- [ ] Information is never carried by color alone
- [ ] A static fallback when reduced motion is preferred
- [ ] Interactive parts are keyboard-operable and have visible focus
- [ ] Text in diagrams is readable from the back of the room (projector test)
- [ ] Animations never flash and never loop forever

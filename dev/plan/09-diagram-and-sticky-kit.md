# 09: Diagram and Sticky-Note Kit

**Goal:** build the shared visual components from the diagram inventory ([evaluation/32](../evaluation/32-visual-language-and-diagrams.md#diagram-inventory)), so the deck, the story and the Event Storming page draw the same thing the same way.

**Depends on:** 07, 08 · **Milestone:** M2 Building blocks

---

## Primitives (`src/components/stickies/`, `src/components/diagrams/`)

- [x] `StickyNote`: variants event, command, actor, policy, aggregate, external system, read model, hot spot (rotated). Events carry a colored left edge for the emitting context.
- [x] `ContextLens` / `ContextCard`: rounded panel in the family color, icon and name, classification border. *(`ContextCard`)*
- [x] `AggregateBoundary`: dashed line around contents, "guardian" marker on the root.
- [x] `ReferenceArrow`: dotted arrow labeled with an identifier. *(drawn inside `IncidentAggregateDiagram` rather than as a separate component)*
- [x] `ContextMapArrow`: U/D markers and a pattern tag (CS, CF, ACL, OHS/PL, SK, P). *(edges inside `ContextMap`, with U/D markers and a pattern tag)*
- [x] `FreshnessBadge`: "12 s ago", turning amber/red past a threshold.
- [x] `RestrictedArea`: hatched polygon with a clock badge for the validity period. *(RA-07 layer of `HarborMap`, with the "valid 08:00–16:00" badge)*

## Scene (`src/components/harbor/`)

- [x] `HarborMap`: stylized, clearly fictional Port Vellmar SVG. Layered (water, quays, East Basin, RA-07, sensor and camera positions) so the story can show, hide and animate parts. *(layers: area, equipment, track, vessel, warning, uncertainty)*
- [x] `NorthernStar`: one icon throughout, with a label slot that changes per context (evaluation principle 3). *(folded into `HarborMap`: one vessel icon whose label changes per context (`vessel.label`))*

## MVP diagrams (static Astro components, data from 08)

| Inventory # | Component |
|---|---|
| 5 | `IsNotList` |
| 6 | `ContextOwnershipTable` |
| 7, 8 | `SubdomainBoard`, `SubdomainContextMapping` |
| 9 | `ContextMap` (static) |
| 11 | `IdentityBadges` |
| 12, 13 | `ValueObjectCard`, `EntityVsValueObject` |
| 14 | `IncidentAggregateDiagram` |
| 15 | `WarningStateMachine` (static view; the game is an island) |
| 16 | `RecordsOffice` |
| 17 | `EventRail` (static version) |
| 18 | `CommandEventPolicy` |
| 19 | `KnowledgeLanes` (static: "what happened" vs. "what each context knows") |
| 21 | `EventStormingLegend` |
| 24 | `RequirementHighlight` (static) |
| 25 | `Takeaways` |

Animated or interactive versions (2, 3, 4, 10, 15, 17, 22) are built in 11, 13 and 15 on top of these.

## Rules for every diagram
- [x] `viewBox`-based SVG that scales; text stays legible at 1280×720.
- [x] `role="img"` with `<title>` and `<desc>`, or `<figure>` with `<figcaption>`; the alternative text comes from the content data. *(`<figure>` + `<figcaption>`, plus a details table for the context map)*
- [x] Only design tokens for color; meaning is also carried by shape, label, icon or border.
- [x] Each diagram has a styleguide entry in both themes.

---

## Done when
- Every MVP static diagram renders from real content data on `/dev/styleguide` in both themes, with alt text, and passes axe.

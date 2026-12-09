# 09: Diagram and Sticky-Note Kit

**Goal:** build the shared visual components from the diagram inventory ([evaluation/32](../evaluation/32-visual-language-and-diagrams.md#diagram-inventory)), so the deck, the story and the Event Storming page draw the same thing the same way.

**Depends on:** 07, 08 · **Milestone:** M2 Building blocks

---

## Primitives (`src/components/stickies/`, `src/components/diagrams/`)

- [ ] `StickyNote`: variants event, command, actor, policy, aggregate, external system, read model, hot spot (rotated). Events carry a colored left edge for the emitting context.
- [ ] `ContextLens` / `ContextCard`: rounded panel in the family color, icon and name, classification border.
- [ ] `AggregateBoundary`: dashed line around contents, "guardian" marker on the root.
- [ ] `ReferenceArrow`: dotted arrow labeled with an identifier.
- [ ] `ContextMapArrow`: U/D markers and a pattern tag (CS, CF, ACL, OHS/PL, SK, P).
- [ ] `FreshnessBadge`: "12 s ago", turning amber/red past a threshold.
- [ ] `RestrictedArea`: hatched polygon with a clock badge for the validity period.

## Scene (`src/components/harbor/`)

- [ ] `HarborMap`: stylized, clearly fictional Port Vellmar SVG. Layered (water, quays, East Basin, RA-07, sensor and camera positions) so the story can show, hide and animate parts.
- [ ] `NorthernStar`: one icon throughout, with a label slot that changes per context (evaluation principle 3).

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
- [ ] `viewBox`-based SVG that scales; text stays legible at 1280×720.
- [ ] `role="img"` with `<title>` and `<desc>`, or `<figure>` with `<figcaption>`; the alternative text comes from the content data.
- [ ] Only design tokens for color; meaning is also carried by shape, label, icon or border.
- [ ] Each diagram has a styleguide entry in both themes.

---

## Done when
- Every MVP static diagram renders from real content data on `/dev/styleguide` in both themes, with alt text, and passes axe.

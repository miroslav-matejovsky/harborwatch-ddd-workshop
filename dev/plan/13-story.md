# 13: Story (`/story`)

**Goal:** the scrollytelling version of the *Northern Star* journey: prologue, six acts and an epilogue, with the event rail and stepper mode ([evaluation/03](../evaluation/03-narrative-and-session-plan.md#story-structure-scrollytelling-story)).

**Depends on:** 05, 09, 10, 11 · **Milestone:** M3 for the prologue and the lens switcher (shown live); M4 for the rest (pre-read and post-read).

---

## Structure

| Act | Title | Scenario steps | Concepts | Priority |
|---|---|---|---|---|
| Prologue | "The vessel that knew too much" | — | God Vessel breaks apart; core message | **Live session** |
| I | "Before anything moves" | 1 | Value objects, GeographicArea aggregate, first event | M4 |
| II | "Something is out there" | 2–3 | Observation ≠ track ≠ vessel; entity T-204 | M4 |
| III | "Does it matter?" | 4–5, acknowledgment | Policy, NavigationWarning aggregate, visualization composes | M4 |
| IV | "Look and talk" | 6–7 | Lens switcher returns; "available" means different things | **Live session** (lens switcher) |
| V | "Handle it formally" | 8 | A warning is not an incident; references by id | M4 |
| VI | "It's over… or is it?" | 9 | Resolved warning ≠ closed incident; consistency and time | M4 |
| Epilogue | "The whole picture" | — | Context map, full event rail, classification, takeaways, link to Event Storming | M4 |

## Building blocks
- [x] Step engine from 05 with stepper mode and a hash per step (`#prologue-2`, `#act-3-ack`).
- [x] Sticky scene: `HarborMap` + `NorthernStar` whose label changes per context (*Registered Vessel → Track T-204 → Monitored Vessel → Visual Subject → Communication Party → Incident Participant*). *(plus a lens chip naming the context whose view is shown)*
- [x] Event rail: an orange sticky per event as steps pass, with the emitting context's edge color; driven by the scenario data, not hand-placed. *(`EventRail` in the sticky scene; past events solid, the newest highlighted, later ones hidden)*
- [x] Concept spotlight per step with a "Concept card" link to the slide or glossary entry. *(`Step concept="…"` links to the concept card in the glossary)*
- [x] Scene states per step defined as data (`stepId → scene state`) so hash loads and stepping backwards work.

## Act-specific pieces
- [x] Prologue: `GodVessel` island. *(sticky beside the prologue steps; breaks apart on `prologue-3`)*
- [x] Act I: RA-07 card with sealed Validity Period and Area Boundary; the invalid end-before-start attempt bounces (optionally the validity-period builder). *(`ValueObjectCard showBounce`: the end-before-start attempt bounces. No interactive builder)*
- [x] Act II: T-204 keeps its label while position and speed values tick over; the "lost and reacquired" question. *(the track moves on the map between steps while keeping its label; the numbers themselves don't tick. "Lost and reacquired" is the `SameOrNew` case)*
- [x] Act III: two acknowledgment clicks, one lands, one bounces (reuse the lifecycle logic). *(`AckDemo`, built on the same domain logic)*
- [x] Act IV: `LensSwitcher`.
- [x] Act VI: "what happened" vs. "what each context knows" lanes (static for MVP) and a ticking freshness badge. *(`KnowledgeLanes` + a `FreshnessBadge tick` that counts up while visible)*
- [x] Epilogue: zoom out to every context, the complete rail, the context map; the eight takeaways one per step, each linking back to its moment. *(context map, classification, complete rail; the eight takeaways are on one wide step, each linking back to its story moment, rather than one step each)*

## Fallbacks
- [x] Reduced motion: each step shows its final frame.
- [x] No JavaScript: a linear article with static figures. *(steps lose their min-height and the scene shows its default frame; islands show their noscript fallback)*
- [x] Narrow screens: the scene collapses above the text; the story is still readable on a phone (post-read). *(checked at 390×844: no horizontal scrolling, the scene sticks to the top with a shorter map, the rail is hidden)*

---

## Done when
- The prologue and the lens switcher work in stepper mode on the projector (session milestone).
- The full story reads in about 10 minutes, every step has a working hash link, and the deck's "See it in the story" links land on the right step.

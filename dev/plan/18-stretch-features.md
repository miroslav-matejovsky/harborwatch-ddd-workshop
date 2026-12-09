# 18: Stretch Features

**Goal:** the pieces the evaluation lists as stretch. Build them only after the session MVP (M3) and hardening (M5) are done, or for the 90-minute variant.

**Depends on:** the MVP · **Milestone:** Stretch

---

| Feature | Concept | Where | Rough approach | Source |
|---|---|---|---|---|
| **Delay simulator** | Consistency & time | `/contexts` or a reference section, story Act VI, deck (90 min) | Slider for delay between Tracking → Navigation Safety and Tracking → Visualization; toggles for duplicate and out-of-order delivery; operator view with freshness badges and the effect on the warning. Simulation logic in `src/lib/domain/` (a small event queue with simulated time), tested | [evaluation/19](../evaluation/19-consistency-and-time.md) |
| **Animated knowledge lanes** | Consistency & time | Story Act VI | Animate the static lanes from 09 with visible lag | [evaluation/19](../evaluation/19-consistency-and-time.md) |
| **Clickable context map** | Context mapping | `/contexts` | Clicking an arrow shows what flows, the candidate pattern, the open question, and a "what if the upstream changes?" ripple highlight | [evaluation/13](../evaluation/13-context-mapping.md) |
| **Drag-to-classify subdomains** | Strategic design | Deck (90 min), `/contexts` | Drag subdomains into core / supporting / generic, then reveal the document's classification. Must also work by keyboard (move with arrow keys, not only drag) | [evaluation/12](../evaluation/12-subdomains-and-strategic-design.md) |
| **Drag-to-order event exercise** | Event Storming | `/event-storming` | Shuffled event stickies to put in order, then "compare with our version". Single user, no backend; keyboard alternative required | [evaluation/20](../evaluation/20-event-storming.md) |
| **In-app polls** | Engagement | Deck | Out of scope while the app is static: it needs a backend (an Astro adapter with server endpoints, or a hosted poll tool). Only reconsider for self-paced or much larger sessions | [evaluation/30](../evaluation/30-engagement-and-discussion.md) |

## 90-minute variant extras
Mostly content, not features: the slides flagged `variant: 90` in the deck collection (subdomain poll, patterns table, all "Same or new?" scenarios, validity-period builder demo, internal vs. integration events, Requirements B and C). See [evaluation/03](../evaluation/03-narrative-and-session-plan.md#extended-90-minutes).

## Rules
- Each stretch feature follows the same island rules as [11](11-interactive-islands.md) (keyboard, reduced motion, logic in `src/lib/`, tests, JS budget).
- Drag-and-drop: prefer native pointer events plus a keyboard mode over adding a drag library; add one only if both prove hard.

# 06: Spike: Warning Lifecycle Game ("Try to break the rules")

**Goal:** build the domain logic for NavigationWarning and Incident as tested TypeScript, and a rough Svelte UI on top that the presenter can play in front of the room ([evaluation/16](../evaluation/16-aggregates-and-invariants.md#how-to-show-it)). This is the second of the two riskiest pieces named in the evaluation.

**Depends on:** 03 (04 helps, to try it inside a slide) · **Milestone:** M1 De-risk · **Timebox:** 2–3 days

---

## Part 1: Domain logic (`src/lib/domain/`)

- [ ] `navigation-warning.ts`: states (Raised → Acknowledged → Resolved), commands (`raise`, `acknowledge(operator)`, `vesselLeavesArea`, `resolve`), the events they emit, and business-language rejections (for example *"NW-5531 has already been acknowledged by Operator A."*).
- [ ] `incident.ts`: Opened → Assigned → Resolved → Closed; `reopen` behind a configurable **reopening policy**; closure conditions as configurable options (hot spots 9 and 10 in [evaluation/20](../evaluation/20-event-storming.md#expected-hot-spots)).
- [ ] Configurable **resolution mode** for warnings: automatic when the vessel leaves vs. by an operator (hot spot 7). The game shows that this is a business decision.
- [ ] Shape: a pure reducer `(state, command, policy) → { state, events } | { rejection }` with discriminated unions. No state-machine library: the logic is small and should stay readable for anyone checking the rules. (XState v5 was considered; reconsider only if the rules grow a lot.)
- [ ] Vitest tests that read like the invariants in [evaluation/16](../evaluation/16-aggregates-and-invariants.md): double acknowledgment is refused; acknowledging is not resolving; a resolved warning doesn't close the incident; a closed incident can't be reactivated unless the policy allows it.

## Part 2: Rough UI (Svelte island)

- [ ] Buttons: *Raise*, *Acknowledge (Operator A)*, *Acknowledge (Operator B)*, *Vessel leaves area*, *Open incident*, *Close incident*, *Reopen incident*.
- [ ] A state card for the warning and one for the incident.
- [ ] An event log panel: emitted events as orange stickies; rejected commands shown as "bounced" with their message.
- [ ] **Ask-before-you-click mode** for the presenter: pressing a command first shows *"What should happen?"*; the next key or click reveals the outcome ([evaluation/30](../evaluation/30-engagement-and-discussion.md#principles)).
- [ ] Policy toggles (resolution mode, reopening policy) visible as "your decision" switches.
- [ ] Reset button; fully keyboard-operable; reduced motion respected.
- [ ] Try it inside the deck prototype from 04, and on `/dev/playground/lifecycle`.

---

## Done when
- The domain tests cover every rule in the evaluation's aggregate table for these two aggregates.
- The presenter can play the full 09:15 double-acknowledgment scenario and the closure scenario by keyboard, inside a slide.

## Output
- Domain modules stay as production code. The UI is restyled and hardened in step 11.
- Note any rule the business document leaves open that the game had to assume; those become hot spots or slide notes.

# 15: Value Objects

## In one sentence
A value object describes something by its **values**, such as a position, a time period or a severity level. It has no identity of its own, it never changes (it is *replaced*), and it is **always valid**.

**Plain phrase:** "a well-defined value."

---

## Why it matters to Product Owners
- **Many "what counts as valid" rules live in value objects**, and POs define those rules: units, ranges, precision, allowed levels.
- They remove whole classes of errors, such as mixed-up units, periods that end before they start, and timestamps without a time zone.
- They make **acceptance criteria sharper**, for example *"a validity period must end after it starts."*

---

## HarborWatch examples

| Value object | Context | Rules it can guarantee |
|---|---|---|
| **Validity Period** | Geographic Area Mgmt | The start is before the end; a time-limited restriction must have one (§6.11); the time zone is explicit; it can answer *"is it active at 09:14?"* |
| **Area Boundary** | Geographic Area Mgmt | It is a valid, closed geographical definition (§10.5) |
| **Position / Estimated Position** | Vessel Tracking | Coordinates in a defined reference system; an estimate carries its uncertainty |
| **Estimated Velocity** | Vessel Tracking | Speed and course with **units** (knots vs. m/s) |
| **Measurement Timestamp, Quality, Uncertainty** | Sensor Observation | A timestamp is required (§6.2); quality comes from a defined scale |
| **Track Quality** | Vessel Tracking | A defined scale |
| **Warning Severity** | Navigation Safety | Only allowed levels, with an order (*High* above *Medium*) |
| **Area Classification** | Geographic Area Mgmt | Only allowed classifications |
| **Vessel Characteristics** | Vessel Registry | Length, beam and type, with units |
| **Device Capability** | Device Management | A configuration must satisfy the device's capabilities (§6.9) |

### Properties in plain words
1. **Described by their values.** Two validity periods of *08:00–16:00* are interchangeable, and nobody asks "which one?".
2. **Replaced, not modified.** When the restriction is extended, RA-07 gets a *new* validity period. The old period does not "become" the new one, so the history stays clean.
3. **Always valid.** You cannot create a period that ends before it starts. Validation happens once, when the value is created, not on 20 different screens.
4. **They carry behavior.** For example, *"does this period contain 09:14?"* or *"convert knots to m/s"*.

### Entity vs. value object

| | Entity | Value object |
|---|---|---|
| Defined by | Identity | Values |
| Over time | Changes during its lifecycle | Replaced, never modified |
| Equality | Same identity means the same thing | Same values means the same value |
| HarborWatch | Track T-204, Incident INC-0042 | Position, Validity Period, Warning Severity |
| Question to ask | *"Which one?"* | *"What value?"* |

### It depends on the context
Whether something is an entity or a value depends on the context:
- In **Geographic Area Management**, RA-07 is an *entity* with revisions.
- In **Navigation Safety**, the published revision 2 that is being evaluated **may be treated as a value**: an unchanging snapshot of the boundary and validity period.
- Likewise, a **Communication Endpoint** is managed as an entity in Communications, but in Incident Management it may be nothing more than a reference value.

### Units and time are the hidden risk
- Speed in **knots vs. km/h vs. m/s**; distance in **nautical miles vs. kilometers**; **UTC vs. local time** for validity periods.
- A widely cited real-world example: a 1999 Mars mission spacecraft was lost because two teams used different unit systems. A value that carries its unit prevents this kind of error.

---

## Harbor-world analogy
**A wind reading or a compass bearing:** "045°, 12 knots." Nobody tracks *which* 12 knots it was. When the wind changes, you take a *new* reading.

---

## Misconceptions to address
| Misconception | Reality |
|---|---|
| "It's just a field or a number." | It carries rules: units, ranges, validity. |
| "Too small to matter." | Many operational errors start with confusion over units or time. |
| "Immutable means the data can't change." | The *entity* changes by swapping in a new value. |
| "Everything should have an ID." | Giving values identities adds complexity without adding meaning. |

---

## How to show it

**Story (Act I):** the RA-07 card zooms in. The **Validity Period** and the **Area Boundary** appear as sealed cards with check marks. An attempt to set an end time before the start time bounces off with a business message.

**Deck:**
1. Definition, with the wind-reading analogy
2. The examples table
3. Entity vs. value object
4. "Rules live in values": units, time zones and validity

**Interactive element (optional, cheap to build):** a **validity-period builder**. Set the start, end and time zone. Invalid combinations are refused with a message in business language, and a check answers *"is the restriction active at 09:14?"*.

---

## Discussion prompts
- Which values in our domain have hidden rules (units, precision, time zones)?
- Which warning severity levels exist, and who decides them?
- **Whose clock** decides whether a validity period is "active"?

---

## Takeaway
> **Value objects make "valid" explicit. Define the rules once (units, ranges, periods) and every part of the model benefits.**

## Depth & timing
Medium.
- **60-minute plan:** about 2 minutes: the Validity Period card and the entity vs. value object table. The units example is said aloud.
- **90-minute plan:** about 5 minutes, with the builder demo.

## Sources
§6.2, §6.3, §6.4, §6.9, §6.11, §10.5, §12 (time synchronization).

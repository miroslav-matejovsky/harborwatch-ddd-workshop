# 07: Design System

**Goal:** turn the visual language in [evaluation/32](../evaluation/32-visual-language-and-diagrams.md) into tokens and base components that the deck, the story and the reference pages all share.

**Depends on:** 03; results of 04–06 · **Milestone:** M2 Building blocks · **Blocked partly by:** decision #9 (branding), decision #6 (setting)

---

## Tokens (Tailwind 4 `@theme` in `src/styles/global.css`)

- [ ] **Context families** (six): Observe & Track (blues/teals), Safety & Areas (coral/red), Operations (violet), Infrastructure (green), Presentation (slate), Generic (neutral grey). Each family gets surface, border and text shades that meet WCAG AA against each other.
- [ ] **Sticky-note palette**, reserved for sticky shapes only: event (orange), command (blue), actor (small yellow), policy (lilac), aggregate (large pale yellow), external system (large pink), read model (green), hot spot (hot pink).
- [ ] **Classification by border, not color:** core (thick solid + badge), supporting (regular solid), generic (dashed grey).
- [ ] **Freshness states:** fresh, amber, red (for information-age badges).
- [ ] **Type scale:** two scales, one for the deck (large, for projector distance; check the smallest text against the back of the room) and one for reading (story and reference pages).
- [ ] Spacing, radii, shadows, z-layers, motion durations and easings.

## Themes
- [ ] Default reading theme.
- [ ] **High-contrast projector theme** (`data-theme="projector"`), switchable with a key and remembered in `localStorage`.
- [ ] Dark theme only if it costs little once tokens exist (optional).

## Base components (`src/components/ui/`, Astro)
- [ ] `ContextChip`: color + icon + name, never color alone.
- [ ] `IdentifierTag`: monospaced identifiers (`T-204`), rendered from cast data.
- [ ] `Callout` variants: "What you decide", "Analogy", "Misconception", "Question to the room".
- [ ] `Card`, `Badge`, `Button`, `Kbd`, `SectionHeading`, `Quote` (for § quotations from the business document).
- [ ] The thirteen context icons from [evaluation/32](../evaluation/32-visual-language-and-diagrams.md#suggested-icons-for-the-contexts) as SVG components, drawn to one stroke style (Lucide as a starting point, custom where needed).

## Motion and accessibility helpers
- [ ] CSS: global `prefers-reduced-motion` handling; animation tokens that collapse to 0 ms.
- [ ] `src/lib/a11y/`: focus-trap and roving-tabindex helpers for islands; reduced-motion helper for non-Svelte scripts.
- [ ] Visible focus style that works on every context color.

## Styleguide
- [ ] `/dev/styleguide` shows every token, both themes side by side, all base components and icons.
- [ ] Playwright + axe run against the styleguide in both themes (contrast, roles, focus).

---

## Done when
- The styleguide covers every token and component, axe reports no violations, and the deck prototype from 04 has been restyled with the tokens without hacks.

## Notes
- If branding constraints arrive later, only the token values should change, not components. Keep raw hex values out of components.
- Contexts are never drawn as zones on the harbor map ([evaluation/32](../evaluation/32-visual-language-and-diagrams.md#visual-principles), principle 4); the design system should make "lens around the scene" the easy default.

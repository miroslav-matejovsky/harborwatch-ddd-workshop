# 07: Design System

**Goal:** turn the visual language in [evaluation/32](../evaluation/32-visual-language-and-diagrams.md) into tokens and base components that the deck, the story and the reference pages all share.

**Depends on:** 03; results of 04–06 · **Milestone:** M2 Building blocks · **Blocked partly by:** decision #9 (branding), decision #6 (setting)

---

## Tokens (Tailwind 4 `@theme` in `src/styles/global.css`)

- [x] **Context families** (six): Observe & Track (blues/teals), Safety & Areas (coral/red), Operations (violet), Infrastructure (green), Presentation (slate), Generic (neutral grey). Each family gets surface, border and text shades that meet WCAG AA against each other. *(`--color-ctx-*` tokens, applied with `data-family`; AA checked by axe in both themes)*
- [x] **Sticky-note palette**, reserved for sticky shapes only: event (orange), command (blue), actor (small yellow), policy (lilac), aggregate (large pale yellow), external system (large pink), read model (green), hot spot (hot pink).
- [x] **Classification by border, not color:** core (thick solid + badge), supporting (regular solid), generic (dashed grey).
- [x] **Freshness states:** fresh, amber, red (for information-age badges). *(fresh, amber, stale, each also with a word and an icon)*
- [x] **Type scale:** two scales, one for the deck (large, for projector distance; check the smallest text against the back of the room) and one for reading (story and reference pages). *(`--text-deck-*` (slide sizes in a 1600×900 stage) and the reading scale; smallest deck text is 1.375rem at `density="dense"`, still to check from the back of the room)*
- [x] Spacing, radii, shadows, z-layers, motion durations and easings.

## Themes
- [x] Default reading theme.
- [x] **High-contrast projector theme** (`data-theme="projector"`), switchable with a key and remembered in `localStorage`. *(key `T` everywhere and a header button; `localStorage` key `hw-theme`)*
- [ ] Dark theme only if it costs little once tokens exist (optional). *(not done: optional, and not needed for the session)*

## Base components (`src/components/ui/`, Astro)
- [x] `ContextChip`: color + icon + name, never color alone.
- [x] `IdentifierTag`: monospaced identifiers (`T-204`), rendered from cast data. *(used through `<Id ref>`)*
- [x] `Callout` variants: "What you decide", "Analogy", "Misconception", "Question to the room".
- [x] `Card`, `Badge`, `Button`, `Kbd`, `SectionHeading`, `Quote` (for § quotations from the business document). *(`Badge`, `LinkButton`, `Kbd`, `SectionHeading`, `Quote`; no generic `Card`, since each card (context, concept, requirement) has its own component)*
- [x] The thirteen context icons from [evaluation/32](../evaluation/32-visual-language-and-diagrams.md#suggested-icons-for-the-contexts) as SVG components, drawn to one stroke style (Lucide as a starting point, custom where needed). *(from Lucide (ISC license kept in `src/assets/icons/`), one stroke style)*

## Motion and accessibility helpers
- [x] CSS: global `prefers-reduced-motion` handling; animation tokens that collapse to 0 ms.
- [x] `src/lib/a11y/`: focus-trap and roving-tabindex helpers for islands; reduced-motion helper for non-Svelte scripts. *(`motion.ts` (reduced motion, `isInWidget` so global keys don't steal widget keys). Roving tabindex lives in the two tab-like islands, and the help dialog uses native `<dialog>`, so separate helpers weren't needed)*
- [x] Visible focus style that works on every context color. *(ink outline plus a halo, visible on every family surface)*

## Styleguide
- [x] `/dev/styleguide` shows every token, both themes side by side, all base components and icons. *(one theme at a time (press `T`) rather than side by side)*
- [x] Playwright + axe run against the styleguide in both themes (contrast, roles, focus). *(`tests/e2e/a11y.spec.ts`, when the build includes dev routes (`DEV_ROUTES=1 pnpm build`); skipped otherwise)*

---

## Done when
- The styleguide covers every token and component, axe reports no violations, and the deck prototype from 04 has been restyled with the tokens without hacks.

## Notes
- If branding constraints arrive later, only the token values should change, not components. Keep raw hex values out of components.
- Contexts are never drawn as zones on the harbor map ([evaluation/32](../evaluation/32-visual-language-and-diagrams.md#visual-principles), principle 4); the design system should make "lens around the scene" the easy default.

# HarborWatch: Implementation Plan (rough)

This folder turns the [evaluation](../evaluation/README.md) into steps we can build in order. Each step is a rough outline, not a spec: refine its task list when you start it, tick the boxes as you go, and record decisions in the step file (and in [evaluation/33](../evaluation/33-risks-and-open-questions.md) when they close an open decision).

**What we are building:** one static web app with a scrollytelling story (`/story`), a slide deck with a presenter view (`/deck`), reference pages (`/glossary`, `/contexts`, `/cheat-sheet`) and a separate Event Storming page (`/event-storming`). All of them draw on one content source ([evaluation/02](../evaluation/02-presentation-formats.md)).

---

## Tech stack

Versions are the latest on the npm registry as of **2026-12-09**. Re-check with `pnpm outdated` when starting step 01.

| Layer | Choice | Version | Why |
|---|---|---|---|
| Runtime | Node.js (LTS "Lithium") via mise | 26.x | Astro 7.4 needs Node ≥ 22.23; 26 is the current LTS |
| Package manager | pnpm via mise | 12.28 | Fast, strict, good lockfile; Astro supports it first-class |
| Framework | **Astro** | 7.4.14 | Content collections, islands, static output ([evaluation/02](../evaluation/02-presentation-formats.md#fit-with-astro)) |
| Bundler | Vite 8 (Rolldown), bundled with Astro | — | Comes with Astro 7: don't install it separately |
| Content | `@astrojs/mdx` + content collections (`src/content.config.ts`, zod 4 via `astro/zod`) | 8.1.6 | One typed content source for deck, story and reference pages |
| Markdown | Sätteri (Astro 7 default processor) | built in | GFM, smartypants and heading IDs built in; fall back to unified only if we need remark/rehype plugins |
| Islands UI | **Svelte 5** (runes) via `@astrojs/svelte` | 5.60 / 9.1.6 | Small bundles, built-in transitions (`crossfade`, `flip`, `prefersReducedMotion`) that suit the God Vessel and the lens switcher |
| Styling | **Tailwind CSS 4** (`@tailwindcss/vite`, CSS-first `@theme` tokens) + scoped `<style>` for diagrams | 4.3.5 | Design tokens for context families and sticky notes in one CSS file |
| Fonts | Astro Fonts API (stable since Astro 6) | built in | Fonts downloaded at build time, so the app runs offline |
| Icons | Astro SVG components (custom context icons) + Lucide as the source set | — | No runtime icon library; check `astro-icon` 1.2 against Astro 7 before using it |
| Type checking | TypeScript **6.0.x** (pinned) + `@astrojs/check` | 6.0.3 / 0.9.12 | TS 7 is out, but `@astrojs/check`, `@astrojs/svelte` and `typescript-eslint` still require ≤ 6.0 |
| Unit tests | Vitest (with `getViteConfig`) | 5.1.2 | Domain state machines, step engine, content integrity |
| E2E / a11y / PDF | Playwright + `@axe-core/playwright` | 1.65.2 / 4.14.1 | Route tests, accessibility, projector screenshots, deck and cheat-sheet PDF export |
| Lint / format | ESLint 10 (flat config) + `typescript-eslint` + `eslint-plugin-astro` + `eslint-plugin-svelte`; Prettier 3 + astro, svelte and tailwind plugins | 10.16 / 8.75 / 3.2 / 3.24; 3.10 | The most widely supported combination for `.astro` and `.svelte` files |
| CI / hosting | GitHub Actions + GitHub Pages (the repo is on GitHub), plus an offline laptop build | — | Open decision #8; see step 17 |

**Candidates that the spikes decide on (not installed up front):**

| Package | Version | Decided in | Use if… |
|---|---|---|---|
| `reveal.js` | 6.0.2 | [04](04-spike-slide-engine.md) | It beats a small custom deck on presenter view and PDF export |
| `scrollama` | 3.2.0 | [05](05-spike-step-engine-and-god-vessel.md) | A custom IntersectionObserver step engine turns out fiddly |
| `gsap` (+ Flip, ScrollTrigger) | 3.15.1 | [05](05-spike-step-engine-and-god-vessel.md) | Svelte transitions and the Web Animations API aren't enough for the choreography. GSAP has been free to use since 2025; re-check the license at install |
| `nanostores` | 1.5.5 | [11](11-interactive-islands.md) | State has to be shared with non-Svelte scripts (Svelte islands can share `.svelte.ts` rune modules) |

**Deliberately not used:** React (heavier than we need), Slidev (rejected in the evaluation: a second app), `@astrojs/db` (removed in Astro 7, and we have no backend), `<ClientRouter />` at first (native cross-document view transitions are enough; see 03), Mermaid for final diagrams (hand-built SVG instead), real map tiles, analytics or tracking scripts, any CMS.

---

## Steps

| # | Step | Milestone | Needed for the live session? |
|---|---|---|---|
| 01 | [Set up Astro and tooling](01-setup-astro.md) | M0 Foundation | Yes |
| 02 | [Project structure and conventions](02-project-structure.md) | M0 Foundation | Yes |
| 03 | [Integrations and dependencies](03-integrations-and-dependencies.md) | M0 Foundation | Yes |
| 04 | [Spike: slide engine](04-spike-slide-engine.md) | M1 De-risk | Yes |
| 05 | [Spike: step engine and the God Vessel](05-spike-step-engine-and-god-vessel.md) | M1 De-risk | Yes |
| 06 | [Spike: warning lifecycle game](06-spike-lifecycle-game.md) | M1 De-risk | Yes |
| 07 | [Design system](07-design-system.md) | M2 Building blocks | Yes |
| 08 | [Content model](08-content-model.md) | M2 Building blocks | Yes |
| 09 | [Diagram and sticky-note kit](09-diagram-and-sticky-kit.md) | M2 Building blocks | Yes |
| 10 | [App shell and landing page](10-app-shell-and-landing.md) | M3 Session MVP | Yes |
| 11 | [Interactive islands](11-interactive-islands.md) | M3 Session MVP | Yes (most of them) |
| 12 | [Deck and presenter view](12-deck.md) | M3 Session MVP | **Yes, the core** |
| 13 | [Story](13-story.md) | M3 (prologue, lens switcher) / M4 (the rest) | Prologue and lens switcher only |
| 14 | [Reference pages](14-reference-pages.md) | M4 After the session | No |
| 15 | [Event Storming page](15-event-storming-page.md) | M4 After the session | No (one pointer slide) |
| 16 | [Quality, accessibility and projector checks](16-quality-accessibility-projector.md) | M5 Hardening | Yes |
| 17 | [Build, deploy and offline use](17-build-deploy-offline.md) | M5 Hardening | Yes |
| 18 | [Stretch features](18-stretch-features.md) | Stretch | No |

**Critical path to the live session:** 01 → 02 → 03 → 04 + 05 + 06 → 07 → 08 → 09 → 10 → 11 (lens switcher, same-word explorer, "Who owns this?", lifecycle game, event rail) → 12 → 13 (prologue and lens switcher) → 16 → 17. Steps 14 and 15 can run in parallel with 12 once 08 and 09 are done.

Steps 04–06 come before the design system on purpose: they prove the risky parts with rough styling, and their results shape the components.

---

## Open decisions and where they block

From [evaluation/33](../evaluation/33-risks-and-open-questions.md#still-open):

| # | Decision | Needed by step |
|---|---|---|
| 6 | Setting and audience size (room, remote, hybrid) | 07 (type scale), 12 (presenter view), 16 (projector test) |
| 7 | Any code-like notation? (recommendation: none) | 08, 09 |
| 8 | Hosting and sharing | 17 (and `base` path in 01 if GitHub Pages project site) |
| 9 | Branding and visual style | 07 |
| 10 | Slide engine | 04 |
| 11 | Freeze cast identifiers and times | 08 |
| 12 | Hands-on Event Storming workshop later? | 15 (only affects the closing section) |

---

## Definition of done (every step)

- `pnpm verify` passes: `astro check`, lint, unit tests, build, and the e2e tests that exist so far.
- New interactive pieces work by keyboard alone and have a reduced-motion version.
- New visuals have a text alternative and never rely on color alone.
- No identifier, name or definition is typed by hand in a page if it exists in the content collections (see 08).
- The step file is updated: boxes ticked, decisions written down, follow-ups noted.

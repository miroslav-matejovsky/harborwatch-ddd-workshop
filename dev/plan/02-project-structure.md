# 02: Project Structure and Conventions

**Goal:** agree on where everything lives before code piles up, following current Astro conventions: thin pages, zero-JS `.astro` components by default, islands only where they earn it, and framework-free logic in plain TypeScript.

**Depends on:** 01 · **Milestone:** M0 Foundation

---

## Target layout

```
harborwatch/
├── dev/                         # evaluation, plan, business doc (not built)
├── public/                      # served as-is: favicon, robots.txt, social image
├── scripts/                     # node scripts: PDF export, content checks
├── tests/
│   └── e2e/                     # Playwright specs, one per route + shared fixtures
├── src/
│   ├── content.config.ts        # all collections + zod schemas (astro/zod)
│   ├── content/                 # the single content source (see 08)
│   │   ├── data/                #   YAML: contexts, cast, events, glossary, quiz, hotspots…
│   │   ├── concepts/            #   MDX: one module per DDD concept (10–19)
│   │   ├── deck/                #   MDX: one file per deck section, slides inside
│   │   ├── story/               #   MDX: one file per act, steps inside
│   │   └── event-storming/      #   MDX/YAML: board steps and page text
│   ├── pages/                   # routing only; thin files
│   │   ├── index.astro
│   │   ├── story.astro
│   │   ├── deck/index.astro
│   │   ├── deck/presenter.astro
│   │   ├── glossary.astro
│   │   ├── contexts/index.astro
│   │   ├── event-storming.astro
│   │   ├── cheat-sheet.astro
│   │   └── 404.astro
│   ├── layouts/                 # BaseLayout, ReferenceLayout, DeckLayout, StoryLayout, PrintLayout
│   ├── components/
│   │   ├── ui/                  # Astro: Button, Badge, Card, ContextChip, IdentifierTag, Callout…
│   │   ├── diagrams/            # Astro/SVG: static diagrams from the inventory (32)
│   │   ├── stickies/            # sticky-note components (Event Storming vocabulary)
│   │   ├── harbor/              # the stylized Port Vellmar scene and Northern Star
│   │   ├── deck/                # Slide, Notes, Fragment, slide layouts
│   │   ├── story/               # StickyScene, Step, EventRail
│   │   └── islands/             # Svelte: the only hydrated components
│   ├── lib/                     # plain TypeScript, no framework imports, unit-tested
│   │   ├── domain/              #   NavigationWarning, Incident, ValidityPeriod state/rules
│   │   ├── steps/               #   scroll step engine + stepper mode
│   │   ├── deck/                #   navigation, presenter sync (BroadcastChannel)
│   │   ├── content/             #   query helpers, cross-link URL builders
│   │   └── a11y/                #   reduced-motion and focus helpers
│   ├── styles/                  # global.css (Tailwind + @theme tokens), print.css
│   ├── assets/                  # processed by Astro: images, SVG icons as components
│   └── integrations/            # tiny local Astro integrations (e.g. dev-only routes)
├── astro.config.ts
├── tsconfig.json
├── eslint.config.js
├── vitest.config.ts
├── playwright.config.ts
└── mise.toml
```

---

## Conventions

### Pages
- Pages only fetch content and compose layouts and components. No business rules, no large markup.
- One route per mode, as in [evaluation/02](../evaluation/02-presentation-formats.md#option-c-hybrid-in-one-web-app-recommended). Deep links use hash fragments (`/deck#bounded-contexts-3`, `/story#act-3-ack`).

### Components
- `.astro` by default: they ship no JavaScript.
- Svelte only in `components/islands/`, and only for pieces that show **change** (evaluation principle 6). Each island gets serializable props from Astro and fetches nothing.
- Hydration: `client:visible` by default; `client:load` only for what must work on the first keypress (deck-critical islands). Avoid `client:only` unless a library needs `window` at import time.
- Diagram components accept data props and render accessible SVG (`role="img"`, `<title>`, `<desc>`).

### Logic
- Rules that can be wrong live in `src/lib/` as plain TypeScript with Vitest tests next to them (`*.test.ts`). The lifecycle game, validity-period builder and step engine are thin UIs over these modules.

### Content
- Everything a PO reads comes from `src/content/` (see 08). Pages and components never hard-code identifiers like `NW-5531`; they render them from the cast data.

### Styles
- Design tokens live once in `src/styles/global.css` via Tailwind 4 `@theme`. Components use Tailwind utilities for layout and scoped `<style>` for detailed SVG and animation styling.
- `print.css` covers the deck PDF and the cheat sheet.

### Naming
- Components: `PascalCase.astro` / `PascalCase.svelte`.
- Routes, content ids and anchors: kebab-case. Cast ids mirror the identifiers in lowercase (`t-204`, `nw-5531`, `inc-0042`).
- Event and command names keep their PascalCase business names (`NavigationWarningRaised`).

### Dev-only routes
- `/dev/styleguide` and `/dev/playground/*` are for building components in isolation (no Storybook). A small local integration in `src/integrations/` injects them only when the command is `dev`, so they never reach the production build.

### Assets
- `src/assets/` for anything Astro should process (images, SVG icons imported as components). `public/` only for files that must keep their exact URL.

---

## Tasks
- [x] Create the folder skeleton with a `.gitkeep` or a README line where useful.
- [x] Stub every route with a heading so navigation can be tested from day one. *(every route is now real)*
- [x] Add the dev-only routes integration with a placeholder styleguide page. *(`src/integrations/dev-routes.ts`: `/dev/styleguide` and `/dev/playground/*`, in dev or with `DEV_ROUTES=1`)*
- [x] Write the conventions above into the root README (short version) or a `CONTRIBUTING.md`. *(`CONTRIBUTING.md`)*
- [x] Add an ESLint rule or simple test that fails if a Svelte file appears outside `components/islands/` (optional, cheap guard). *(test in `tests/unit/integrity.test.ts`)*

## Done when
- The skeleton is committed, all routes respond, `/dev/styleguide` exists in dev and is absent from `dist/`.

## Decisions to record
- Hash fragments vs. path segments for deck slides and story steps (recommendation: hash fragments; one HTML page per mode keeps the static build simple and works offline).

**Decided (2026-12-09):** hash fragments. `/deck/#slide-id/2` (slide and fragment) and `/story/#step-id`; links use `history.replaceState`, so stepping doesn't flood the back button. Reference pages use plain element ids (`/glossary/#status`, `/contexts/#vessel-tracking`, `/event-storming/#hotspot-7`).

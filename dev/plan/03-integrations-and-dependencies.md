# 03: Integrations and Dependencies

**Goal:** add the frameworks and integrations beyond Astro itself, each with a stated reason, and prove they work together in one sample page.

**Depends on:** 01, 02 · **Milestone:** M0 Foundation

---

## What gets added now

| Need | Package / feature | How |
|---|---|---|
| Interactive islands | `@astrojs/svelte` + `svelte` 5 | `pnpm astro add svelte` |
| Content with components | `@astrojs/mdx` | `pnpm astro add mdx` |
| Styling and tokens | `tailwindcss` 4 + `@tailwindcss/vite` | `pnpm astro add tailwind` (sets up the Vite plugin and `global.css`) |
| Prose styling on reference pages | `@tailwindcss/typography` (optional) | `@plugin` in `global.css` |
| Fonts | Astro Fonts API (built in, stable) | `fonts` in `astro.config.ts`; fonts are downloaded at build time |
| Icons | Astro SVG components | Import `.svg` files from `src/assets/icons/` as components |
| Lint/format for Svelte and Tailwind | `eslint-plugin-svelte`, `prettier-plugin-svelte`, `prettier-plugin-tailwindcss` | Extend the step 01 configs |

## Why Svelte 5 for the islands

The evaluation leaves the island framework open ("one lightweight UI framework"). Svelte 5 fits this project best:
- Its built-in `crossfade` and `animate:flip` cover the God Vessel breaking apart and the lens switcher without an animation library.
- `prefersReducedMotion` (from `svelte/motion`) makes the reduced-motion fallback a one-liner.
- Small runtime per island, which matters for a page that must run offline from a laptop.
- Runes in `.svelte.ts` modules let several islands on one page share state (the story's sticky scene and its event rail) without a store library.

Preact is the fallback if the team strongly prefers JSX. React is not needed. Use one island framework only.

## Markdown pipeline

- Keep Astro 7's default **Sätteri** processor. It already does GFM, smart quotes and heading IDs.
- Only switch to `unified()` from `@astrojs/markdown-remark` if a remark/rehype plugin becomes necessary. Check how `@astrojs/mdx` 8 behaves with that switch before relying on it.
- No syntax highlighting package: the presentation shows no code (open decision #7, recommendation "none").

## Page transitions

- Use native cross-document view transitions (`@view-transition { navigation: auto; }` in CSS) as a progressive enhancement between routes.
- Don't add `<ClientRouter />` for now. It turns the site into a SPA-style router, and then the deck's keyboard handlers, the step engine and island state all need re-initialization on navigation. Revisit only if transitions between modes feel too abrupt.

## Fonts (placeholder until branding, decision #9)

- One highly legible variable sans for everything on screen, good at projector distance (candidates: Atkinson Hyperlegible Next, Inter).
- One monospace for identifiers (`T-204`, `NW-5531`) so they read as labels (candidates: JetBrains Mono, IBM Plex Mono).
- Provider: local files or the Fontsource provider; either way no runtime requests to a font CDN.

## Not added yet (decided by spikes)

`reveal.js` (04), `scrollama` and `gsap` (05), `nanostores` (11). See the [README](README.md#tech-stack).

---

## Tasks
- [x] Run the `astro add` commands and review every config change they make.
- [x] Set up `global.css` with `@import "tailwindcss";` and an empty `@theme` block (tokens come in 07). *(tokens filled in 07)*
- [x] Configure two placeholder fonts through the Fonts API and use them in `BaseLayout`. *(self-hosted from `@fontsource-variable` through the Fonts API)*
- [x] Add the CSS view-transition rule and a `prefers-reduced-motion` override that disables it.
- [x] Extend ESLint and Prettier for Svelte and Tailwind.
- [ ] Build `/dev/playground/stack`: an MDX page that uses Tailwind classes, an SVG icon component and a small Svelte counter island with a transition. *(not built: `/dev/playground/islands` and `/dev/styleguide` exercise the same stack with the real components, and the deck and story cover MDX)*
- [x] Write a Playwright test that the island hydrates and the transition is skipped under reduced motion. *(`tests/e2e/a11y.spec.ts` runs the God Vessel under reduced motion; other e2e tests wait for hydration)*
- [x] Check bundle output: the island's JS appears only on the playground page, and other routes ship no JS. *(island JS loads only on pages that use islands; other pages ship only small page scripts (theme, help dialog, glossary filter))*

## Done when
- The playground page works in dev and in `pnpm preview`, and `pnpm verify` is green.
- The production build still contains only static files.

## Dependency policy
- The lockfile is the source of truth; upgrade in small batches with `pnpm outdated` (monthly, and right before the session freeze).
- Optional: Renovate with grouped minor updates.
- Pause upgrades in the week before the session.

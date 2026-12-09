# HarborWatch: Domain-Driven Design for Product Owners

A static web app that teaches Domain-Driven Design to Product Owners through one fictional harbor-monitoring
product, **HarborWatch**, and one scenario: at 09:14, _Northern Star_ enters a temporarily restricted area in Port
Vellmar.

Every page draws on one content source in `src/content/`:

| Route             | What it is                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `/story`          | Scrollytelling walk through the scenario (about 10 minutes). Press <kbd>S</kbd> for stepper mode.        |
| `/deck`           | The 60-minute presenter-led deck. `?variant=90` gives the extended version, `?print=1` the print layout. |
| `/deck/presenter` | Presenter view: current and next slide, notes, timer, pace and a parking lot. Synced with `/deck`.       |
| `/glossary`       | Terms per context, the domain events and the DDD concepts in plain words. Filterable.                    |
| `/contexts`       | The bounded contexts, the lens switcher, the candidate context map and the subdomains.                   |
| `/event-storming` | The scenario as an Event Storming board that builds up step by step, plus the hot spots.                 |
| `/cheat-sheet`    | One printable A4 page.                                                                                   |
| `/faq`            | Questions Product Owners ask.                                                                            |

HarborWatch, Port Vellmar, _Northern Star_ and every identifier in the app are invented for teaching.

## Getting started

The toolchain is pinned in `mise.toml` (Node 26, pnpm 12).

```sh
mise install
pnpm install
pnpm dev            # http://localhost:4321/harborwatch-ddd-workshop/
```

The first time on a new machine, install the Playwright browser and its system libraries:

```sh
pnpm exec playwright install chromium
sudo pnpm exec playwright install-deps chromium   # Linux only
```

## Scripts

| Command                       | Does                                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                    | Dev server. The styleguide and the island playground are under `/dev/`; set `DEV_ROUTES=1` to include them in a build.                                          |
| `pnpm build` / `pnpm preview` | Static build into `dist/`, and serve it locally.                                                                                                                |
| `pnpm check`                  | `astro check` and `svelte-check`.                                                                                                                               |
| `pnpm lint` / `pnpm format`   | ESLint, Prettier.                                                                                                                                               |
| `pnpm test`                   | Unit tests (domain rules, deck and story engines, content integrity and content lint).                                                                          |
| `pnpm test:e2e`               | Playwright: every route, axe in both themes, deck keys and presenter sync, story, hash links, offline. Needs a build. `ALL_BROWSERS=1` adds Firefox and WebKit. |
| `pnpm verify`                 | All of the above in order. CI runs this.                                                                                                                        |
| `pnpm deck:pdf`               | Deck PDF into `exports/` (one slide per page). `deck:pdf:notes` adds the speaker notes. Needs a build.                                                          |
| `pnpm cheatsheet:pdf`         | Cheat-sheet PDF into `exports/`. Needs a build.                                                                                                                 |

## Presenting

1. `pnpm build && pnpm preview` on the presenting laptop. Everything is self-hosted, so it works without a network.
   Always serve it over `http://localhost`: opening `dist/index.html` from disk breaks module scripts and the
   presenter sync.
2. Open `/deck` on the projector and press <kbd>P</kbd> to open the presenter view on your own screen.
3. <kbd>T</kbd> switches to the high-contrast projector theme, <kbd>O</kbd> opens the overview (backup slides are at the
   end), <kbd>B</kbd> blanks the screen, <kbd>?</kbd> lists every shortcut. Clickers (PageUp/PageDown) work.
4. Keep `exports/deck.pdf` on the laptop as the last-resort fallback.

## Deploy

`.github/workflows/ci.yml` runs `pnpm verify` on every pull request. On a push to `main` it also exports the PDFs (as
a build artifact) and deploys to GitHub Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**. The
Pages URL and base path come from the repository settings; locally they default to `/harborwatch-ddd-workshop` (see
`astro.config.ts`, overridable with `SITE` and `BASE`).

## Project layout

```
src/content/        One content source: data/*.yaml (contexts, glossary, events, cast, …), story/, deck/,
                    concepts/, event-storming/ (MDX). Schemas in src/content.config.ts.
src/components/     ui/, content/ (inline terms, ids, events), diagrams/, stickies/, harbor/, deck/, story/,
                    event-storming/, islands/ (Svelte) and interactive/ (their Astro wrappers).
src/lib/            domain/ (warning, incident and lifecycle-game rules), deck/, story/, steps/, content/ (data and
                    link builders), a11y/.
src/pages/          One file per route.
tests/unit, tests/e2e
dev/evaluation, dev/plan   The analysis and the implementation plan this app was built from.
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the conventions.

## Known issues

- `pnpm install` warns that `eslint-plugin-jsx-a11y` (pulled in by `eslint-plugin-astro`) doesn't list ESLint 10 as a
  peer. It works; the warning goes away when the plugin catches up.
- `/deck` with JavaScript off shows every slide as one long document instead of a slideshow, by design.

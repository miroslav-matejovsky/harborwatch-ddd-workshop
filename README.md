# HarborWatch: Product Discovery & Modeling for Product Owners

A static workshop portal that teaches Product Owners three complementary approaches -- **Event Storming**, **Use-Case 2.0**, and **Domain-Driven Design (DDD)** -- through one fictional harbor-monitoring product, **HarborWatch**, and one shared scenario: at 09:14, _Northern Star_ enters a temporarily restricted area in Port Vellmar.

Every page draws on one validated content source in `src/content/`:

| Route                            | What it is                                                                                               |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/`                              | Portal overview introducing the 09:14 scenario, all three approaches, and how they compare and connect.  |
| `/event-storming`                | Event Storming overview, sticky-note legend, outputs for POs, and 60-minute session agenda.              |
| `/event-storming/story`          | Scrollytelling walk (~10 minutes) synced to the sticky board. Press <kbd>S</kbd> for stepper mode.       |
| `/event-storming/deck`           | 60-minute presenter-led Event Storming deck (`?variant=90` adds extended slides, `?print=1` prints).     |
| `/event-storming/deck/presenter` | Event Storming presenter view: notes, timer, pace, and parking lot, synced to `/event-storming/deck`.    |
| `/event-storming/board`          | Interactive 6-step neutral board + disruptions + 19 hot spots + optional Step 7 DDD lens toggle.         |
| `/use-case-2`                    | Use-Case 2.0 overview: 6 principles, the hub, terminology bridge, fit matrix, and 60-minute agenda.      |
| `/use-case-2/story`              | Scrollytelling walk (~10 minutes) synced to a progressive scene. Press <kbd>S</kbd> for stepper mode.    |
| `/use-case-2/deck`               | 60-minute presenter-led Use-Case 2.0 deck (`?variant=90` adds extended slides, `?print=1` prints).       |
| `/use-case-2/deck/presenter`     | Use-Case 2.0 presenter view: notes, timer, pace, and parking lot, synced to `/use-case-2/deck`.          |
| `/use-case-2/explorer`           | Interactive Big-Picture Map, `UC-3` Flow & Slice Tracer, Scrum/Kanban Delivery View, and ES/DDD lenses.  |
| `/use-case-2/cheat-sheet`        | One printable A4 page for Use-Case 2.0.                                                                  |
| `/ddd`                           | Domain-Driven Design overview, ways in, and 60-minute session agenda.                                    |
| `/ddd/story`                     | Scrollytelling walk (~10 minutes) through one vessel across eleven contexts. Press <kbd>S</kbd> to step. |
| `/ddd/deck`                      | 60-minute presenter-led DDD deck (`?variant=90` adds extended slides, `?print=1` prints).                |
| `/ddd/deck/presenter`            | DDD presenter view: current and next slide, notes, timer, pace, and parking lot, synced to `/ddd/deck`.  |
| `/ddd/glossary`                  | Terms per context, domain events, and DDD concepts in plain words. Filterable.                           |
| `/ddd/contexts`                  | Bounded contexts, lens switcher, candidate context map, subdomains, and aggregates.                      |
| `/ddd/cheat-sheet`               | One printable A4 page for DDD.                                                                           |
| `/ddd/faq`                       | Questions Product Owners ask about DDD.                                                                  |

HarborWatch, Port Vellmar, _Northern Star_ and every identifier in the app are invented for teaching.

## Getting started

The toolchain and dev tasks are configured in `.mise/config.toml` (Node 26, pnpm 12).

```sh
mise install
mise run setup              # installs pnpm deps, Playwright Chromium, and runs mise run doctor
mise run dev                # http://localhost:4321/harborwatch/
```

On Linux, install Playwright Chromium system libraries once on a new machine:

```sh
mise run setup --with-deps
```

Run `mise run doctor` to verify the toolchain and Chromium shared libraries, and `mise run all` to run formatting checks and the full verification suite.

## Scripts

| Command                       | Does                                                                                                                                                             |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                    | Dev server. The styleguide and island playground are under `/dev/`; set `DEV_ROUTES=1` to include them in a build.                                               |
| `pnpm build` / `pnpm preview` | Static build into `dist/`, and serve it locally.                                                                                                                 |
| `pnpm check`                  | `astro check` and `svelte-check`.                                                                                                                                |
| `pnpm lint` / `pnpm format`   | ESLint, Prettier.                                                                                                                                                |
| `pnpm test`                   | Unit tests (domain rules, approaches, deck and story engines, content integrity, and content lint).                                                              |
| `pnpm test:e2e`               | Playwright: every route, axe in both themes, deck keys and isolated presenter sync, stories, hash links, offline. Needs a build. `ALL_BROWSERS=1` adds browsers. |
| `pnpm verify`                 | All of the above in order. CI runs this.                                                                                                                         |
| `pnpm deck:pdf`               | DDD deck PDF into `exports/ddd-deck.pdf`. `pnpm deck:pdf:notes` adds speaker notes. Needs a build.                                                               |
| `pnpm deck:es:pdf`            | Event Storming deck PDF into `exports/event-storming-deck.pdf`. `pnpm deck:es:pdf:notes` adds speaker notes. Needs a build.                                      |
| `pnpm deck:uc:pdf`            | Use-Case 2.0 deck PDF into `exports/use-case-2-deck.pdf`. `pnpm deck:uc:pdf:notes` adds speaker notes. Needs a build.                                            |
| `pnpm cheatsheet:pdf`         | DDD cheat-sheet PDF into `exports/ddd-cheat-sheet.pdf`. Needs a build.                                                                                           |
| `pnpm cheatsheet:uc:pdf`      | Use-Case 2.0 cheat-sheet PDF into `exports/use-case-2-cheat-sheet.pdf`. Needs a build.                                                                           |

## Presenting

1. `pnpm build && pnpm preview` on the presenting laptop. Everything is self-hosted, so it works without a network.
   Always serve it over `http://localhost`: opening `dist/index.html` from disk breaks module scripts and presenter sync.
2. Open `/event-storming/deck`, `/use-case-2/deck`, or `/ddd/deck` on the projector and press <kbd>P</kbd> to open its presenter view on your own screen. Each deck uses its own BroadcastChannel and local storage keys so all three can be open at once without cross-talk.
3. <kbd>T</kbd> switches to the high-contrast projector theme, <kbd>O</kbd> opens the overview (backup slides are at the
   end), <kbd>B</kbd> blanks the screen, <kbd>?</kbd> lists every shortcut. Clickers (PageUp/PageDown) work.
4. Keep `exports/ddd-deck.pdf`, `exports/event-storming-deck.pdf`, and `exports/use-case-2-deck.pdf` on the laptop as last-resort fallbacks.

## Deploy

`.github/workflows/github-pages.yml` builds and deploys the site to GitHub Pages on every push to `main` (or via
manual dispatch). One-time setup: **Settings -> Pages -> Source: GitHub Actions**. The Pages URL and base path come from
the repository settings; locally they default to `/harborwatch` (see `astro.config.ts`, overridable with
`SITE` and `BASE`).

## Project layout

```text
src/content/
  shared/data/        Shared HarborWatch scenario YAML (cast, roles, scenario, requirements, events, commands, policies).
  ddd/                DDD YAML (data/), concepts/, story/, deck/ (MDX).
  event-storming/     Event Storming YAML (data/), steps/, story/, deck/ (MDX).
  use-case-2/         Use-Case 2.0 YAML (data/), story/, deck/ (MDX).
src/components/       ui/, content/, diagrams/, stickies/, harbor/, deck/, story/, event-storming/, use-case-2/,
                      islands/ (Svelte), and interactive/ (Astro wrappers).
src/lib/              approaches.ts, domain/, deck/, story/, event-storming/, use-case-2/, steps/, content/ (data & link builders), a11y/.
src/pages/            Portal root (/), /event-storming/*, /use-case-2/*, /ddd/*, and /404.
tests/unit, tests/e2e
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [src/content/README.md](src/content/README.md) for conventions.

## Known issues

- `pnpm install` warns that `eslint-plugin-jsx-a11y` (pulled in by `eslint-plugin-astro`) doesn't list ESLint 10 as a
  peer. It works; the warning goes away when the plugin catches up.
- `/ddd/deck`, `/event-storming/deck`, and `/use-case-2/deck` with JavaScript off show every slide as one long document instead of a slideshow, by design.

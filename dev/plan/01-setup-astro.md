# 01: Set Up Astro and Tooling

**Goal:** an empty but solid Astro 7 project at the repo root that builds, type-checks, lints, formats and runs both test suites.

**Depends on:** nothing · **Milestone:** M0 Foundation

---

## Tasks

### Runtime and package manager
- [ ] Pin Node in `mise.toml` to the LTS line (`node = "26"`) instead of `latest`, so a new Node "Current" release can't break the build.
- [ ] Add `pnpm = "12"` to `mise.toml` and set `"packageManager": "pnpm@12.x"` in `package.json`.
- [ ] Optionally add mise tasks (`dev`, `build`, `verify`) that wrap the pnpm scripts.

### Scaffold
- [ ] Scaffold with `pnpm create astro@latest` using the **minimal** template, TypeScript, no git init. Scaffold into a temp folder and move the files to the root, because the root already holds `dev/`, `LICENSE` and `mise.toml`.
- [ ] Single app at the repo root; no monorepo. `dev/` stays documentation and is not part of the build.
- [ ] `package.json`: `"type": "module"`, `engines.node` `>=22.23`, `private: true`.
- [ ] `astro.config.ts` (TypeScript config): `output: 'static'` (the default), `site` placeholder, a `trailingSlash` policy chosen with the hosting decision (see 17), and `base` left empty until hosting is decided.
- [ ] `tsconfig.json`: extend `astro/tsconfigs/strictest`; `include: [".astro/types.d.ts", "**/*"]`, `exclude: ["dist"]`; one path alias `@/*` → `src/*`.
- [ ] Pin `typescript` to `~6.0.3`. TypeScript 7 is released, but `@astrojs/check`, `@astrojs/svelte` and `typescript-eslint` still accept ≤ 6.0. Revisit when they move.

### Quality tooling
- [ ] Prettier 3 with `prettier-plugin-astro`, `prettier-plugin-svelte` and (after step 03) `prettier-plugin-tailwindcss`.
- [ ] ESLint 10 flat config (`eslint.config.js`): `@eslint/js`, `typescript-eslint`, `eslint-plugin-astro` (including its `jsx-a11y` rules), `eslint-plugin-svelte` (after step 03).
- [ ] `.editorconfig` (2 spaces, LF), matching the existing VS Code settings.
- [ ] `.vscode/extensions.json`: Astro, Svelte, Tailwind CSS IntelliSense, ESLint, Prettier.
- [ ] `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.env*`.
- [ ] Approve the dependency build scripts pnpm asks about (for example `sharp`) with `pnpm approve-builds`, and commit the resulting allowlist.

### Tests
- [ ] Vitest: `vitest.config.ts` using `getViteConfig()` from `astro/config`, node environment (Astro components can't render in jsdom/happy-dom since Astro 6). One smoke test.
- [ ] Playwright: `playwright.config.ts` with `webServer: pnpm preview`, `baseURL` `http://localhost:4321`, a Chromium project at 1280×720. More browsers and viewports come in step 16. One smoke test that loads `/`.

### Scripts
| Script | Command |
|---|---|
| `dev` | `astro dev` |
| `build` | `astro build` |
| `preview` | `astro preview` |
| `check` | `astro check` |
| `lint` / `format` | `eslint .` / `prettier --write .` |
| `test` | `vitest run` |
| `test:e2e` | `playwright test` |
| `verify` | `check` + `lint` + `test` + `build` + `test:e2e` |

### CI skeleton
- [ ] GitHub Actions workflow on push and PR: set up mise (`jdx/mise-action`), `pnpm install --frozen-lockfile`, `pnpm verify`, cache the pnpm store and Playwright browsers. Deployment comes in step 17.

### Docs
- [ ] Root `README.md`: what the project is, prerequisites (mise), how to run, link to `dev/evaluation` and `dev/plan`.

---

## Done when
- `pnpm dev` serves a placeholder page and `pnpm verify` is green locally and in CI.
- A fresh clone works with `mise install && pnpm install && pnpm dev`.

## Notes
- Astro 7 uses the Rust `.astro` compiler, which is stricter than the old one: unclosed tags and invalid HTML are errors now. Good, but expect it when pasting markup.
- `src/fetch.ts` is a reserved filename in Astro 7 (advanced routing). Don't create it by accident.

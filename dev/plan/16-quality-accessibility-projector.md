# 16: Quality, Accessibility and Projector Checks

**Goal:** make sure the app works for everyone in the room and survives the real projector. Tests are written alongside each step; this step fills the gaps and runs the full pass before the session.

**Depends on:** 12, 13 (live parts); 14, 15 for full coverage · **Milestone:** M5 Hardening · **Blocked partly by:** decision #6 (setting)

---

## Automated (Playwright)
- [x] An e2e spec per route: loads, navigation, deep links. *(`tests/e2e/routes.spec.ts` and built-site `#` link verification in `tests/e2e/links.spec.ts`)*
- [x] Deck: keyboard and clicker keys, fragments, hash per slide, variants, presenter sync (two pages in one browser context share a `BroadcastChannel`). *(`tests/e2e/deck.spec.ts`)*
- [x] Story and Event Storming: stepper mode forwards and backwards, hash loads land on the right state. *(`tests/e2e/story.spec.ts` and `tests/e2e/reference.spec.ts`)*
- [x] Islands: each MVP island's main interaction. *(`GodVessel` and `LifecycleGame` in `deck.spec.ts`; `AckDemo` and `SameOrNew` in `story.spec.ts`; `LensSwitcher`, `SameWordExplorer` and `WhoOwnsQuiz` in `reference.spec.ts`)*
- [x] axe-core on every route, in both themes. *(`tests/e2e/a11y.spec.ts`; `/dev/styleguide` also runs when built with `DEV_ROUTES=1`)*
- [x] Reduced motion: `page.emulateMedia({ reducedMotion: 'reduce' })` on story, deck and islands; no animation, nothing lost. *(`a11y.spec.ts` for story/God Vessel, `deck.spec.ts` for deck slides, fragments and islands, `reference.spec.ts` for Event Storming)*
- [x] No JavaScript: story and reference pages still readable. *(`tests/e2e/routes.spec.ts` with `javaScriptEnabled: false`, covering landing, story, deck, glossary, contexts, event-storming, cheat-sheet and faq)*
- [x] Projector screenshots of every slide at 1280×720 and 1920×1080 (`toHaveScreenshot`) to catch overflow and tiny text. *(replaced snapshot baselines with an automated per-slide overflow and viewport-fit check across all 60-, 90-minute and backup slides in `tests/e2e/deck.spec.ts` to avoid brittle cross-OS font diffs; every slide fits its 1600×900 stage with 0px clipping. Still check smallest text from the back row in the room)*
- [ ] Browsers: Chromium, Firefox, WebKit. *(Chromium passes locally; Firefox and WebKit are configured in `playwright.config.ts` and `.github/workflows/ci.yml` (`ALL_BROWSERS=1`), not run locally because their system libraries aren't installed here — CI will be their first run)*
- [x] Offline: block every request that isn't to the local server and check nothing breaks (no fonts, scripts or images from the internet). *(`tests/e2e/routes.spec.ts` asserts no request leaves the local origin)*

## Content checks (Vitest, from 08)
- [x] Integrity: all references resolve; every takeaway, hot spot and quiz item links correctly. *(`tests/unit/integrity.test.ts` + collection `reference()` schemas + `tests/e2e/links.spec.ts`)*
- [x] Jargon policy and pronoun lint. *(`tests/unit/integrity.test.ts`)*
- [x] Fiction check: no real port, vendor or registry names (allowlist-based). *(`tests/unit/integrity.test.ts`)*

## Performance
- [x] JS per route within budget (reference pages ≈ 0 KB beyond islands they embed); `astro build --timings` to watch build time. *(`tests/e2e/budget.spec.ts` measures gzipped transitive JS + inline scripts per route and per island: static pages ~1.4 KiB gz with no Svelte runtime, Event Storming ~3.1 KiB gz, presenter ~4.4 KiB gz, every island well under 30 KiB gz; full static build ~2 s)*
- [ ] Optional: Lighthouse CI on the preview build. *(skipped: optional; axe, offline and JS budget checks cover the core risks)*

## Manual
- [ ] Keyboard-only walkthrough of every route. *(still to do by hand; automated tests cover skip link, deck keys, stepper keys, board controls and islands)*
- [ ] Screen reader smoke test (NVDA on Windows or VoiceOver on macOS) on the landing page, glossary and one island. *(needs a real screen reader)*
- [ ] Projector test in the actual room (or a comparable one): read the smallest slide text from the back row; check colors on the projector, not only on a laptop. *(needs the real room and projector)*
- [ ] Clicker test with the actual device. *(PageUp/PageDown/B/period are handled and tested in Playwright; verify with the real clicker)*
- [ ] Two full rehearsals with timing; adjust notes and cut lines. *(presenter task)*
- [ ] A dry run with one or two friendly POs; collect confusing terms and slides. *(presenter task)*

---

## Done when
- The full automated suite is green in CI on all three browsers, the manual checklist is ticked, and a rehearsal on the real setup landed within time.

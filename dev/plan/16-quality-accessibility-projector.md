# 16: Quality, Accessibility and Projector Checks

**Goal:** make sure the app works for everyone in the room and survives the real projector. Tests are written alongside each step; this step fills the gaps and runs the full pass before the session.

**Depends on:** 12, 13 (live parts); 14, 15 for full coverage · **Milestone:** M5 Hardening · **Blocked partly by:** decision #6 (setting)

---

## Automated (Playwright)
- [ ] An e2e spec per route: loads, navigation, deep links.
- [ ] Deck: keyboard and clicker keys, fragments, hash per slide, variants, presenter sync (two pages in one browser context share a `BroadcastChannel`).
- [ ] Story and Event Storming: stepper mode forwards and backwards, hash loads land on the right state.
- [ ] Islands: each MVP island's main interaction.
- [ ] axe-core on every route, in both themes.
- [ ] Reduced motion: `page.emulateMedia({ reducedMotion: 'reduce' })` on story, deck and islands; no animation, nothing lost.
- [ ] No JavaScript: story and reference pages still readable.
- [ ] Projector screenshots of every slide at 1280×720 and 1920×1080 (`toHaveScreenshot`) to catch overflow and tiny text.
- [ ] Browsers: Chromium, Firefox, WebKit.
- [ ] Offline: block every request that isn't to the local server and check nothing breaks (no fonts, scripts or images from the internet).

## Content checks (Vitest, from 08)
- [ ] Integrity: all references resolve; every takeaway, hot spot and quiz item links correctly.
- [ ] Jargon policy and pronoun lint.
- [ ] Fiction check: no real port, vendor or registry names (allowlist-based).

## Performance
- [ ] JS per route within budget (reference pages ≈ 0 KB beyond islands they embed); `astro build --timings` to watch build time.
- [ ] Optional: Lighthouse CI on the preview build.

## Manual
- [ ] Keyboard-only walkthrough of every route.
- [ ] Screen reader smoke test (NVDA on Windows or VoiceOver on macOS) on the landing page, glossary and one island.
- [ ] Projector test in the actual room (or a comparable one): read the smallest slide text from the back row; check colors on the projector, not only on a laptop.
- [ ] Clicker test with the actual device.
- [ ] Two full rehearsals with timing; adjust notes and cut lines.
- [ ] A dry run with one or two friendly POs; collect confusing terms and slides.

---

## Done when
- The full automated suite is green in CI on all three browsers, the manual checklist is ticked, and a rehearsal on the real setup landed within time.

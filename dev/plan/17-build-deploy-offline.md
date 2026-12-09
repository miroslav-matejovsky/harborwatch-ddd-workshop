# 17: Build, Deploy and Offline Use

**Goal:** one static build that can be hosted for sharing and also run from a laptop without network access (open decision #8; the recommendation is both).

**Depends on:** 01 (CI skeleton); everything before for the release · **Milestone:** M5 Hardening · **Blocked by:** decision #8 (hosting)

---

## Hosting
- [ ] Close decision #8. Default proposal: **GitHub Pages** via GitHub Actions, since the repo is already on GitHub. Alternatives: Netlify, Cloudflare Pages, or an internal static host.
- [ ] If hosted as a GitHub Pages project site, set `site` and `base` (`/harborwatch-ddd-workshop`) in `astro.config.ts`; every internal link already goes through the `BASE_URL`-aware builders from 10. A custom domain removes the need for `base`.
- [ ] Choose and set `trailingSlash` to match the host's behavior.
- [ ] Decide whether the hosted version should be public or access-restricted (internal audience); GitHub Pages on a private repo needs the right plan, otherwise use an internal host.

## CI/CD (GitHub Actions)
- [ ] On PR: `pnpm verify` (check, lint, unit, build, e2e on three browsers).
- [ ] On push to `main`: the same, then deploy `dist/` to the host.
- [ ] Attach the deck PDF and the cheat-sheet PDF as build artifacts (and optionally publish them next to the site).

## Offline laptop
- [ ] The build makes no network requests: fonts are self-hosted by the Fonts API, no CDN scripts, no analytics (checked by the offline test in 16).
- [ ] Run it with `pnpm preview` on the presenting laptop, or zip `dist/` with a one-line static server for machines without the repo.
- [ ] Note: opening `dist/index.html` straight from disk (`file://`) won't work reliably for module scripts and `BroadcastChannel`; always serve it over `http://localhost`.
- [ ] Keep a copy of the deck PDF on the laptop as the last-resort fallback.

## Hardening (optional)
- [ ] Content Security Policy via Astro's stable `security.csp` (hash-based for our scripts and styles). Check it doesn't break islands or the presenter sync before enabling it on the host.

## Release before the session
- [ ] Freeze dependencies one week before; tag the release (`session-YYYY-MM-DD`).
- [ ] Final checklist: the hosted URL works, the offline build runs on the presenting laptop, the PDFs are exported, and the links to share afterwards are ready (deck, `/glossary`, `/contexts`, `/event-storming`, cheat sheet).

---

## Done when
- A push to `main` deploys automatically, the same build runs offline on the presenting laptop, and the release tag exists.

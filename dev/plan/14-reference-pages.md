# 14: Reference Pages

**Goal:** the pages POs come back to after the session: the glossary, the contexts explorer and the printable cheat sheet.

**Depends on:** 08, 09, 10, 11 · **Milestone:** M4 After the session (can run in parallel with 12)

---

## `/glossary`
- [ ] Terms grouped by context, each with an anchor (`/glossary#observation`).
- [ ] The `SameWordExplorer` island at the top for the words with several meanings.
- [ ] The "is not" list ([evaluation/10](../evaluation/10-ubiquitous-language.md)).
- [ ] DDD vocabulary section from the translation table (plain phrase + harbor anchor) ([evaluation/01](../evaluation/01-audience-and-learning-goals.md#translation-table)).
- [ ] Client-side filter box (a few lines of script; the data set is too small to need Pagefind).

## `/contexts`
- [ ] A card per context: what it owns and doesn't own, classification, how it represents *Northern Star*, its family and icon.
- [ ] `LensSwitcher` for exploring the vessel across contexts.
- [ ] Static context map (MVP), with candidate relationships clearly labeled as **hypotheses** (§11, [evaluation/13](../evaluation/13-context-mapping.md)).
- [ ] Subdomain board and the subdomain ↔ context mapping, including the mismatches as a teaching point.
- [ ] Context-map patterns table (cut from the 60-minute session, so it lives here).
- [ ] Decide: one page with anchors (recommended) vs. `/contexts/[id]` pages via `getStaticPaths`.

## `/cheat-sheet`
- [ ] The eight takeaways, the key distinctions (observation/track/vessel, warning/incident, acknowledge/resolve/close) and the PO checklist ([evaluation/31](../evaluation/31-key-takeaways.md), [evaluation/21](../evaluation/21-from-requirement-to-model.md)).
- [ ] Print stylesheet that fits one A4 page; a `pnpm cheatsheet:pdf` script alongside the deck PDF export.

## Optional
- [ ] `/faq` from the FAQ data (the same data feeds the backup slides).

---

## Done when
- All three pages render from content data only, pass axe, print well (the cheat sheet on one A4 page), and every deep link from the deck and story resolves.

# 14: Reference Pages

**Goal:** the pages POs come back to after the session: the glossary, the contexts explorer and the printable cheat sheet.

**Depends on:** 08, 09, 10, 11 · **Milestone:** M4 After the session (can run in parallel with 12)

---

## `/glossary`
- [x] Terms grouped by context, each with an anchor (`/glossary#observation`). *(one alphabetical list with each term's definition per context side by side, instead of one group per context: a term like *observation* would otherwise appear under four contexts and couldn't have one anchor (`/glossary/#observation`))*
- [x] The `SameWordExplorer` island at the top for the words with several meanings.
- [x] The "is not" list ([evaluation/10](../evaluation/10-ubiquitous-language.md)).
- [x] DDD vocabulary section from the translation table (plain phrase + harbor anchor) ([evaluation/01](../evaluation/01-audience-and-learning-goals.md#translation-table)). *("DDD in plain words", plus the ten concept cards (`#concept-<id>`))*
- [x] Client-side filter box (a few lines of script; the data set is too small to need Pagefind). *(`src/lib/filter.ts`, supports `?q=`; also filters the events and concepts)*

## `/contexts`
- [x] A card per context: what it owns and doesn't own, classification, how it represents *Northern Star*, its family and icon. *(grouped by family; anchors are the context ids)*
- [x] `LensSwitcher` for exploring the vessel across contexts. *(plus the `WhoOwnsQuiz` in self-check mode)*
- [x] Static context map (MVP), with candidate relationships clearly labeled as **hypotheses** (§11, [evaluation/13](../evaluation/13-context-mapping.md)). *(labelled "§11 · hypotheses"; relationships added beyond §11 are dashed; a details table is the text alternative)*
- [x] Subdomain board and the subdomain ↔ context mapping, including the mismatches as a teaching point.
- [x] Context-map patterns table (cut from the 60-minute session, so it lives here).
- [x] Decide: one page with anchors (recommended) vs. `/contexts/[id]` pages via `getStaticPaths`. *(**decided: one page with anchors** (`/contexts/#vessel-tracking`). Thirteen short cards read better side by side, and every link target stays on one page for printing and offline use)*

## `/cheat-sheet`
- [x] The eight takeaways, the key distinctions (observation/track/vessel, warning/incident, acknowledge/resolve/close) and the PO checklist ([evaluation/31](../evaluation/31-key-takeaways.md), [evaluation/21](../evaluation/21-from-requirement-to-model.md)).
- [x] Print stylesheet that fits one A4 page; a `pnpm cheatsheet:pdf` script alongside the deck PDF export. *(`pnpm cheatsheet:pdf`; the one-page fit is checked by `tests/e2e/reference.spec.ts`)*

## Optional
- [x] `/faq` from the FAQ data (the same data feeds the backup slides). *(the backup FAQ slides use `FaqAnswer` with the same ids)*

---

## Done when
- All three pages render from content data only, pass axe, print well (the cheat sheet on one A4 page), and every deep link from the deck and story resolves.

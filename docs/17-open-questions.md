# 17 · Open Questions and Decisions Requiring Approval

The canonical list of decisions awaiting the owner. Answered items move
to the relevant ADR with the date.

## Decisions at the Phase 0 checkpoint (all approved 2026-11-30)

| # | Decision | Recommendation | Where |
|---|---|---|---|
| Q1 | Astronomy engine for Naturalis | **Approved 2026-11-30:** astronomy-engine (MIT) behind a facade; Calendrica's original modules (Sirius, star wheel, planets) behind the same facade; CC-derived modules only after licensing is clarified | [ADR-0003](adr/ADR-0003-astronomy-engine.md) |
| Q2 | Repository strategy | **Approved 2026-11-30:** separate `naturalis` repository; no monorepo | [ADR-0001](adr/ADR-0001-repository-strategy.md) |
| Q3 | Sharing Calendrica code | **Approved 2026-11-30:** copy the needed modules once, then own them; no syncing | [ADR-0002](adr/ADR-0002-copy-once-then-own.md) |
| Q4 | Knowledge storage | **Approved 2026-11-30:** YAML files in Git + JSON Schema + build-time indexes | [ADR-0004](adr/ADR-0004-file-based-knowledge-repository.md) |
| Q5 | Site build | **Approved 2026-11-30:** plain HTML + D3, small Node build script generating pages from YAML (no Eleventy) | [ADR-0005](adr/ADR-0005-plain-html-and-build-script.md) |
| Q6 | Claims as first-class entities with separate evidence class and confidence | **Approved 2026-11-30** | [ADR-0006](adr/ADR-0006-claims-first-class.md) |
| Q7 | Asset licensing policy (no NC/ND; CC BY-SA case by case) | **Approved 2026-11-30** | [ADR-0007](adr/ADR-0007-asset-licensing.md) |
| Q8 | MVP scope ("The Wheel, honestly told": 8 festivals, 12 plants, sky) | **Approved 2026-11-30** | [14](14-mvp-definition.md) |
| Q9 | Code license for Naturalis | **Approved 2026-11-30:** all rights reserved for code and original content, no license file; can be loosened later (MIT/Apache, CC BY) but not tightened | — |
| Q10 | Create the GitHub repository `davesbrains/naturalis` and deploy to GitHub Pages | **Approved 2026-11-30:** public repository; Pages enabled once Phase 1 has a site | — |

## Open questions (not blocking Phase 1)

- Domain name and whether Naturalis links from Calendrica's header.
- Which traditions' practitioners could review living-tradition pages.
- Whether to ask Reingold and Dershowitz about Calendrica's own licensing
  (useful for Calendrica too).
- Interface languages beyond English (names already multilingual in data).
- Whether recipes are original, historical transcriptions, or both.
- Weather lore: include as folklore only, with a clear "not a forecast".
- Southern-hemisphere festival rules: adopt practitioner conventions
  where published, otherwise show northern origin.

## Deferred opportunities

- JSON-LD export of the knowledge graph (schema.org, Wikidata links).
- A shared "atlas" package across Calendrica and Naturalis.
- SQLite or a graph store if client queries outgrow JSON indexes.
- Contributor workflow for outside researchers.
- Print/PDF almanac editions.

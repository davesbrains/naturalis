# 16 · Risk Register

Likelihood (L) and impact (I): H/M/L.

| ID | Risk | L | I | Mitigation | Owner decision needed? |
|---|---|---|---|---|---|
| R-01 | **Licensing of Calendrica's CC-derived calculations** blocks commercial use (the book's code license is personal-use; CALENDRICA 4.0 is Apache 2.0; applicability to a re-implementation is unclear) | M | H | Astronomy facade with astronomy-engine (MIT) as the commercial-path engine; use Calendrica's original code only; or ask the authors | Yes ([17](17-open-questions.md) Q1) |
| R-02 | **Content effort** far exceeds expectations (research is slow; every claim needs a seen source) | H | H | Depth-first clusters; MVP of 8 festivals + 12 plants; AI-assisted extraction from supplied sources; measure throughput | — |
| R-03 | **Historical-integrity failure**: a modern belief published as ancient | M | H | Evidence classes, publication gate, evidence-reviewer agent, reader tests | — |
| R-04 | **AI-fabricated sources or citations** slip in | M | H | "No source not seen" rule; locator required; drafts marked; review gate | — |
| R-05 | **Disrespect toward living traditions** | M | H | Practitioner sources and review; neutral language; no "survival" framing without evidence | — |
| R-06 | **Medical-safety harm** from herbal content | L | H | Safety boxes; uses labelled historical; no dosage or preparation as advice; disclaimer; toxicity sourced | — |
| R-07 | **Illustration licensing** (PD status varies by jurisdiction; scans may carry institutional terms) | M | M | License manifest, allowed list, per-item record, BHL/Commons checks | — |
| R-08 | **Scope creep** (eight areas, many traditions) | H | M | Phase gates, MVP definition, backlog discipline | — |
| R-09 | **Over-engineering** the knowledge graph | M | M | Files + build indexes; no DB until a measured need | — |
| R-10 | **Divergence from Calendrica** (fixes not shared) | M | L | Accepted by design (ADR-0002, copy once then own); copied code is small, tested and carries its provenance | — |
| R-11 | **Performance** of instruments and indexes on phones | M | M | Budgets, lazy loading, size checks | — |
| R-12 | **Visual style drifts into fantasy/occult pastiche** | M | M | Design system rules; restraint; review against [09](09-visual-design-system.md) | — |
| R-13 | **Hemisphere handling** misleads southern readers (festivals defined only for the north) | M | M | Explicit labelling; per-tradition southern rules only where sourced | — |
| R-14 | **Single-maintainer bus factor** | H | M | Documentation, CLAUDE.md standards, tests, reproducible builds | — |

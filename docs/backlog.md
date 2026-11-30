# Implementation Backlog (prioritised)

Phase 1 items are ordered; later phases are grouped. Each item links to
its canonical design. Nothing here starts before the Phase 0 checkpoint
is approved.

## Phase 1 — Foundation

| # | Item | Design |
|---|---|---|
| 1 | Repository setup: package.json (`"license": "UNLICENSED"`, all rights reserved per Q9), Node version, lint/format, CI skeleton | [06](06-technical-architecture.md) |
| 2 | Copy the needed Calendrica modules once (Wheel rules, Sirius, star-wheel/planisphere geometry, planets, star catalog script) with provenance notes and their tests; rewire to astronomy-engine | [ADR-0002](adr/ADR-0002-copy-once-then-own.md) |
| 3 | `engine/sky` facade on astronomy-engine; oracle tests (equinoxes, solstices, phases, rise/set) | [ADR-0003](adr/ADR-0003-astronomy-engine.md) |
| 4 | `engine/calendar` facade (Gregorian/Julian, festival date rules, hemisphere) | [03](03-domain-model.md) §5 |
| 5 | `engine/seasons`: five season systems | [03](03-domain-model.md) §4 |
| 6 | Context store with URL round-trip | [06](06-technical-architecture.md) §4 |
| 7 | Schemas, vocabularies, validator, fixtures, index builder | [04](04-knowledge-architecture.md), [15](15-testing-and-validation.md) |
| 8 | Site skeleton (HTML pages, build script templates), design tokens, typography, evidence badges | [09](09-visual-design-system.md) |
| 9 | Wheel of the Year instrument (new, festival-centred) | [10](10-visualization-catalog.md) #1 |
| 10 | Astrolabe and sky map ported and restyled | [01](01-calendrica-reuse-assessment.md) §2 |
| 11 | Season-systems strip | [10](10-visualization-catalog.md) #4 |
| 12 | Credits manifest + license check; credits page | [ADR-0007](adr/ADR-0007-asset-licensing.md) |
| 13 | Playwright checks + axe; size budget check | [15](15-testing-and-validation.md) |
| 14 | GitHub Actions deploy to Pages (after Q10) | [06](06-technical-architecture.md) |
| 15 | Claude skills: source-intake, extract-claims (drafts) | [11](11-research-and-content-strategy.md) §3 |

## Phase 2 — Seasonal knowledge

Festival profiles ×8 · evidence timeline · lunar phase calendar ·
daylight curve · eclipse and meteor-shower calendar · source pages ·
evidence-reviewer agent · reader test.

## Phase 3 — Herbarium

Illustration pipeline · plant schema finalised · 12 MVP plants then
30–50 · botanical seasonal wheel · season filter · safety boxes.

## Phase 4 — Mythos and symbols

Traditions and periods · beings, deities, myths with versions · symbols
(runes, ogham, astronomical/alchemical) with function vs interpretation ·
relationship graph with list equivalent.

## Phase 5 — Atlas

Map with time slider · tradition timelines · archaeoastronomy diagrams ·
festival comparison.

## Phase 6 — Almanac and research platform

Weekly almanac · recipes and customs · source network · contributor
guide.

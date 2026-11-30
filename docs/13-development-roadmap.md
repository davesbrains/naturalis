# 13 · Development Roadmap

Revised from the planning prompt's hypothesis. MVP definition:
[14](14-mvp-definition.md). Risks referenced as R-nn:
[16](16-risk-register.md).

## 1. Main changes to the hypothesis, and why

1. **Evidence infrastructure moves into Phase 1.** Historical integrity
   is the product's defining feature; building pages before the claim and
   source model would mean rewriting them.
2. **The MVP spans Phases 1–2 plus a slice of Phase 3** (a dozen plants),
   because the unique value is the *cross-domain thread with evidence*,
   which needs at least festivals, sky and plants.
3. **Symbols and Sacred Languages** (missing from the hypothesis) join
   Phase 4, with mythology; the **Celestial Observatory's** new
   capabilities (eclipses, meteor showers, lunar calendar) are Phase 2.
4. **Research tooling grows with content** (skills and validation from
   Phase 1), not as a final phase.

## 2. Phases

| Phase | Goal | Key deliverables | Depends on | Effort | Acceptance (measurable) |
|---|---|---|---|---|---|
| **0 · Discovery & architecture** (this) | Approved direction | This document set, ADRs, decisions | — | S | Owner approves the decision checkpoint (README) |
| **1 · Foundation** | A standalone, deployable shell with the engine, context and knowledge pipeline | Repo, build script, Calendrica modules copied once and rewired (ADR-0002), astronomy facade (astronomy-engine + oracle tests), context store, Wheel of the Year (new, festival-centred), astrolabe and sky map restyled, schemas + validation + indexes, evidence badges, credits page, CI deploy to Pages | 0 | L | Builds and deploys from CI; engine tests within stated accuracy vs an independent oracle; validation rejects malformed sample content; axe clean on all pages; Calendrica unchanged |
| **2 · Seasonal knowledge** | The eight festivals with honest history | 8 festival profiles (historical antecedents, folklore, modern practice), evidence timeline, season-systems strip, lunar phase calendar, daylight curve, eclipses/meteor calendar, ~60–100 reviewed claims, sources pages | 1 | L | Every published claim has evidence class, confidence, ≥1 source with locator; festival pages pass reader test ("which parts are ancient?") with 3+ readers |
| **3 · Herbarium** | Plants connected to seasons and stories | 30–50 plants (12 in the MVP slice), botanical seasonal wheel, season filter, safety boxes, illustration pipeline | 1, 2 (festival links) | L | Each plant: accepted name with authority source, seasonal data with region and source, safety statement where relevant; every illustration in the credits manifest with an allowed license |
| **4 · Mythology, folklore and symbols** | Beings, myths, symbols across traditions | Traditions model, myth versions, relationship graph (ego network), runes/ogham/astronomical symbols with function vs later interpretation | 2 | L | Myths with ≥2 versions show both with sources; graph has accessible list equivalent |
| **5 · Cultural and geographic atlas** | Where and when | Map with time slider, tradition timelines, sacred landscapes, archaeoastronomy alignments, festival comparison | 4 | L | Regions sourced; alignment diagrams verified against published azimuths |
| **6 · Almanac and research platform** | A reason to return weekly; scaling content | Seasonal almanac, recipes and customs, source network view, contributor guide, expanded skills/agents | 2–5 | M–L | Almanac for any week/place shows only sourced items; content throughput measured (claims reviewed per week) |

Effort: S ≈ days, M ≈ 1–3 weeks, L ≈ 3–8 weeks of part-time work
(relative, single maintainer with AI assistance).

## 3. Dependency map

```
                         ┌──────────── Phase 0 decisions ────────────┐
                         ▼                                           ▼
   copied Calendrica modules ─▶ calendar facade ─┐        schemas + vocab ──▶ validation ──▶ indexes
   astronomy-engine ─────────▶ sky facade ────────┤                                   │
                                                  ▼                                   ▼
                                        context store ─────────────▶ instruments ◀── knowledge JSON
                                                  │                   (wheel, astrolabe, sky map)
                                                  ▼                                   │
                                         season systems ──▶ Wheel of the Year ◀───────┤
                                                                     │                │
                       sources ──▶ claims ──▶ festival profiles ─────┤                │
                                     │                               ▼                ▼
                                     ├──▶ plants ──▶ botanical wheel, herbarium filters
                                     ├──▶ traditions ──▶ myths, beings, symbols ──▶ relationship graph
                                     └──▶ places ──▶ atlas map, archaeoastronomy
                                                                     │
                                                                     ▼
                                                              almanac (needs all)
```

Critical path: schemas → validation → claims; sky facade → context →
Wheel. The illustration pipeline (licensing, cleaning) runs in parallel
from Phase 1 and gates Phase 3.

## 4. Measurable outcomes by phase

| After | Outcome |
|---|---|
| 1 | Deployed site with three working instruments and the evidence UI on sample content |
| 2 (MVP release) | Reference journey works end to end; 8 festivals, 12 plants, ≥ 60 published claims, 100% sourced |
| 3 | 30–50 plants; seasonal wheels for each |
| 4 | ≥ 3 traditions with beings, myths, symbols; relationship graph |
| 5 | Map and timelines for all covered traditions |
| 6 | Weekly almanac; content workflow documented and repeatable |

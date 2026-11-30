# Naturalis

**An Interactive Atlas of Celestial Cycles, Seasonal Traditions, and Ancient Lore**

> Time provides the context. Nature provides the foundation. Culture
> provides the interpretation. Relationships provide the navigation.

Naturalis is a companion to [Calendrica](https://davesbrains.github.io/calendrica/viewer/):
where Calendrica explores how civilizations measure time, Naturalis
explores how people have observed, lived through and given meaning to
the cycles of the sky, the seasons and the land, connecting astronomy,
festivals, plants and myth, with the evidence for every connection in
view.

**Status:** Phase 1 (foundation) complete, awaiting acceptance ([record](docs/phases/phase-1-acceptance.md)). Live at https://davesbrains.github.io/naturalis/.

**License:** © the author, all rights reserved (code and content). The
repository is public for reading; no reuse license is granted yet.

## Development

Requires Node 20+.

```bash
npm install
npm test                          # engine, calendar, context, knowledge, credits and design-token tests
npm run validate                  # check content/ only (fast)
node scripts/build.js --fixtures  # build dist/ (--fixtures adds fictional test content)
node scripts/serve.js             # http://localhost:5174/
node scripts/check.js             # browser checks: errors, accessibility (axe), keyboard, URL context
```

Layout: `engine/` (science), `knowledge/` (content validation and indexes),
`instruments/` (D3), `site/` (pages, templates, styles, page scripts),
`content/` (the knowledge repository), `schema/` (JSON Schemas and
vocabularies), `scripts/` (build, serve, check).

## Documents

| | |
|---|---|
| [00 Project vision](docs/00-project-vision.md) | What Naturalis is; design principles; audience |
| [01 Calendrica reuse assessment](docs/01-calendrica-reuse-assessment.md) | What exists, what to reuse, architectural options |
| [02 Product strategy](docs/02-product-strategy.md) | Positioning, value, success measures |
| [03 Domain model](docs/03-domain-model.md) | Four domains, entity types, context, season systems |
| [04 Knowledge architecture](docs/04-knowledge-architecture.md) | Entities, claims, evidence; storage; schema examples |
| [05 Evidence and provenance](docs/05-evidence-and-provenance.md) | Evidence classes, confidence, citation and licensing standards |
| [06 Technical architecture](docs/06-technical-architecture.md) | Stack, repository structure, state, build, budgets |
| [07 Information architecture](docs/07-information-architecture.md) | Site map, URLs, page skeleton |
| [08 User experience](docs/08-user-experience.md) | Context controls, wireframes, journeys |
| [Visual design system](docs/visual-design-system.md) | The Illuminated Naturalist: palettes, tokens, themes, type, accessibility |
| [10 Visualization catalog](docs/10-visualization-catalog.md) | Eighteen visualizations assessed |
| [11 Research and content strategy](docs/11-research-and-content-strategy.md) | Nine-stage workflow; AI's role; coverage plan |
| [12 Source catalog](docs/12-source-catalog.md) | Resources with checked licenses |
| [13 Development roadmap](docs/13-development-roadmap.md) | Phases, dependency map, outcomes |
| [14 MVP definition](docs/14-mvp-definition.md) | "The Wheel, honestly told" and its acceptance criteria |
| [15 Testing and validation](docs/15-testing-and-validation.md) | Code and content validation |
| [16 Risk register](docs/16-risk-register.md) | Risks and mitigations |
| [17 Open questions](docs/17-open-questions.md) | Decisions awaiting approval |
| [ADRs](docs/adr/README.md) · [Glossary](docs/glossary.md) · [Backlog](docs/backlog.md) | |

## Proposed repository structure

See [06 §3](docs/06-technical-architecture.md#3-proposed-repository-structure).

## Decision checkpoint

**All approved 2026-11-30: Phase 0 is complete and Phase 1 may begin.**
Details in [17](docs/17-open-questions.md).

- [x] Q1 Astronomy: astronomy-engine (MIT) behind a facade; no CC-derived code in the commercial path — **approved 2026-11-30** ([ADR-0003](docs/adr/ADR-0003-astronomy-engine.md))
- [x] Q2 Separate repository, no monorepo — **approved 2026-11-30** ([ADR-0001](docs/adr/ADR-0001-repository-strategy.md))
- [x] Q3 Copy the needed Calendrica modules once, then own them; no syncing — **approved 2026-11-30** ([ADR-0002](docs/adr/ADR-0002-copy-once-then-own.md))
- [x] Q4 YAML knowledge repository + JSON Schema + build-time indexes — **approved 2026-11-30** ([ADR-0004](docs/adr/ADR-0004-file-based-knowledge-repository.md))
- [x] Q5 Plain HTML + D3 with a small Node build script (no Eleventy) — **approved 2026-11-30** ([ADR-0005](docs/adr/ADR-0005-plain-html-and-build-script.md))
- [x] Q6 Claims as first-class entities — **approved 2026-11-30** ([ADR-0006](docs/adr/ADR-0006-claims-first-class.md))
- [x] Q7 Asset licensing policy — **approved 2026-11-30** ([ADR-0007](docs/adr/ADR-0007-asset-licensing.md))
- [x] Q8 MVP scope, "The Wheel, honestly told" — **approved 2026-11-30** ([14](docs/14-mvp-definition.md))
- [x] Q9 Code and original content: **all rights reserved for now** (no license file); revisit before inviting reuse — **approved 2026-11-30**
- [x] Q10 Create the GitHub repository (public) and Pages deployment — **approved 2026-11-30**; repository created, Pages enabled when Phase 1 has a site

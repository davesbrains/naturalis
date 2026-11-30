# 06 · Technical Architecture

Repository strategy and code sharing are decided in
[ADR-0001](adr/ADR-0001-repository-strategy.md) and
[ADR-0002](adr/ADR-0002-copy-once-then-own.md); this document
describes the resulting system.

## 1. Principles

- **Separation of concerns, enforced by folders and imports:**
  `engine/` (science: astronomy, calendars, seasons) knows nothing of
  content; `knowledge/` (claims, sources) knows nothing of drawing;
  `instruments/` (D3 visualizations) receive data as arguments and never
  contain cultural associations; `site/` (pages, layout) composes them.
- **Static first.** Everything is computed in the browser or at build
  time; no server, no database, no accounts.
- **Earn every dependency.** A dependency is added for a concrete
  requirement in the current phase, recorded in an ADR.

## 2. Stack

| Concern | Choice | Why |
|---|---|---|
| Language | Modern JavaScript (ES modules), JSDoc types; TypeScript optional later | Matches Calendrica; no compile step for engine code |
| Visualization | D3 7.x (as in Calendrica), SVG | Reuse; accessible SVG |
| Pages | **Hand-written HTML + a small Node build script** that generates one page per entity from YAML with plain template strings | Crawlable, printable pages without a framework; matches Calendrica and the owner's HTML/D3 skills ([ADR-0005](adr/ADR-0005-plain-html-and-build-script.md)) |
| Content | YAML + Markdown, JSON Schema validation (Ajv) | [04](04-knowledge-architecture.md) |
| Astronomy | Facade over **astronomy-engine** (MIT; decided, ADR-0003); Calendrica's original code (Sirius, star wheel, planets) behind the same facade | [ADR-0003](adr/ADR-0003-astronomy-engine.md) |
| Calendars | Calendrica's Wheel rules copied once and owned (ADR-0002), Julian/Gregorian on astronomy-engine time functions, behind a facade | [ADR-0002](adr/ADR-0002-copy-once-then-own.md) |
| Maps (Phase 5) | Lightweight vector map (D3 geo + Natural Earth) before any tile service | No API keys, no tracking |
| Search | Prebuilt JSON index, client-side filtering; consider a small search library only if needed | Size-bound, no server |
| Tests | Jest (unit, oracle), Playwright (interaction, accessibility with axe) | As Calendrica |
| Hosting | GitHub Pages via a GitHub Actions build (Calendrica serves the repo root without a build; Naturalis needs a build) | Free, static, independent |

**Rejected:** a SPA framework (React/Vue/Svelte) — the interactive parts
are a handful of D3 instruments and filters, not an application with
complex client state. **Not now:** Eleventy or Astro — revisit only if the
hand-written templates become hard to maintain (ADR-0005).

## 3. Proposed repository structure

```
naturalis/
├── README.md, CLAUDE.md, LICENSE (TBD), package.json
├── docs/                      planning and decisions (this set), adr/
├── engine/                    science only, no DOM
│   ├── sky/                   facade: sun, moon, planets, stars, events (eclipses, showers)
│   ├── calendar/              facade: dates, Julian/Gregorian, festival date rules
│   ├── seasons/               season systems (astronomical, meteorological, …)
│   └── context.js             the context model (date, place, hemisphere, tradition, period)
├── knowledge/                 loading, validation, indexing (Node, build time)
├── content/                   the knowledge repository (entities, claims, prose, sources)
├── schema/                    JSON Schemas and vocabularies
├── instruments/               D3 components: wheel, astrolabe, sky map, season wheel, graph
├── site/                      hand-written pages, page templates (JS functions), CSS tokens, page scripts
├── assets/                    fonts, illustrations (with credits manifest)
├── scripts/                   build-knowledge, check (Playwright), import tools, star-catalog build
└── test/                      unit, oracle, content, interaction
```

## 4. Context and state

A small **context store** (`engine/context.js` + a page script)
replaces Calendrica's global `state` object:

- Fields: `instant`, `place` (lat, lon, zone, name), `hemisphere`
  (derived, overridable), `traditions` (set), `period`, `evidenceFilter`.
- **URL is the source of truth for shareable context** (query string on
  entity pages, e.g. `?date=2027-10-31&place=dublin`), as Calendrica uses
  the hash; `localStorage` holds only per-viewer preferences (last place),
  wrapped in try/catch.
- Instruments subscribe to the store and re-render; pages pass context to
  generated links so it survives navigation.

## 5. Build and data flow

```
content/*.yaml ──scripts/build.js: validate (Ajv, vocab, references)──▶ knowledge graph in memory
        │                                                   │
        │                              ┌────────────────────┴───────────────────┐
        ▼                              ▼                                        ▼
  build fails on error        dist/data/*.json (indexes)          dist/ pages (one per entity)
                                       │                                        │
                                       └──────────▶ instruments (browser) ◀─────┘
                                                    + engine (computed sky, seasons)
```

## 6. Performance budgets (initial)

- First page: HTML + CSS + fonts ≤ 300 KB compressed; instruments load on
  demand.
- Astronomy engine loaded only on pages that compute the sky.
- Entity JSON ≤ 50 KB each; search index ≤ 500 KB at 2,000 entities
  (re-evaluate beyond).
- Illustrations as optimised SVG where possible; raster images responsive
  with `srcset`, lazy-loaded.

## 7. Accessibility

WCAG 2.2 AA as the target. Every instrument has: a text equivalent
(what it shows, in a list or table), full keyboard control, visible
focus, no information by colour alone (evidence badges use shape and
text), `prefers-reduced-motion` and dark mode via tokens. Interaction
tests include axe checks ([15](15-testing-and-validation.md)).

## 8. What is deliberately not built

- A generic "atlas framework" or package shared with Calendrica (the codebases are independent, [ADR-0002](adr/ADR-0002-copy-once-then-own.md)).
- A CMS or admin UI: content is edited as files, reviewed in pull
  requests.
- Server-side search, accounts, analytics beyond privacy-respecting page
  counts (if any).

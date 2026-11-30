# 15 · Testing and Validation

Two kinds of correctness: **code** (science, instruments, pages) and
**content** (claims, sources, licenses). Both gate the build.

## 1. Code

| Layer | Tests | Tooling |
|---|---|---|
| Engine (sky, calendars, seasons) | Unit tests; **oracle tests** of the astronomy-engine facade against published values over a date range (equinox and solstice tables, moon-phase tables, NASA's eclipse Canon), stored as fixtures with their source | Jest |
| Code copied from Calendrica | Its Calendrica tests are copied with it, adapted to astronomy-engine, and must pass | Jest |
| Context store | URL round-trips; defaults; hemisphere derivation | Jest |
| Instruments | Render with fixed context; text equivalents present; keyboard operation | Playwright |
| Pages and journeys | Reference journeys (§08) as scripted tests; links resolve; no-JS rendering | Playwright |
| Accessibility | axe on every page type, light and dark | Playwright + axe-core |
| Visual regressions (later) | Screenshots of instruments at fixed dates | Playwright |

## 2. Content validation (runs before every build)

| Check | Detects |
|---|---|
| JSON Schema per type | Missing or malformed fields |
| Vocabulary | Unknown predicates, evidence classes, confidence values |
| Referential integrity | Claims pointing at missing entities or sources; broken `alternatives` |
| **Missing citations** | Published claims without evidence or without locators |
| **Unsupported claims** | Evidence classes requiring primary sources (`primaryHistorical`, `archaeological`) cited only with tier C/D sources |
| **Inconsistent dates** | Period ranges reversed; claim periods outside the tradition's period; festival date rules invalid for their calendar |
| **Duplicate entities** | Same scientific name, same Wikidata/POWO id, near-identical names in one type |
| **Over-broad attribution** | Cultural claims attributed to very broad groups without a note (warning) |
| **Publication gate** | `status: published` without a reviewer; `ai-assisted` without review |
| **Licensing** | Assets/sources with licenses outside the allowed list; missing credits |
| **Prose links** | Markdown prose referring to unknown entities |

Errors fail the build; warnings appear in a report for the editor.

## 3. Test data

- A **fixtures** content set (small, synthetic, clearly fictional) for
  tests, so tests never depend on real content changing.
- Real content is validated, not unit-tested.

## 4. Manual review

- Editorial review of every claim before publication
  ([11](11-research-and-content-strategy.md)).
- Reader tests at MVP and each content phase (A11 in
  [14](14-mvp-definition.md)).
- Practitioner review of living-tradition pages where possible.

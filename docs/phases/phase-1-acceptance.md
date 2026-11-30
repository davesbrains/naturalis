# Phase 1 Acceptance — Foundation

## Scope

A standalone, deployable Naturalis with the science engine, shared
context, knowledge pipeline, evidence presentation, the first
instruments and the visual identity ([13 · Phase 1](../13-development-roadmap.md),
[backlog](../backlog.md)).

## Acceptance criteria (roadmap)

| Criterion | Result | Evidence |
|---|---|---|
| Builds and deploys from CI | ✅ | GitHub Actions `build-and-deploy`: tests, build, deploy to https://davesbrains.github.io/naturalis/ on every push to `main` |
| Engine tests within stated accuracy against an independent oracle | ✅ | `test/sky.test.js`: all 50 moon phases of 2026 (NASA GSFC table) and the equinoxes and solstices of 2001, 2026 and 2050 (Espenak) within 2 minutes; fixtures cite their sources |
| Validation rejects malformed sample content | ✅ | `test/knowledge.test.js`: missing locators, unreviewed or AI-drafted claims marked published, weak sources for "attested" claims, disallowed licences, unknown vocabulary, missing entities, duplicate ids, reversed periods |
| axe clean on all pages | ✅ | `scripts/check.js`: no serious or critical violations on every page type, light and dark, desktop and phone width |
| Calendrica unchanged | ✅ | No commits or working-tree changes in `~/workspace/active/calendars` from Naturalis work |

## Backlog items

| # | Item | Status |
|---|---|---|
| 1 | Repository setup, CI | ✅ (`"license": "UNLICENSED"`, all rights reserved per Q9) |
| 2 | Calendrica modules copied once with provenance, rewired to astronomy-engine | ✅ Wheel approach, horizon/planisphere geometry, sky map, star wheel, astrolabe, place presets |
| 3 | `engine/sky` on astronomy-engine with oracle tests | ✅ plus horizon frame, apparent solar time, planisphere geometry |
| 4 | `engine/calendar` (Gregorian/Julian, festival date rules, hemisphere) | ✅ |
| 5 | `engine/seasons` | ✅ astronomical and meteorological computed; ecological, agricultural, cultural declared data-driven |
| 6 | Context store with URL round-trip | ✅ date, place, hemisphere, tradition, period, evidence filter, latitude override |
| 7 | Schemas, vocabularies, validator, fixtures, index builder | ✅ plus `scripts/validate.js` |
| 8 | Site skeleton, design tokens, typography, evidence badges | ✅ The Illuminated Naturalist ([visual design system](../visual-design-system.md)) |
| 9 | Wheel of the Year instrument | ✅ with a table equivalent, keyboard operation, festival colour conventions |
| 10 | Astrolabe and sky map | ✅ and the star wheel (planisphere), with a latitude control |
| 11 | Season-systems strip | ⏭ **Deferred to Phase 2**: the season systems are shown as a list on Today; the strip visualization belongs with the festival work |
| 12 | Credits manifest and licence check; credits page | ✅ `site/credits.yaml`, checked by the build (`knowledge/credits.js`), page generated |
| 13 | Playwright checks, axe, size budget | ✅ checks and axe; **size budget not yet automated** (fonts 176 KB; first page well under the 300 KB budget by inspection) |
| 14 | Deploy to GitHub Pages | ✅ with cache-safe versioned assets (`v/<commit>/`) |
| 15 | Claude skills: source intake, claim drafting | ✅ `.claude/skills/source-intake`, `.claude/skills/extract-claims` |

## Tests and checks

- `npm test`: 101 tests (engine, oracle, calendar, context, knowledge, credits, design-token contrast).
- `node scripts/check.js`: browser checks (errors, axe in both themes, phone overflow, wheel keyboard, context in the URL, southern festival dates, star wheel turning, latitude override and link, theme switching without reload and its persistence, credits page).

## Known limitations

- No real content yet (Phase 2 begins with a single-festival pilot).
- Size budget is checked by inspection, not by the build.
- The season-systems strip is deferred (item 11).
- No illustrations yet; ornament is limited to rules and dividers.

## Decision

- [ ] Accepted
- [ ] Rejected
- [ ] Requires correction

## Acceptance date

YYYY-MM-DD

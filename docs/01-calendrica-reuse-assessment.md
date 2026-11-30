# 01 · Calendrica Reuse Assessment

Repository examined: `~/workspace/active/calendars` (GitHub
`davesbrains/calendrica`), at commit `c0ad6bb` (2026-11-30). Everything in
"Confirmed findings" was read from the repository; recommendations are
marked as such. Calendrica was not modified.

## 1. Confirmed findings

### 1.1 Shape of the repository

| Part | Size | Notes |
|---|---|---|
| `src/` calculation library | ~9,600 lines, 57 files, 6 sub-packages | Pure ES modules, no dependencies, no build. `package.json` exports `./core`, `./calendars`, `./holidays`, `./astronomy`, `./prehistoric`, `./planetary`. |
| `viewer/` application | ~12,900 lines (JS, CSS, HTML) | Vanilla ES modules; D3 7.9.0 imported from jsDelivr; no bundler, no framework. |
| `test/` | 39 Jest files, ~4,900 lines | Jest 30 (ESM); `astronomy-engine` (MIT) as an accuracy oracle in tests only. |
| `scripts/` | serve, screenshot/interaction check (Playwright), asset import | `viewer:check` drives every view headlessly and checks interactions. |
| Published assets | `viewer/img` 7 MB (478 files), `viewer/fonts` 1 MB, `viewer/data` star catalog | Larger `glyphs/` (179 MB), `images/` (494 MB) and book transcriptions (`markdowns/`) are git-ignored, local only. |

**Deployment:** GitHub Pages, "legacy" mode, serving branch `main` from
the repository root; `index.html` redirects to `viewer/`. No CI workflow,
no build step. **Licence:** `package.json` says `UNLICENSED`,
`"private": true`; there is no LICENSE file.

### 1.2 Astronomy (`src/astronomy/`, 1,436 lines)

| Module | What it provides | Basis |
|---|---|---|
| `basics.js` | Angles, locations, time scales (UT, dynamical, ΔT), sidereal time, equatorial coordinates, equation of time | *Calendrical Calculations* (CC) §13.1–13.3 |
| `sun.js` | Solar longitude, equinoxes and solstices, precession, nutation, aberration | CC §13.4–13.5 |
| `moon.js` | New moons, phases, lunar longitude/latitude/distance, altitude, parallax, illumination | CC §13.6 |
| `sunrise.js` | Sunrise, sunset, dawn, dusk (any depression), temporal hours | CC §13.7 |
| `planets.js` | Planet positions from JPL (Standish) Keplerian elements, 1800–2050 accuracy, synodic events | Original; tested against astronomy-engine |
| `stars.js` | ~25 bright stars with Arabic names, precessed | Original (Hipparcos positions) |
| `sky.js` | Alt-azimuth, circumpolar tests, lunar nodes, pole precession, *Mapping Time* tables | Original + Richards, *Mapping Time* ch. 2 |
| `star-wheel.js` | All-sky horizon projection, planisphere frames, precession (IAU 1976), glare | Original, on CC sidereal time |
| `astrology.js` | Signs, ascendant, midheaven, planetary hours: "history of practice, not prediction" | Original, on CC astronomy |
| `sirius.js` | Heliacal rising of Sirius (proper motion, precession, visibility rule calibrated to Censorinus) | Original |

Absent: **eclipses**, **meteor showers**, constellation boundaries,
planet rise/set, deep-sky objects.

### 1.3 Calendars and holidays relevant to Naturalis

- **Pagan Wheel of the Year** (`src/calendars/wiccan.js`): eight sabbats;
  quarter days computed from solar longitude in the observer's time zone;
  cross-quarter days on customary fixed dates; southern hemisphere turns
  the wheel by half a year; year begins at Samhain; runic lettering
  (Younger Futhark names, runic day letters, Golden Number rune); esbats
  at full moons.
- **Full-moon names** (`src/prehistoric/moon-names.js`), explicitly
  labelled as the *Old Farmer's Almanac* modern compilation.
- **Megalithic (Thom) calendar** and **palaeolithic lunar tally**
  (`src/prehistoric/`), labelled as hypotheses.
- **Julian calendar** (Roman festivals), **Egyptian** (with the computed
  rising of Sopdet), **Zoroastrian**, **Babylonian**, and 18 others.
- **Holiday catalog** (`src/holidays/catalog.js`): 111 holidays in 16
  traditions, each with a computation rule.

### 1.4 Viewer components

| Component | Lines | Coupling |
|---|---|---|
| Year wheel (in `main.js`) | part of 1,398 | **Tight**: drawn inside `main.js`, reads global `state` |
| `astrolabe.js` + `sky-reading.js` | 216 + 431 | Loose: imports only `src/`, D3 |
| `planisphere.js`, `star-wheel.js`, `star-wheel-state.js` | 297 + 376 + 137 | Loose: `src/`, D3, siblings |
| `sky.js` (sky panel, places), `sky-chart.js` | 280 + 174 | Loose; `sky.js` holds the place presets and stores the choice in `localStorage` |
| `runes.js` | 47 | Standalone (rune glyph images) |
| `how-it-works.js`, `holiday-notes.js`, `lessons.js` | 571 + 156 + 151 | Content modules: structured JS objects with a shared renderer |

**State management:** one `state` object in `main.js`
(`{ calId, rd, lastCalId, lesson }`), mirrored to the URL hash
(`#cal=…&rd=…&lesson=…`); a full `render()` on every change;
`localStorage` only for per-viewer preferences (place, last calendar).

**Content architecture:** educational text lives in JavaScript modules
keyed by calendar id (`HOW_IT_WORKS`, `HOLIDAY_NOTES`, `LESSONS`), with
tests that check coverage and verify every example. It has no general
notion of a source, a claim or evidence: citations are prose.

**Observer location:** a list of preset places plus browser geolocation,
in `viewer/sky.js`; the Wheel's time zone and hemisphere come from it.

**Assets and licensing** (from `viewer/credits.html`): Maya glyphs from
Wikimedia Commons (some CC BY-SA), hieroglyph, rune and cuneiform images
rendered from Noto fonts (SIL OFL 1.1), star catalog from d3-celestial
(BSD 3-Clause), Noto fonts (OFL), D3 (ISC).

**Testing:** Jest unit tests with external-oracle accuracy checks;
Playwright interaction checks (`scripts/screenshot.js`), including
regression checks added after real bugs.

### 1.5 Licensing constraint (important)

Much of `src/astronomy/` and `src/calendars/` implements the algorithms of
Reingold and Dershowitz's *Calendrical Calculations*. The book's own code
is licensed **for personal use**, and its license asks readers to contact
the authors when a use is in doubt
([Cambridge license page](https://core-prod.cambridgecore.org/core/books/calendrical-calculations/license-and-limited-warranty-and-remedy/F73FE426A25B2F7E633FE282999381C6)).
A later release, CALENDRICA 4.0, is published under Apache 2.0
([CTAN lua-calendrica](https://ctan.org/tex-archive/macros/luatex/generic/lua-calendrica)).
Whether Calendrica's independent re-implementation needs either license
is a legal question I cannot settle. Because Naturalis keeps commercial
options open, **CC-derived code must not be a hard dependency of
Naturalis's commercial path until this is resolved**
([ADR-0003](adr/ADR-0003-astronomy-engine.md), [16 · R-01](16-risk-register.md)).

## 2. Classification of capabilities

| Capability | Class | Reasoning |
|---|---|---|
| Wheel of the Year rules (`wiccan.js`): sabbat dates, hemisphere, time zone | **1 · Directly reusable** | Self-contained rules, already tested; depends on solar longitude (see 1.5) |
| Full-moon names, runic day letters, Golden Number | **1 · Directly reusable** | Small, labelled, tested |
| Sirius heliacal rising | **1 · Directly reusable** | Original code; depends on CC basics |
| Star catalog data (d3-celestial subset) and its build script | **1 · Directly reusable** | BSD-licensed data, original script |
| Planet positions (`planets.js`) | **1 · Directly reusable** | Original (JPL elements) |
| Sun, Moon, rise/set, equinox algorithms (CC §13) | **2 · Reusable with conditions** | Technically ready; licensing must be resolved for commercial use. Alternative: astronomy-engine |
| Astrolabe, planisphere, star wheel, sky chart | **2 · Reusable with minor modifications** | Loosely coupled already; need Naturalis styling (Calendrica's blue palette is in CSS tokens) and a context interface instead of reading Calendrica's place store |
| Place presets and geolocation (`sky.js`) | **2 · Minor modifications** | Move to a shared context service |
| Year wheel drawing | **4 · Tightly coupled** | Inside `main.js` with calendar-specific branches. Re-implement a festival-centred wheel, reusing its geometry ideas |
| `how-it-works` / lessons pattern | **4 · Coupled; idea reusable** | Content-as-JS-objects does not scale to a knowledge graph; keep the *pattern* (structured content + tests that verify every claim and example) |
| Holiday catalog | **2 / 5** | Computation rules reusable; Naturalis's festivals need claims, evidence and alternatives the catalog does not model |
| Testing approach (oracle tests, Playwright interaction checks) | **1 · Directly reusable (practice)** | Copy the scripts and conventions |
| Calendar conversions (Julian, Gregorian, Hebrew, …) | **3 · Candidate for a shared package** | Naturalis needs historical dates (Julian festivals, Old Style/New Style, the Coligny calendar later) |
| Planetary (fictional) calendars, moon peoples | **5 · Not relevant** | Out of Naturalis scope |
| Maya glyph assets (CC BY-SA) | **5 · Avoid in the commercial path** | Share-alike would bind derivative assets |

**Candidates for extraction into shared packages** (class 3), *later,
only when both apps use them*: the calculation core (`core`, `calendars`,
`astronomy`) and possibly the sky instruments. Not now: see
[ADR-0001](adr/ADR-0001-repository-strategy.md).

## 3. Architectural approaches

| | A · Fork and evolve | B · Monorepo with shared packages | C · Independent apps, versioned shared library |
|---|---|---|---|
| Calendrica impact | None | **High**: restructure into `apps/`/`packages/`; change GitHub Pages deployment (it serves the repo root today) | Low: tag releases (and later publish) the library |
| Reuse of fixes | Manual, drifts | Immediate | On upgrade, explicit |
| Licensing separation | Clean | Mixed in one repo (Calendrica is UNLICENSED and CC-derived; Naturalis commercial-ready) | Clean |
| Tooling needed | None | Workspaces, a build for Pages, CI | A sync or publish step |
| Independent deployment | Yes | Yes, with more setup | Yes |
| Fits the evidence | Calendrica's library is stable and well-tested; Naturalis needs only part of it | Only two apps, one maintainer, no shared build today | **Yes** |

**Decision (owner, 2026-11-30): C, as independent repositories that do not share code at run time.**
Naturalis is its own repository ([ADR-0001](adr/ADR-0001-repository-strategy.md)).
The few Calendrica modules it needs are **copied once and then owned**,
each with a provenance note, with no syncing afterwards
([ADR-0002](adr/ADR-0002-copy-once-then-own.md)). Astronomy comes from
astronomy-engine ([ADR-0003](adr/ADR-0003-astronomy-engine.md)), so nothing
derived from *Calendrical Calculations* is copied. (The original
recommendation was a pinned, synced copy; the owner preferred full
independence.)

The facade lets the astronomy implementation change, for example to
astronomy-engine for the commercial path, without touching the UI
([ADR-0003](adr/ADR-0003-astronomy-engine.md)).

## 4. Discrepancies with the planning prompt

| Prompt assumption | Repository evidence | Resolution |
|---|---|---|
| "Interactive star charts" exist | Yes: Star Wheel (planisphere, to magnitude 5, constellation figures) and a sky chart in the sky panel | Reuse (class 2) |
| An astrolabe exists | Yes, with rete, plate and traditional astrology readings | Reuse (class 2); keep astrology framed as history |
| "Existing symbols, icons, illustrations" | Rune, hieroglyph, cuneiform images rendered from fonts; Maya glyphs (some CC BY-SA); no botanical or decorative illustration | Naturalis needs an illustration programme ([09](09-visual-design-system.md), [12](12-source-catalog.md)) |
| Shared state across instruments | One global state object in `main.js`, not a reusable service | Build a small context service in Naturalis ([06](06-technical-architecture.md)) |
| Educational content architecture | Structured JS content with tests; no claims or sources model | Naturalis needs a knowledge repository ([04](04-knowledge-architecture.md)) |
| Deployment architecture | Static, no build, Pages from repo root | Naturalis needs a build (content validation, generated pages); see [06](06-technical-architecture.md) |

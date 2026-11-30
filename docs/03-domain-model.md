# 03 · Domain Model

The conceptual model: what exists in Naturalis's world, independent of
storage. How it is stored is in [04](04-knowledge-architecture.md); how
evidence is classified is in [05](05-evidence-and-provenance.md). Terms
are defined in the [glossary](glossary.md).

## 1. Four domains, one graph

The Heavens, the Seasons, the Earth and the Mythos are **perspectives**,
not silos. Every entity has one home domain (for navigation and
styling), but relationships cross domains freely.

```
                 ┌───────────── Context (date · place · tradition · period) ─────────────┐
                 │                                                                        │
  HEAVENS  ── CelestialObject, CelestialEvent ──┐                                        │
  SEASONS  ── Season, Festival, Calendar, ──────┼──  Claims connect any two entities,   │
              CalendarDate, AgriculturalTask     │   with context and evidence          │
  EARTH    ── Plant, EcologicalRegion, Place,   ─┤                                       │
              ArchaeologicalSite                 │                                       │
  MYTHOS   ── Tradition, Culture, Deity, Being, ─┘                                       │
              Myth, Symbol, Custom, Recipe, HistoricalPerson                             │
  LIBRARY  ── Source (supports every claim) ─────────────────────────────────────────────┘
```

## 2. Entity types (provisional)

Treated as a working hypothesis to be tested on real content in Phases
1–3, not a final schema.

| Type | Domain | Notes |
|---|---|---|
| `celestialObject` | Heavens | Sun, Moon, planets, named stars, asterisms, constellations (with sky-culture variants) |
| `celestialEvent` | Heavens | **Computed or catalogued**: solstice, equinox, full moon, eclipse, meteor-shower peak, heliacal rising. Instances are computed, not stored |
| `season` | Seasons | A *season definition* in a given system (see §4) |
| `calendar` | Seasons | A reckoning system (Gregorian, Julian, Coligny, Old Norse) |
| `festival` | Seasons | An observance, defined per tradition and period (Samhain *as recorded in early medieval Ireland* differs from Samhain *in modern Wicca*) |
| `custom` | Mythos | A practice (bonfires, guising, well-dressing) |
| `recipe` | Seasons/Mythos | A seasonal food or drink, with its documented history |
| `plant` | Earth | Taxon-based (scientific name), with common names per language |
| `ecologicalRegion` | Earth | Where plants grow and when (biome or ecoregion) |
| `place` | Earth | A geographic place or sacred landscape |
| `archaeologicalSite` | Earth | A place with archaeological evidence (Newgrange, Stonehenge) |
| `tradition` | Mythos | A religious or cultural tradition, historical or living (Gaelic Ireland, Anglo-Saxon England, Wicca, Heathenry) |
| `culture` | Mythos | A people/language group; traditions belong to cultures in periods |
| `historicalPeriod` | Mythos | A named span with a region (Irish Early Medieval, Viking Age) |
| `deity`, `being` | Mythos | Gods, spirits, creatures |
| `myth` | Mythos | A narrative; may have several **versions** |
| `symbol` | Mythos | A sign with historical function(s) and later interpretations (rune, ogham letter, alchemical sign) |
| `historicalPerson` | Mythos | Authors, collectors, revivalists (Bede, Carmichael, Gardner) |
| `source` | Library | A cited work, object or dataset |
| `claim` | (all) | **First-class**: an assertion about entities, with context and evidence ([04](04-knowledge-architecture.md) §3) |

## 3. Context

A **context** narrows what is shown and how it is interpreted:

| Dimension | Values | Scope |
|---|---|---|
| **Date and time** | Any instant; default now | Global |
| **Place** | Preset or geolocated; gives hemisphere, latitude, time zone | Global |
| **Hemisphere** | Derived from place; overridable | Global |
| **Tradition** | None (all) or one or more traditions | Global but optional |
| **Period** | Any; or "historical" / "modern" | Optional filter |
| **Evidence filter** | Show all, or hide speculative/popular | Optional, local to lists |

Context **selects and orders**; it never rewrites facts. A claim with a
tradition and period is shown when it matches; computed things (sunrise,
moon phase) use date and place. Detail in [08](08-user-experience.md).

## 4. Seasons are several things

One reader question, "when does winter start?", has five valid answers.
Naturalis models each as a separate **season system** and shows them
side by side:

| System | Defined by | Computed or data | Example |
|---|---|---|---|
| **Astronomical** | Solstices and equinoxes | Computed | Winter begins at the December solstice (north) |
| **Meteorological** | Calendar months | Rule | Winter is December–February (north) |
| **Ecological / phenological** | What is happening in nature (first frost, leaf fall, flowering) | Data, regional, varies by year | Hawthorn blossom in May in southern England |
| **Agricultural** | Work: sowing, haying, harvest, slaughter | Data, regional, historical | Michaelmas rents and hiring fairs |
| **Cultural / festival** | A tradition's festivals | Data per tradition | Samhain begins the winter half in Gaelic tradition |

Hemisphere flips the astronomical and meteorological systems; ecological
and agricultural ones are regional (a southern-hemisphere reader sees
the southern data or an explicit "no data for your region").

## 5. Time in the model

- **Computed events** (from the astronomy facade) are never stored as
  data; they are generated for any year and place.
- **Calendar dates of festivals** are stored *with their calendar*: a
  festival kept on 1 November (Gregorian, modern) or on Julian dates
  (historical) or on a lunar rule. Conversions use the shared calendar
  engine.
- **Historical dates of claims** (when a custom is attested) use
  date ranges with explicit precision (century, decade, year), never a
  false exact date.

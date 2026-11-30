# 08 · User Experience

Page structure and URLs are in [07](07-information-architecture.md);
visual language in [09](09-visual-design-system.md).

## 1. Entry points

The same graph can be entered from: today's date (home), a festival, a
place, a plant, a constellation, a deity, a tradition, a period, a myth,
a symbol, or search. Each entry lands on an entity page or instrument
whose **Connections** lead everywhere else.

## 2. Context controls

| Control | Placement | Default | Notes |
|---|---|---|---|
| Date and time | Global context bar | Now | Step by day / festival / season; "today" button |
| Place | Global context bar | Last chosen, else a neutral preset (e.g. Greenwich) | Geolocation only on request |
| Hemisphere | Derived from place, shown as a chip | — | Overridable for teaching |
| Tradition | Optional chip in the bar | All | Filters cultural claims; never hides science |
| Period | Local to lists and the traditions atlas | All | Historical / modern quick toggle |
| Evidence filter | Local to Connections lists | Hide speculative only | "Show everything" toggle |

Rules: global controls change every page; local controls affect one
list; context never alters facts, only selection and order.

## 3. Conceptual wireframes

```
1. HOME (Today)
┌───────────────────────────────────────────────────────────────────────┐
│ NATURALIS   Heavens  Seasons  Earth  Mythos  Traditions  Library  🔍 │
│ ◀ 30 Nov 2026 ▶ · Dublin ▾ · Northern · Tradition: All ▾            │
├───────────────────────────────────────────────────────────────────────┤
│  [ Sky tonight: moon phase, sunset, bright planets ]   [ Season    ]   │
│  [ small astrolabe / sky dial                       ]   [ systems  ]   │
│  Next on the Wheel: Yule (winter solstice) in 21 days  · Attested sun  │
│  Festivals near this date:  St Andrew's Day · Advent …                 │
│  In flower / in season where you are:  holly (berries) · ivy …         │
│  A thread to follow: "Why holly at midwinter?" →                       │
└───────────────────────────────────────────────────────────────────────┘

2. WHEEL OF THE YEAR
┌─────────────────────────────┬─────────────────────────────────────────┐
│        (radial wheel)        │  Samhain                                 │
│  rings: astronomical events  │  ● Modern practice: Wicca, 31 Oct        │
│  · cross-quarters · festivals│  ● Attested: Gaelic Samain, 1 Nov (med.) │
│  · season systems · plants   │  Sun at 225°: 7 Nov 2026 (computed)      │
│  hemisphere toggle           │  Customs · Plants · Myths · Sources →    │
└─────────────────────────────┴─────────────────────────────────────────┘

3. FESTIVAL DETAIL (Samhain)
 Header · Essentials ("Attested in early medieval Irish texts as Samain;
 the modern Wiccan sabbat dates from the 1950s")
 Timeline: medieval Ireland ─ folklore 18–19th c. ─ revival ─ modern
 In context: next date, sun position, sunset
 Connections: customs (guising, bonfires) · plants · beings · places
 Versions: Gaelic · Welsh Calan Gaeaf · Wicca · Druidry
 Sources (with locators)

4. CELESTIAL OBSERVATORY
 [ astrolabe | sky map | events calendar ] tabs
 side panel: selected object → myths and names in traditions (claims)
 science panel: altitude, rise/set, phase, accuracy note

5. HERBARIUM
 filters: season (month wheel), habitat, use (culinary/folklore/…), tradition
 grid of plant cards with engraving thumbnails; seasonal availability wheel

6. PLANT DETAIL (rowan)
 Essentials (botany, distribution, safety box)
 Seasonal wheel: flowering, fruiting, harvest by region
 Connections: customs · festivals · myths · symbols (ogham letter, if claimed)
 Uses: culinary · historical medicinal (with disclaimer) · symbolic
 Sources

7. MYTHOLOGY EXPLORER
 relationship graph (focus + context) | list view (accessible equivalent)
 filters: tradition, period, being type; versions of each myth side by side

8. CULTURAL ATLAS
 map (regions by period, time slider) + timeline; select tradition → panel

9. SEASONAL ALMANAC
 "This week where you are": sky, nature, customs, a recipe, weather lore
 (each item badged; weather lore labelled as folklore, not forecast)

10. SOURCE DETAIL
 Citation · kind · tier · access/license
 "This source supports": list of claims, grouped by entity
 Notes on reliability and translations
```

## 4. Representative journeys

1. **Samhain thread** (reference journey, MVP acceptance):
   Wheel → Samhain → custom "guising" → plant mentioned in recorded
   folklore → plant detail → a claim linking it to another tradition →
   that claim's source. ≤ 5 steps, every step showing its badge.
2. **Tonight's sky:** Home → moon phase → the Moon → its names and myths
   across traditions → a festival tied to a full moon.
3. **"Is the Wheel of the Year ancient?":** Wheel → "About this wheel"
   → the evidence timeline of each sabbat → sources.
4. **Southern reader:** Place set to Melbourne → wheel turns; festivals
   show southern dates where a tradition defines them, and "northern
   origin" notes where it does not.
5. **A plant in hand:** Search "elder" → plant → safety box → folklore
   claims (badged) → myth → tradition atlas.

## 5. Progressive disclosure of evidence

Level 1: badge. Level 2: claim card (statement, context, top source).
Level 3: full claim (all evidence, alternatives, notes). The evidence
filter defaults to hiding only `speculative`.

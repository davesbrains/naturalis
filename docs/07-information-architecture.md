# 07 · Information Architecture

Structure, URLs and page types. Interaction and journeys are in
[08](08-user-experience.md).

## 1. Site map

```
/                         Today (home): context bar, today's sky, season, festivals, in flower
/heavens/                 Celestial Observatory: astrolabe, sky map, events calendar
/heavens/<object>/        A celestial object (the Moon, Sirius, the Pleiades)
/seasons/                 Wheel of the Year and season systems
/seasons/festivals/       Festival index (by tradition, by date)
/seasons/festivals/<id>/  Festival detail
/earth/                   Herbarium
/earth/plants/<id>/       Plant detail
/mythos/                  Mythology and folklore explorer
/mythos/<type>/<id>/      Deity, being, myth, custom, symbol
/traditions/              Atlas of traditions (map + timeline)
/traditions/<id>/         Tradition detail
/library/                 Sources, by kind and topic
/library/<id>/            Source detail: what it supports
/about/evidence/          How evidence and confidence work
/about/credits/           Asset and data credits
```

URLs use stable entity slugs ([04](04-knowledge-architecture.md) §8);
context travels as query parameters (`?date=…&place=…&tradition=…`).

## 2. Page types

Every entity page shares one skeleton, so readers learn it once:

1. **Header:** name(s), type, home domain, an illustration if any.
2. **Essentials:** uncontested facts (botany, astronomy, dates), or for
   cultural entities a two-line summary that states the evidence picture
   ("Attested in early medieval Ireland; reinterpreted in modern Wicca").
3. **In context:** what is true for the current date, place and
   tradition (e.g. "flowering now in your region"; "next Samhain: …").
4. **Connections:** claims grouped by predicate and by domain, each with
   its badge; click to open the claim.
5. **Versions and interpretations:** alternatives side by side.
6. **Sources:** everything cited on the page, with locators.
7. **See also in Calendrica** (dates, calendars) where relevant.

## 3. Navigation model

- **Global:** domain tabs (Heavens · Seasons · Earth · Mythos ·
  Traditions · Library), search, context bar.
- **Relational:** every claim is a link to its other end; "Connections"
  is the main navigation within the atlas.
- **Temporal:** the context date can step by day, month, festival, or
  season; pages re-evaluate their "In context" section.
- **Breadcrumb of the journey**, not of the hierarchy: a small trail of
  the last few entities visited, so a reader can step back along a
  thread.

## 4. Labels

Plain English first; technical or original-language terms second
(*Samhain* · "summer's end"). Evidence classes have reader-facing
labels: Attested · Folklore · Interpretation · Reconstructed · Modern
practice · Popular belief · Disputed · Speculative.

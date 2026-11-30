# 02 · Product Strategy

Vision and principles: [00](00-project-vision.md). This document covers
positioning, value and how Naturalis relates to what already exists.

## The gap Naturalis fills

| Existing kind of resource | What it does well | What it lacks that Naturalis offers |
|---|---|---|
| Planetarium software (e.g. Stellarium) | Accurate sky, many sky cultures | Seasons, plants, festivals; evidence for cultural claims |
| Botanical databases (e.g. POWO, GBIF) | Authoritative names, distributions | Folklore, festivals, seasons of use as lived |
| Mythology encyclopedias (e.g. Theoi) | Deep single-culture coverage with primary texts | Cross-domain links; seasonal and botanical context |
| Popular pagan "correspondence" sites | Approachable, seasonal | Historical integrity; they rarely separate ancient from modern |
| Academic works (e.g. Hutton, *The Stations of the Sun*) | Rigorous history of seasonal customs | Interactivity, navigation by relationship, computed astronomy |

**Positioning:** *the interactive, sourced atlas that connects the sky,
the seasons, the land and the stories, and is honest about what is
ancient, what is reconstructed and what is modern.*

## Value propositions

1. **"Is this really ancient?"** answered visibly, for every claim
   (evidence badges, [05](05-evidence-and-provenance.md)).
2. **Here and now**: today's sky, season, festival and what is in flower,
   for the reader's place and hemisphere.
3. **Follow the thread**: relationships as navigation, across domains.
4. **Beautiful and calm**: an illustrated atlas, not a feed.

## Relationship to Calendrica

- **Companion, not a section.** Calendrica stays a time-measurement atlas;
  Naturalis links into it (for example, "see this date in the Julian
  calendar" opens Calendrica) and vice versa, by URL only.
- **Shared engine, separate products** ([ADR-0001](adr/ADR-0001-repository-strategy.md)).
- A future family of atlases is possible but **not designed for now**
  (no generic framework; [06](06-technical-architecture.md)).

## Success measures (product level)

Measured from the MVP onwards ([14](14-mvp-definition.md)):

- Every published claim carries an evidence class, a confidence and at
  least one source with a locator (target: 100%, enforced by validation).
- A reader can complete the reference journey (festival → custom →
  plant → another tradition → source) in five steps or fewer.
- Accessibility: no serious or critical axe violations; full keyboard
  operation of every instrument.
- Qualitative: readers can say, after one visit, which parts of the
  Wheel of the Year are ancient and which are modern (tested with a few
  readers before release).

## What we will not do (strategic)

- No user accounts, comments or user-generated content in early phases.
- No horoscopes, divination tools or "correspondence generators".
- No content copied from non-commercial or no-derivative sources
  (licensing posture, [00](00-project-vision.md)).

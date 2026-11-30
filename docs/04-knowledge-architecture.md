# 04 · Knowledge Architecture

How the knowledge is represented, stored, validated and served. The
evidence vocabulary it uses is defined in
[05](05-evidence-and-provenance.md).

## 1. Recommendation in one paragraph

A **file-based, Git-versioned knowledge repository**: one YAML file per
entity and per claim group, validated against JSON Schemas, compiled by a
build script into static JSON indexes and generated pages. No database
server and no graph database. The graph is *conceptual* (entities and
qualified claims) and is materialised at build time as adjacency
indexes. This is enough for thousands of entities and tens of thousands
of claims; it keeps review in pull requests and history in Git
([ADR-0004](adr/ADR-0004-file-based-knowledge-repository.md)).

## 2. Alternatives evaluated

| Option | Fit | Verdict |
|---|---|---|
| Structured YAML/JSON files + JSON Schema + build-time indexes | Diffable, reviewable, no server, works with static hosting | **Chosen** |
| Markdown with front matter | Good for long prose; weak for many small structured claims | **Used for long prose only** (myth retellings, essays) linked from YAML |
| JSON-LD | Interoperable (schema.org, Wikidata); verbose to author | **Export format later**, not the authoring format |
| SQLite (built at compile time) | Fast queries, one file | Possible later if client-side queries outgrow JSON indexes; not needed now |
| Relational DB server | Needs hosting and admin | Rejected (no requirement) |
| Graph database | Traversal power; heavy, hosted | Rejected for now; the graph is small and queries are known in advance |

## 3. Entities, claims, evidence

Three separate things, never collapsed:

- **Entity:** something that exists in the atlas (a plant, a festival,
  a source). It holds only *identity* and *uncontested descriptive
  facts* (scientific name, the date of an equinox rule).
- **Claim:** an assertion connecting entities or stating something
  contestable, *in a context*, with evidence. "Rowan was used to
  protect cattle at Beltane in Scottish Highland folklore" is a claim,
  not an attribute of rowan.
- **Evidence:** a source plus a locator (page, line, folio, catalogue
  number) and, where useful, a short quotation, supporting or opposing
  a claim.

Claims are **first-class** because they need their own context,
evidence, confidence, alternatives and review status, and because
conflicting claims must coexist without the system choosing a winner.

### Claim structure

| Field | Meaning |
|---|---|
| `id` | Stable id, e.g. `claim:rowan-beltane-protection-highlands` |
| `subject`, `predicate`, `object` | Entities (or a literal for `object`), predicate from a controlled vocabulary (§5) |
| `context` | `traditions`, `regions`, `period` (date range + precision), `hemisphere` where relevant |
| `statement` | One plain-language sentence, as shown to readers |
| `evidenceClass` | From the evidence classification ([05](05-evidence-and-provenance.md) §2) |
| `confidence` | `high`, `moderate`, `low`, `contested` ([05](05-evidence-and-provenance.md) §3) |
| `evidence` | List of `{ source, locator, quote?, supports: true/false, note? }` |
| `alternatives` | Ids of claims that interpret the same thing differently |
| `interprets` | For an interpretation, the claim it interprets |
| `notes` | Editorial explanation |
| `status` | `draft`, `reviewed`, `published` |
| `provenance` | Who/what drafted it (`human`, `ai-assisted`), reviewer, dates |

## 4. Representative examples

Illustrative only: these show the **shape**, and their sources are
placeholders until researched. Nothing here is published content.

```yaml
# content/entities/plants/sorbus-aucuparia.yaml
id: plant:sorbus-aucuparia
type: plant
names:
  scientific: Sorbus aucuparia L.
  common: { en: [rowan, mountain ash], ga: [caorthann], gd: [caorann] }
taxonomy: { family: Rosaceae }
externalIds: { wikidata: null, powo: null }   # filled from the source record, never from memory
season:
  flowering: { months: [5, 6], region: eco:atlantic-europe, source: src:TBD }
  fruiting:  { months: [8, 9, 10], region: eco:atlantic-europe, source: src:TBD }
safety:
  toxicity: "Raw berries contain parasorbic acid; cooked berries are used in jelly."
  source: src:TBD
```

```yaml
# content/claims/rowan.yaml
- id: claim:rowan-beltane-protection-highlands
  subject: plant:sorbus-aucuparia
  predicate: usedInCustom
  object: custom:protective-greenery-may-eve
  context:
    traditions: [tradition:scottish-gaelic]
    regions: [place:scottish-highlands]
    period: { from: 1700, to: 1900, precision: century }
  statement: >-
    In recorded Highland folklore, rowan sprigs were placed over byres and
    tied to cattle on May Eve to protect them.
  evidenceClass: recordedFolklore
  confidence: moderate
  evidence:
    - { source: src:TBD-folklore-collection, locator: "TBD", supports: true }
  status: draft
  provenance: { draftedBy: ai-assisted, reviewedBy: null }

- id: claim:rowan-sacred-tree-ancient-druids
  subject: plant:sorbus-aucuparia
  predicate: sacredTo
  object: tradition:iron-age-druids
  statement: Rowan was a sacred tree of the ancient druids.
  evidenceClass: modernPopular
  confidence: low
  alternatives: [claim:rowan-beltane-protection-highlands]
  notes: >-
    Widely repeated in modern books; no ancient source names rowan in
    connection with druids. Shown so readers can see why it is doubted.
  status: draft
```

```yaml
# content/entities/festivals/samhain-modern-wicca.yaml
id: festival:samhain-wicca
type: festival
names: { en: Samhain }
tradition: tradition:wicca
period: { from: 1950, precision: decade }
date:
  rule: fixed
  calendar: gregorian
  month: 10
  day: 31
  southernHemisphere: { rule: fixed, calendar: gregorian, month: 4, day: 30 }
derivedFrom: [festival:samhain-gaelic-medieval]   # itself a claim with evidence
computedLinks:
  - { event: celestial:cross-quarter, solarLongitude: 225 }
```

```yaml
# content/sources/hutton-stations-of-the-sun.yaml
id: src:hutton-stations-1996
type: source
kind: secondaryScholarly
citation:
  author: Ronald Hutton
  title: "The Stations of the Sun: A History of the Ritual Year in Britain"
  publisher: Oxford University Press
  year: 1996
access: { license: copyrighted, use: referenceOnly }
reliability: { tier: A, note: Standard scholarly history of British seasonal customs }
```

## 5. Controlled vocabularies

Predicates, evidence classes, confidence levels, entity types and
context keys are **closed vocabularies** in `schema/vocab/*.yaml`, so
validation can reject typos and the UI can label every relationship.
Initial predicates (to be refined on real content):

`observedAt`, `occursDuring`, `marksSeason`, `associatedWith` (generic,
discouraged), `usedInCustom`, `eatenAt`, `decorates`, `sacredTo`,
`symbolOf`, `appearsInMyth`, `personificationOf`, `namedAfter`,
`attestedIn`, `derivedFrom`, `revivedFrom`, `flowersIn`, `harvestedIn`,
`growsIn`, `toxicTo`, `alignedWith` (archaeoastronomy),
`interpretedAs`.

## 6. Repository layout of knowledge

```
content/
  entities/<type>/<slug>.yaml      one entity per file
  claims/<topic>.yaml              claims grouped by topic (a plant, a festival)
  prose/<slug>.md                  long text, front matter links to entities
  sources/<slug>.yaml              one source per file
schema/
  entity.<type>.schema.json        JSON Schema per entity type
  claim.schema.json, source.schema.json
  vocab/*.yaml                     predicates, evidence classes, …
```

## 7. Build-time compilation

`scripts/build-knowledge` (Phase 1) reads all content and writes
`dist/data/`:

- `entities/<id>.json`: entity + its claims in both directions, resolved
  labels, sources.
- `index/by-type.json`, `index/by-season-month.json`,
  `index/by-tradition.json`: lists for browsing.
- `index/search.json`: compact search index (names in all languages,
  aliases).
- `graph/edges.json`: for relationship visualizations (only published
  claims).

Plus generated static HTML pages for every entity
([06](06-technical-architecture.md)). Validation runs first; the build
fails on errors ([15](15-testing-and-validation.md)).

## 8. Identifiers

`<type>:<slug>` (`plant:sorbus-aucuparia`, `festival:samhain-wicca`,
`src:hutton-stations-1996`). Slugs are stable once published; renames
leave a redirect entry. External identifiers (Wikidata QIDs, POWO and
GBIF ids, Pleiades ids) are stored in `externalIds` and are the bridge to
open data. They are copied from the source record, never from memory.

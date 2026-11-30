# 11 · Research and Content Strategy

Standards for evidence are in [05](05-evidence-and-provenance.md);
resources in [12](12-source-catalog.md); validation tooling in
[15](15-testing-and-validation.md).

## 1. Content principles

- **Depth over breadth.** Eight well-sourced festival profiles beat fifty
  thin ones. Coverage grows by topic clusters (e.g. "midwinter plants"),
  not by alphabet.
- **Claims before prose.** Research produces claims with evidence;
  summaries and essays are written from reviewed claims.
- **Every published sentence is traceable** to claims or to cited
  sources.

## 2. Workflow (nine stages)

| # | Stage | Who / what | Output | AI role |
|---|---|---|---|---|
| 1 | **Source discovery** | Researcher with search tools, catalogs, bibliographies | Candidate sources list | Suggest candidates and search terms; **every suggestion is verified to exist** before entry |
| 2 | **Source evaluation** | Editor | `source` entry with kind, tier, license, access | Draft the citation from the actual record; never from memory |
| 3 | **Information extraction** | Researcher reading the source | Notes with exact locators and short quotes | Help read and summarise a source the researcher supplies (PD text, owned copy); flag passages |
| 4 | **Claim creation** | Researcher | Draft claims (statement, subject/predicate/object, context) | Draft claims **only from extracted notes**, each tied to a locator |
| 5 | **Citation assignment** | Researcher | Evidence entries with locators | Check every locator resolves to a note |
| 6 | **Relationship creation** | Editor | Predicates from the vocabulary, alternatives linked | Suggest links and possible conflicts with existing claims |
| 7 | **Validation** | Automated tools | Validation report | n/a (deterministic code) |
| 8 | **Editorial review** | Human editor (owner) | `status: reviewed`, evidence class and confidence confirmed | May summarise the evidence for the reviewer; never sets confidence |
| 9 | **Publication** | Build | `status: published` content in the site | n/a |

**Hard rule:** AI output is never evidence. A claim's `evidence` must
cite a source a human has seen; claims drafted with AI carry
`provenance.draftedBy: ai-assisted` until reviewed, and the build refuses
to publish unreviewed claims.

## 3. Claude skills and agents (planned, Phase 1–2)

Following the research-assistant pattern used in the family-tree
project:

- **source-intake** skill: turn a found source into a `source` YAML entry
  with license and tier checks.
- **extract-claims** skill: from a supplied text and page range, draft
  claims with locators.
- **evidence-reviewer** agent: checks a claim group for missing locators,
  over-broad cultural attributions ("the Celts"), modern sources used as
  ancient evidence, and unflagged conflicts.
- **license-checker** agent: verifies asset and source licenses against
  the allowed list before anything enters `assets/` or published content.

## 4. Coverage plan (MVP and soon after)

| Cluster | Contents | Phase |
|---|---|---|
| The eight sabbats | Each: historical antecedents, recorded customs, modern observance, astronomy, hemisphere | 2 |
| Midwinter and May plants | ~12 plants with strong folklore records (holly, ivy, mistletoe, rowan, hawthorn, birch, elder, yew, …) | 2–3 (MVP slice) |
| The sky of the Wheel | Sun's longitude, Pleiades, Sirius, the Moon's names | 1–2 |
| Herbarium core | 30–50 plants | 3 |
| Mythos core | Deities and beings tied to the clusters above, per tradition | 4 |

## 5. Cultural sensitivity

- Living traditions (Wicca, Druidry, Heathenry, and regional folk
  practice) are described from their own published sources and, before
  release, reviewed by at least one informed practitioner per tradition
  where possible.
- No content from closed or initiatory traditions beyond what their
  members have published.
- Avoid presenting any tradition as "really" another (e.g. folk custom
  as "surviving paganism") unless that is a sourced, labelled
  interpretation.
- European-first scope; non-European material is added only with
  appropriate expertise, never as exotic decoration.

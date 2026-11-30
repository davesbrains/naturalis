# 05 · Evidence and Provenance

The canonical home of evidence classes, confidence, citation and
licensing standards. Claims that use them are defined in
[04](04-knowledge-architecture.md).

## 1. Two independent axes

**Evidence class** answers *what kind of evidence is this?*
**Confidence** answers *how sure are we that the claim, in its stated
context, is true?* They are recorded separately, because they vary
independently:

- A modern Wiccan practice can be **very well documented** (high
  confidence) while being **modern** (class `modernReligious`).
- An Iron Age ritual deposit can be **securely attested**
  (`archaeological`, high confidence that it happened) while its
  *meaning* is a separate claim of class `scholarlyInterpretation` with
  low confidence.

## 2. Evidence classes

| Class | Meaning | Example |
|---|---|---|
| `scientific` | Calculated or measured (astronomy, botany) | The date of the 2027 June solstice; rowan's family |
| `primaryHistorical` | Stated in a historical text of the period | Bede on Anglo-Saxon month names (*De temporum ratione*) |
| `archaeological` | Material evidence | A passage-tomb alignment with the winter-solstice sunrise |
| `recordedFolklore` | Recorded by collectors from tradition bearers | Carmichael's *Carmina Gadelica* |
| `ethnographic` | Systematic observation of a community's practice | Folklore commission questionnaires |
| `scholarlyInterpretation` | A scholar's reading of evidence | That Samhain marked the start of the Gaelic year |
| `historicalReconstruction` | A reconstruction filling gaps | Reconstructed Coligny calendar rules |
| `modernReligious` | Documented practice of a living tradition | The eightfold Wheel in Wicca |
| `modernPopular` | Widespread modern belief, books, web | Many "correspondence" lists |
| `disputed` | Actively contested among specialists | (used with `contested` confidence) |
| `speculative` | Plausible, little evidence | Shown only on request |

A claim may combine classes only by being split into separate claims
(fact, then interpretation), linked with `interprets`.

## 3. Confidence

| Level | Meaning |
|---|---|
| `high` | Multiple reliable sources agree; no serious dispute |
| `moderate` | Reliable but single-source, or regionally limited |
| `low` | Weak, late or indirect evidence |
| `contested` | Specialists disagree; alternatives are shown |

Confidence is an **editorial judgement**, recorded with a short note
when not `high`, and never generated automatically.

## 4. Sources

### 4.1 Kinds

`primaryText`, `primaryObject` (artefact, inscription), `edition`
(critical edition of a primary text), `translation`, `folkloreCollection`,
`secondaryScholarly`, `reference` (encyclopedia, database), `dataset`,
`practitionerLiterature`, `popular`.

Translations are separate sources from the original, with the
translator named: translation choices are a common source of
disagreement.

### 4.2 Reliability tiers

| Tier | Typical sources |
|---|---|
| **A** | Peer-reviewed scholarship, critical editions, authoritative datasets (POWO, JPL) |
| **B** | Reputable reference works, older scholarship still cited, well-documented collections |
| **C** | Practitioner literature (authoritative *for modern practice*), dated scholarship (e.g. Frazer), museum popular pages |
| **D** | Popular books and websites, used only as evidence of popular belief (`modernPopular`) |

Tier describes the source in general; the claim's confidence describes
its use in context.

### 4.3 Citation granularity

- Every piece of evidence has a **locator**: page or page range,
  chapter/section, line, folio, catalogue number, dataset record id, or
  a URL fragment for web sources.
- Quotations are **short** (one or two sentences), attributed, and only
  from sources whose license allows quotation (fair-dealing quotation of
  copyrighted works for critique and reference is normally fine; check per
  jurisdiction). No reproduction of NC/ND-licensed text or images.
- **No source is cited that the researcher has not seen.** A citation
  copied from another work is recorded as "cited in" that work.

## 5. Uncertainty and precision

- **Dates:** a range plus precision (`year`, `decade`, `century`,
  `millennium`), or `undated`. "Ancient" is not a date.
- **Places:** a place entity with a precision (`site`, `locality`,
  `region`, `country`, `cultural area`).
- **Cultural attribution:** to the narrowest supportable group and
  period ("Gaelic Scotland, 18th–19th c."), never "the Celts" unless the
  claim is genuinely about that broad group.

## 6. Conflicting evidence

Conflicts are **represented, not resolved**: each position is a claim,
linked through `alternatives`, each with its own evidence and confidence.
The interface shows "Sources disagree" with both readings. Editors may
add a `notes` explanation of the debate.

## 7. Scientific validation

Computed facts carry their method and accuracy (e.g. "Sun position:
astronomy-engine, about 1 arcminute"). Automated tests compare
calculations against an independent oracle, as Calendrica does
([15](15-testing-and-validation.md)).

## 8. Assets and licensing

- Every image, font and dataset has a recorded **source, author,
  license and modifications**, published on a credits page
  (Calendrica's credits page is the model).
- **Allowed in the published product:** public domain, CC0, CC BY,
  OFL, MIT/BSD/ISC/Apache, and **CC BY-SA only for assets that are not
  combined into derivative works** (decision per asset; prefer
  alternatives).
- **Not allowed:** NC, ND, unclear or unknown licenses. Such sources may
  still be *cited* as references.
- Public-domain status is checked for the jurisdictions of publication
  (US and EU at least); scans of old works can carry restrictions from
  the scanning institution.

## 9. Communicating evidence without overwhelming

Detailed design in [08](08-user-experience.md) and
[09](09-visual-design-system.md). In short:

- **Badge** on every claim: a small mark for its evidence class family
  (Attested · Folklore · Interpretation · Modern · Disputed), readable
  by colour *and* shape *and* text.
- **One click** opens the claim: statement, context, sources with
  locators, alternatives.
- **Filters** let readers hide speculative and popular claims.
- An **"About the evidence"** page explains the scheme in plain words.

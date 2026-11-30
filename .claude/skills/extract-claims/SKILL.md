---
name: extract-claims
description: Draft Naturalis claims from a source the owner has supplied or that is openly available (public-domain text, a page range the owner quotes), each tied to an exact locator, for later human review. Use when turning a read source into evidence-backed statements about festivals, plants, customs, myths, places or the sky.
---

# Extract claims (drafts for review)

Draft claims into `content/claims/<topic>.yaml` following
`docs/04-knowledge-architecture.md` §3–5, `docs/05` and
`schema/claim.schema.json`. You draft; the owner reviews and publishes.

## Hard rules

- **AI output is never evidence.** Every claim's `evidence` cites a
  source in `content/sources/` with a **locator** (page, chapter, line,
  folio, record id) where the supporting text actually is. If you have not
  seen the passage, do not write the claim.
- **Only from the text in front of you**: a public-domain text you have
  opened, or passages the owner supplied. Never from memory or general
  knowledge, however confident.
- Always `status: draft` and `provenance: { draftedBy: ai-assisted,
  reviewedBy: null }`. Never set `published` or `reviewed`.
- **Evidence class and confidence are separate** (docs/05 §1–3). A
  well-documented modern practice is `modernReligious` with high
  confidence; an ancient attestation of a custom does not attest its later
  meaning (split fact and interpretation; link with `interprets`).
- **Narrowest context**: the specific tradition, region and period the
  source supports ("Gaelic Scotland, 18th–19th c."), never "the Celts" or
  "ancient pagans" unless the source is genuinely about that.
- **Disagreement is kept**: if sources conflict, write each reading as its
  own claim and link them with `alternatives`.
- Quotations are short (under ~25 words), attributed, and only where the
  source's licence allows (`access.use` not `referenceOnly`).

## Steps

1. Confirm the source entry exists (use the **source-intake** skill if not).
2. Read the passage; note the exact locator for each statement.
3. For each statement, choose subject, predicate (from
   `schema/vocab/vocabularies.yaml`; avoid `associatedWith`), object
   (create the entity file if it does not exist, with only uncontested
   facts), context, `statement` (one plain sentence for readers),
   `evidenceClass`, `confidence` (+ `confidenceNote` when not high).
4. Check against existing claims for duplicates and conflicts; link
   `alternatives`.
5. Run `node scripts/validate.js`; fix all errors.
6. Report to the owner: each draft with its locator and a one-line reason
   for its class and confidence, plus questions where unsure. The owner
   reviews, edits, sets `reviewedBy`, and only then `status: published`.

## Template

```yaml
- id: claim:short-descriptive-slug
  subject: plant:ilex-aquifolium
  predicate: decorates
  object: custom:midwinter-greenery
  context:
    traditions: [tradition:english-folk]
    regions: [place:england]
    period: { from: 1600, to: 1900, precision: century }
  statement: One plain sentence a reader will see.
  evidenceClass: recordedFolklore
  confidence: moderate
  confidenceNote: Why not high.
  evidence:
    - { source: src:…, locator: "p. 42", supports: true }
  status: draft
  provenance: { draftedBy: ai-assisted, reviewedBy: null }
```

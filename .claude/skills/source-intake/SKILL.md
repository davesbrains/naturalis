---
name: source-intake
description: Add a source (book, article, edition, translation, folklore collection, dataset, museum record) to the Naturalis knowledge repository as a checked YAML entry in content/sources/. Use when the owner names or supplies a source to use as evidence, or when research turns up a candidate source.
---

# Source intake

Turn a real source into `content/sources/<slug>.yaml`, following
`docs/05-evidence-and-provenance.md` and `schema/source.schema.json`.

## Hard rules

- **Never invent a source.** Every field comes from the source itself or
  its catalogue record (publisher page, library catalogue, DOI, museum
  record) that you have actually read in this session, or from the owner.
  If you cannot see it, ask or mark the entry `seen: false` with `citedIn`.
- **Never copy a citation from memory.** Titles, authors, years,
  publishers, editions and identifiers are copied from the record.
- A **translation** is its own source (name the translator); so is a
  **critical edition** (name the editor). Pick the one actually used.
- Record **licence and use** honestly (ADR-0007): `reproduce` only for
  public domain / CC0 / CC BY; `quoteShort` or `referenceOnly` for
  copyrighted works; NC/ND works are `referenceOnly`.

## Steps

1. **Identify** the exact work: author/editor/translator, title, edition,
   publisher, year, and a stable identifier or URL (ISBN, DOI, catalogue
   permalink, archive.org or BHL item).
2. **Classify** `kind` from `schema/vocab/vocabularies.yaml`
   (`primaryText`, `edition`, `translation`, `folkloreCollection`,
   `secondaryScholarly`, `reference`, `dataset`, `practitionerLiterature`,
   `popular`, …).
3. **Rate** `reliability.tier` A–D with a one-line `note` explaining why
   (docs/05 §4.2). Practitioner literature is tier C *as history* but
   authoritative for what a modern tradition practises: say so in the note.
4. **Licence**: check the actual terms (the work's age and jurisdiction
   for public domain; the site's terms page for online resources) and
   record `access.licence`, `access.use` and `access.checked` (date).
5. **Write** the YAML with an id `src:<author-or-short-title>-<year>`,
   lower-case, hyphenated.
6. **Validate**: `node scripts/validate.js` must report no errors for it.
7. **Report** to the owner: the entry, how each field was verified, and
   anything uncertain.

## Template

```yaml
id: src:surname-short-title-year
type: source
kind: secondaryScholarly
citation:
  author: "As printed"
  title: "As printed"
  publisher: "As printed"
  year: 1996
  url: "https://…"            # the record you checked
  identifier: "ISBN …"
access: { licence: copyrighted, use: referenceOnly, checked: 2026-12-01 }
reliability: { tier: A, note: "Why this tier" }
seen: true
notes: "Edition used; anything a reader should know"
```

# Naturalis — Engineering and Research Standards

Read `README.md` and `docs/` before working. Canonical homes: vision and
principles in `docs/00`, evidence rules in `docs/05`, architecture in
`docs/06` and `docs/adr/`, open decisions in `docs/17`.

## Working rules

- **Phase gates.** Work only within the current approved phase
  (`docs/13`). Planning documents and ADRs change only with the owner's
  agreement; record decisions in an ADR with a date.
- **Calendrica is read-only from here.** Never modify
  `~/workspace/active/calendars` from Naturalis work. Code copied from it
  (ADR-0002) is copied once, carries a provenance note, and is owned here;
  there is no syncing.
- **Commit and push only when the owner asks.** Never deploy or publish
  without approval.
- **No new dependency without a reason** recorded in an ADR or the
  phase plan.

## Code

- **Follow the design system** (`docs/visual-design-system.md`). Colours
  and fonts come only from tokens in `site/assets/css/tokens.css`; no
  hexadecimal colours in components, instruments or page scripts. New text
  colours must pass `test/design-tokens.test.js`; every visual mark needs a
  non-colour cue and a text equivalent.

- `engine/` is pure science (no DOM, no content); `knowledge/` handles
  content (no drawing); `instruments/` draw what they are given (no
  cultural associations hard-coded); `site/` composes.
- ES modules, JSDoc on exported functions, small modules.
- Science code states its basis and accuracy in its header and has an
  oracle test against an independent implementation or published table.
- Instruments: keyboard operable, text equivalent, colour tokens only
  (light and dark), `prefers-reduced-motion` respected.
- Tests: `npm test` (Jest) and the Playwright checks must pass before any
  commit; add a regression test with every bug fix.

## Research and content

- **Never invent sources, citations, quotations, identifiers or
  scientific values.** If something cannot be verified, mark it
  `TBD`/`verify` and say so.
- **No source is cited that has not been seen.** Record second-hand
  citations as "cited in".
- **AI output is never evidence.** Claims drafted with AI are marked
  `provenance.draftedBy: ai-assisted` and stay `draft` until the owner
  reviews them.
- Every claim: evidence class and confidence set separately; at least
  one source with a locator; the narrowest supportable cultural, regional
  and period context.
- Do not present modern practice or popular belief as ancient; do not
  assume European traditions are related; do not call folk custom
  "surviving paganism" without a sourced, labelled interpretation.
- Living traditions are described in their own published terms and with
  respect.
- Herbal content is history and folklore, never medical advice; include
  toxicity and safety from a botanical or medical source.

## Licensing

- Allowed in the published product: public domain, CC0, CC BY, SIL OFL,
  MIT/BSD/ISC/Apache; CC BY-SA only case by case (ADR-0007).
- Never: NC, ND, unknown. Such works may be cited, not reproduced.
- Every asset and dataset gets a credits-manifest entry (source, author,
  license, changes) before use.
- Code from *Calendrical Calculations* (directly or via Calendrica) is
  not used in the commercial path until licensing is clarified (R-01).

## Privacy

No analytics or tracking without approval; geolocation only on request;
`localStorage` for preferences only, wrapped in try/catch.

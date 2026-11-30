# ADR-0002 Copy Once, Then Own

## Status

Accepted (2026-11-30, by the owner). Supersedes the proposed "pinned vendored copy kept in sync".

## Context

Naturalis needs a few of Calendrica's modules: the Wheel of the Year rules,
Sirius's heliacal rising, the star-wheel and planisphere geometry, planet
positions, the star catalog and its build script, and the astrolabe and
sky-map instruments. The owner wants the two codebases kept separate.
Astronomy comes from astronomy-engine (ADR-0003), so Calendrica's
*Calendrical Calculations*-derived modules are not needed.

## Decision

- The modules Naturalis needs are **copied once** from Calendrica into
  Naturalis's own folders (`engine/`, `instruments/`, `scripts/`), adapted
  to the astronomy-engine facade and Naturalis's styling and context.
- Each copied file starts with a provenance note: the Calendrica path and
  commit it came from, and that it is now maintained independently.
- **No syncing afterwards.** Naturalis owns and changes the copies freely;
  Calendrica is never modified for Naturalis.
- **Nothing derived from *Calendrical Calculations* is copied** (R-01):
  copied modules that call it (for example Sirius, which uses its time and
  coordinate helpers) are rewired to astronomy-engine as part of the copy.
- The relevant Calendrica tests are copied with the code and adapted.
- A shared package may be proposed later only through a new ADR.

## Consequences

The codebases are fully independent; a fix in one is not automatically in
the other (acceptable: the copied code is small and well tested). The
first copy needs care to remove dependencies on CC-derived helpers.

## Alternatives considered

Pinned copy kept in sync with a script (not chosen: the owner prefers
independence); a published shared package (premature); no Calendrica code
at all (would rewrite tested, original work for no gain).

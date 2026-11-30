# ADR-0003 Astronomy Engine Behind a Facade

## Status

Accepted (2026-11-30, by the owner)

## Context

Calendrica's Sun/Moon/rise-set code implements Calendrical Calculations, whose book code is licensed for personal use; applicability to a re-implementation is unclear (R-01). Naturalis keeps commercial options open and needs eclipses, which Calendrica lacks. astronomy-engine (MIT) is already Calendrica's test oracle and provides Sun, Moon, planets, rise/set and eclipses.

## Decision

Naturalis's `engine/sky` facade defines the operations the app needs (positions, phases, equinoxes/solstices, rise/set, twilight, eclipses, heliacal risings). The **default implementation uses astronomy-engine**; Calendrica's original modules (Sirius, star-wheel projection, planet elements) plug in behind the same facade. CC-derived modules are not used in the commercial path unless licensing is clarified. Oracle tests compare against a second implementation or published tables.

## Consequences

Commercially safe, more accurate engine with eclipse support; one more dependency (bundle size to be measured in Phase 1).

## Alternatives considered

Use Calendrica's CC-derived code directly (blocked by R-01); write a new engine (unjustified).

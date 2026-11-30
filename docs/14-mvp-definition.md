# 14 · MVP Definition

**"The Wheel, honestly told":** the smallest Naturalis that shows its
unique value, which is the cross-domain thread with visible evidence, without
broad coverage.

## In scope

1. **Today page** with the context bar (date, place, hemisphere,
   tradition filter).
2. **Wheel of the Year** instrument: computed solstices, equinoxes and
   cross-quarter points; festival marks per tradition; season-systems
   strip; hemisphere switch.
3. **Eight festival pages** (the modern sabbats), each separating
   historical antecedents, recorded folklore and modern practice, with
   an evidence timeline.
4. **Twelve plant pages** chosen for strong folklore records around
   midwinter and May, with botanical essentials, seasonal wheel, safety
   box and connections.
5. **Sky:** astrolabe and sky map (restyled from Calendrica), with the
   Sun's position for each festival and the Moon's phase.
6. **Library:** a page for every cited source, listing what it supports.
7. **About the evidence** page; credits page.

## Out of scope for the MVP

Mythology explorer and relationship graph, atlas map, almanac, recipes,
symbols, eclipses and meteor showers, search beyond simple name lookup,
non-English interface.

## Acceptance criteria

| # | Criterion | How it is checked |
|---|---|---|
| A1 | Every published claim has evidence class, confidence and ≥ 1 source with a locator | Build validation (fails otherwise) |
| A2 | No unreviewed or AI-drafted-unreviewed claim is published | Build validation |
| A3 | The reference journey (Wheel → festival → custom → plant → other tradition → source) completes in ≤ 5 clicks | Playwright journey test |
| A4 | Solstice, equinox and Moon-phase times within a few minutes of an independent oracle over 1900–2100 (tolerances fixed in Phase 1 from measured agreement) | Oracle tests |
| A5 | Hemisphere switch moves astronomical festivals by half a year and labels any festival without a southern rule | Unit + interaction tests |
| A6 | No serious/critical axe violations; every instrument operable by keyboard with a text equivalent | Playwright + axe |
| A7 | Every image, font and dataset appears on the credits page with an allowed license | Credits manifest check |
| A8 | Pages render meaningfully without JavaScript (content, connections, sources) | Test with JS disabled |
| A9 | Performance: first page ≤ 300 KB compressed before instruments load | Build size check |
| A10 | Calendrica is unchanged by Naturalis work | Calendrica's tests and viewer check still pass; no commits to it |
| A11 | Three or more readers can say which parts of the Wheel are ancient vs modern after a visit | Short reader test, notes recorded |

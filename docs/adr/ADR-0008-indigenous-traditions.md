# ADR-0008 Indigenous Peoples' Own Calendars and Traditions

## Status

Accepted (2026-12-01, by the owner)

## Context

Places outside Europe (first Phoenix, Arizona and Burlington, Vermont) bring
the Native nations of those lands into Naturalis. Their seasonal years are
living traditions with their own names and teachings, often with knowledge
that is not for public sharing. Treating them as "equivalents" of the Wheel
of the Year, or describing them only through outsiders' records, would
misrepresent them.

## Decision

1. **Their own calendars, not Wheel equivalents.** A people's seasonal year
   appears as its own tradition and calendar (entity type `calendar` with
   `months`), shown in the season-systems strip for the places it belongs to
   (`months.contextPlaces`). It is not mapped onto the eight festivals, and
   no connection is asserted without a source.
2. **Nation-endorsed sources first.** Claims rest first on sources the nations
   publish or endorse (source kind `communitySource`: tribal governments,
   cultural departments, tribal colleges and language programmes), then on
   museums and agencies working with them. Older outsider ethnography may be
   cited only as an outsider record and labelled as such.
3. **A distinct evidence class.** A people's own account of its living
   tradition is `communityKnowledge` ("Shared by the community"), not
   "folklore" and not "modern practice".
4. **Only what is shared publicly.** No ceremonial detail beyond what the
   nations themselves state; nothing presented as something for readers to
   practise; nothing invented as "Native-inspired".
5. **The nations' own names** for themselves, their languages and their
   ancestors, following their usage (for example Onk Akimel O'odham,
   Xalychidom Piipaash, Huhugam), with the names' sources.
6. **Review.** Ideally a member of the community reviews claims before they
   are published; the review gate (`reviewedBy`) records who.

## Consequences

Coverage grows only as fast as nations publish; where nothing suitable is
found the strip says so rather than filling the gap from secondary sources.
The data model gains `calendar.months` and the `communityKnowledge` class.

## Alternatives considered

Side-by-side comparison with Wheel festivals (declined by the owner);
design inspiration only, without knowledge content (declined); any reputable
source on equal footing (declined in favour of nation-endorsed first).

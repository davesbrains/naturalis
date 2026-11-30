# Festival claims — review sheet

(Yule pilot first; Samhain below.)

All 16 claims in `content/claims/yule-pilot.yaml` are AI-assisted drafts.
Preview them locally with `node scripts/build.js --drafts && node scripts/serve.js`
(drafts are labelled, and refused in CI). To publish a claim: check it, then set
`status: published` and `provenance: { draftedBy: ai-assisted, reviewedBy: <you>, reviewedOn: <date> }`.

## Checks before publishing

| Claim | What to check |
|---|---|
| modranecht-began-the-year | Bede's clause against the printed text (Jones, CCSL 123B, or Giles 1843 vol. 6 p. 178); Wallis p. 53 if available |
| modranecht-ceremonies-unknown | Seen only via Wikipedia's quotation of Wallis: check p. 53 and the Latin |
| giuli-named-from-the-sun | Bede's clause against the printed text |
| hakon-moved-jol-to-christmas, jol-began-on-midwinter-night, slaughter-night-hogmanay-note | Confirm the Wikisource text is Laing 1844 (its index says the Hakon saga is from the Norroena 1907 edition); publisher on the title page |
| jol-midwinter-was-january | Needs a scholarly source on each side of the timing debate before it can be published as anything but "contested" |
| christmas-log-herrick, christmas-brand-candlemas, greenery-down-on-candlemas-eve | Quotes are from Luminarium's transcription of Pollard 1891; spot-check against a scan |
| alban-arthan-at-the-solstice, obod-yule-log-and-evergreens | Pages read 2026-11-30 |
| heathen-yule-twelve-days, heathen-mothers-night-from-bede | Pages read 2026-11-30 |
| wicca-keeps-yule | OU course, section 3.2 |
| wheel-formalised-nineteenth-century | Contested: conflicts with accounts dating the eightfold set to the 1950s. Needs a scholarly source (e.g. Hutton, *Stations of the Sun* or *Triumph of the Moon*, pages from your copy) |

## Not covered by the pilot (needs sources)

- **Plants** (holly, ivy, mistletoe, rosemary, bay): Kew's Plants of the World Online refused automated reading, and no poison-control page on holly or mistletoe berries was found. Plant pages need a botanical source and a safety source before they exist.
- **Wassail, Saturnalia, the modern Yule log's history**: no source read yet.
- **Etymology of Yule / Giuli / jól**: needs a scholarly source.
- **Stonehenge winter-solstice gathering**: English Heritage pages read but not used; can be added.

## What the pilot showed

- The claim model handled competing readings (jól's timing), interpretation on top of fact (Bede's guess; Laing's footnote), and revival vs continuity (Heathen Mother Night).
- Search summaries were sometimes wrong; every quote here was read from the page itself.
- Several key sites refuse automated reading (Kew, Britannica, Project Gutenberg rate limit). Owner-supplied pages will be needed for scholarship.

## Corrections made after the first draft (2026-11-30)

Facts first written from memory were removed: the publisher of Laing's
translation, "Devon clergyman-poet", "about a century after the conversion",
"about 270 years", the date ranges of Anglo-Saxon and Norse paganism, and
Candlemas calendar dates. The timeline's writing dates now each name where
they were read:

| Date | Basis |
|---|---|
| Bede, *De temporum ratione*, c. 725 | codecs.vanhamel.nl, "Date: c.725"; glaemscrafu commentary |
| Hákon's reign, about 937–961 | Laing 1844, Saga of Hakon the Good, note 1 |
| Heimskringla, c. 1230 | Wikipedia "Heimskringla" (lead); authorship by Snorri is assumed, not attested in manuscripts |
| *Hesperides*, 1648 | Wikipedia "Hesperides (poetry collection)" |

Wikipedia is an interim basis: replace it with a scholarly reference when one is to hand.

## Samhain (`content/claims/samhain.yaml`, 11 claims)

| Claim | What to check |
|---|---|
| samain-night-of-demons, samain-fairy-mounds-open | Quotes from archive.org OCR of Meyer, *Revue Celtique* X (1889): check against the printed pages. The tale's date is not established in anything read, so it is undated on the timeline: a scholarly dating (and of MSS H. 2. 16 and Egerton 1782) would place it |
| halloween-spirits-abroad, kail-stocks, burning-nuts, apple-at-the-mirror, hemp-seed | Burns, Kilmarnock 1786, pp. 100–117 (modernised text): spot-check against a facsimile |
| obod-samhain-festival-of-the-dead | OBOD page read 2026-11-30 |
| obod-samhain-celtic-new-year | Low confidence on purpose: a practitioner essay with no source. Needs scholarship for and against |
| wicca-keeps-samhain | OU section 3.2 |
| winter-nights-by-the-moon | The Troth's calendar; kept separate from Samhain |

The hub's date rule (31 October; 1 May in the south) follows OBOD's page; the
Wheel also shows the computed cross-quarter point, which falls about a week later.

Not yet covered: the Coligny calendar's month SAMON (Lyon museum page read: bronze
calendar found at Coligny in 1897, 1st century; Wikipedia says 2nd century), not
used because no source read connects it to Samhain; Serglige Con Culainn (no
readable copy found); guising, bonfires and turnip lanterns (only OBOD's unsourced
account read); J. G. Campbell's Highland collections (not reached).

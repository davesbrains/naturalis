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

## Imbolc, Beltane, Lughnasadh, Litha (`content/claims/imbolc-beltane-lughnasadh-litha.yaml`, 29 claims)

Most older sources here were read in archive.org OCR: check every quotation
against the printed page (Cormac's Glossary 1868; Carmichael 1900; Pennant 1772;
Gwynn 1924; Stow/Kingsford 1908). Quotes with obvious OCR errors were normalised
and say so in a note.

| Festival | Older evidence | Needs |
|---|---|---|
| Imbolc | Cormac's Glossary p. 127 (óimelc = "ewe-milk"); Carmichael pp. 164–173 (Bride's Day, the bed of Bride, the serpent from the knoll; his own "serpent-worship" guess marked speculative) | Glossary date rests on Wikipedia (earliest version ascribed to Cormac, d. 903) |
| Beltane | Cormac's Glossary p. 19 (two fires; cattle-driving clause is marginal); Pennant 1769 p. 95 (Bel-tein caudle and knobbed cake); Carmichael pp. 182–187 (need-fire, a past custom; Christian Beltane blessings) | OBOD's Belenus link marked low; needs scholarship on the name |
| Lughnasadh | Cormac's Glossary p. 99 (festival of Lug); Dindshenchas "Taltiu" (fair at Tailtiu on the Lugnasad of Lug); O'Donovan's 1868 note (still the Irish name for Lammas) | **OBOD's "Anglo-Saxon Chronicle, 921" claim is unverified**: the Chronicle was read only to 495. Dindshenchas copyright (Gwynn 1924, Dublin) to confirm |
| Litha | Bede ch. 15 (Lida months, "gentle/navigable"; Thrilidi leap year); Stow 1603 p. 102 (midsummer bonfires; doors shaded with birch, fennel, St John's wort, orpine, lilies) | English Heritage's alignment statement needs the archaeological report behind it; OBOD's "proto-Druids of the New Stone Age" marked speculative |

Hub dates follow OBOD's pages (1 Feb / 1 May / 1 Aug, with southern equivalents);
Litha follows the computed solstice.

## Ostara and Mabon (`content/claims/ostara-mabon.yaml`, 13 claims, including Litha's naming)

| Claim | What to check |
|---|---|
| eosturmonath-named-after-eostre, halegmonath-month-of-holy-rites | Bede ch. 15 against the printed text (as for Yule) |
| grimm-ostara-goddess-of-dawn | Grimm 1882 (Stallybrass), pp. 290–291, OCR; low confidence on purpose |
| kelly-names-ostara, kelly-names-litha, kelly-names-mabon-1974, kelly-mabon-from-halegmonath, kelly-mabon-rescued-from-underworld | Kelly, Patheos 2017, read in the browser (the site refuses automated reading). Kelly's account says Gwydion rescues Mabon from the underworld; Guest's translation has Arthur's company free him from prison at Gloucester; both readings are kept |
| mabon-in-culhwch | Guest's Mabinogion (1910 reprint), pp. 117, 125, OCR; tale undated |
| obod-alban-eilir, obod-alban-elfed, wicca-keeps-ostara, wicca-keeps-mabon | Pages read 2026-11-30; OBOD gives no southern-hemisphere date for either equinox and does not use the names Ostara or Mabon |

Not used: Grimm's Easter bonfires and Easter-morning beliefs (German folklore he
links to the goddess by inference); Bede's Rhedmonath (March); Wikipedia's
"Harvest Home" and other names (uncited there).

## The twelve plants (`content/entities/plants/`, `content/claims/plants.yaml`, 15 claims)

| Plant | Festival link (source) | Flowering (flora, page) | Safety |
|---|---|---|---|
| Mistletoe *Viscum album* | Christmas greenery (Herrick p. 129) | Bentham 7th ed. p. 212 | RHS C, harmful if eaten |
| Holly *Ilex aquifolium* | Christmas greenery (Herrick pp. 104–105, 129) | Bentham 5th ed. p. 98 | not on RHS list: page says no source yet |
| Ivy *Hedera helix* | Christmas greenery (Herrick p. 129) | Bentham 5th p. 205 | RHS C, harmful if eaten; skin irritant |
| Box *Buxus sempervirens* | Candlemas to Easter (Herrick pp. 104–105) | Bentham 7th pp. 409–410 | none found |
| Yew *Taxus baccata* | after Easter (Herrick) | Bentham 7th p. 432 | RHS B, toxic if eaten |
| Birch *Betula* (genus) | Whitsuntide (Herrick); midsummer (Stow) | Bentham 7th p. 419 | none found |
| Oak *Quercus* (genus) | after Whitsun (Herrick) | Bentham 7th pp. 421–422 | none found |
| Fennel *Foeniculum vulgare* | midsummer (Stow) | Bentham 5th p. 192 | none found |
| St John's wort *Hypericum perforatum* | midsummer (Stow) | Bentham 5th p. 80 | **none found: a medicines-interaction source (NHS/MHRA) is still needed** |
| Orpine *Hylotelephium telephium* | midsummer (Stow) | Bentham 5th p. 161 | none found |
| Hawthorn, May *Crataegus* (genus) | Beltane, May tree (OBOD; Bentham's English names) | Bentham 5th p. 148 | none found |
| Snowdrop *Galanthus nivalis* | Imbolc (OBOD) | Bentham 7th p. 470 | RHS C, harmful if eaten |

Accepted names from the GBIF Backbone Taxonomy (API match, 2026-11-30; CC BY 4.0).
Identifications to confirm: Herrick's "birch", "oaken boughs" and Stow's "long fennel",
"St John's wort" mapped to the genera/species above; Bentham's *Crataegus Oxyacantha*
kept at genus. The ring draws Bentham's season words as meteorological seasons (a
stated convention). Copyright of Rendle's 1924 revision to check (only short phrases
are quoted). Rosemary and bay were left out: not British natives, so no flowering
source yet, and "bays" needs an identification source.

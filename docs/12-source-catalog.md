# 12 · Source Catalog (initial)

Resources to evaluate. **License status** is recorded only where it was
checked on 2026-11-30 (links given); everything else is marked **verify**
and must be confirmed from the resource's own terms before use. Under the
licensing posture ([00](00-project-vision.md)), NC/ND resources may be
read and cited but not reproduced.

Legend for **Use**: ✅ data or assets usable · 📖 reference and citation
only · ❓ verify before deciding.

## Astronomy and archaeoastronomy

| Resource | Coverage | Format | License (checked) | Use | Integration / limits |
|---|---|---|---|---|---|
| astronomy-engine (Don Cross) | Sun, Moon, planets, rise/set, eclipses, ~1′ accuracy | JS library | MIT (from its `package.json` in Calendrica's dev dependencies) | ✅ | Primary engine candidate ([ADR-0003](adr/ADR-0003-astronomy-engine.md)) |
| d3-celestial (Olaf Frohn) | Stars to mag 6, names, constellation lines | JSON | BSD 3-Clause (recorded in Calendrica credits) | ✅ | Already subset in Calendrica |
| Stellarium sky cultures | Constellations of many cultures | Text/JSON per culture | Code GPL-2.0; **each sky culture has its own license; some CC BY-NC-SA or CC BY-ND**; CC BY-SA recommended ([repo](https://www.github.com/Stellarium/stellarium-skycultures), [list](https://stellarium.org/skycultures-list.html)) | ❓ per culture | Only cultures with compatible licenses |
| NASA *Five Millennium Canon of Solar Eclipses* (Espenak & Meeus) | Eclipses −1999 to +3000 | PDF | NTRS record: "Public Use Permitted" ([NTRS](https://ntrs.nasa.gov/citations/20070003587), [NASA](https://eclipse.gsfc.nasa.gov/SEpubs/5MCSE.html)) | ✅ (as reference/check) | The companion *Catalog* NTRS record notes possible copyrighted portions ([NTRS](https://ntrs.nasa.gov/citations/20080040150)); compute eclipses with the engine and use the Canon to check |
| IAU star names (WGSN) | Official proper names | Table | verify | ❓ | |
| International Meteor Organization shower calendar | Annual showers and peaks | Web/PDF | verify | ❓ | Alternatively compute radiant dates from published parameters |
| Clive Ruggles, archaeoastronomy works | Alignments, method | Books | Copyrighted | 📖 | Methodological authority |

## Botany and ethnobotany

| Resource | Coverage | Format | License (checked) | Use | Integration / limits |
|---|---|---|---|---|---|
| Plants of the World Online (Kew) | Accepted names, distributions | Web, API | **Not confirmed**; POWO says its data come from many contributors ([about](https://powo.science.kew.org/about)) | ❓ | Name authority; check terms before storing data |
| IPNI | Plant names | Web/API | CC BY per its terms page ([terms](https://www.ipni.org/terms-and-conditions)) | ✅ | Names and authorities |
| GBIF | Occurrences | API, downloads | Per dataset (CC0, CC BY or CC BY-NC, as published by GBIF) — verify | ✅ filtered | Exclude CC BY-NC datasets for published maps |
| Biodiversity Heritage Library | Historical botanical literature and plates | Scans, Flickr | Public-domain works reusable incl. commercially; in-copyright content CC BY-NC-SA ([FAQ](https://about.biodiversitylibrary.org/?p=2882), [PD guidance](https://about-new.biodiversitylibrary.org/?p=1027)) | ✅ PD items only | Primary illustration source; check jurisdiction |
| Wikimedia Commons | Images, plates | Files | Per file | ✅ PD/CC0/CC BY | Record each file's license |
| Historical herbals (e.g. Gerard 1597, Culpeper 1653) | Historical uses and beliefs | Texts | Public domain (age) — verify the edition/scan | ✅ | `primaryText`; uses are history, never advice |
| USDA PLANTS | North American plants | Web/data | US government work — verify | ❓ | Useful for global-ready later |

## Mythology, folklore and history

| Resource | Coverage | Format | License (checked) | Use | Notes |
|---|---|---|---|---|---|
| Theoi Project | Greek myth with primary texts | Web | **No reuse terms found** ([site](https://www.theoi.com)) | 📖 | Cite primary texts it quotes directly |
| Perseus Digital Library | Classical texts and translations | Web/TEI | Tufts terms prohibit commercial use without authorization ([terms](https://www.perseus.tufts.edu/hopper/help/copyright.jsp)) | 📖 | Use public-domain editions directly where possible |
| Pleiades | Ancient places gazetteer | JSON/CSV/RDF | CC BY (3.0 per its pages) ([datasets](https://zenodo.org/records/8206033/latest), [ISAW](https://isaw.nyu.edu/publications/research-reference/pleiades)) | ✅ | Place ids for classical-world places |
| Wikidata | Entities, ids, labels | API, dumps | CC0 for structured data (widely documented) — verify | ✅ | Bridge identifiers; data is a starting point, not evidence |
| Public-domain primary texts (Bede, *De temporum ratione*; Snorri, *Prose Edda* in pre-1929 translations; Carmichael, *Carmina Gadelica*, 1900) | Months, myths, Gaelic customs | Texts | Public domain by age — verify each edition | ✅ | Prefer editions with stable page numbers |
| National folklore collections (e.g. Ireland's Schools' Collection on dúchas.ie) | Recorded folklore | Web | verify | ❓ | High value for `recordedFolklore` |
| Ronald Hutton (*The Stations of the Sun*; *The Triumph of the Moon*) | History of British ritual year; history of modern paganism | Books | Copyrighted | 📖 | Key secondary authorities |
| Calendrical Calculations (Reingold & Dershowitz) | Calendar algorithms | Book | Personal-use code license ([Cambridge](https://core-prod.cambridgecore.org/core/books/calendrical-calculations/license-and-limited-warranty-and-remedy/F73FE426A25B2F7E633FE282999381C6)) | 📖 | See [16 · R-01](16-risk-register.md) |

## Geography

| Resource | Coverage | License | Use |
|---|---|---|---|
| Natural Earth | Country/region outlines | Public domain (stated by the project) — verify version | ✅ |
| OpenStreetMap | Places, sites | ODbL (share-alike for databases) — verify implications | ❓ |

## Next steps for the catalog

Each ❓ entry gets a dated licence check (link to the terms page) before
it is used, recorded here. New resources are added with the same
columns.

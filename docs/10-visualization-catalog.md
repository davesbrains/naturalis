# 10 · Visualization Catalog

Each visualization must answer a question better than text. Columns:
**Q** question · **Data** · **Technique** · **Interaction** ·
**Effort** (S/M/L) · **Reuse** · **Value** (educational value) ·
**A11y** (accessible equivalent). Phase = first planned phase
([13](13-development-roadmap.md)).

| # | Visualization | Q | Data | Technique | Interaction | Effort | Reuse | Value | A11y | Phase |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Wheel of the Year** | How do festivals, astronomical events and season systems line up through the year? | Computed solstices/equinoxes/cross-quarters; festival date rules; season systems | Concentric radial rings (D3) | Step through year, hemisphere toggle, select ring item → panel | M | Geometry ideas from Calendrica's year wheel; `wiccan.js` rules | High | Ordered table of events | 1 |
| 2 | **Astrolabe** | Where are the Sun and stars, and what time is it by them? | Engine sky state, bright stars | Stereographic projection (existing) | Rotate rete, set date/place | S (reuse) | `astrolabe.js`, `sky-reading.js` | High | Readout list | 1 |
| 3 | **Sky map / planisphere** | What can I see tonight from here? | Star catalog (mag ≤ 5), planets, Moon | All-sky horizon projection (existing) | Time scrub, select object → panel with names and myths | S (reuse) | `star-wheel.js`, `planisphere.js`, catalog | High | Visible-objects list | 1 |
| 4 | **Season systems strip** | Why are there several "starts of winter"? | Five season systems for place/year | Parallel horizontal bands on a year axis | Hover/focus to compare | S | — | High | Table | 1 |
| 5 | **Lunar phase calendar** | What is the Moon doing this month, and which festivals follow it? | Engine phases; lunar festival rules | Month grid of phase glyphs | Step months | S | Calendrica's moon phases | Medium | List of phases | 2 |
| 6 | **Daylight and declination curve** | How much light is there through the year here, and why the solstice matters | Engine sunrise/sunset for place | Line/area chart with festival markers | Place change, scrub | S | `sunrise` facade | High | Table of day lengths at festivals | 2 |
| 7 | **Festival evidence timeline** | Which parts of this festival are ancient, recorded, revived or modern? | Claims with periods and evidence classes | Timeline lanes by evidence class | Select claim → card | M | — | **Very high** (core of Naturalis) | Ordered list | 2 |
| 8 | **Botanical seasonal wheel** | When does this plant flower, fruit and get gathered, here? | Plant season data by region | Radial month ring per phenophase | Region change; compare plants | M | Wheel geometry | High | Month table | 3 |
| 9 | **Herbarium season filter** | What is in season now? | Plant seasons | Month wheel as a filter control | Drag month | S | #8 | Medium | Select box | 3 |
| 10 | **Relationship graph (focus + context)** | How is this entity connected across domains? | Published claims (edges) | Ego network, 1–2 hops, grouped by predicate | Expand node, filter by evidence/tradition | L | — | High if kept small; low as a hairball | Connections list (canonical) | 4 |
| 11 | **Myth versions comparison** | How do versions of a myth differ? | Myth versions with sources | Aligned columns of episodes | Toggle versions | M | — | High | Side-by-side text | 4 |
| 12 | **Cultural timeline** | When were these traditions active, and when revived? | Tradition periods | Gantt-like lanes, revival segments distinct | Zoom, select | M | — | High | Table | 4–5 |
| 13 | **Cultural atlas map** | Where were these traditions, by period? | Regions per tradition/period (Natural Earth, Pleiades) | Choropleth/outline map + time slider | Time scrub, select region | L | — | High | Region list per period | 5 |
| 14 | **Plant distribution map** | Where does this plant grow (natively, introduced)? | GBIF occurrences (aggregated) or POWO distributions (license permitting) | Dot density / region shading | Zoom limited | M | #13 | Medium | Region list | 5 |
| 15 | **Archaeoastronomy alignment** | Does this monument line up with a sunrise? | Site azimuth + engine sunrise azimuth for epoch | Horizon diagram with sunrise arc by date | Scrub year/epoch | M | Calendrica sky geometry | High | Text explanation | 5 |
| 16 | **Festival comparison** | How do the same seasons get marked across traditions? | Festivals by tradition, date rules | Small multiples of wheels or aligned year axis | Pick traditions | M | #1 | High | Table | 5 |
| 17 | **Source network** | Which sources support which claims, and how dependent is the story on one source? | Claims ↔ sources | Bipartite graph or matrix | Select source | M | #10 | Medium (great for editors) | Table | 6 |
| 18 | **Eclipse and meteor-shower calendar** | What sky events are coming, and which are visible here? | Engine eclipses; shower list | Annotated year timeline | Filter visible | M | — | Medium | List | 2 |

**Deprioritised:** a full 3-D celestial sphere (impressive, adds little
over #2/#3 for these questions); force-directed whole-graph views
(hairballs); animated "cosmic" backgrounds.

**Rules applied to every visualization:** a "how to read this" note;
labels on the chart rather than legends where possible; evidence badges
on cultural marks; text equivalent always available; keyboard operation.

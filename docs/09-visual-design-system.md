# 09 · Visual Design System (preliminary)

Direction: **a beautifully engraved natural-history atlas**, drawing on
historical astronomical instruments, celestial atlases, botanical
engravings, herbals, manuscripts and almanacs, without becoming a
pastiche, a fantasy interface or an occult storefront. Restraint is the
rule: one engraved image is worth more than ten textures.

## 1. Relationship to Calendrica

Calendrica is cool blue and grey, modern and instrument-like.
Naturalis is warmer and more illustrated, but **shares the lapis accent
and the instrument line style**, so the two read as companions. Both use
CSS custom-property tokens and redefine them for dark mode.

## 2. Colour tokens

| Token | Light (paper) | Dark (night) | Use |
|---|---|---|---|
| `--paper` | #F6F1E7 (warm off-white, not yellow) | #0F1724 (night ink) | Page background |
| `--surface` | #FFFDF8 | #172235 | Cards |
| `--ink` | #1E2430 (iron-gall black-blue) | #E9E4D8 | Body text |
| `--muted` | #5E6470 | #A9B0BC | Secondary text |
| `--rule` | #D9CFBD | #2C3A52 | Lines, borders |
| `--lapis` | #1F4E9C (shared with Calendrica's family) | #7FA6E8 | Links, Heavens |
| `--verdigris` | #2F6F61 | #6CC2AE | Earth |
| `--ochre` | #85590E | #E0B25A | Seasons, highlights (gold leaf, sparingly) |
| `--vermilion` | #A8352A (rubrication) | #E57F6F | Mythos accents, initials, warnings |

Domain colours appear as thin accents (a rule, an icon, a tab underline),
never as large fills. Contrast: all text ≥ 4.5:1 on its background;
checked in tests.

## 3. Typography

All OFL-licensed (commercial-safe):

| Role | Face | Notes |
|---|---|---|
| Display (titles) | **EB Garamond** or **Cormorant Garamond** | Old-style, engraved feel |
| Body | **Source Serif 4** or EB Garamond at text sizes | Long reading |
| Interface, labels, data | **Source Sans 3** | Clarity at small sizes |
| Specimen text | Noto Sans Runic, Noto Sans Ogham, Noto Serif (Greek), Noto Sans Symbols 2 (astronomical/alchemical) | Rendered from fonts, as Calendrica does |

Scale: 1.25 modular; generous line height (1.55 body); small caps for
evidence labels and labels on instruments.

## 4. Illustration

- **Style:** line engraving and stipple, single ink colour with at most
  one wash; botanical plates in the manner of 16th–19th-century herbals.
- **Sources:** public-domain plates (Biodiversity Heritage Library items
  whose works are public domain; Wikimedia Commons items with PD/CC0/CC BY
  licenses, [12](12-source-catalog.md)), cleaned and recoloured to ink, with
  every change recorded on the credits page; original commissioned or
  drawn work for gaps.
- **Never** imply an illustration is a historical artefact when it is a
  modern drawing; captions say which.

## 5. Iconography

A small set of engraved-line icons (1.5px stroke, round joins): domains
(sun-in-circle, wheel, leaf, open book), evidence badges, instrument
controls. Astronomical symbols from Unicode/Noto where they exist.

## 6. Evidence badges

| Family | Label | Shape | Colour |
|---|---|---|---|
| Science | Computed / Measured | ◆ diamond | lapis |
| Attested | Attested (text, archaeology) | ● filled circle | ink |
| Folklore | Recorded folklore / ethnography | ◐ half circle | verdigris |
| Interpretation | Interpretation / Reconstruction | ○ open circle | ochre |
| Modern | Modern practice | ▲ triangle | lapis outline |
| Popular | Popular belief | △ open triangle | muted |
| Disputed / speculative | Disputed · Speculative | ◇ dashed | vermilion |

Shape + text + colour, so they work in monochrome print and for colour
blindness. Confidence is a separate small mark (three dots, filled by
level; "contested" shows a split dot).

## 7. Texture and layout

- At most a faint paper grain on the page background (CSS, < 10 KB);
  no torn edges, wax seals or parchment scrolls.
- Layout: a reading column (max 70ch) plus a wide "plate" area for
  instruments and illustrations; on phones the plate comes first, then
  text, then connections.
- Generous margins; hairline rules; drop caps only on long essays.

## 8. Visualization conventions

- Instruments are drawn like brass and paper instruments: fine rules,
  engraved scales, labelled rings; no glossy 3-D.
- Radial charts start at the top with the year's start of the chosen
  system and run clockwise; hemisphere and start are always labelled.
- Computed elements (Sun, Moon) use lapis; cultural layers use the
  domain colours; evidence badges mark cultural items on charts too.
- Every chart has a text alternative and a "how to read this" note.

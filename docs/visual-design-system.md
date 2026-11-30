# Visual Design System — The Illuminated Naturalist

The canonical reference for how Naturalis looks. The implementation is
`site/assets/css/tokens.css` (all colour and type tokens) and
`site/assets/css/naturalis.css` (components, which use tokens only).
`test/design-tokens.test.js` checks contrast; `scripts/check.js` runs axe
in both themes.

## 1. Design philosophy

Naturalis should feel like a beautifully illustrated historical atlas
brought to life: antique celestial atlases, brass instruments,
illuminated manuscripts, botanical engravings, herbals, natural history
museums, leather-bound reference books and seasonal almanacs.
Sophisticated, scholarly, organic, timeless.

**Avoid:** SaaS aesthetics; bright or neon colours; heavy gradients;
astrology-site, gothic, occult-storefront or fantasy-game looks;
decoration that gets in the way of reading or of scientific information.

**Hierarchy of colour:** forest green, antique gold and parchment are the
permanent brand. Navy, crimson, amethyst and teal identify domains and
appear as accents (headings, selected states, rules, instrument details),
never as large competing fields. Neutrals give breathing room.

## 2. Palettes (primitive tokens)

### Core brand

| Token | Hex | Purpose |
|---|---|---|
| `--naturalis-forest` | `#183D32` | Primary brand, navigation, nature |
| `--naturalis-navy` | `#14243D` | Astronomy |
| `--naturalis-crimson` | `#8C2438` | Festivals, ceremony |
| `--naturalis-amethyst` | `#503568` | Mythology, folklore, symbolism |
| `--naturalis-teal` | `#205C60` | Geography, water, ecology |
| `--naturalis-gold` | `#C5A059` | Brand accents, celestial details, ornament |
| `--naturalis-copper` | `#AD7047` | Artefacts, harvest, secondary accents |
| `--parchment` | `#F1E7D2` | Reading surfaces |

### Neutrals

`--obsidian #101815` · `--deep-forest #101D19` · `--charcoal-ink #252A27` ·
`--weathered-bronze #84632D` · `--muted-sage #A3AD96` · `--warm-stone #BDB5A5` ·
`--old-paper #E7DCC3` · `--parchment #F1E7D2` · `--ivory #FAF6EB`

### Domains

| Domain | Section | Palette (dark → light) |
|---|---|---|
| **The Heavens** (sapphire and gold) | Heavens | `#14243D` `#243D63` `#526D96` `#C5A059` `#E6E9F0` |
| **The Seasons** (ruby and copper) | Seasons | `#591B29` `#8C2438` `#B84D59` `#AD7047` `#F1E7D2` |
| **The Earth** (emerald and jade) | Earth | `#102D24` `#183D32` `#35634A` `#829B68` `#E5E9D7` |
| **The Mythos** (amethyst and gold) | Mythos | `#2C203E` `#503568` `#78568E` `#C5A059` `#E9DFF0` |
| **Geography and ecology** (teal and bronze) | Traditions (atlas) | `#205C60` with weathered bronze |
| **Library** (copper) | Library | `#AD7047` |

A page's section sets `body[data-domain]`, which sets `--domain-text`
and `--domain-accent` for its headings, labels and rules.

### Festivals (Wheel of the Year)

| Festival | Identity | Token | Hex |
|---|---|---|---|
| Yule | Winter sapphire | `--festival-yule` | `#243D63` |
| Imbolc | Frosted amethyst | `--festival-imbolc` | `#B7A4CF` |
| Ostara | Spring jade | `--festival-ostara` | `#829B68` |
| Beltane | Ruby crimson | `--festival-beltane` | `#8C2438` |
| Litha | Solar gold | `--festival-litha` | `#C5A059` |
| Lughnasadh | Harvest copper | `--festival-lughnasadh` | `#AD7047` |
| Mabon | Autumn garnet | `--festival-mabon` | `#955034` |
| Samhain | Twilight amethyst | `--festival-samhain` | `#503568` |

These are **Naturalis design conventions, not historical festival
colours**; the Wheel page says so. A festival entity opts in with
`wheelKey` (schema enum); the class `festival-<key>` sets `--festival`
for the wheel mark, legend swatch and the festival page's header rule.
Every festival mark has an outline (`--festival-outline`) because several
festival colours are faint on one theme or the other (§6).

## 3. Token architecture

1. **Primitive tokens** (`:root`, top of `tokens.css`): the exact brand
   values above, the sky-brightness scale, fonts, and accessible variants
   prefixed `--a11y-` (§6).
2. **Semantic tokens** (per theme): `--surface-primary|secondary|tertiary`,
   `--text-primary|secondary|muted|accent|on-brand`, `--link`,
   `--link-hover`, `--accent` (decorative linework), `--ornament` (gold
   leaf), `--border`, `--border-strong`, `--focus-ring`, `--button-*`,
   `--selected-*`, `--disabled-*`, `--nav-*`, `--card-*`, `--tooltip-*`,
   `--dialog-bg`, `--input-*`, `--status-success|warning|error|info`,
   `--domain-<domain>-text|accent`, `--viz-surface`,
   `--viz-celestial-bg`, `--viz-grid`, `--viz-label`, `--viz-label-muted`,
   `--viz-instrument`, `--viz-selection`, `--festival-outline`.
3. **Component tokens**: `--wheel-*`, `--skymap-*`, `--astrolabe-*`,
   `--brand-*`, `--footer-link`, `--evidence-*`.

**Rule:** components and instruments use semantic or component tokens.
Only `tokens.css` holds hexadecimal values; a search for raw colours
outside it should find nothing.

## 4. Themes

| | The Illuminated Manuscript (light) | The Midnight Observatory (dark) |
|---|---|---|
| Primary surface | Parchment `#F1E7D2` | Deep forest `#101D19` |
| Secondary surface | Ivory `#FAF6EB` | Obsidian `#101815` |
| Tertiary surface | Old paper `#E7DCC3` | Forest `#183D32` |
| Text | Charcoal ink `#252A27` | Parchment `#F1E7D2` |
| Accent text | Forest `#183D32` | Gold `#C5A059` |
| Decorative accent | Weathered bronze `#84632D` | Gold `#C5A059` |
| Borders | Warm stone `#BDB5A5` | Weathered bronze `#84632D` |
| Navigation band | Forest green | Obsidian |
| Celestial instruments | Midnight navy | Midnight navy |

**Mechanism:** a short script in each page's `<head>` sets
`html[data-theme]` before first paint from the reader's stored choice
(`localStorage["naturalis-theme"]`: `system`, `light`, `dark`), else the
system preference. The Theme selector in the masthead
(`site/js/theme.js`) changes it live, persists it, follows system
changes while "System" is chosen, and dispatches `naturalis:theme`.
Without JavaScript the `prefers-color-scheme` media query applies the
dark tokens. SVG instruments use CSS tokens, so they re-colour instantly
without redrawing; any future Canvas drawing must read colours from the
computed tokens on `naturalis:theme`, never from duplicated hex values.

## 5. Typography

| Role | Typeface | Token | Weights loaded |
|---|---|---|---|
| Brand, wordmark, major display | Cinzel | `--font-brand` | 600 |
| Editorial headings | Cormorant Garamond | `--font-heading` | 600, 500 italic |
| Long-form reading | Source Serif 4 | `--font-reading` | 400, 400 italic, 600 |
| Navigation and interface | Source Sans 3 | `--font-interface` | 400, 600 |
| Astronomical data, coordinates | IBM Plex Mono | `--font-data` | 400 |

All SIL Open Font License 1.1; Latin subsets, self-hosted (176 KB in all,
WOFF2, `font-display: swap`), copied at build time from the Fontsource
packages with their licence texts (credits page). Fallbacks are system
serif and sans faces. Cinzel is reserved for the wordmark, motto, compass
letters and instrument hubs; it is never used for running text.

## 6. Accessibility (WCAG 2.2 AA)

Measured contrast decided where each colour may be used.
`test/design-tokens.test.js` re-checks every text role on every surface
in both themes; axe runs on every page in both themes.

**Adjustments** (canonical brand colours unchanged; variants added):

| Issue | Measured | Variant / rule |
|---|---|---|
| Antique gold on parchment | 2.0:1 | Gold is decorative in the light theme (rules, ornaments, the wordmark on the green band, where it is 5.5:1). Accent text uses forest green. |
| Weathered bronze on parchment | 4.49:1 | Decorative linework and focus rings only (≥ 3:1); never small text. |
| Copper as text on parchment | 3.3:1 | `--a11y-copper-on-light` `#8E5730` (4.8:1) for library headings. |
| Muted text | — | `--a11y-muted-on-light` `#5C5A52` (5.6:1); sage `#A3AD96` in dark (7.4:1). |
| Domain colours as text on dark surfaces | navy 1.1, crimson 2.0, amethyst 1.7, teal 2.3, forest 1.5 | Light variants: heavens `#9DB4DA`, seasons `#E3939B`, earth `#A9C08F`, mythos `#C2A7DA`, geography `#7FC0BF`, library `#D99A6E` (all ≥ 5:1 on deep forest, forest and navy). |
| Link colour on dark | gold 7.1 (but gold also marks ornament) | `--a11y-gold-link-on-dark` `#D8BC82` (9.4:1). |
| Festival colours as marks | Yule 1.6:1 on dark; Imbolc 1.9:1 on light | Every festival mark has an outline in `--festival-outline` (ink in light, parchment in dark), and festivals are always labelled by name. |

**Never colour alone:** evidence badges combine shape, word and colour;
wheel marks differ by shape and line style (solid ring for solstices and
equinoxes, dashed for cross-quarters, filled for festivals); selected
states change stroke width as well as colour. Interactive controls keep
visible focus rings (`--focus-ring`, ≥ 3:1). Colour-vision: the domain
and festival palettes are always paired with text labels; the evidence
palette uses distinct shapes so it survives protanopia and
deuteranopia.

## 7. Visualization colour conventions

Five kinds of colour, never conflated:

| Kind | Used for | Tokens |
|---|---|---|
| **Brand** | Identity, chrome, instrument metalwork | `--naturalis-*`, `--ornament`, `--viz-instrument` |
| **Domain** | Which part of the atlas you are in | `--domain-*` |
| **Categorical** | Kinds of things in a chart (evidence classes, festivals, season systems) | `--evidence-*`, `--festival-*`, `--wheel-season-*` |
| **Sequential / scientific** | Quantities and physical states | `--sky-day` → `--sky-night` (sky brightness by Sun altitude) |
| **Selection** | What the reader has selected or focused | `--viz-selection`, `--focus-ring` |

Rules:

- Celestial surfaces are midnight navy in both themes; gold for
  instrument markings, rims and selected outlines; ivory, moonlight and
  muted blue for stars, labels and figures.
- **Scientific encodings keep their meaning.** The sky map's background
  is a sequential scale of sky brightness (day, civil, nautical,
  astronomical twilight, night): it was re-tinted towards navy but keeps
  its order and steps. Any future spectral-class star colours, heatmaps
  or diverging scales must use perceptually ordered scales and must not
  be recoloured to the brand.
- Decoration never sits over data: ornaments live in margins, rims and
  dividers.

## 8. Component conventions

- **Masthead:** forest band (obsidian at night) with a gold rule; Cinzel
  wordmark "NATURALIS" and the tagline *An Atlas of Nature, Time, and
  Lore* in Cormorant italic. Current section: gold underline.
- **Footer:** the motto CAELUM · TERRA · TEMPUS · MYTHOS in Cinzel gold,
  with an accessible label ("Sky, earth, time, myth").
- **Headings:** Cormorant 600 in the domain's text colour; h2 with a
  fine rule.
- **Plates** (instruments): a card with a double inner rule, like a
  mounted engraving.
- **Ornamental divider:** `.ornament`, fine gold rules either side.
- **Buttons and inputs:** ivory/obsidian with stone/bronze borders;
  selected states use `--selected-*`; disabled use `--disabled-*`.

## 9. Correct and incorrect use

| Do | Don't |
|---|---|
| Gold for rims, rules, the wordmark on green, selected outlines in the dark theme | Gold text on parchment |
| A domain colour for a section's headings and kicker | Fill whole pages or panels with jewel tones |
| Festival colour + outline + name | A coloured dot with no label |
| Navy sky surface with ivory stars | Brand-colour the sky-brightness scale out of order |
| Add a token in `tokens.css`, then use it | Write a hex value in a component |

## 10. For contributors

1. Need a colour? Use an existing semantic or component token; if none
   fits, add a component token in `tokens.css` that points at a
   primitive, for both themes if needed.
2. Text colours must pass `test/design-tokens.test.js`; add new text
   roles to its list.
3. New instruments: style with classes and tokens (not inline hex), give
   every mark a non-colour cue, and include a text equivalent.
4. New fonts or weights need a reason; add them to `fonts.css` and the
   build's font list, with their licence.
5. Calendrica has its own palette; never import Naturalis tokens into
   Calendrica or vice versa.

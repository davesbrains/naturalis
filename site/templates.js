/**
 * Page templates as plain functions (ADR-0005): no template language, just
 * JavaScript template strings with escaping. Used by scripts/build.js.
 *
 * Paths are relative (`root` is "../" repeated to the site root), so the
 * site works both locally and under GitHub Pages' /naturalis/ prefix.
 */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text for HTML content and attributes. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const D3_URL = 'https://cdn.jsdelivr.net/npm/d3@7.9.0/+esm';

/** Where an entity type's pages live (docs/07 §1). */
export const TYPE_PATHS = Object.freeze({
  festival: 'seasons/festivals', plant: 'earth/plants', custom: 'mythos/customs', deity: 'mythos/deities',
  being: 'mythos/beings', myth: 'mythos/myths', symbol: 'mythos/symbols', tradition: 'traditions',
  calendar: 'seasons/calendars', celestialObject: 'heavens', place: 'earth/places', archaeologicalSite: 'earth/sites', recipe: 'seasons/recipes',
});
const slugOf = (id) => id.split(':')[1];
export const entityPath = (id) => {
  const type = id.split(':')[0];
  if (type === 'src') return `library/${slugOf(id)}/`;
  return `${TYPE_PATHS[type] ?? `${type}s`}/${slugOf(id)}/`;
};

export const NAV = Object.freeze([
  ['', 'Today'], ['heavens/', 'Heavens'], ['seasons/', 'Seasons'], ['earth/', 'Earth'],
  ['mythos/', 'Mythos'], ['traditions/', 'Traditions'], ['library/', 'Library'],
]);

/** The whole page around a body. `active` is the NAV path of the current section. */
const DOMAIN_OF = { 'heavens/': 'heavens', 'seasons/': 'seasons', 'earth/': 'earth', 'mythos/': 'mythos', 'traditions/': 'traditions', 'library/': 'library' };

/** Resolve the theme before first paint: the reader's choice, else the system preference. */
const THEME_BOOT = "(function(){var d=document.documentElement,p='system';try{p=localStorage.getItem('naturalis-theme')||'system'}catch(e){}"
  + "var r=p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;d.setAttribute('data-theme',r);d.setAttribute('data-theme-pref',p)})();";

/**
 * Versioned base for styles and scripts: each build lives under v/<version>/, so a browser
 * never mixes cached files from an older deploy with new ones (GitHub Pages caches for 10 minutes).
 */
export function layout({ title, description = '', root, active = null, body, scripts = [], version = 'dev' }) {
  const asset = `${root}v/${version}/`;
  const nav = NAV.map(([path, label]) => `<a href="${root}${path}"${path === active ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('');
  const domain = DOMAIN_OF[active] ?? '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Naturalis</title>
<script>${THEME_BOOT}</script>
<meta name="description" content="${esc(description || 'An interactive atlas of celestial cycles, seasonal traditions and ancient lore.')}">
<link rel="stylesheet" href="${asset}assets/css/naturalis.css">
<script type="importmap">{"imports":{"astronomy-engine":"${asset}vendor/astronomy-engine.js","d3":"${D3_URL}"}}</script>
</head>
<body${domain ? ` data-domain="${domain}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="masthead"><div class="masthead-inner">
  <a class="brand" href="${root}"><span class="wordmark">NATURALIS</span><span class="tagline">An Atlas of Nature, Time, and Lore</span></a>
  <div class="nav-row">
    <nav class="domains" aria-label="Sections">${nav}</nav>
    <label class="theme-switch">Theme <select id="theme-select"><option value="system">System</option><option value="light">Manuscript (light)</option><option value="dark">Observatory (dark)</option></select></label>
  </div>
</div></header>
<div id="context-bar" class="context-bar" data-root="${root}" data-asset="${asset}"></div>
<main id="main">
${body}
</main>
<footer class="footer"><div class="footer-inner">
  <p class="motto" aria-label="Sky, earth, time, myth">CAELUM · TERRA · TEMPUS · MYTHOS</p>
  <p>Naturalis is a companion to <a href="https://davesbrains.github.io/calendrica/viewer/">Calendrica</a>.
  <a href="${root}about/evidence/">How evidence works</a> · <a href="${root}about/credits/">Credits</a></p>
</div></footer>
<script type="module" src="${asset}js/theme.js"></script>
<script type="module" src="${asset}js/context-bar.js"></script>
${scripts.map((s) => `<script type="module" src="${asset}${s}"></script>`).join('\n')}
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Evidence

/** Reader-facing badge for an evidence class: shape + text + colour (docs/09 §6). */
export function badge(evidenceClass, vocab) {
  const cls = vocab.evidenceClasses[evidenceClass];
  if (!cls) return '';
  return `<span class="badge badge-${esc(cls.family)}" title="${esc(cls.label)}"><span class="badge-mark" aria-hidden="true"></span>${esc(cls.label)}</span>`;
}

/** Confidence as three dots with a text label. */
export function confidenceMark(confidence) {
  const filled = { high: 3, moderate: 2, low: 1, contested: 0 }[confidence] ?? 0;
  const dots = [0, 1, 2].map((i) => `<span class="dot${i < filled ? ' on' : ''}${confidence === 'contested' ? ' split' : ''}"></span>`).join('');
  return `<span class="confidence" title="Confidence: ${esc(confidence)}"><span aria-hidden="true">${dots}</span><span class="visually-hidden">Confidence: </span>${esc(confidence)}</span>`;
}

const formatPeriod = (p) => (p ? `${p.from ?? '…'}–${p.to ?? 'present'}` : '');

/** One claim, as a disclosure card: badge, statement, then context, sources and alternatives. */
export function claimCard(c, { vocab, root, sourceById, showSubject = false }) {
  const otherLink = c.objectIsLiteral && c.direction === 'out'
    ? esc(c.otherLabel)
    : `<a href="${root}${entityPath(c.otherId)}">${esc(c.otherLabel)}</a>`;
  const predicate = vocab.predicates[c.predicate] ?? c.predicate;
  // The summary is plain text (no links inside a disclosure control); the link to the other entity is in the body.
  const relation = showSubject
    ? `<b>${esc(c.subjectLabel)}</b> ${esc(predicate)} ${esc(c.otherLabel)}`
    : c.direction === 'out' ? `${esc(predicate)} ${esc(c.otherLabel)}` : `${esc(c.otherLabel)} ${esc(predicate)} this`;
  const evidence = c.evidence.map((ev) => {
    const s = sourceById.get(ev.source);
    const title = s ? s.citation.title : ev.source;
    return `<li><a href="${root}${entityPath(ev.source)}">${esc(title)}</a>${ev.locator ? `, ${esc(ev.locator)}` : ''}${ev.supports ? '' : ' <em>(against)</em>'}${ev.quote ? `: “${esc(ev.quote)}”` : ''}</li>`;
  }).join('');
  const ctx = [
    c.context?.traditions?.length ? `Tradition: ${(c.contextLabels?.traditions ?? c.context.traditions).map(esc).join(', ')}` : '',
    c.context?.regions?.length ? `Region: ${(c.contextLabels?.regions ?? c.context.regions).map(esc).join(', ')}` : '',
    c.context?.period ? `Period: ${esc(formatPeriod(c.context.period))}` : '',
  ].filter(Boolean).join(' · ');
  return `<details class="claim" id="${esc(c.id.replace(':', '-'))}">
  <summary>${badge(c.evidenceClass, vocab)} <span class="relation">${relation}</span>${c.status && c.status !== 'published' ? ' <span class="draft-mark">Draft, not reviewed</span>' : ''}</summary>
  <div class="claim-body">
    <p>${esc(c.statement)}</p>
    ${c.objectIsLiteral && c.direction === 'out' ? '' : `<p class="muted">Connects to ${otherLink}</p>`}
    ${ctx ? `<p class="muted">${ctx}</p>` : ''}
    <p>${confidenceMark(c.confidence)}${c.confidenceNote ? ` <span class="muted">${esc(c.confidenceNote)}</span>` : ''}</p>
    <ul class="evidence">${evidence}</ul>
    ${c.notes ? `<p class="muted">${esc(c.notes)}</p>` : ''}
    ${c.alternativeLinks?.length ? `<div class="muted">Other readings:<ul>${c.alternativeLinks.map((a) => `<li><a href="${root}${entityPath(a.subject)}#${esc(a.id.replace(':', '-'))}">${esc(a.statement)}</a></li>`).join('')}</ul></div>` : ''}
  </div>
</details>`;
}

/** The shared entity page skeleton (docs/07 §2). */
export function entityPage(page, { vocab, root, sourceById }) {
  const e = page.entity;
  if (page.profile?.claims) return festivalProfilePage(page, { vocab, root, sourceById });
  const groups = new Map();
  for (const c of page.claims) {
    const key = vocab.predicates[c.predicate] ?? c.predicate;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const connections = [...groups].map(([label, list]) => `<section class="connection-group"><h3>${esc(label)}</h3>${list.map((c) => claimCard(c, { vocab, root, sourceById })).join('\n')}</section>`).join('\n');
  const sources = page.sources.map((s) => `<li><a href="${root}${entityPath(s.id)}">${esc(s.citation.title)}</a>${s.citation.author ? `, ${esc(s.citation.author)}` : ''}${s.citation.year ? ` (${esc(s.citation.year)})` : ''}</li>`).join('');
  const sci = e.names?.scientific ? `<p class="scientific"><i>${esc(e.names.scientific)}</i></p>` : '';
  const safety = e.type === 'plant' || e.safety ? safetyBox(e, sourceById, root) : '';
  return {
    title: e.label,
    body: `<article class="entity entity-${esc(e.type)}${e.wheelKey ? ` festival-${esc(e.wheelKey)}` : ''}">
  <header class="entity-header"><p class="kicker">${esc(e.type)}</p><h1>${esc(e.label)}</h1>${sci}</header>
  ${e.summary ? `<p class="summary">${esc(e.summary)}</p>` : ''}
  ${e.type === 'plant' ? plantEssentials(e, sourceById, root) : ''}
  ${e.months ? calendarMonths(e, sourceById, root) : ''}
  ${safety}
  ${page.profile?.hub ? `<p class="season-link">One of the festivals of the same season gathered on the <a href="${root}${entityPath(page.profile.hub.id)}">${esc(page.profile.hub.label)}</a> page, with its evidence timeline.</p>` : ''}
  ${e.type !== 'festival' && !e.date ? '' : `<section class="in-context" data-entity="${esc(e.id)}" ${e.wheelKey ? `data-wheel-key="${esc(e.wheelKey)}"` : ''} ${e.date ? `data-date-rule="${esc(JSON.stringify(e.date))}"` : ''}><h2>In context</h2><p class="muted">${e.date ? `Set the date and place above to see this ${esc(e.type)} in context.` : `No calendar date is given here: the sources do not fix one. See the claims below.`}</p></section>`}
  ${connectedList(page.claims, root, e.id)}
  <section class="connections"><h2>Connections</h2>${connections || '<p class="muted">No published connections yet.</p>'}</section>
  <section class="sources"><h2>Sources</h2>${sources ? `<ul>${sources}</ul>` : '<p class="muted">None yet.</p>'}</section>
</article>`,
    scripts: e.date ? ['js/in-context.js'] : [],
  };
}

/** Months of each season word, by the meteorological convention (northern hemisphere). */
const SEASON_MONTHS = { winter: [12, 1, 2], spring: [3, 4, 5], summer: [6, 7, 8], autumn: [9, 10, 11] };
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Months drawn for a flora's season words: "early" is the first month, "late" the last. */
export function seasonMonths(periods = []) {
  const months = new Set();
  for (const { season, part } of periods) {
    const m = SEASON_MONTHS[season] ?? [];
    for (const x of part === 'early' ? m.slice(0, 1) : part === 'late' ? m.slice(-1) : m) months.add(x);
  }
  return [...months].sort((a, b) => a - b);
}

/** A small ring of the twelve months with the flowering months filled (decorative; the text says the same). */
function monthRing(months) {
  const r = 44, R = 60, c = 64;
  const seg = (i) => {
    const a0 = ((i / 12) * 2 - 0.5) * Math.PI, a1 = (((i + 1) / 12) * 2 - 0.5) * Math.PI;
    const p = (rad, a) => `${(c + rad * Math.cos(a)).toFixed(2)},${(c + rad * Math.sin(a)).toFixed(2)}`;
    return `M${p(R, a0)} A${R},${R} 0 0 1 ${p(R, a1)} L${p(r, a1)} A${r},${r} 0 0 0 ${p(r, a0)} Z`;
  };
  const labels = MONTH_NAMES.map((m, i) => {
    const a = (((i + 0.5) / 12) * 2 - 0.5) * Math.PI;
    return `<text x="${(c + 52 * Math.cos(a)).toFixed(1)}" y="${(c + 52 * Math.sin(a)).toFixed(1)}" class="ring-label">${m[0]}</text>`;
  }).join('');
  return `<svg class="month-ring" viewBox="0 0 128 128" aria-hidden="true" focusable="false">${MONTH_NAMES.map((_, i) => `<path d="${seg(i)}" class="${months.includes(i + 1) ? 'ring-on' : 'ring-off'}"/>`).join('')}${labels}</svg>`;
}

const sourceLink = (id, sourceById, root) => {
  const s = sourceById.get(id);
  return `<a href="${root}${entityPath(id)}">${esc(s ? s.citation.title : id)}</a>`;
};

/** A plant's botanical essentials (docs/14 item 4): name, family, flowering by its flora, with sources. */
export function plantEssentials(e, sourceById, root) {
  const fl = e.season?.flowering;
  const months = seasonMonths(fl?.periods);
  const monthText = months.map((m) => MONTH_NAMES[m - 1]).join(', ');
  const common = [].concat(e.names?.common?.en ?? []).join(', ');
  return `<section class="plant-essentials" aria-labelledby="essentials-h"><h2 id="essentials-h">Botanical essentials</h2>
  <dl class="facts">
    <dt>Accepted name</dt><dd><i>${esc(e.names.scientific)}</i>${e.taxonomy?.rank === 'genus' ? ' (genus)' : ''}</dd>
    ${e.taxonomy?.family ? `<dt>Family</dt><dd>${esc(e.taxonomy.family)}</dd>` : ''}
    ${common ? `<dt>English names</dt><dd>${esc(common)}</dd>` : ''}
    ${e.taxonomy?.source ? `<dt>Name from</dt><dd>${sourceLink(e.taxonomy.source, sourceById, root)}${e.externalIds?.gbif ? ` (<a href="https://www.gbif.org/species/${esc(e.externalIds.gbif)}">GBIF ${esc(e.externalIds.gbif)}</a>)` : ''}</dd>` : ''}
  </dl>
  ${fl ? `<div class="flowering">
    ${monthRing(months)}
    <div><h3>Flowering in ${esc(fl.region)}</h3>
      <p>“${esc(fl.text)}” <span class="muted">${sourceLink(fl.source, sourceById, root)}, ${esc(fl.locator)}</span></p>
      ${fl.distribution ? `<p>${esc(fl.distribution)}</p>` : ''}
      <p class="muted">The ring shows ${esc(monthText || 'no months')}: the flora's season words drawn as meteorological seasons (spring is March to May), a convention, not the flora's own months.</p>
    </div>
  </div>` : ''}
  ${e.notes ? `<p class="muted">${esc(e.notes)}</p>` : ''}
</section>`;
}

/** A calendar's months as its source gives them (a plain table). */
export function calendarMonths(e, sourceById, root) {
  const m = e.months;
  const rows = (m.entries ?? []).slice().sort((a, b) => ((a.month - (m.yearBegins ?? 1) + 12) % 12) - ((b.month - (m.yearBegins ?? 1) + 12) % 12))
    .map((x) => `<tr${x.month === m.yearBegins ? ' class="year-start"' : ''}><th scope="row">${esc(MONTH_NAMES[x.month - 1])}</th><td lang="${esc(m.lang ?? 'und')}">${esc(x.name)}<br><span class="muted">“${esc(x.gloss)}”</span></td>${x.altName ? `<td>${esc(x.altName)}<br><span class="muted">“${esc(x.altGloss ?? '')}”</span></td>` : ''}</tr>`).join('');
  const hasAlt = (m.entries ?? []).some((x) => x.altName);
  return `<section class="calendar-months" aria-labelledby="months-h"><h2 id="months-h">The months</h2>
  <p class="muted">As published by ${sourceLink(m.source, sourceById, root)}${m.yearBegins && m.yearBegins !== 1 ? `; listed from ${esc(MONTH_NAMES[m.yearBegins - 1])}, where the year begins` : ''}.</p>
  <div class="table-scroll" tabindex="0" role="region" aria-label="Months"><table class="data"><thead><tr><th scope="col">Month</th><th scope="col">${esc(m.nameLabel ?? 'Name')}</th>${hasAlt ? `<th scope="col">${esc(m.altNameLabel ?? 'Other name')}</th>` : ''}</tr></thead><tbody>${rows}</tbody></table></div>
</section>`;
}

/** Safety box: a sourced statement where there is one, and always the not-advice note for plants. */
export function safetyBox(e, sourceById, root) {
  const s = e.safety;
  return `<aside class="safety" aria-labelledby="safety-h"><h2 id="safety-h">Safety</h2>
  ${s ? `<p>${esc(s.statement)} <span class="muted">${sourceLink(s.source, sourceById, root)}${s.quote ? `: “${esc(s.quote)}”` : ''}</span></p>`
    : '<p>No safety source has been recorded for this plant yet. That is not a sign that it is safe: never eat a wild plant without expert identification.</p>'}
  <p class="muted">Customs and uses described on this site are history, not medical advice.</p>
</aside>`;
}

/**
 * Connected entries: every entity a page's claims link to, and the traditions
 * in their context, as plain links (one click; readable without JavaScript).
 */
export function connectedList(claims, root, selfId) {
  const seen = new Map();
  const add = (id, label, kind) => { if (id && id !== selfId && !seen.has(id)) seen.set(id, { id, label, kind }); };
  for (const c of claims) {
    if (c.subject !== selfId) add(c.subject, c.subjectLabel ?? c.otherLabel, 'entry');
    if (!c.objectIsLiteral && c.object !== selfId) add(c.object, c.direction === 'out' ? c.otherLabel : c.objectLabel ?? c.object, 'entry');
    (c.context?.traditions ?? []).forEach((t, i) => add(t, c.contextLabels?.traditions?.[i] ?? t, 'tradition'));
  }
  const items = [...seen.values()];
  if (!items.length) return '';
  const list = (kind) => items.filter((x) => x.kind === kind).map((x) => `<li><a href="${root}${entityPath(x.id)}">${esc(x.label)}</a></li>`).join('');
  const entries = list('entry'); const traditions = list('tradition');
  return `<nav class="connected" aria-label="Connected entries">
  ${entries ? `<h2>Connected entries</h2><ul class="chips">${entries}</ul>` : ''}
  ${traditions ? `<h3>Traditions</h3><ul class="chips">${traditions}</ul>` : ''}
</nav>`;
}

/** Sections of a festival profile, by evidence family (docs/05): what a reader asks first is "how old is this?". */
const PROFILE_SECTIONS = [
  { id: 'record', title: 'In the historical record', families: ['attested'], intro: 'What texts and objects from the past actually say.' },
  { id: 'folklore', title: 'Recorded folklore', families: ['folklore'], intro: 'Customs and beliefs written down by collectors and observers.' },
  { id: 'debates', title: 'Interpretations and debates', families: ['interpretation', 'disputed'], intro: 'What scholars, translators and modern groups have made of the record, including where they disagree.' },
  { id: 'modern', title: 'Modern practice', families: ['modern', 'popular'], intro: 'How the festival is kept today, as its practitioners describe it.' },
  { id: 'sky', title: 'The sky', families: ['science'], intro: 'Computed and measured.' },
];

const yearLabel = (r) => (r.year === null ? 'undated' : r.current ? `today (${r.year})` : `${r.approx ? 'c. ' : ''}${r.year}`);

/**
 * The evidence timeline: one row per claim, at the year its evidence was
 * written (a mark in the claim's evidence colour), with a bar for any earlier
 * time it describes. Plain HTML, ordered by date, readable without the track.
 */
export function evidenceTimeline(claims, vocab) {
  const dated = claims.filter((c) => c.recorded.year !== null);
  if (!dated.length) return '';
  const now = Math.max(...dated.map((c) => c.recorded.year));
  const earliest = Math.min(...dated.map((c) => Math.min(c.recorded.year, c.context?.period?.from ?? Infinity, (c.context?.period?.to ?? Infinity) - 150)));
  const start = Math.floor((earliest - 50) / 100) * 100;
  const end = Math.ceil((now + 10) / 10) * 10;
  const x = (year) => (((year - start) / (end - start)) * 100).toFixed(2);
  const ticks = [];
  const step = end - start > 1000 ? 200 : 100;
  let n = 0;
  for (let y = Math.ceil(start / step) * step; y <= end; y += step, n += 1) ticks.push(`<span class="tl-tick${n % 2 ? ' tl-tick-minor' : ''}" style="left:${x(y)}%">${y}</span>`);
  const rows = dated.map((c) => {
    const p = c.context?.period;
    let describes = '';
    let describesText = '';
    if (p?.from !== undefined && p?.to !== undefined && p.to < c.recorded.year) {
      describes = `<span class="tl-describes" style="left:${x(p.from)}%;width:${Math.max(0.6, x(p.to) - x(p.from))}%"></span>`;
      describesText = p.from === p.to ? `describes ${p.from}` : `describes ${p.from}–${p.to}`;
    } else if (p?.to !== undefined && p.from === undefined && p.to <= c.recorded.year) {
      const from = Math.max(start, p.to - 150);
      describes = `<span class="tl-describes tl-open" style="left:${x(from)}%;width:${x(p.to) - x(from)}%"></span>`;
      describesText = p.to === c.recorded.year ? 'describes an earlier time' : `describes a time before ${p.to}`;
    }
    const family = c.family ?? 'disputed';
    return `<li class="tl-row">
  <span class="tl-year">${esc(yearLabel(c.recorded))}</span>
  <span class="tl-track" aria-hidden="true">${describes}<span class="tl-mark badge-${esc(family)}" style="left:${x(c.recorded.year)}%"><span class="badge-mark"></span></span></span>
  <span class="tl-text"><a href="#${esc(c.id.replace(':', '-'))}">${esc(c.statement)}</a><span class="tl-meta">${badge(c.evidenceClass, vocab)}${describesText ? ` <span class="muted">${esc(describesText)}</span>` : ''}</span></span>
</li>`;
  }).join('\n');
  return `<div class="evidence-timeline">
  <div class="tl-axis" aria-hidden="true"><span class="tl-year"></span><span class="tl-track">${ticks.join('')}</span><span class="tl-text"></span></div>
  <ol>${rows}</ol>
</div>`;
}

/** A Wheel festival's profile page: summary, date, evidence timeline, evidence by family, the season group, sources. */
export function festivalProfilePage(page, { vocab, root, sourceById }) {
  const e = page.entity;
  const { claims, group, sources } = page.profile;
  const old = claims.filter((c) => c.recorded.year !== null && !c.recorded.current);
  const modern = claims.filter((c) => c.recorded.current);
  const undated = claims.filter((c) => c.recorded.year === null);
  const sections = PROFILE_SECTIONS.map((s) => {
    const list = claims.filter((c) => s.families.includes(c.family));
    if (!list.length) return '';
    return `<section class="profile-section" id="${s.id}"><h2>${esc(s.title)}</h2><p class="muted">${esc(s.intro)}</p>${list.map((c) => claimCard(c, { vocab, root, sourceById, showSubject: true })).join('\n')}</section>`;
  }).filter(Boolean).join('\n');
  const groupList = group.map((g) => `<li><a href="${root}${entityPath(g.id)}">${esc(g.label)}</a>${g.tradition ? ` <span class="muted">(${esc(g.tradition)})</span>` : ''}${g.summary ? `: ${esc(g.summary)}` : ''}</li>`).join('');
  const sourceList = sources.map((s) => `<li><a href="${root}${entityPath(s.id)}">${esc(s.citation.title)}</a>${s.citation.author ? `, ${esc(s.citation.author)}` : ''}${s.written ? ` (written ${s.written.approx ? 'c. ' : ''}${s.written.year})` : ''}</li>`).join('');
  return {
    title: e.label,
    body: `<article class="entity entity-festival festival-profile${e.wheelKey ? ` festival-${esc(e.wheelKey)}` : ''}">
  <header class="entity-header"><p class="kicker">Festival of the Wheel</p><h1>${esc(e.label)}</h1></header>
  ${e.summary ? `<p class="summary">${esc(e.summary)}</p>` : ''}
  <section class="in-context" data-entity="${esc(e.id)}" ${e.wheelKey ? `data-wheel-key="${esc(e.wheelKey)}"` : ''} ${e.date ? `data-date-rule="${esc(JSON.stringify(e.date))}"` : ''}><h2>In context</h2><p class="muted">Set the date and place above to see this festival in context.</p></section>
  ${!claims.length ? '<p class="notice">The evidence for this festival is being checked and will appear here once each claim has been reviewed against its source.</p>' : ''}
  ${claims.length ? `<section class="profile-timeline" id="timeline"><h2>Old and new: the evidence timeline</h2>
    <p>Each line is one piece of evidence, placed at the year its source was written. Where it describes an earlier time, a pale bar shows how far back. ${old.length} come from older writings; ${modern.length} describe practice today.${undated.length ? ` ${undated.length} more cannot yet be dated and appear only in the sections below.` : ''}</p>
    ${evidenceTimeline(claims, vocab)}
  </section>` : ''}
  ${connectedList(claims, root, e.id)}
  ${sections}
  ${groupList ? `<section class="profile-group" id="across-traditions"><h2>The same season, across traditions</h2><p class="muted">These festivals are gathered here because they fall at the same season, not because one descends from another; any link between them is a claim above, with its evidence.</p><ul>${groupList}</ul></section>` : ''}
  <section class="sources"><h2>Sources</h2>${sourceList ? `<ul>${sourceList}</ul>` : '<p class="muted">None yet.</p>'}</section>
</article>`,
    scripts: e.date ? ['js/in-context.js'] : [],
  };
}

/** A source's page: the citation, its access terms, and every claim it supports. */
export function sourcePage({ source: s, supports }, { root }) {
  const c = s.citation;
  const items = supports.map((x) => `<li><a href="${root}${entityPath(x.subject)}#${esc(x.id.replace(':', '-'))}">${esc(x.subjectLabel)}</a>: ${esc(x.statement)}</li>`).join('');
  return {
    title: c.title,
    body: `<article class="source">
  <header class="entity-header"><p class="kicker">Source · ${esc(s.kind)}</p><h1>${esc(c.title)}</h1>
  <p>${[c.author, c.editor && `ed. ${c.editor}`, c.translator && `trans. ${c.translator}`, c.publisher, c.year].filter(Boolean).map(esc).join(', ')}</p></header>
  <dl class="facts"><dt>Reliability</dt><dd>Tier ${esc(s.reliability.tier)}${s.reliability.note ? `: ${esc(s.reliability.note)}` : ''}</dd>
  <dt>Licence</dt><dd>${esc(s.access.licence)} (${esc(s.access.use)})</dd>
  ${c.url ? `<dt>Link</dt><dd><a href="${esc(c.url)}">${esc(c.url)}</a></dd>` : ''}</dl>
  <section><h2>This source supports</h2>${items ? `<ul>${items}</ul>` : '<p class="muted">No published claims yet.</p>'}</section>
</article>`,
  };
}

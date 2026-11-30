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
  celestialObject: 'heavens', place: 'earth/places', archaeologicalSite: 'earth/sites', recipe: 'seasons/recipes',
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
export function claimCard(c, { vocab, root, sourceById }) {
  const otherLink = c.objectIsLiteral && c.direction === 'out'
    ? esc(c.otherLabel)
    : `<a href="${root}${entityPath(c.otherId)}">${esc(c.otherLabel)}</a>`;
  const predicate = vocab.predicates[c.predicate] ?? c.predicate;
  // The summary is plain text (no links inside a disclosure control); the link to the other entity is in the body.
  const relation = c.direction === 'out' ? `${esc(predicate)} ${esc(c.otherLabel)}` : `${esc(c.otherLabel)} ${esc(predicate)} this`;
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
  <summary>${badge(c.evidenceClass, vocab)} <span class="relation">${relation}</span></summary>
  <div class="claim-body">
    <p>${esc(c.statement)}</p>
    <p class="muted">Connects to ${otherLink}</p>
    ${ctx ? `<p class="muted">${ctx}</p>` : ''}
    <p>${confidenceMark(c.confidence)}${c.confidenceNote ? ` <span class="muted">${esc(c.confidenceNote)}</span>` : ''}</p>
    <ul class="evidence">${evidence}</ul>
    ${c.notes ? `<p class="muted">${esc(c.notes)}</p>` : ''}
    ${c.alternatives?.length ? `<p class="muted">Other readings: ${c.alternatives.map((a) => `<a href="#${esc(a.replace(':', '-'))}">${esc(a)}</a>`).join(', ')}</p>` : ''}
  </div>
</details>`;
}

/** The shared entity page skeleton (docs/07 §2). */
export function entityPage(page, { vocab, root, sourceById }) {
  const e = page.entity;
  const groups = new Map();
  for (const c of page.claims) {
    const key = vocab.predicates[c.predicate] ?? c.predicate;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const connections = [...groups].map(([label, list]) => `<section class="connection-group"><h3>${esc(label)}</h3>${list.map((c) => claimCard(c, { vocab, root, sourceById })).join('\n')}</section>`).join('\n');
  const sources = page.sources.map((s) => `<li><a href="${root}${entityPath(s.id)}">${esc(s.citation.title)}</a>${s.citation.author ? `, ${esc(s.citation.author)}` : ''}${s.citation.year ? ` (${esc(s.citation.year)})` : ''}</li>`).join('');
  const sci = e.names?.scientific ? `<p class="scientific"><i>${esc(e.names.scientific)}</i></p>` : '';
  const safety = e.safety ? `<aside class="safety"><h2>Safety</h2><p>${esc(e.safety.statement)}</p><p class="muted">Historical uses described on this site are history, not medical advice.</p></aside>` : '';
  return {
    title: e.label,
    body: `<article class="entity entity-${esc(e.type)}${e.wheelKey ? ` festival-${esc(e.wheelKey)}` : ''}">
  <header class="entity-header"><p class="kicker">${esc(e.type)}</p><h1>${esc(e.label)}</h1>${sci}</header>
  ${e.summary ? `<p class="summary">${esc(e.summary)}</p>` : ''}
  ${safety}
  <section class="in-context" data-entity="${esc(e.id)}" ${e.date ? `data-date-rule="${esc(JSON.stringify(e.date))}"` : ''}><h2>In context</h2><p class="muted">Set the date and place above to see this ${esc(e.type)} in context.</p></section>
  <section class="connections"><h2>Connections</h2>${connections || '<p class="muted">No published connections yet.</p>'}</section>
  <section class="sources"><h2>Sources</h2>${sources ? `<ul>${sources}</ul>` : '<p class="muted">None yet.</p>'}</section>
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

#!/usr/bin/env node
/**
 * Build Naturalis into dist/ (ADR-0005):
 *   1. load and validate the knowledge repository (fails on errors);
 *   2. write JSON indexes (dist/data/);
 *   3. copy the engine, instruments, scripts, assets and astronomy-engine;
 *   4. wrap hand-written pages (site/pages/**.html) in the layout;
 *   5. generate a page for every entity and every source.
 *
 * Usage: node scripts/build.js [--fixtures]   (--fixtures adds the fictional
 * test content, to exercise generated pages before real content exists)
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadKnowledge, validateKnowledge, buildIndexes, VOCAB } from '../knowledge/index.js';
import { checkCredits } from '../knowledge/credits.js';
import { load as loadYaml } from 'js-yaml';
import { layout, entityPage, sourcePage, entityPath, esc } from '../site/templates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const withFixtures = process.argv.includes('--fixtures');
// --drafts shows unreviewed claims, labelled, for local review only; never in CI.
const withDrafts = process.argv.includes('--drafts');
if (withDrafts && process.env.CI) { console.error('build failed: --drafts is for local review and is refused in CI'); process.exit(1); }
// Build id for the versioned asset folder: the commit, or a timestamp outside git.
let VERSION;
try { VERSION = execSync('git rev-parse --short=10 HEAD', { cwd: ROOT }).toString().trim() + (execSync('git status --porcelain', { cwd: ROOT }).toString().trim() ? '-dirty' : ''); } catch { VERSION = String(Date.now()); }
const V = (...parts) => join(DIST, 'v', VERSION, ...parts);

const write = (path, text) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); };
const rootFor = (relPath) => '../'.repeat(relPath.split('/').filter(Boolean).length - 1) || './';

// 1. Knowledge
const merge = (a, b) => ({ entities: [...a.entities, ...b.entities], claims: [...a.claims, ...b.claims], sources: [...a.sources, ...b.sources] });
let knowledge = loadKnowledge(join(ROOT, 'content'));
if (withFixtures) knowledge = merge(knowledge, loadKnowledge(join(ROOT, 'test/fixtures/content')));
const { errors, warnings } = validateKnowledge(knowledge);
for (const w of warnings) console.warn(`warning: ${w.file} ${w.id ?? ''}: ${w.message}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e.file} ${e.id ?? ''}: ${e.message}`);
  console.error(`build failed: ${errors.length} content error(s)`);
  process.exit(1);
}
const indexes = buildIndexes(knowledge, { publishedOnly: !withDrafts });

// 2–3. Clean, data, static files
rmSync(DIST, { recursive: true, force: true });
write(join(DIST, 'data/by-type.json'), JSON.stringify(indexes.byType));
write(join(DIST, 'data/search.json'), JSON.stringify(indexes.search));
write(join(DIST, 'data/edges.json'), JSON.stringify(indexes.edges));
const festivals = indexes.pages.filter((p) => p.entity.type === 'festival').map((p) => ({
  id: p.entity.id, label: p.entity.label, tradition: p.entity.tradition ?? null, date: p.entity.date ?? null, wheelKey: p.entity.wheelKey ?? null, path: entityPath(p.entity.id),
}));
write(join(DIST, 'data/festivals.json'), JSON.stringify(festivals));
// Calendars with months (e.g. a people's own year), for the season strip at the places they belong to.
const calendars = indexes.pages.filter((p) => p.entity.months).map((p) => ({
  id: p.entity.id, label: p.entity.label, short: p.entity.names?.short ?? p.entity.label, path: entityPath(p.entity.id), yearBegins: p.entity.months.yearBegins ?? 1,
  contextPlaces: p.entity.months.contextPlaces ?? [], nameLabel: p.entity.months.nameLabel ?? 'Name', entries: p.entity.months.entries,
}));
write(join(DIST, 'data/calendars.json'), JSON.stringify(calendars));
// Code and styles under v/<version>/ (cache-safe); data and licence files also at fixed paths for links.
for (const dir of ['engine', 'instruments']) cpSync(join(ROOT, dir), V(dir), { recursive: true });
cpSync(join(ROOT, 'site/js'), V('js'), { recursive: true });
cpSync(join(ROOT, 'site/assets'), V('assets'), { recursive: true });
cpSync(join(ROOT, 'site/assets/data'), join(DIST, 'assets/data'), { recursive: true });
cpSync(join(ROOT, 'node_modules/astronomy-engine/esm/astronomy.js'), V('vendor/astronomy-engine.js'));
// Self-hosted OFL fonts: only the weights in site/assets/css/fonts.css, with each family's licence.
const FONTS = {
  cinzel: ['latin-600-normal'], 'cormorant-garamond': ['latin-600-normal', 'latin-500-italic'],
  'source-serif-4': ['latin-400-normal', 'latin-400-italic', 'latin-600-normal'], 'source-sans-3': ['latin-400-normal', 'latin-600-normal'],
  'ibm-plex-mono': ['latin-400-normal'],
};
for (const [family, files] of Object.entries(FONTS)) {
  const dir = join(ROOT, 'node_modules/@fontsource', family);
  for (const f of files) cpSync(join(dir, 'files', `${family}-${f}.woff2`), V('assets/fonts', `${family}-${f}.woff2`));
  cpSync(join(dir, 'LICENSE'), join(DIST, 'assets/fonts', `OFL-${family}.txt`));
}
writeFileSync(join(DIST, '.nojekyll'), '');

// 4. Hand-written pages: site/pages/<path>.html; first line `<!-- title: … | active: … | scripts: a.js, b.js -->`
function pagesIn(dir) {
  return readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? pagesIn(join(dir, n)) : n.endsWith('.html') ? [join(dir, n)] : []));
}
let handWritten = 0;
for (const file of pagesIn(join(ROOT, 'site/pages'))) {
  const rel = relative(join(ROOT, 'site/pages'), file).replace(/\\/g, '/');
  const out = rel.endsWith('index.html') ? rel : rel.replace(/\.html$/, '/index.html');
  const text = readFileSync(file, 'utf8');
  const meta = Object.fromEntries((/^<!--(.*?)-->/s.exec(text)?.[1] ?? '').split('|').map((kv) => kv.split(':').map((s) => s.trim())).filter((kv) => kv[0]));
  const body = text.replace(/^<!--.*?-->\s*/s, '');
  write(join(DIST, out), layout({
    version: VERSION, title: meta.title ?? 'Naturalis', description: meta.description, root: rootFor(out), active: meta.active ?? null,
    body, scripts: (meta.scripts ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  }));
  handWritten += 1;
}

// 5. Generated pages
const sourceById = new Map(knowledge.sources.map((s) => [s.id, s]));
const sectionOf = (path) => `${path.split('/')[0]}/`;
for (const page of indexes.pages) {
  const out = `${entityPath(page.entity.id)}index.html`;
  const root = rootFor(out);
  const p = entityPage(page, { vocab: VOCAB, root, sourceById });
  write(join(DIST, out), layout({ version: VERSION, title: p.title, root, active: sectionOf(out), body: p.body, scripts: p.scripts }));
}
for (const sp of indexes.sourcePages) {
  const out = `${entityPath(sp.source.id)}index.html`;
  const root = rootFor(out);
  const p = sourcePage(sp, { root });
  write(join(DIST, out), layout({ version: VERSION, title: p.title, root, active: 'library/', body: p.body }));
}
// Credits: every shipped third-party file must be in site/credits.yaml (ADR-0007); the page is generated from it.
function filesUnder(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? filesUnder(join(dir, n), base) : [relative(base, join(dir, n)).replace(/\\/g, '/')]));
}
const credits = loadYaml(readFileSync(join(ROOT, 'site/credits.yaml'), 'utf8'));
const shipped = [
  ...filesUnder(V()),
  ...filesUnder(join(DIST, 'assets')).map((f) => `/assets/${f}`),
];
const creditProblems = checkCredits(credits, shipped);
if (creditProblems.length) {
  for (const p of creditProblems) console.error(`credits: ${p}`);
  console.error(`build failed: ${creditProblems.length} credits problem(s)`);
  process.exit(1);
}
const creditRows = credits.map((c) => `<tr><td>${esc(c.what)}</td><td>${esc(c.author)}<br><span class="muted">${esc(c.source)}</span></td><td>${c.licenceText ? `<a href="../..${esc(c.licenceText)}">${esc(c.licence)}</a>` : esc(c.licence === 'own-work' ? 'Same author' : c.licence)}</td><td>${esc(c.changes)}</td></tr>`).join('');
write(join(DIST, 'about/credits/index.html'), layout({
  version: VERSION, title: 'Credits', root: '../../',
  body: `<div class="prose"><h1>Credits</h1><p>Every typeface, dataset and piece of code from elsewhere that Naturalis ships, with its author, licence and any changes. This page is generated from the credits manifest, which the build checks: nothing ships without an entry and an allowed licence.</p></div>
<div class="table-scroll" tabindex="0" role="region" aria-label="Credits table"><table class="data"><thead><tr><th scope="col">What</th><th scope="col">From</th><th scope="col">Licence</th><th scope="col">Changes</th></tr></thead><tbody>${creditRows}</tbody></table></div>`,
}));

// Library index: every source.
const libraryList = knowledge.sources.map((s) => `<li><a href="${s.id.split(':')[1]}/">${esc(s.citation.title)}</a></li>`).join('');
write(join(DIST, 'library/index.html'), layout({
  version: VERSION, title: 'Library', root: '../', active: 'library/',
  body: `<h1>Library</h1><p>Every source cited in Naturalis, with the claims it supports.</p>${libraryList ? `<ul>${libraryList}</ul>` : '<p class="muted">No sources yet.</p>'}`,
}));

console.log(`built dist/ (v/${VERSION}): ${handWritten} hand-written pages, ${indexes.pages.length} entity pages, ${indexes.sourcePages.length} source pages; `
  + `${knowledge.claims.length} claims (${indexes.edges.length} published edges), ${warnings.length} warning(s)${withFixtures ? ' [with fictional fixtures]' : ''}${withDrafts ? ' [WITH UNREVIEWED DRAFTS: local review only]' : ''}`);

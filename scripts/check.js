#!/usr/bin/env node
// Browser checks for the built site (docs/15 §1): every page loads without
// script errors, passes axe (no serious or critical violations) in light and
// dark mode, has no sideways scrolling on a phone, and the Wheel works by
// keyboard. Run after `npm run build -- --fixtures` with the server up:
//   node scripts/serve.js 5174 &  node scripts/check.js
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BASE = process.env.BASE ?? 'http://localhost:5174/';
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const PAGES = ['', 'seasons/?date=2026-12-21&place=dublin', 'seasons/festivals/ember-night/?place=sydney',
  'earth/plants/fictiva-exemplaris/', 'library/', 'library/fixture-folklore/', 'about/evidence/', 'about/credits/', 'heavens/?date=2026-12-21&place=dublin', 'seasons/festivals/yule/', 'seasons/festivals/jol/', 'seasons/festivals/samhain/', 'seasons/festivals/imbolc/', 'seasons/festivals/beltane/', 'seasons/festivals/lughnasadh/', 'seasons/festivals/litha/', 'seasons/festivals/ostara/', 'seasons/festivals/mabon/', 'earth/plants/taxus-baccata/', 'earth/plants/ilex-aquifolium/', 'seasons/?date=2026-12-01&place=phoenix', 'seasons/calendars/srpmic-oodham-piipaash/', 'earth/plants/carnegiea-gigantea/'];
const problems = [];
const browser = await chromium.launch();
for (const [width, height, colorScheme] of [[1300, 950, 'light'], [390, 844, 'dark']]) {
  const page = await (await browser.newContext({ viewport: { width, height }, colorScheme })).newPage();
  page.on('pageerror', (e) => problems.push(`${width} ${page.url()}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${width} ${page.url()}: console ${m.text()}`); });
  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.addScriptTag({ content: axe });
    const violations = await page.evaluate(async () => (await window.axe.run(document)).violations
      .filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} (${v.nodes.length})`));
    for (const v of violations) problems.push(`${width} ${colorScheme} /${path}: axe ${v}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) problems.push(`${width} /${path}: horizontal overflow ${overflow}px`);
  }
}
// Interactions: the Wheel by keyboard, the context in the URL, festival dates by hemisphere.
const page = await (await browser.newContext({ viewport: { width: 1300, height: 950 } })).newPage();
const check = (label, ok, detail = '') => { if (!ok) problems.push(`interaction: ${label} ${detail}`); };
await page.goto(`${BASE}seasons/?date=2026-12-21&place=dublin`, { waitUntil: 'networkidle' });
check('wheel lists the four solstices/equinoxes and four cross-quarters', (await page.$$eval('#wheel-events tbody tr', (r) => r.length)) >= 8);
const wheelRows = () => page.textContent('#wheel-events tbody');
check('the Wheel lists Yule and links it to its profile', /Yule/.test(await wheelRows()) && (await page.$$('#wheel-events a[href*="festivals/yule"]')).length === 1);
check('a tradition\'s own festival stays off the Wheel by default', !/Ember Night/.test(await wheelRows()));
await page.goto(`${BASE}seasons/?date=2026-12-21&place=dublin&tradition=tradition:valdor`, { waitUntil: 'networkidle' });
check('choosing its tradition puts that festival on the Wheel', /Ember Night/.test(await wheelRows()));
await page.goto(`${BASE}seasons/?date=2026-12-21&place=dublin`, { waitUntil: 'networkidle' });
await page.locator('#wheel .event').first().focus();
await page.keyboard.press('Enter');
check('keyboard selects a wheel event', /Cross-quarter|equinox|solstice|fixed date|astronomical/.test(await page.textContent('#wheel-detail')), await page.textContent('#wheel-detail'));
await page.selectOption('#context-bar select[name=place]', 'sydney');
check('changing place updates the URL', page.url().includes('place=sydney'), page.url());
check('Sydney is in the southern hemisphere', /southern hemisphere/.test(await page.textContent('#wheel')));
await page.goto(`${BASE}seasons/festivals/ember-night/?place=sydney&date=2026-01-01`, { waitUntil: 'networkidle' });
check('a festival with a southern rule shows its southern date', /30 April 2026/.test(await page.textContent('.in-context')), await page.textContent('.in-context'));
await page.goto(`${BASE}seasons/festivals/samhain/?place=dublin&date=2026-10-01`, { waitUntil: 'networkidle' });
const samhainCtx = await page.textContent('.in-context');
check('a festival page shows the sky that day and the cross-quarter point', /ecliptic longitude/.test(samhainCtx) && /Moon: /.test(samhainCtx) && /Sun at 225°/.test(samhainCtx) && /7 days after/.test(samhainCtx), samhainCtx);
check('the sky link keeps the date and place', (await page.getAttribute('.in-context a[href*="heavens"]', 'href')).includes('date=2026-10-31') && (await page.getAttribute('.in-context a[href*="heavens"]', 'href')).includes('place=dublin'));
await page.goto(`${BASE}seasons/festivals/ember-night/?place=sydney&date=2026-01-01`, { waitUntil: 'networkidle' });
await page.locator('a[href*="library"]').first().click();
check('links carry the context', page.url().includes('place=sydney'), page.url());
await page.goto(`${BASE}earth/plants/fictiva-exemplaris/`, { waitUntil: 'networkidle' });
await page.locator('details.claim').first().click();
check('claim cards name the tradition, not its id', /Tradition: Valdor folk tradition/.test(await page.textContent('details.claim')));
await page.goto(`${BASE}about/credits/`, { waitUntil: 'networkidle' });
check('the credits page lists the star catalog and fonts', /Olaf Frohn/.test(await page.textContent('main')) && /Cinzel/.test(await page.textContent('main')));
await page.goto(`${BASE}heavens/?date=2026-12-21&place=dublin`, { waitUntil: 'networkidle' });
check('the star wheel is the default view and draws its disc', (await page.$$eval('#star-wheel .sw-star', (s) => s.length)) > 1000);
await page.locator('#star-wheel').focus();
await page.keyboard.press('ArrowRight');
check('the star wheel turns by keyboard (+10 minutes)', (await page.inputValue('#obs-time')) === '21:10', await page.inputValue('#obs-time'));
await page.keyboard.press('ArrowLeft');
// Latitude: setting it moves the sky; the place's latitude can be restored.
await page.fill('#lat-number', '-33.9'); await page.press('#lat-number', 'Enter');
check('latitude override shows in the caption', /latitude set to 33\.9° S/.test(await page.textContent('#sky-caption')), await page.textContent('#sky-caption'));
check('the star wheel flips to the southern sky', (await page.$$eval('#star-wheel .sw-con-label', (t) => t.map((x) => x.textContent))).some((n) => /CRUX|CENTAURUS|CARINA/.test(n)));
check('the latitude is in the shareable link', page.url().includes('lat=-33.9'), page.url());
await page.click('#lat-reset');
check('the place’s latitude is restored', !/latitude set/.test(await page.textContent('#sky-caption')));
await page.click('.tab[data-view=map]');
check('the sky view draws stars at 21:00 in midwinter Dublin', (await page.$$eval('#sky-map .sky-star', (s) => s.length)) > 300);
check('the night sky is dark at 21:00', /Dark sky/.test(await page.textContent('#sky-state')), await page.textContent('#sky-state'));
await page.click('#obs-back'); await page.click('#obs-back'); await page.click('#obs-back'); await page.click('#obs-back'); await page.click('#obs-back');
check('at 16:00 the sky is in twilight or day', /twilight|Daylight/.test(await page.textContent('#sky-state')), await page.textContent('#sky-state'));
await page.click('.tab[data-view=astrolabe]');
check('the astrolabe draws its rete stars', (await page.$$eval('#astrolabe .astro-star', (s) => s.length)) > 5);
check('the astrolabe reads apparent solar time near 15:35 at 16:00 in Dublin', /15:3\d/.test(await page.textContent('#sky-time')), await page.textContent('#sky-time'));
check('only the astrolabe is shown on its tab', await page.evaluate(() => getComputedStyle(document.getElementById('sky-map')).display === 'none'));
// Theme switching recolours instruments without a reload, and persists.
await page.goto(`${BASE}seasons/?date=2026-12-21&place=dublin`, { waitUntil: 'networkidle' });
const handColour = () => page.evaluate(() => getComputedStyle(document.querySelector('#wheel .hand')).stroke);
const navigations = []; page.on('framenavigated', () => navigations.push(1));
await page.selectOption('#theme-select', 'light'); const light = await handColour();
await page.selectOption('#theme-select', 'dark'); const dark = await handColour();
check('theme switch recolours the wheel', light !== dark, `${light} vs ${dark}`);
check('theme switch does not reload the page', navigations.length === 0);
await page.reload({ waitUntil: 'networkidle' });
check('theme choice persists', (await page.getAttribute('html', 'data-theme')) === 'dark');
await page.selectOption('#theme-select', 'system');
// Plant pages: essentials with a sourced flowering season, and a safety box either way.
await page.goto(`${BASE}earth/plants/taxus-baccata/`, { waitUntil: 'networkidle' });
check('a plant page shows its accepted name, flowering source and safety', /Taxus baccata L\./.test(await page.textContent('.plant-essentials')) && /Fl\. spring/.test(await page.textContent('.flowering')) && /toxic if eaten/.test(await page.textContent('.safety')));
await page.goto(`${BASE}earth/plants/ilex-aquifolium/`, { waitUntil: 'networkidle' });
check('a plant without a safety source says so, not that it is safe', /No safety source has been recorded/.test(await page.textContent('.safety')));
// Without JavaScript (MVP A8): festival and entity pages still show content, connections and sources.
{
  const nojs = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await nojs.goto(`${BASE}seasons/festivals/yule/`);
  check('without JS: the Yule profile shows its timeline heading and sources', /evidence timeline|being checked/.test(await nojs.textContent('main')) && /Sources/.test(await nojs.textContent('main')));
  await nojs.goto(`${BASE}earth/plants/fictiva-exemplaris/`);
  check('without JS: an entity page shows its claims and sources', (await nojs.$$('details.claim')).length > 0 && /Sources/.test(await nojs.textContent('main')));
}
// Size budget (MVP A9): the first page, gzip-compressed, before instruments load.
{
  const p = await (await browser.newContext()).newPage();
  const sizes = [];
  p.on('response', async (res) => {
    const url = res.url();
    if (!url.startsWith(BASE) || /\/(instruments|vendor)\/|\/data\/|star-catalog/.test(url)) return; // instruments and their data load after
    try { sizes.push([url.replace(BASE, ''), gzipSync(await res.body()).length]); } catch { /* redirects have no body */ }
  });
  await p.goto(BASE, { waitUntil: 'networkidle' });
  const total = sizes.reduce((n, [, b]) => n + b, 0);
  check(`first page within 300 KB compressed (${(total / 1024).toFixed(0)} KB, ${sizes.length} files)`, total <= 300 * 1024, sizes.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([u, b]) => `${u} ${(b / 1024).toFixed(0)}KB`).join(', '));
  console.log(`size budget: first page ${(total / 1024).toFixed(0)} KB compressed (limit 300 KB)`);
}
// Reference journey (MVP A3): Wheel → festival → custom → plant → another tradition → source, in ≤ 5 clicks.
{
  const p = await (await browser.newContext({ viewport: { width: 1300, height: 950 } })).newPage();
  await p.goto(`${BASE}seasons/?date=2026-06-01&place=greenwich`, { waitUntil: 'networkidle' });
  let clicks = 0;
  const go = async (selector) => { await p.click(selector); clicks += 1; await p.waitForLoadState('networkidle'); };
  await go('#wheel-events a[href*="festivals/litha"]');
  if (!(await p.$('.connected a[href*="customs/"]'))) {
    console.log('journey: skipped (no published claims yet: run with a --drafts build to test it)');
  } else {
    await go('.connected a[href*="customs/midsummer-greenery"]');
    await go('.connected a[href*="plants/betula"]');
    const custom = await p.textContent('h1');
    await go('.connected a[href*="customs/greenery-through-the-year"]');
    await go('.connected a[href*="traditions/"]');
    const tradition = await p.textContent('h1');
    check(`journey reaches a tradition page in ${clicks} clicks`, clicks <= 5 && /tradition/i.test(await p.textContent('.kicker')), `${custom} → ${tradition}`);
    console.log(`journey: Wheel → Litha → Midsummer greenery → ${custom.trim()} → House greenery → ${tradition.trim()} (${clicks} clicks); sources are linked from every claim`);
  }
}
await browser.close();
console.log(problems.length ? problems.join('\n') : 'All browser checks passed.');
process.exit(problems.length ? 1 : 0);

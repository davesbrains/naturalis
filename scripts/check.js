#!/usr/bin/env node
// Browser checks for the built site (docs/15 §1): every page loads without
// script errors, passes axe (no serious or critical violations) in light and
// dark mode, has no sideways scrolling on a phone, and the Wheel works by
// keyboard. Run after `npm run build -- --fixtures` with the server up:
//   node scripts/serve.js 5174 &  node scripts/check.js
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:5174/';
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const PAGES = ['', 'seasons/?date=2026-12-21&place=dublin', 'seasons/festivals/ember-night/?place=sydney',
  'earth/plants/fictiva-exemplaris/', 'library/', 'library/fixture-folklore/', 'about/evidence/', 'about/credits/', 'heavens/'];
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
await page.locator('#wheel .event').first().focus();
await page.keyboard.press('Enter');
check('keyboard selects a wheel event', /Cross-quarter|equinox|solstice/.test(await page.textContent('#wheel-detail')));
await page.selectOption('#context-bar select[name=place]', 'sydney');
check('changing place updates the URL', page.url().includes('place=sydney'), page.url());
check('Sydney is in the southern hemisphere', /southern hemisphere/.test(await page.textContent('#wheel')));
await page.goto(`${BASE}seasons/festivals/ember-night/?place=sydney&date=2026-01-01`, { waitUntil: 'networkidle' });
check('a festival with a southern rule shows its southern date', /30 April 2026/.test(await page.textContent('.in-context')), await page.textContent('.in-context'));
await page.locator('a[href*="library"]').first().click();
check('links carry the context', page.url().includes('place=sydney'), page.url());
await browser.close();
console.log(problems.length ? problems.join('\n') : 'All browser checks passed.');
process.exit(problems.length ? 1 : 0);

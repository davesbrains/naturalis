// The Heavens: sky map and astrolabe for the context's date and place at a chosen local time.
import { computeSky, renderSkyMap, describe } from '../instruments/sky-map.js';
import { renderAstrolabe } from '../instruments/astrolabe.js';
import { drawStarWheel } from '../instruments/star-wheel.js';
import { localDate, instantFromLocal, addDays, jdnFromGregorian, gregorianFromJdn, isoDate } from '../engine/calendar/index.js';
import { compassPoint, dateRingAngle } from '../engine/sky/horizon.js';
import { yearEvents } from './year-events.js';
import { getContext, updateContext } from './context-bar.js';

const root = document.getElementById('context-bar').dataset.root;
const catalog = await fetch(`${root}assets/data/star-catalog.json`).then((r) => r.json());
const BRIGHT = catalog.stars.filter(([hip, , , mag]) => mag <= 1.5 && catalog.names[hip]).map(([hip, ra, dec, mag]) => ({ name: catalog.names[hip], ra, dec, mag }));
const el = (id) => document.getElementById(id);
let view = 'wheel';
const fmtLat = (x) => `${Math.abs(x).toFixed(1)}° ${x > 0 ? 'N' : x < 0 ? 'S' : ''}`.trim();
const festivals = await fetch(`${root}data/festivals.json`).then((r) => r.json()).catch(() => []);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ringCache = new Map();

/** The date ring for the Gregorian year of `day` at a place: months, festival marks, each day's angle. */
function dateRing(day, ctx) {
  const key = `${day.year}|${ctx.place.id}|${ctx.place.latitude}|${ctx.place.longitude}|${ctx.hemisphere}`;
  if (!ringCache.has(key)) {
    const first = jdnFromGregorian({ year: day.year, month: 1, day: 1 });
    const length = jdnFromGregorian({ year: day.year + 1, month: 1, day: 1 }) - first;
    const angles = Array.from({ length }, (_, i) => dateRingAngle(instantFromLocal(gregorianFromJdn(first + i), 12, 0, ctx.place.timeZone), ctx.place.longitude));
    const months = MONTHS.map((label, m) => ({ label, startIndex: jdnFromGregorian({ year: day.year, month: m + 1, day: 1 }) - first, days: new Date(Date.UTC(day.year, m + 1, 0)).getUTCDate() }));
    const marks = yearEvents(day.year, ctx, festivals).filter((e) => e.kind === 'festival').map((e) => ({ index: jdnFromGregorian(e.date) - first, name: e.label, festivalKey: e.festivalKey }));
    ringCache.set(key, { first, length, angles, months, marks });
  }
  const r = ringCache.get(key);
  return { ...r, title: `Gregorian ${day.year}`, todayIndex: jdnFromGregorian(day) - r.first, angleOf: (i) => r.angles[Math.max(0, Math.min(r.length - 1, i))] };
}
let dayShift = 0; // whole days moved by the hour buttons past midnight

const timeInput = el('obs-time');
function syncLatitude(lat) {
  el('lat-slider').value = lat;
  if (document.activeElement !== el('lat-number')) el('lat-number').value = Math.round(lat * 10) / 10;
  const override = getContext().latitudeOverride;
  el('lat-out').textContent = `${fmtLat(lat)}${override === null ? ' (the place’s)' : ''}`;
  el('lat-reset').disabled = override === null;
}
function setLatitude(value) {
  const v = Math.max(-90, Math.min(90, Math.round(value * 10) / 10));
  updateContext({ latitudeOverride: Math.abs(v - getContext().place.latitude) < 0.05 ? null : v });
}
function clock() { const [h, m] = timeInput.value.split(':').map(Number); return { h: h || 0, m: m || 0 }; }
function setClock(h, m) { timeInput.value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }

function select(item) {
  const s = el('selected');
  s.hidden = false;
  s.innerHTML = `<h2>${item.name}</h2><p>${describe(item)}.</p>${item.kind === 'moon' ? `<p>${Math.round(item.illumination * 100)}% of the disc is lit.</p>` : ''}`;
}

function draw() {
  const ctx = getContext();
  const tz = ctx.place.timeZone;
  const base = ctx.date ?? localDate(new Date(), tz);
  const day = addDays(base, dayShift);
  const { h, m } = clock();
  const instant = instantFromLocal(day, h, m, tz);
  const latOverride = ctx.latitudeOverride;
  const latitude = latOverride ?? ctx.place.latitude;
  const observer = { latitude, longitude: ctx.place.longitude };
  syncLatitude(latitude);
  const sky = computeSky(catalog, instant, observer);
  // SVG elements have no `hidden` property; toggle the attribute itself.
  el('star-wheel').toggleAttribute('hidden', view !== 'wheel');
  el('wheel-help').toggleAttribute('hidden', view !== 'wheel');
  el('sky-map').toggleAttribute('hidden', view !== 'map');
  el('astrolabe').toggleAttribute('hidden', view !== 'astrolabe');
  for (const b of document.querySelectorAll('.tab')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  const when = new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(instant);
  el('sky-caption').textContent = `${ctx.place.name}${latOverride === null ? '' : ` (latitude set to ${fmtLat(latitude)})`}, ${when}`;
  el('sky-state').textContent = sky.sky.text;
  if (view === 'wheel') {
    const ring = dateRing(day, ctx);
    drawStarWheel(el('star-wheel'), {
      catalog, date: instant, observer, clockMinutes: h * 60 + m, sky: sky.sky, bodies: sky.allBodies.filter((b) => b.kind !== 'sun'),
      ring, marks: ring.marks, show: { lines: el('show-lines').checked, labels: el('show-labels').checked },
      timeCaption: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} · ${isoDate(day)}`,
      onTurn: (minutes, done) => { if (done) stepMinutes(minutes); else previewMinutes(minutes); },
      onSelect: (item) => { const s = sky.stars.find((x) => x.name === item.name); if (s) select(s); else { const sel = el('selected'); sel.hidden = false; sel.innerHTML = `<h2>${item.name}</h2><p>${item.festival ? 'A festival on the date ring.' : `Magnitude ${item.mag?.toFixed(1)}; below the horizon at this time.`}</p>`; } },
    });
  }
  if (view === 'map') renderSkyMap(el('sky-map'), sky, { showLines: el('show-lines').checked, showNames: el('show-labels').checked, onSelect: select });
  else if (view === 'astrolabe') {
    const info = renderAstrolabe(el('astrolabe'), { date: instant, observer, stars: BRIGHT, placeName: ctx.place.name });
    el('sky-time').innerHTML = `<dt>Apparent solar time</dt><dd>${info.apparentSolarTime} (read by the rule on the limb)</dd><dt>Local sidereal time</dt><dd>${info.localSiderealHours.toFixed(2)} h</dd>`;
  }
  if (view !== 'astrolabe') el('sky-time').innerHTML = `<dt>Sun</dt><dd>${Math.abs(sky.sky.sun.alt).toFixed(1)}° ${sky.sky.sun.alt >= 0 ? 'above' : 'below'} the horizon, ${compassPoint(sky.sky.sun.az)}</dd>`;
  el('bodies-list').innerHTML = sky.allBodies.map((b) => `<li>${b.alt >= 0 ? `<button type="button" class="link-like" data-name="${b.name}">${b.name}</button>: ${b.alt.toFixed(0)}° up, ${compassPoint(b.az)}` : `${b.name}: below the horizon`}</li>`).join('');
  for (const btn of el('bodies-list').querySelectorAll('button')) btn.addEventListener('click', () => select(sky.allBodies.find((b) => b.name === btn.dataset.name)));
  const brightUp = sky.stars.filter((s) => s.name && s.mag <= 1.6).slice(0, 12);
  el('stars-list').innerHTML = brightUp.length ? brightUp.map((s) => `<li>${describe(s)}</li>`).join('') : '<li class="muted">None: it is daylight, or none of the brightest stars is up.</li>';
}

/** While dragging the star wheel: show the time it would set, without redrawing. */
let dragBase = null;
function previewMinutes(delta) {
  const { h, m } = dragBase ?? (dragBase = clock());
  const t = (((h * 60 + m + delta) % 1440) + 1440) % 1440;
  timeInput.value = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function stepMinutes(delta) {
  if (dragBase) { setClock(dragBase.h, dragBase.m); dragBase = null; }
  const { h, m } = clock();
  let total = h * 60 + m + delta;
  while (total < 0) { total += 1440; dayShift -= 1; }
  while (total >= 1440) { total -= 1440; dayShift += 1; }
  setClock(Math.floor(total / 60), total % 60);
  draw();
}

function stepHours(delta) {
  const { h, m } = clock();
  let total = h * 60 + m + delta * 60;
  while (total < 0) { total += 1440; dayShift -= 1; }
  while (total >= 1440) { total -= 1440; dayShift += 1; }
  setClock(Math.floor(total / 60), total % 60);
  draw();
}

timeInput.addEventListener('change', draw);
el('obs-back').addEventListener('click', () => stepHours(-1));
el('obs-forward').addEventListener('click', () => stepHours(1));
el('obs-now').addEventListener('click', () => {
  const tz = getContext().place.timeZone;
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  dayShift = 0;
  setClock(+parts.hour, +parts.minute);
  draw();
});
el('show-lines').addEventListener('change', draw);
el('show-labels').addEventListener('change', draw);
el('lat-slider').addEventListener('input', () => setLatitude(Number(el('lat-slider').value)));
el('lat-number').addEventListener('change', () => { const v = Number(el('lat-number').value); if (el('lat-number').value !== '' && Number.isFinite(v)) setLatitude(v); });
el('lat-reset').addEventListener('click', () => updateContext({ latitudeOverride: null }));
for (const b of document.querySelectorAll('.tab')) b.addEventListener('click', () => { view = b.dataset.view; draw(); });
let lastDate = getContext().date;
document.addEventListener('naturalis:context', (e) => { if (e.detail.date !== lastDate) { dayShift = 0; lastDate = e.detail.date; } draw(); });
draw();

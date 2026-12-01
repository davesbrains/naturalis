// Seasons › Wheel of the Year: the instrument plus its text equivalent and a detail panel.
import { renderWheel } from '../instruments/wheel.js';
import { astronomicalSeasons } from '../engine/seasons/index.js';
import { localDate } from '../engine/calendar/index.js';
import { getContext } from './context-bar.js';
import { yearEvents } from './year-events.js';
import { seasonStrip, renderSeasonStrip } from '../instruments/season-strip.js';

const root = document.getElementById('context-bar').dataset.root;
const festivals = await fetch(`${root}data/festivals.json`).then((r) => r.json()).catch(() => []);
const calendars = await fetch(`${root}data/calendars.json`).then((r) => r.json()).catch(() => []);
const svg = document.getElementById('wheel');
const table = document.getElementById('wheel-events');
const detail = document.getElementById('wheel-detail');
let selectedId = null;

function showDetail(e) {
  selectedId = e.id;
  detail.innerHTML = `<h2>${e.label}</h2><p><strong>${e.dateText}</strong></p><p>${e.detail}</p>${e.path ? `<p><a href="${root}${e.path}">Open the festival</a></p>` : ''}`;
  draw();
}

function draw() {
  const ctx = getContext();
  const selected = ctx.date ?? localDate(new Date(), ctx.place.timeZone);
  const year = selected.year;
  const events = yearEvents(year, ctx, festivals);
  const seasons = astronomicalSeasons(year, { timeZone: ctx.place.timeZone, hemisphere: ctx.hemisphere }).map((s) => ({ season: s.season, start: s.start }));
  renderWheel(svg, { year, selected, events, seasons, hemisphere: ctx.hemisphere, onSelect: showDetail, selectedId });
  renderSeasonStrip(document.getElementById('season-strip'), document.getElementById('season-strip-table'),
    seasonStrip({ year, hemisphere: ctx.hemisphere, timeZone: ctx.place.timeZone, events, placeId: ctx.place.id, calendars }), { selected, root });
  table.querySelector('caption').textContent = `Events of ${year} at ${ctx.place.name} (${ctx.hemisphere}ern hemisphere)`;
  const keyed = events.filter((e) => e.kind === 'festival' && e.festivalKey);
  document.getElementById('wheel-legend').innerHTML = [
    '<li><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" class="legend-solar"/></svg> Solstice or equinox (computed)</li>',
    '<li><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" class="legend-cross"/></svg> Cross-quarter point (computed)</li>',
    ...keyed.map((e) => `<li class="festival-${e.festivalKey}"><span class="festival-swatch" aria-hidden="true"></span> ${e.label}</li>`),
  ].join('');
  table.querySelector('tbody').innerHTML = events.map((e) => `<tr><td>${e.dateText}</td><td>${e.path ? `<a href="${root}${e.path}">${e.label}</a>` : e.label}</td><td>${{ solar: 'Solstice / equinox (computed)', cross: 'Cross-quarter point (computed)', festival: 'Festival (from data)' }[e.kind]}</td></tr>`).join('');
}

document.addEventListener('naturalis:context', draw);
draw();

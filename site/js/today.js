// Today: the sky and the season at the chosen place and date, all computed.
import { sunDay, dayLength, sunLongitude, moonPhase, nextQuarters, position } from '../engine/sky/index.js';
import { astronomicalSeasonAt, meteorologicalSeasons } from '../engine/seasons/index.js';
import { localDate, isoDate } from '../engine/calendar/index.js';
import { getContext } from './context-bar.js';
import { yearEvents, formatInstant } from './year-events.js';

const root = document.getElementById('context-bar').dataset.root;
const festivals = await fetch(`${root}data/festivals.json`).then((r) => r.json()).catch(() => []);
const QUARTER = { new: 'New moon', firstQuarter: 'First quarter', full: 'Full moon', lastQuarter: 'Last quarter' };
const time = (d, tz) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(d) : '—');

function draw() {
  const ctx = getContext();
  const tz = ctx.place.timeZone;
  const date = ctx.date ?? localDate(new Date(), tz);
  const noonish = ctx.date ? ctx.instant : new Date();
  const day = sunDay(noonish, ctx.place, 0);
  const hours = dayLength(noonish, ctx.place);
  const phase = moonPhase(noonish);
  const quarters = nextQuarters(noonish, 4);
  const met = meteorologicalSeasons(date.year, { hemisphere: ctx.hemisphere }).concat(meteorologicalSeasons(date.year - 1, { hemisphere: ctx.hemisphere }))
    .find((s) => isoDate(s.start) <= isoDate(date) && isoDate(date) <= isoDate(s.end));
  const sun = position('Sun', noonish, ctx.place);
  document.getElementById('today-heading').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
  document.getElementById('today-place').textContent = `${ctx.place.name} · ${ctx.hemisphere}ern hemisphere`;
  document.getElementById('sun-facts').innerHTML = `
    <dt>Sunrise · sunset</dt><dd>${time(day.sunrise, tz)} · ${time(day.sunset, tz)}${day.sunrise ? '' : ' (no sunrise or sunset: polar day or night)'}</dd>
    <dt>Daylight</dt><dd>${Math.floor(hours)} h ${Math.round((hours % 1) * 60)} min</dd>
    <dt>Twilight</dt><dd>civil dawn ${time(day.civilDawn, tz)}, civil dusk ${time(day.civilDusk, tz)}</dd>
    <dt>Sun’s longitude</dt><dd>${sunLongitude(noonish).toFixed(1)}° along the ecliptic</dd>
    <dt>${ctx.date ? 'Sun at midday (12:00 UT)' : 'Sun now'}</dt><dd>${Math.abs(sun.altitude).toFixed(1)}° ${sun.altitude >= 0 ? 'above' : 'below'} the horizon</dd>`;
  document.getElementById('moon-facts').innerHTML = `
    <dt>Phase</dt><dd>${Math.round(phase.illumination * 100)}% lit, ${phase.waxing ? 'waxing' : 'waning'}</dd>
    ${quarters.map((q) => `<dt>${QUARTER[q.quarter]}</dt><dd>${formatInstant(q.date, tz)}</dd>`).join('')}`;
  document.getElementById('season-facts').innerHTML = `
    <dt>Astronomical</dt><dd>${astronomicalSeasonAt(noonish, { hemisphere: ctx.hemisphere })} (solstices and equinoxes)</dd>
    <dt>Meteorological</dt><dd>${met?.season ?? '—'} (whole months)</dd>
    <dt>Ecological, agricultural, cultural</dt><dd class="muted">Regional data arrives with the knowledge content (Phases 2–3).</dd>`;
  const upcoming = [...yearEvents(date.year, ctx, festivals), ...yearEvents(date.year + 1, ctx, festivals)].filter((e) => isoDate(e.date) >= isoDate(date)).slice(0, 4);
  document.getElementById('next-events').innerHTML = upcoming.map((e) => `<li>${e.path ? `<a href="${root}${e.path}">${e.label}</a>` : e.label}: ${e.dateText}</li>`).join('');
}

document.addEventListener('naturalis:context', draw);
draw();

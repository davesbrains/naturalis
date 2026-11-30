// "In context" on an entity page with a date rule: its next date at the chosen
// place, and the sky on that day (Sun, daylight, Moon; for cross-quarter
// festivals, when the Sun reaches the astronomical cross-quarter point).
import { evaluateDateRule, localDate, isoDate } from '../engine/calendar/index.js';
import { festivalSky } from '../engine/sky/festival-sky.js';
import { getContext, contextQuery } from './context-bar.js';
import { formatDate, formatInstant } from './year-events.js';

const section = document.querySelector('.in-context[data-date-rule]');
const root = document.getElementById('context-bar')?.dataset.root ?? '';
const time = (d, tz) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(d) : null);
const hm = (h) => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')} min`;

function draw() {
  if (!section) return;
  const rule = JSON.parse(section.dataset.dateRule);
  const ctx = getContext();
  const tz = ctx.place.timeZone;
  const from = ctx.date ?? localDate(new Date(), tz);
  let r = evaluateDateRule(rule, from.year, { timeZone: tz, hemisphere: ctx.hemisphere });
  if (isoDate(r.date) < isoDate(from)) r = evaluateDateRule(rule, from.year + 1, { timeZone: tz, hemisphere: ctx.hemisphere });
  const latitude = ctx.latitudeOverride ?? ctx.place.latitude;
  const place = { ...ctx.place, latitude };
  const sky = festivalSky({ date: r.date, instant: r.instant ?? null, place, wheelKey: section.dataset.wheelKey ?? null, hemisphere: ctx.hemisphere });
  const daylight = sky.sunrise && sky.sunset
    ? `Sunrise ${time(sky.sunrise, tz)}, sunset ${time(sky.sunset, tz)}: ${hm(sky.daylightHours)} of daylight.`
    : sky.daylightHours >= 24 ? 'The Sun does not set (polar day).' : 'The Sun does not rise (polar night).';
  const cq = sky.crossQuarter;
  const cqText = cq ? `<p>The astronomical cross-quarter point (the Sun at ${cq.longitude}°) falls on <strong>${formatInstant(cq.instant, tz)}</strong>, ${cq.daysFromFestival === 0 ? 'the same day' : `${Math.abs(cq.daysFromFestival)} day${Math.abs(cq.daysFromFestival) === 1 ? '' : 's'} ${cq.daysFromFestival > 0 ? 'after' : 'before'} the festival date`}.</p>` : '';
  const query = new URLSearchParams(contextQuery({ ...ctx, date: r.date }));
  section.innerHTML = `<h2>In context</h2>
    <p>Next at ${ctx.place.name}: <strong>${r.instant ? formatInstant(r.instant, tz) : formatDate(r.date)}</strong></p>
    <p class="muted">${r.method}${r.hemisphereNote ? `; ${r.hemisphereNote}` : ''}.</p>
    <h3>The sky that day</h3>
    <ul class="sky-facts">
      <li>The Sun stands at <strong>${sky.sunLongitude.toFixed(1)}°</strong> of ecliptic longitude${r.instant ? '' : ' at noon'}.</li>
      <li>${daylight}</li>
      <li>Moon: <strong>${sky.moon.name}</strong>, ${Math.round(sky.moon.illumination * 100)}% lit.</li>
    </ul>
    ${cqText}
    <p><a href="${root}heavens/?${query}">See the sky that night</a></p>`;
}
document.addEventListener('naturalis:context', draw);
draw();

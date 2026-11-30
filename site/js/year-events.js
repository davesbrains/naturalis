// Computed events of a year for a place, shared by the Today and Wheel pages:
// solstices and equinoxes, the astronomical cross-quarter points, and any
// festivals in the data (evaluated by their date rules).

import { seasons, crossQuarters } from '../engine/sky/index.js';
import { localDate, evaluateDateRule, isoDate } from '../engine/calendar/index.js';

const SOLAR = [
  ['marchEquinox', 'March equinox', 'Mar eq.'], ['juneSolstice', 'June solstice', 'Jun sol.'],
  ['septemberEquinox', 'September equinox', 'Sep eq.'], ['decemberSolstice', 'December solstice', 'Dec sol.'],
];
const CROSS = [['sun315', 315], ['sun45', 45], ['sun135', 135], ['sun225', 225]];

export function formatInstant(instant, timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(instant);
}
export function formatDate({ year, month, day }) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Which festivals the Wheel draws: each season's hub festival (festival:<wheelKey>),
 * festivals of a tradition chosen in the context, and festivals not grouped by season.
 * Others of the same season are reached from the hub's page, so marks do not stack.
 */
export const onWheel = (f, traditions = []) => !f.wheelKey || f.id === `festival:${f.wheelKey}` || (f.tradition && traditions.includes(f.tradition));

/** Events of Gregorian `year` at `place`, sorted by date. Festivals: [{id,label,date(rule),path}]. */
export function yearEvents(year, { place, hemisphere, traditions = [] }, festivals = []) {
  const tz = place.timeZone;
  const s = seasons(year);
  const q = crossQuarters(year);
  const events = [
    ...SOLAR.map(([key, label, short]) => ({
      id: key, kind: 'solar', label, short, instant: s[key], date: localDate(s[key], tz),
      detail: `Astronomical: the Sun reaches ${{ marchEquinox: 0, juneSolstice: 90, septemberEquinox: 180, decemberSolstice: 270 }[key]}° of ecliptic longitude.`,
    })),
    ...CROSS.map(([key, lon]) => ({
      id: key, kind: 'cross', label: `Cross-quarter (Sun at ${lon}°)`, short: `${lon}°`, instant: q[key], date: localDate(q[key], tz),
      detail: `Astronomical midpoint between a solstice and an equinox: the Sun reaches ${lon}°. Festivals kept near this point usually use fixed calendar dates instead.`,
    })),
    ...festivals.filter((f) => f.date && onWheel(f, traditions)).map((f) => {
      const r = evaluateDateRule(f.date, year, { timeZone: tz, hemisphere });
      return { id: f.id, kind: 'festival', festivalKey: f.wheelKey, label: f.label, short: f.label, instant: r.instant, date: r.date, path: f.path, detail: `${r.method}${r.hemisphereNote ? `; ${r.hemisphereNote}` : ''}.` };
    }),
  ];
  for (const e of events) e.dateText = e.instant ? formatInstant(e.instant, tz) : formatDate(e.date);
  return events.sort((a, b) => isoDate(a.date).localeCompare(isoDate(b.date)));
}

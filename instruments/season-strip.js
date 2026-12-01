/**
 * Season-systems strip (docs/14 item 2): one year drawn as a line, with a row
 * per way of dividing it. Astronomical and meteorological seasons are computed
 * for the place and hemisphere; the Wheel's festivals come from the festival
 * data; ecological and agricultural seasons are regional data that Naturalis
 * does not have yet, and the strip says so rather than inventing them.
 *
 * `seasonStrip()` is pure (tested); `renderSeasonStrip()` draws it as SVG,
 * with the same content written to a table for screen readers and no-JS use.
 */

import { astronomicalSeasons, meteorologicalSeasons, SEASON_SYSTEMS } from '../engine/seasons/index.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y) => (isLeap(y) ? 366 : 365);
/** Day of the year, 0-based, for a {year, month, day} date in that year. */
export const dayIndex = ({ year, month, day }) => Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000);

/**
 * The strip's rows for a Gregorian year.
 * @param {object} o
 * @param {number} o.year
 * @param {'north'|'south'} o.hemisphere
 * @param {string} o.timeZone
 * @param {Array} o.events  yearEvents() output (festival marks are taken from it)
 * @returns {{ year, days, rows: Array<{id, name, definedBy, computed, segments?, marks?, note?}> }}
 */
export function seasonStrip({ year, hemisphere = 'north', timeZone = 'UTC', events = [], placeId = null, calendars = [] }) {
  const days = daysIn(year);
  const system = (id) => SEASON_SYSTEMS.find((s) => s.id === id);

  // Astronomical: the season running into 1 January, then the four that start this year.
  const prev = astronomicalSeasons(year - 1, { timeZone, hemisphere }).at(-1);
  const astro = astronomicalSeasons(year, { timeZone, hemisphere });
  const astroSegments = [{ season: prev.season, start: 0, startDate: null }, ...astro.map((s) => ({ season: s.season, start: dayIndex(s.start), startDate: s.start }))]
    .map((s, i, all) => ({ ...s, end: i + 1 < all.length ? all[i + 1].start : days }));

  // Meteorological: whole months; winter wraps the year end.
  const met = meteorologicalSeasons(year, { hemisphere });
  const winterName = met[3].season;
  const metSegments = [
    { season: winterName, start: 0, end: dayIndex({ year, month: 3, day: 1 }), startDate: null },
    ...met.slice(0, 3).map((s) => ({ season: s.season, start: dayIndex(s.start), end: dayIndex({ year, month: s.end.month, day: s.end.day }) + 1, startDate: s.start })),
    { season: winterName, start: dayIndex({ year, month: 12, day: 1 }), end: days, startDate: { year, month: 12, day: 1 } },
  ];

  const marks = events.filter((e) => e.kind === 'festival' && e.date?.year === year)
    .map((e) => ({ id: e.id, label: e.label, day: dayIndex(e.date), festivalKey: e.festivalKey ?? null, path: e.path ?? null, dateText: e.dateText }));

  return {
    year, days,
    rows: [
      { ...system('astronomical'), segments: astroSegments },
      { ...system('meteorological'), segments: metSegments },
      { id: 'wheel', name: 'Wheel of the Year', definedBy: 'the eight festivals of modern Paganism (from the festival data)', computed: false, marks },
      culturalRow({ year, placeId, calendars, system: system('cultural') }),
      { ...system('ecological'), note: 'No ecological seasons for this place yet: they are regional, and will come from sourced data.' },
      { ...system('agricultural'), note: 'No agricultural seasons for this place yet: they vary by region and period, and will come from sourced data.' },
    ],
  };
}

/** The cultural row: a people's own months where Naturalis has them for this place. */
function culturalRow({ year, placeId, calendars, system }) {
  const cal = calendars.find((c) => (c.contextPlaces ?? []).includes(placeId));
  if (!cal) return { ...system, note: 'No calendar of the people of this place is in Naturalis yet.' };
  const segments = cal.entries.slice().sort((a, b) => a.month - b.month).map((m) => ({
    season: 'cultural', label: m.gloss, name: m.name, month: m.month,
    start: dayIndex({ year, month: m.month, day: 1 }),
    end: m.month === 12 ? daysIn(year) : dayIndex({ year, month: m.month + 1, day: 1 }),
    startDate: { year, month: m.month, day: 1 }, yearStart: m.month === cal.yearBegins,
  }));
  return { ...system, id: 'cultural', name: cal.short ?? cal.label, definedBy: `the months as published (see ${cal.label})`, calendar: { id: cal.id, path: cal.path, label: cal.label }, segments, monthly: true };
}

const fmt = (d) => (d ? `${d.day} ${MONTHS[d.month - 1]}` : '1 Jan (continued)');

/**
 * Draw the strip into an <svg> and fill a <table> with the same content.
 * @param {SVGSVGElement} svg
 * @param {HTMLTableElement} table
 * @param {object} strip  seasonStrip() output
 * @param {object} [o]
 * @param {{year, month, day}} [o.selected]  marked with a line
 * @param {string} [o.root]  site root, for festival links
 */
export function renderSeasonStrip(svg, table, strip, { selected = null, root = '' } = {}) {
  const W = 1000, labelW = 170, rowH = 34, top = 22;
  const x = (day) => labelW + ((W - labelW - 10) * day) / strip.days;
  const H = top + rowH * strip.rows.length + 6;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs = {}, text = null) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== null) n.textContent = text;
    return n;
  };
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Season systems for ${strip.year}; the same information is in the table that follows.`);

  // Month ticks
  for (let m = 1; m <= 12; m += 1) {
    const d = dayIndex({ year: strip.year, month: m, day: 1 });
    svg.append(el('line', { x1: x(d), x2: x(d), y1: top - 4, y2: H - 4, class: 'strip-tick' }));
    svg.append(el('text', { x: x(d) + 3, y: top - 8, class: 'strip-month' }, MONTHS[m - 1]));
  }
  strip.rows.forEach((row, i) => {
    const y = top + i * rowH;
    svg.append(el('text', { x: 0, y: y + rowH / 2, class: 'strip-row-label', 'dominant-baseline': 'central' }, row.name));
    for (const s of row.segments ?? []) {
      svg.append(el('rect', { x: x(s.start), y: y + 5, width: Math.max(0, x(s.end) - x(s.start)), height: rowH - 10, class: `strip-seg season-${s.season}${s.month ? ` month-${s.month % 2 ? 'odd' : 'even'}` : ''}`, rx: 3 }));
      if (s.yearStart) svg.append(el('line', { x1: x(s.start), x2: x(s.start), y1: y + 2, y2: y + rowH - 2, class: 'strip-year-start' }));
      const text = row.monthly ? s.label.split(/[ /]/)[0] : s.season;
      if (x(s.end) - x(s.start) > (row.monthly ? 40 : 54)) svg.append(el('text', { x: x(s.start) + 5, y: y + rowH / 2, class: 'strip-seg-label', 'dominant-baseline': 'central' }, text));
    }
    for (const mk of row.marks ?? []) {
      const g = el('g', { class: `strip-mark${mk.festivalKey ? ` festival-${mk.festivalKey}` : ''}` });
      g.append(el('circle', { cx: x(mk.day), cy: y + rowH / 2, r: 6 }));
      svg.append(g);
    }
    if (row.note) svg.append(el('text', { x: labelW, y: y + rowH / 2, class: 'strip-note', 'dominant-baseline': 'central' }, 'No data for this place yet'));
  });
  if (selected && selected.year === strip.year) {
    const d = dayIndex(selected);
    svg.append(el('line', { x1: x(d), x2: x(d), y1: top - 2, y2: H - 2, class: 'strip-today' }));
  }

  // Text equivalent
  table.querySelector('caption').textContent = `Season systems in ${strip.year}`;
  table.querySelector('tbody').innerHTML = strip.rows.map((row) => {
    let what;
    if (row.monthly) what = `${row.segments.map((s) => `${MONTHS[s.month - 1]}: ${s.name} (“${s.label}”)${s.yearStart ? ', the year begins' : ''}`).join('; ')}. <a href="${root}${row.calendar.path}">About this calendar</a>`;
    else if (row.segments) what = row.segments.filter((s) => s.startDate).map((s) => `${s.season} from ${fmt(s.startDate)}`).join('; ');
    else if (row.marks) what = row.marks.length ? row.marks.map((m) => (m.path ? `<a href="${root}${m.path}">${m.label}</a>` : m.label) + `, ${m.dateText ?? ''}`).join('; ') : 'No festivals in the data for this year.';
    else what = row.note;
    return `<tr><th scope="row">${row.name}</th><td>${row.definedBy}${row.computed ? ' (computed)' : ''}</td><td>${what}</td></tr>`;
  }).join('');
}

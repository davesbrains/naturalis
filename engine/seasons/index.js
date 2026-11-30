/**
 * engine/seasons — the season systems of docs/03 §4.
 *
 * Computed here: astronomical (solstices and equinoxes) and meteorological
 * (whole months). Ecological, agricultural and cultural seasons are regional
 * and historical *data* (knowledge files, Phase 2–3); `seasonSystems()` lists
 * them as data-driven so the interface can say "no data for this region"
 * rather than inventing one.
 */

import { seasons } from '../sky/index.js';
import { localDate } from '../calendar/index.js';

const NAMES = ['spring', 'summer', 'autumn', 'winter'];
const SOUTH = { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' };

export const SEASON_SYSTEMS = Object.freeze([
  { id: 'astronomical', name: 'Astronomical', definedBy: 'solstices and equinoxes', computed: true },
  { id: 'meteorological', name: 'Meteorological', definedBy: 'whole calendar months', computed: true },
  { id: 'ecological', name: 'Ecological', definedBy: 'what is happening in nature, by region', computed: false },
  { id: 'agricultural', name: 'Agricultural', definedBy: 'farm work, by region and period', computed: false },
  { id: 'cultural', name: 'Cultural', definedBy: 'a tradition’s festivals', computed: false },
].map(Object.freeze));

/**
 * Astronomical seasons beginning in a Gregorian year: each with its start
 * instant and local start date. Season names follow the hemisphere.
 */
export function astronomicalSeasons(year, { timeZone = 'UTC', hemisphere = 'north' } = {}) {
  const s = seasons(year);
  const starts = [s.marchEquinox, s.juneSolstice, s.septemberEquinox, s.decemberSolstice];
  return starts.map((instant, i) => {
    const name = hemisphere === 'south' ? SOUTH[NAMES[i]] : NAMES[i];
    return { system: 'astronomical', season: name, startInstant: instant, start: localDate(instant, timeZone) };
  });
}

/** Meteorological seasons of a year: Mar–May, Jun–Aug, Sep–Nov, Dec–Feb (names by hemisphere). */
export function meteorologicalSeasons(year, { hemisphere = 'north' } = {}) {
  return [3, 6, 9, 12].map((month, i) => {
    const name = hemisphere === 'south' ? SOUTH[NAMES[i]] : NAMES[i];
    const endMonth = month === 12 ? 2 : month + 2;
    const endYear = month === 12 ? year + 1 : year;
    const lastDay = new Date(Date.UTC(endYear, endMonth, 0)).getUTCDate();
    return { system: 'meteorological', season: name, start: { year, month, day: 1 }, end: { year: endYear, month: endMonth, day: lastDay } };
  });
}

/** Which astronomical season contains an instant. */
export function astronomicalSeasonAt(instant, { hemisphere = 'north' } = {}) {
  const y = instant.getUTCFullYear();
  const list = [...astronomicalSeasons(y - 1, { hemisphere }), ...astronomicalSeasons(y, { hemisphere })];
  let current = list[0];
  for (const s of list) if (s.startInstant <= instant) current = s;
  return current.season;
}

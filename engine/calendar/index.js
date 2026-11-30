/**
 * engine/calendar — calendar dates, time zones and festival date rules.
 *
 * Calendar dates are plain `{ year, month, day }` objects (no time zone),
 * converted through the Julian Day Number, so Gregorian and Julian dates
 * can be compared without JavaScript Date pitfalls. Algorithms: the
 * standard integer JDN conversions (Fliegel & Van Flandern 1968, as given
 * in the Explanatory Supplement to the Astronomical Almanac), valid for
 * JDN ≥ 0. Nothing here is derived from Calendrical Calculations
 * (ADR-0003).
 *
 * Festival date rules are data (from the knowledge files); this module
 * only evaluates them. The hemisphere handling follows the approach of
 * Calendrica's `src/calendars/wiccan.js` (commit c0ad6bb): astronomical
 * events are recomputed for the place; a southern date is used only when a
 * rule provides one (ADR-0002, copied once and re-implemented).
 */

import { seasons, whenSunReaches } from '../sky/index.js';

// ---------------------------------------------------------------------------
// Julian Day Numbers

const div = (a, b) => Math.floor(a / b);

/** JDN of a Gregorian calendar date. */
export function jdnFromGregorian({ year, month, day }) {
  const a = div(14 - month, 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + div(153 * m + 2, 5) + 365 * y + div(y, 4) - div(y, 100) + div(y, 400) - 32045;
}

/** JDN of a Julian calendar date (astronomical year numbering: 0 = 1 BCE). */
export function jdnFromJulian({ year, month, day }) {
  const a = div(14 - month, 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + div(153 * m + 2, 5) + 365 * y + div(y, 4) - 32083;
}

/** Gregorian date of a JDN. */
export function gregorianFromJdn(jdn) {
  const a = jdn + 32044;
  const b = div(4 * a + 3, 146097);
  const c = a - div(146097 * b, 4);
  const d = div(4 * c + 3, 1461);
  const e = c - div(1461 * d, 4);
  const m = div(5 * e + 2, 153);
  return { year: 100 * b + d - 4800 + div(m, 10), month: m + 3 - 12 * div(m, 10), day: e - div(153 * m + 2, 5) + 1 };
}

/** Julian date of a JDN. */
export function julianFromJdn(jdn) {
  const c = jdn + 32082;
  const d = div(4 * c + 3, 1461);
  const e = c - div(1461 * d, 4);
  const m = div(5 * e + 2, 153);
  return { year: d - 4800 + div(m, 10), month: m + 3 - 12 * div(m, 10), day: e - div(153 * m + 2, 5) + 1 };
}

export const julianToGregorian = (date) => gregorianFromJdn(jdnFromJulian(date));
export const gregorianToJulian = (date) => julianFromJdn(jdnFromGregorian(date));

/** `YYYY-MM-DD` for a calendar date (years 0–9999). */
export const isoDate = ({ year, month, day }) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/** Parse `YYYY-MM-DD` into a calendar date, or null. */
export function parseIsoDate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text));
  if (!m) return null;
  const date = { year: +m[1], month: +m[2], day: +m[3] };
  const check = gregorianFromJdn(jdnFromGregorian(date));
  return check.month === date.month && check.day === date.day ? date : null;
}

/** Days from `a` to `b` (Gregorian dates). */
export const daysBetween = (a, b) => jdnFromGregorian(b) - jdnFromGregorian(a);
export const addDays = (date, n) => gregorianFromJdn(jdnFromGregorian(date) + n);

// ---------------------------------------------------------------------------
// Time zones (IANA, via Intl, so daylight saving is right for any instant)

/** Offset of an IANA time zone from UTC at an instant, in hours (e.g. 1 for Irish summer time). */
export function zoneOffsetHours(timeZone, instant) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(instant);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second);
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000) / 60;
}

/** The local calendar date of an instant in an IANA time zone. */
export function localDate(instant, timeZone) {
  const shifted = new Date(instant.getTime() + zoneOffsetHours(timeZone, instant) * 3600e3);
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
}

// ---------------------------------------------------------------------------
// Festival date rules

const SEASON_KEYS = { marchEquinox: 0, juneSolstice: 90, septemberEquinox: 180, decemberSolstice: 270 };
const OPPOSITE = { marchEquinox: 'septemberEquinox', septemberEquinox: 'marchEquinox', juneSolstice: 'decemberSolstice', decemberSolstice: 'juneSolstice' };

/**
 * Evaluate a festival date rule for a Gregorian year and place.
 *
 * Rules (from content files):
 * - `{ rule: 'fixed', calendar: 'gregorian'|'julian', month, day }`
 * - `{ rule: 'solarEvent', event: 'marchEquinox'|'juneSolstice'|'septemberEquinox'|'decemberSolstice' }`
 * - `{ rule: 'solarLongitude', longitude }`
 * plus optional `southern: <rule>` used when the place is in the southern
 * hemisphere. A `solarEvent` rule without `southern` follows the sky (the
 * December solstice is the summer solstice in the south) only if
 * `followsSeason: true`; otherwise the northern event is kept.
 *
 * Returns `{ date, instant, method, hemisphereNote }`; `instant` is the
 * astronomical moment for sky rules (null for fixed dates).
 */
export function evaluateDateRule(rule, year, { timeZone = 'UTC', hemisphere = 'north' } = {}) {
  let r = rule;
  let hemisphereNote = null;
  if (hemisphere === 'south') {
    if (rule.southern) { r = rule.southern; hemisphereNote = 'southern date defined by the tradition'; }
    else if (rule.rule === 'solarEvent' && rule.followsSeason) { r = { ...rule, event: OPPOSITE[rule.event] }; hemisphereNote = 'follows the southern season'; }
    else hemisphereNote = 'northern date: the tradition defines no southern date';
  }
  if (r.rule === 'fixed') {
    const date = r.calendar === 'julian' ? julianToGregorian({ year, month: r.month, day: r.day }) : { year, month: r.month, day: r.day };
    return { date, instant: null, method: `fixed date (${r.calendar ?? 'gregorian'} calendar)`, hemisphereNote };
  }
  if (r.rule === 'solarEvent') {
    if (!(r.event in SEASON_KEYS)) throw new Error(`unknown solar event ${r.event}`);
    const instant = seasons(year)[r.event];
    return { date: localDate(instant, timeZone), instant, method: `astronomical (Sun at ${SEASON_KEYS[r.event]}°)`, hemisphereNote };
  }
  if (r.rule === 'solarLongitude') {
    const instant = whenSunReaches(r.longitude, new Date(Date.UTC(year, 0, 1)));
    return { date: localDate(instant, timeZone), instant, method: `astronomical (Sun at ${r.longitude}°)`, hemisphereNote };
  }
  throw new Error(`unknown date rule ${r.rule}`);
}

/**
 * The instant at which the clock reads `hours:minutes` on local date `date`
 * in an IANA time zone (daylight saving applied). Ambiguous or skipped
 * clock times at a DST change resolve to the offset in force an hour before.
 */
export function instantFromLocal(date, hours, minutes, timeZone) {
  const guess = Date.UTC(date.year, date.month - 1, date.day, hours, minutes);
  const first = zoneOffsetHours(timeZone, new Date(guess - 3600e3));
  const instant = new Date(guess - first * 3600e3);
  const second = zoneOffsetHours(timeZone, instant);
  return second === first ? instant : new Date(guess - second * 3600e3);
}

/**
 * engine/sky — Naturalis's interface to the sky (ADR-0003).
 *
 * Everything astronomical in Naturalis goes through these functions; the
 * implementation is astronomy-engine (Don Cross, MIT licence), whose
 * stated accuracy is about one arcminute for the Sun and Moon. Times are
 * JavaScript Dates (instants, UTC); angles are degrees; an observer is
 * `{ latitude, longitude, elevation? }` (degrees, metres).
 *
 * No content or cultural meaning lives here: this module only answers
 * "where is it, and when?".
 */

import * as A from 'astronomy-engine';

export const ENGINE = Object.freeze({
  name: 'astronomy-engine',
  licence: 'MIT',
  accuracy: 'Sun and Moon positions to about 1 arcminute; event times to about a minute',
});

const toDate = (t) => (t instanceof Date ? t : t.date);
const observerOf = ({ latitude, longitude, elevation = 0 }) => new A.Observer(latitude, longitude, elevation);

// ---------------------------------------------------------------------------
// The Sun's year

/** The equinoxes and solstices of a (Gregorian) year, as instants. */
export function seasons(year) {
  const s = A.Seasons(year);
  return {
    marchEquinox: toDate(s.mar_equinox),
    juneSolstice: toDate(s.jun_solstice),
    septemberEquinox: toDate(s.sep_equinox),
    decemberSolstice: toDate(s.dec_solstice),
  };
}

/** The Sun's apparent ecliptic longitude (degrees, 0 at the March equinox) at an instant. */
export function sunLongitude(date) {
  return A.SunPosition(date).elon;
}

/**
 * The first instant on or after `after` when the Sun reaches ecliptic
 * longitude `longitude` (degrees). The cross-quarter points are 45, 135,
 * 225 and 315.
 */
export function whenSunReaches(longitude, after) {
  const t = A.SearchSunLongitude(longitude, after, 370);
  if (!t) throw new Error(`Sun does not reach ${longitude}° within a year of ${after.toISOString()}`);
  return toDate(t);
}

/** The four astronomical cross-quarter points of a year (Sun at 45°, 135°, 225°, 315°). */
export function crossQuarters(year) {
  const start = new Date(Date.UTC(year, 0, 1));
  return {
    sun45: whenSunReaches(45, start),
    sun135: whenSunReaches(135, start),
    sun225: whenSunReaches(225, start),
    sun315: whenSunReaches(315, start),
  };
}

// ---------------------------------------------------------------------------
// The Moon

export const QUARTERS = Object.freeze(['new', 'firstQuarter', 'full', 'lastQuarter']);

/**
 * The Moon's phase at an instant: `angle` (0 new, 90 first quarter, 180
 * full, 270 last quarter), `illumination` (fraction of the disc lit) and
 * `waxing`.
 */
export function moonPhase(date) {
  const angle = A.MoonPhase(date);
  const illumination = A.Illumination(A.Body.Moon, date).phase_fraction;
  return { angle, illumination, waxing: angle < 180 };
}

/** The next `count` quarter phases (new, first quarter, full, last quarter) on or after `after`. */
export function nextQuarters(after, count = 4) {
  const out = [];
  let q = A.SearchMoonQuarter(after);
  for (let i = 0; i < count; i += 1) {
    out.push({ quarter: QUARTERS[q.quarter], date: toDate(q.time) });
    q = A.NextMoonQuarter(q);
  }
  return out;
}

/** The next full moon on or after `after`. */
export function nextFullMoon(after) {
  return toDate(A.SearchMoonPhase(180, after, 40));
}

// ---------------------------------------------------------------------------
// The day at a place

/**
 * Sunrise, sunset and twilights for the local calendar day that contains
 * `date` (searching from the preceding local midnight given `zoneHours`).
 * Values are null when the event does not happen (polar day or night).
 */
export function sunDay(date, observer, zoneHours = 0) {
  const obs = observerOf(observer);
  const local = new Date(date.getTime() + zoneHours * 3600e3);
  const midnight = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - zoneHours * 3600e3);
  const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, midnight, 1);
  const set = A.SearchRiseSet(A.Body.Sun, obs, -1, midnight, 1);
  const altitudeEvent = (dir, alt) => {
    const t = A.SearchAltitude(A.Body.Sun, obs, dir, midnight, 1, alt);
    return t ? toDate(t) : null;
  };
  return {
    sunrise: rise ? toDate(rise) : null,
    sunset: set ? toDate(set) : null,
    civilDawn: altitudeEvent(+1, -6),
    civilDusk: altitudeEvent(-1, -6),
    nauticalDawn: altitudeEvent(+1, -12),
    nauticalDusk: altitudeEvent(-1, -12),
    astronomicalDawn: altitudeEvent(+1, -18),
    astronomicalDusk: altitudeEvent(-1, -18),
  };
}

/** Hours of daylight (sunrise to sunset) on that local day, or 0 / 24 in polar night / day. */
export function dayLength(date, observer, zoneHours = 0) {
  const { sunrise, sunset } = sunDay(date, observer, zoneHours);
  if (sunrise && sunset && sunset > sunrise) return (sunset - sunrise) / 3600e3;
  const noon = new Date(date.getTime());
  return altitudeOf('Sun', noon, observer) > 0 ? 24 : 0;
}

// ---------------------------------------------------------------------------
// Positions

const BODIES = Object.freeze(['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']);
export const bodies = () => BODIES;

/**
 * Where a body is: equatorial coordinates of date (right ascension in
 * degrees, declination), and for an observer, altitude and azimuth
 * (azimuth from north through east), refracted for normal air.
 */
export function position(bodyName, date, observer) {
  if (!BODIES.includes(bodyName)) throw new Error(`unknown body ${bodyName}`);
  const body = A.Body[bodyName];
  const obs = observer ? observerOf(observer) : new A.Observer(0, 0, 0);
  const eq = A.Equator(body, date, obs, true, true);
  const out = { body: bodyName, ra: eq.ra * 15, dec: eq.dec, distanceAU: eq.dist };
  if (observer) {
    const hor = A.Horizon(date, obs, eq.ra, eq.dec, 'normal');
    out.altitude = hor.altitude;
    out.azimuth = hor.azimuth;
  }
  return out;
}

/** A body's altitude (degrees) for an observer at an instant. */
export function altitudeOf(bodyName, date, observer) {
  return position(bodyName, date, observer).altitude;
}

/** The constellation (IAU boundaries) containing a sky position given as RA (degrees) and declination. */
export function constellationAt(raDegrees, dec) {
  const c = A.Constellation(raDegrees / 15, dec);
  return { symbol: c.symbol, name: c.name };
}

/** Greenwich apparent sidereal time, in degrees. */
export function siderealDegrees(date) {
  return A.SiderealTime(date) * 15;
}

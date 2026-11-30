/**
 * engine/sky/horizon — the sky over a place, for the sky map and astrolabe.
 *
 * Ported from Calendrica `src/astronomy/star-wheel.js` (commit c0ad6bb),
 * copied once and owned here (ADR-0002). The projection, clipping, glare and
 * planisphere geometry are Calendrica's original code; the astronomy under
 * them (precession, sidereal time, horizon coordinates, Sun, Moon, planets)
 * is now astronomy-engine (ADR-0003), which also applies nutation and,
 * where asked, refraction.
 *
 * Horizontal coordinates: altitude above the horizon; azimuth clockwise from
 * north (north 0°, east 90°). Catalog positions are J2000.
 */

import * as A from 'astronomy-engine';
import { position, moonPhase } from './index.js';

const DEG = Math.PI / 180;
const mod = (x, y) => x - y * Math.floor(x / y);
const sinDeg = (d) => Math.sin(d * DEG);
const cosDeg = (d) => Math.cos(d * DEG);

/**
 * A horizon frame for an instant and observer: converts J2000 catalog
 * positions (right ascension and declination in degrees) to { alt, az }.
 * `refraction`: 'normal' (default, as seen) or null (geometric).
 */
export function horizonFrame(date, observer, { refraction = 'normal' } = {}) {
  const obs = new A.Observer(Math.max(-90, Math.min(90, observer.latitude)), observer.longitude, observer.elevation ?? 0);
  const time = A.MakeTime(date);
  const rot = A.Rotation_EQJ_HOR(time, obs);
  return {
    date, observer: obs, time,
    fromJ2000(ra, dec) {
      const v = A.RotateVector(rot, A.VectorFromSphere(new A.Spherical(dec, ra, 1), time));
      const h = A.HorizonFromVector(v, refraction);
      return { alt: h.lat, az: h.lon };
    },
  };
}

/**
 * Chart position (x right, y down) for altitude/azimuth on a rim of radius R:
 * azimuthal equidistant about the zenith, north up and east LEFT, as a sky
 * map held overhead.
 */
export function project(alt, az, R) {
  const r = (R * (90 - alt)) / 90;
  return [-r * sinDeg(az), -r * cosDeg(az)];
}

/** Dot radius for an apparent magnitude: brighter stars larger, down to the catalog's 5.0 limit. */
export const starRadius = (mag) => Math.max(0.55, 3.9 * 0.82 ** (mag + 1.5));

const vec = (ra, dec) => [cosDeg(dec) * cosDeg(ra), cosDeg(dec) * sinDeg(ra), sinDeg(dec)];
const radec = ([x, y, z]) => { const n = Math.hypot(x, y, z); return [mod(Math.atan2(y, x) / DEG, 360), Math.asin(z / n) / DEG]; };

/**
 * Clip one constellation segment (J2000 endpoints [ra, dec]) at the horizon:
 * null when both ends are below, else [[alt, az], [alt, az]] of the visible
 * part, a below-horizon end replaced by the horizon crossing (bisection
 * along the great circle).
 */
export function clipSegment(frame, a, b) {
  const ha = frame.fromJ2000(a[0], a[1]);
  const hb = frame.fromJ2000(b[0], b[1]);
  if (ha.alt < 0 && hb.alt < 0) return null;
  if (ha.alt >= 0 && hb.alt >= 0) return [[ha.alt, ha.az], [hb.alt, hb.az]];
  const [va, vb] = [vec(...a), vec(...b)];
  const at = (f) => { const [ra, dec] = radec(va.map((v, i) => v + (vb[i] - v) * f)); return frame.fromJ2000(ra, dec); };
  let lo = 0;
  let hi = 1;
  const aboveAtZero = ha.alt >= 0;
  for (let k = 0; k < 30; k += 1) {
    const mid = (lo + hi) / 2;
    if ((at(mid).alt >= 0) === aboveAtZero) lo = mid; else hi = mid;
  }
  const crossing = [0, at(aboveAtZero ? lo : hi).az];
  return aboveAtZero ? [[ha.alt, ha.az], crossing] : [crossing, [hb.alt, hb.az]];
}

const STATE_TEXT = {
  day: 'Daylight: the Sun is up; stars are not visible.',
  civil: 'Civil twilight: only the brightest planets and stars show.',
  nautical: 'Nautical twilight: bright stars show; the faint ones do not yet.',
  astronomical: 'Astronomical twilight: nearly dark; the faintest stars may still be lost.',
  night: 'Dark sky: the Sun is more than 18° below the horizon.',
};

/** The Sun's altitude and the sky state it implies (day, the three twilights, night). */
export function skyState(date, observer) {
  const sun = position('Sun', date, observer);
  const a = sun.altitude;
  const state = a > -0.833 ? 'day' : a > -6 ? 'civil' : a > -12 ? 'nautical' : a > -18 ? 'astronomical' : 'night';
  return { sun: { name: 'Sun', kind: 'sun', alt: a, az: sun.azimuth, ra: sun.ra, dec: sun.dec, mag: -26.7 }, state, text: STATE_TEXT[state] };
}

/** Approximate naked-eye magnitudes used only to size the planet marks (not computed). */
const DISPLAY_MAG = { Mercury: 0, Venus: -4, Mars: 0.5, Jupiter: -2.2, Saturn: 0.6 };

/** The Moon and the naked-eye planets for an observer: topocentric, refracted. */
export function solarSystem(date, observer) {
  const moon = position('Moon', date, observer);
  const phase = moonPhase(date);
  const bodies = [{ name: 'Moon', kind: 'moon', alt: moon.altitude, az: moon.azimuth, ra: moon.ra, dec: moon.dec, mag: -10, phase: phase.angle, illumination: phase.illumination }];
  for (const name of Object.keys(DISPLAY_MAG)) {
    const p = position(name, date, observer);
    bodies.push({ name, kind: 'planet', alt: p.altitude, az: p.azimuth, ra: p.ra, dec: p.dec, mag: DISPLAY_MAG[name] });
  }
  return bodies;
}

/** Angular separation (degrees) between two ra/dec positions. */
export function separation(ra1, dec1, ra2, dec2) {
  const c = sinDeg(dec1) * sinDeg(dec2) + cosDeg(dec1) * cosDeg(dec2) * cosDeg(ra1 - ra2);
  return Math.acos(Math.max(-1, Math.min(1, c))) / DEG;
}

/** The Sun's glare for drawing: a star's opacity at `sep` degrees from the Sun (a visual cue, not photometry). */
export const glareOpacity = (sep) => (sep >= 45 ? 1 : sep <= 10 ? 0.18 : 0.18 + 0.82 * ((sep - 10) / 35) ** 1.3);

/** The Moon's glare for drawing: opacity of a star of magnitude `mag` at `sep` degrees from a Moon lit by `illumination`. */
export function moonGlareOpacity(sep, illumination, mag) {
  const reach = 6 + 16 * illumination;
  if (sep >= reach || illumination <= 0) return 1;
  const faint = Math.max(0, Math.min(1, (mag - 1) / 2));
  const depth = 0.75 * illumination * (0.25 + 0.75 * faint);
  return 1 - depth * (1 - sep / reach) ** 0.8;
}

/** Eight-point compass name for an azimuth. */
export const compassPoint = (az) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(mod(az, 360) / 45) % 8];

/** Local apparent sidereal time, degrees. */
export const localSidereal = (date, longitude) => mod(A.SiderealTime(date) * 15 + longitude, 360);

/**
 * Right ascension and declination of date (degrees) of a point on the
 * ecliptic of date at longitude `lambda` (and latitude `beta`), for the
 * astrolabe's rete.
 */
export function eclipticToEquatorOfDate(lambda, beta, date) {
  const time = A.MakeTime(date);
  const v = A.RotateVector(A.Rotation_ECT_EQD(time), A.VectorFromSphere(new A.Spherical(beta, lambda, 1), time));
  const s = A.SphereFromVector(v);
  return { ra: mod(s.lon, 360), dec: s.lat };
}

/** A J2000 catalog position precessed (and nutated) to the true equator and equinox of date. */
export function equatorOfDate(ra, dec, date) {
  const time = A.MakeTime(date);
  const s = A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_EQD(time), A.VectorFromSphere(new A.Spherical(dec, ra, 1), time)));
  return { ra: mod(s.lon, 360), dec: s.lat };
}

/**
 * Apparent (sundial) solar time at a longitude, in hours 0–24: 12 when the
 * Sun crosses the meridian. Differs from clock time by the time zone, the
 * longitude within it, and the equation of time (up to about ±16 minutes).
 */
export function apparentSolarHours(date, longitude) {
  const sun = position('Sun', date);
  return mod((localSidereal(date, longitude) - sun.ra) / 15 + 12, 24);
}

/** A function precessing J2000 positions to the true equator of date (one rotation, reused for every star). */
export function precessorFor(date) {
  const time = A.MakeTime(date);
  const rot = A.Rotation_EQJ_EQD(time);
  return (ra, dec) => {
    const s = A.SphereFromVector(A.RotateVector(rot, A.VectorFromSphere(new A.Spherical(dec, ra, 1), time)));
    return { ra: mod(s.lon, 360), dec: s.lat };
  };
}

// ---------------------------------------------------------------------------
// The planisphere (Calendrica `src/astronomy/star-wheel.js`, copied once): a
// star disc that turns under a holder with a window.
//
// The disc is a polar azimuthal-equidistant map about the visible pole (north
// for latitudes ≥ 0, south otherwise): polar distance p = 90° − s·δ, out to the
// farthest declination that ever clears the horizon, plus a margin. A point at
// hour angle H sits at x = s·k·p·sin H, y = k·p·cos H (y down), so the upper
// meridian lies below the pole, and the window reads like the sky held
// overhead facing the equator. The disc turns by local sidereal time.
// The date ring puts civil date D at δ_D = LST(local noon of D) − 180°, so it
// lines up with hour τ of the holder's ring (H = 15τ) when the clock reads τ.
// The hour ring uses 15° an hour against the sidereal 15.04°, the usual
// planisphere approximation (exact at noon, off by ≤ 2 minutes at midnight).

/** Planisphere geometry for latitude `lat` and star-field radius `Rs` (drawing units). */
export function planisphereFrame(lat, Rs) {
  const s = lat >= 0 ? 1 : -1;
  const pMax = Math.min(180, 90 + Math.abs(lat) + 3);
  return { s, lat, pMax, k: Rs / pMax, Rs };
}

/** Position on the holder of declination `dec` at hour angle `H` (degrees). */
export function planispherePoint(frame, H, dec) {
  const p = 90 - frame.s * dec;
  return [frame.s * frame.k * p * sinDeg(H), frame.k * p * cosDeg(H)];
}

/** The horizon at latitude `lat` as hour angle and declination every `step` degrees of azimuth: the window. */
export function horizonOutline(lat, step = 2) {
  const pts = [];
  for (let az = 0; az < 360; az += step) {
    const dec = Math.asin(Math.max(-1, Math.min(1, cosDeg(lat) * cosDeg(az)))) / DEG;
    const H = mod(Math.atan2(-sinDeg(az), -sinDeg(lat) * cosDeg(az)) / DEG, 360);
    pts.push({ az, H, dec });
  }
  return pts;
}

/** The holder's hour-ring angle (hour angle, degrees) for local clock time `hours`. */
export const hourRingAngle = (hours) => mod(15 * hours, 360);

/** The date ring's angle for a local date at a place: LST at local noon − 180° (degrees). `noon` is that instant. */
export const dateRingAngle = (noon, longitude) => mod(localSidereal(noon, longitude) - 180, 360);

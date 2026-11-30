/**
 * The sky on a festival's day at a place (docs/14 item 5): the Sun's
 * ecliptic longitude, sunrise, sunset and daylight, the Moon's phase, and,
 * for the four cross-quarter festivals, when the Sun actually reaches the
 * astronomical cross-quarter point, so the traditional date and the
 * computed one can be compared.
 */

import { sunLongitude, sunDay, dayLength, moonPhase, whenSunReaches } from './index.js';
import { instantFromLocal, zoneOffsetHours, localDate } from '../calendar/index.js';

/** Ecliptic longitude of each cross-quarter festival's astronomical point (northern hemisphere). */
export const CROSS_QUARTER_LONGITUDE = Object.freeze({ imbolc: 315, beltane: 45, lughnasadh: 135, samhain: 225 });

/** A plain name for a Moon phase angle (0 new, 90 first quarter, 180 full, 270 last quarter). */
export function phaseName(angle) {
  const a = ((angle % 360) + 360) % 360;
  if (a < 22.5 || a >= 337.5) return 'new moon';
  if (a < 67.5) return 'waxing crescent';
  if (a < 112.5) return 'first quarter';
  if (a < 157.5) return 'waxing gibbous';
  if (a < 202.5) return 'full moon';
  if (a < 247.5) return 'waning gibbous';
  if (a < 292.5) return 'last quarter';
  return 'waning crescent';
}

/**
 * @param {object} o
 * @param {{year, month, day}} o.date      the festival's local date
 * @param {Date|null} o.instant            its astronomical instant, if it has one
 * @param {{latitude, longitude, timeZone}} o.place
 * @param {string|null} o.wheelKey
 * @param {'north'|'south'} o.hemisphere
 */
export function festivalSky({ date, instant = null, place, wheelKey = null, hemisphere = 'north' }) {
  const noon = instantFromLocal(date, 12, 0, place.timeZone);
  const at = instant ?? noon;
  const zone = zoneOffsetHours(place.timeZone, noon);
  const observer = { latitude: place.latitude, longitude: place.longitude };
  const day = sunDay(noon, observer, zone);
  const moon = moonPhase(at);
  let crossQuarter = null;
  if (wheelKey in CROSS_QUARTER_LONGITUDE) {
    const lon = (CROSS_QUARTER_LONGITUDE[wheelKey] + (hemisphere === 'south' ? 180 : 0)) % 360;
    // The point nearest the festival: search from 40 days before it.
    const when = whenSunReaches(lon, new Date(noon.getTime() - 40 * 86400e3));
    crossQuarter = { longitude: lon, instant: when, date: localDate(when, place.timeZone), daysFromFestival: Math.round((when - noon) / 86400e3) };
  }
  return {
    sunLongitude: sunLongitude(at),
    sunrise: day.sunrise, sunset: day.sunset,
    daylightHours: dayLength(noon, observer, zone),
    moon: { ...moon, name: phaseName(moon.angle) },
    crossQuarter,
  };
}

/**
 * engine/context — the shared context (docs/03 §3, docs/06 §4): date and
 * time, place, hemisphere, traditions, period and evidence filter.
 *
 * The URL query string is the source of truth for shareable context
 * (`?date=2026-10-31&place=dublin&tradition=wicca`); this module parses and
 * writes it and holds no browser state. Place presets follow Calendrica's
 * `viewer/sky.js` PLACES (commit c0ad6bb), with IANA time zones so daylight
 * saving is applied (ADR-0002, copied once). Phoenix and Burlington were added
 * later, with coordinates from Wikipedia's coordinates API (read 2026-12-01).
 */

import { parseIsoDate, isoDate } from './calendar/index.js';

/** Preset places: approximate city-centre coordinates (degrees) and IANA time zones. */
export const PLACES = Object.freeze([
  { id: 'greenwich', name: 'Greenwich', latitude: 51.4779, longitude: -0.0015, timeZone: 'Europe/London' },
  { id: 'dublin', name: 'Dublin', latitude: 53.35, longitude: -6.26, timeZone: 'Europe/Dublin' },
  { id: 'edinburgh', name: 'Edinburgh', latitude: 55.95, longitude: -3.19, timeZone: 'Europe/London' },
  { id: 'reykjavik', name: 'Reykjavík', latitude: 64.15, longitude: -21.94, timeZone: 'Atlantic/Reykjavik' },
  { id: 'oslo', name: 'Oslo', latitude: 59.91, longitude: 10.75, timeZone: 'Europe/Oslo' },
  { id: 'lisbon', name: 'Lisbon', latitude: 38.72, longitude: -9.14, timeZone: 'Europe/Lisbon' },
  { id: 'rome', name: 'Rome', latitude: 41.90, longitude: 12.50, timeZone: 'Europe/Rome' },
  { id: 'athens', name: 'Athens', latitude: 37.98, longitude: 23.73, timeZone: 'Europe/Athens' },
  { id: 'phoenix', name: 'Phoenix', latitude: 33.4483, longitude: -112.0739, timeZone: 'America/Phoenix' },
  { id: 'burlington', name: 'Burlington (Vermont)', latitude: 44.4761, longitude: -73.2131, timeZone: 'America/New_York' },
  { id: 'sydney', name: 'Sydney', latitude: -33.8688, longitude: 151.2093, timeZone: 'Australia/Sydney' },
].map(Object.freeze));

export const DEFAULT_PLACE = 'greenwich';
export const EVIDENCE_FILTERS = Object.freeze(['all', 'hideSpeculative', 'scholarlyOnly']);

const placeById = (id) => PLACES.find((p) => p.id === id) ?? null;

/** The hemisphere of a latitude. */
export const hemisphereOf = (latitude) => (latitude < 0 ? 'south' : 'north');

/**
 * Build a context from URL search parameters (a URLSearchParams or a query
 * string). Unknown or invalid values fall back to defaults; nothing throws.
 *
 * - `date`: `YYYY-MM-DD` (local date at the place, noon used as the instant)
 * - `place`: a preset id, or `lat,lon[,IANA-zone]`
 * - `hemisphere`: `north` or `south` (overrides the place, for teaching)
 * - `tradition`: one or more ids, comma-separated
 * - `period`: `historical`, `modern` or empty
 * - `evidence`: one of EVIDENCE_FILTERS
 * - `lat`: a latitude override for the sky instruments (degrees, north positive);
 *   the place's longitude and time zone are kept
 */
export function contextFromQuery(query, { now = new Date() } = {}) {
  const params = typeof query === 'string' ? new URLSearchParams(query) : query;
  let place = placeById(params.get('place') ?? '') ?? null;
  if (!place && params.get('place')) {
    const [lat, lon, tz] = params.get('place').split(',');
    if (Number.isFinite(+lat) && Number.isFinite(+lon) && Math.abs(+lat) <= 90 && Math.abs(+lon) <= 180) {
      place = { id: 'custom', name: `${(+lat).toFixed(2)}°, ${(+lon).toFixed(2)}°`, latitude: +lat, longitude: +lon, timeZone: tz || 'UTC' };
    }
  }
  place ??= placeById(DEFAULT_PLACE);
  const date = parseIsoDate(params.get('date') ?? '') ?? null;
  const hemisphereParam = params.get('hemisphere');
  const traditions = (params.get('tradition') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const evidence = EVIDENCE_FILTERS.includes(params.get('evidence')) ? params.get('evidence') : 'hideSpeculative';
  const period = ['historical', 'modern'].includes(params.get('period')) ? params.get('period') : null;
  const latParam = params.get('lat');
  const latitudeOverride = latParam !== null && latParam !== '' && Number.isFinite(+latParam) && Math.abs(+latParam) <= 90 ? Math.round(+latParam * 10) / 10 : null;
  return {
    date, // null means "today"
    instant: date ? new Date(Date.UTC(date.year, date.month - 1, date.day, 12)) : now,
    place,
    hemisphere: hemisphereParam === 'north' || hemisphereParam === 'south' ? hemisphereParam : hemisphereOf(place.latitude),
    hemisphereOverridden: hemisphereParam === 'north' || hemisphereParam === 'south',
    traditions,
    period,
    evidence,
    latitudeOverride,
  };
}

/** Write a context back to a query string, omitting defaults so links stay short. */
export function queryFromContext(ctx) {
  const params = new URLSearchParams();
  if (ctx.date) params.set('date', isoDate(ctx.date));
  if (ctx.place && ctx.place.id !== DEFAULT_PLACE) {
    params.set('place', ctx.place.id === 'custom' ? `${ctx.place.latitude},${ctx.place.longitude},${ctx.place.timeZone}` : ctx.place.id);
  }
  if (ctx.hemisphereOverridden) params.set('hemisphere', ctx.hemisphere);
  if (ctx.traditions?.length) params.set('tradition', ctx.traditions.join(','));
  if (ctx.period) params.set('period', ctx.period);
  if (ctx.evidence && ctx.evidence !== 'hideSpeculative') params.set('evidence', ctx.evidence);
  if (ctx.latitudeOverride !== null && ctx.latitudeOverride !== undefined) params.set('lat', String(ctx.latitudeOverride));
  return params.toString();
}

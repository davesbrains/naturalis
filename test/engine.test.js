import { describe, test, expect } from '@jest/globals';
import {
  jdnFromGregorian, gregorianFromJdn, jdnFromJulian, julianFromJdn, julianToGregorian, gregorianToJulian,
  parseIsoDate, isoDate, addDays, daysBetween, zoneOffsetHours, localDate, evaluateDateRule, instantFromLocal,
} from '../engine/calendar/index.js';
import { astronomicalSeasons, meteorologicalSeasons, astronomicalSeasonAt, SEASON_SYSTEMS } from '../engine/seasons/index.js';
import { contextFromQuery, queryFromContext, PLACES } from '../engine/context.js';

describe('calendar dates', () => {
  test('known Julian Day Numbers (2000-01-01 Gregorian is JDN 2451545)', () => {
    expect(jdnFromGregorian({ year: 2000, month: 1, day: 1 })).toBe(2451545);
    expect(gregorianFromJdn(2451545)).toEqual({ year: 2000, month: 1, day: 1 });
  });

  test('the 1582 reform: Julian 4 October was followed by Gregorian 15 October', () => {
    expect(jdnFromGregorian({ year: 1582, month: 10, day: 15 }) - jdnFromJulian({ year: 1582, month: 10, day: 4 })).toBe(1);
  });

  test('round trips over many centuries', () => {
    for (let jdn = 1721426; jdn < 2600000; jdn += 997) {
      expect(jdnFromGregorian(gregorianFromJdn(jdn))).toBe(jdn);
      expect(jdnFromJulian(julianFromJdn(jdn))).toBe(jdn);
    }
  });

  test('Julian and Gregorian differ by 13 days in the 21st century', () => {
    expect(julianToGregorian({ year: 2026, month: 12, day: 25 })).toEqual({ year: 2027, month: 1, day: 7 });
    expect(gregorianToJulian({ year: 2027, month: 1, day: 7 })).toEqual({ year: 2026, month: 12, day: 25 });
  });

  test('ISO dates parse strictly', () => {
    expect(parseIsoDate('2026-02-29')).toBeNull();
    expect(parseIsoDate('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 });
    expect(parseIsoDate('nonsense')).toBeNull();
    expect(isoDate({ year: 800, month: 12, day: 25 })).toBe('0800-12-25');
    expect(addDays({ year: 2026, month: 12, day: 31 }, 1)).toEqual({ year: 2027, month: 1, day: 1 });
    expect(daysBetween({ year: 2026, month: 1, day: 1 }, { year: 2027, month: 1, day: 1 })).toBe(365);
  });
});

describe('time zones', () => {
  test('daylight saving is applied (Dublin is UTC+1 in July, UTC+0 in January)', () => {
    expect(zoneOffsetHours('Europe/Dublin', new Date('2026-07-01T12:00Z'))).toBe(1);
    expect(zoneOffsetHours('Europe/Dublin', new Date('2026-01-15T12:00Z'))).toBe(0);
    expect(zoneOffsetHours('Australia/Sydney', new Date('2026-01-15T12:00Z'))).toBe(11);
  });

  test('local clock time to an instant, with and without daylight saving', () => {
    expect(instantFromLocal({ year: 2026, month: 7, day: 1 }, 21, 0, 'Europe/Dublin').toISOString()).toBe('2026-07-01T20:00:00.000Z');
    expect(instantFromLocal({ year: 2026, month: 1, day: 15 }, 21, 0, 'Europe/Dublin').toISOString()).toBe('2026-01-15T21:00:00.000Z');
    expect(instantFromLocal({ year: 2026, month: 1, day: 15 }, 21, 0, 'Australia/Sydney').toISOString()).toBe('2026-01-15T10:00:00.000Z');
  });

  test('a late-evening UTC instant is already the next day in Sydney', () => {
    expect(localDate(new Date('2026-12-21T20:50Z'), 'Australia/Sydney')).toEqual({ year: 2026, month: 12, day: 22 });
    expect(localDate(new Date('2026-12-21T20:50Z'), 'Europe/London')).toEqual({ year: 2026, month: 12, day: 21 });
  });
});

describe('festival date rules', () => {
  test('a fixed Gregorian date', () => {
    const r = evaluateDateRule({ rule: 'fixed', calendar: 'gregorian', month: 10, day: 31 }, 2026);
    expect(r.date).toEqual({ year: 2026, month: 10, day: 31 });
    expect(r.instant).toBeNull();
  });

  test('a fixed Julian date converts to the Gregorian calendar', () => {
    const r = evaluateDateRule({ rule: 'fixed', calendar: 'julian', month: 12, day: 25 }, 2026);
    expect(r.date).toEqual({ year: 2027, month: 1, day: 7 });
  });

  test('the winter solstice is a local date: 21 December in London, 22 December in Sydney', () => {
    const rule = { rule: 'solarEvent', event: 'decemberSolstice' };
    expect(evaluateDateRule(rule, 2026, { timeZone: 'Europe/London' }).date.day).toBe(21);
    expect(evaluateDateRule(rule, 2026, { timeZone: 'Australia/Sydney' }).date.day).toBe(22);
  });

  test('southern hemisphere: a defined southern date, a season-following event, and an honest northern fallback', () => {
    const samhain = { rule: 'fixed', calendar: 'gregorian', month: 10, day: 31, southern: { rule: 'fixed', calendar: 'gregorian', month: 4, day: 30 } };
    const south = evaluateDateRule(samhain, 2026, { hemisphere: 'south' });
    expect(south.date).toEqual({ year: 2026, month: 4, day: 30 });
    expect(south.hemisphereNote).toMatch(/southern date defined/);

    const yule = { rule: 'solarEvent', event: 'decemberSolstice', followsSeason: true };
    expect(evaluateDateRule(yule, 2026, { hemisphere: 'south', timeZone: 'Australia/Sydney' }).date.month).toBe(6);

    const stJohn = { rule: 'fixed', calendar: 'gregorian', month: 6, day: 24 };
    expect(evaluateDateRule(stJohn, 2026, { hemisphere: 'south' }).hemisphereNote).toMatch(/no southern date/);
  });

  test('a solar-longitude rule (cross-quarter at 225°) falls in early November', () => {
    const r = evaluateDateRule({ rule: 'solarLongitude', longitude: 225 }, 2026, { timeZone: 'Europe/Dublin' });
    expect(r.date.month).toBe(11);
    expect(r.date.day).toBeGreaterThanOrEqual(5);
    expect(r.date.day).toBeLessThanOrEqual(9);
  });
});

describe('season systems', () => {
  test('five systems, two computed', () => {
    expect(SEASON_SYSTEMS.map((s) => s.id)).toEqual(['astronomical', 'meteorological', 'ecological', 'agricultural', 'cultural']);
    expect(SEASON_SYSTEMS.filter((s) => s.computed).length).toBe(2);
  });

  test('astronomical winter begins at the December solstice in the north, summer in the south', () => {
    const north = astronomicalSeasons(2026);
    const south = astronomicalSeasons(2026, { hemisphere: 'south' });
    expect(north[3].season).toBe('winter');
    expect(south[3].season).toBe('summer');
    expect(astronomicalSeasonAt(new Date('2026-12-25T12:00Z'))).toBe('winter');
    expect(astronomicalSeasonAt(new Date('2026-12-25T12:00Z'), { hemisphere: 'south' })).toBe('summer');
  });

  test('meteorological winter is December to February, ending on the last day of February', () => {
    const winter = meteorologicalSeasons(2027)[3];
    expect(winter.start).toEqual({ year: 2027, month: 12, day: 1 });
    expect(winter.end).toEqual({ year: 2028, month: 2, day: 29 });
  });
});

describe('context', () => {
  test('defaults: today, Greenwich, northern hemisphere', () => {
    const now = new Date('2026-11-30T10:00Z');
    const ctx = contextFromQuery('', { now });
    expect(ctx.date).toBeNull();
    expect(ctx.instant).toBe(now);
    expect(ctx.place.id).toBe('greenwich');
    expect(ctx.hemisphere).toBe('north');
    expect(queryFromContext(ctx)).toBe('');
  });

  test('a full context round-trips through the URL', () => {
    const q = 'date=2026-10-31&place=sydney&tradition=wicca%2Cgaelic&period=historical&evidence=all';
    const ctx = contextFromQuery(q);
    expect(ctx.hemisphere).toBe('south');
    expect(ctx.traditions).toEqual(['wicca', 'gaelic']);
    expect(contextFromQuery(queryFromContext(ctx))).toEqual(ctx);
  });

  test('custom coordinates, hemisphere override and bad input', () => {
    const ctx = contextFromQuery('place=-41.29,174.78,Pacific/Auckland&hemisphere=north');
    expect(ctx.place.timeZone).toBe('Pacific/Auckland');
    expect(ctx.hemisphere).toBe('north');
    expect(ctx.hemisphereOverridden).toBe(true);
    const bad = contextFromQuery('date=2026-13-40&place=999,999&evidence=nope');
    expect(bad.date).toBeNull();
    expect(bad.place.id).toBe('greenwich');
    expect(bad.evidence).toBe('hideSpeculative');
  });

  test('a latitude override round-trips and bad values are ignored', () => {
    const ctx = contextFromQuery('place=dublin&lat=-33.9');
    expect(ctx.latitudeOverride).toBe(-33.9);
    expect(ctx.hemisphere).toBe('north'); // the place's hemisphere is unchanged
    expect(queryFromContext(ctx)).toBe('place=dublin&lat=-33.9');
    expect(contextFromQuery('lat=95').latitudeOverride).toBeNull();
    expect(contextFromQuery('lat=abc').latitudeOverride).toBeNull();
    expect(contextFromQuery('').latitudeOverride).toBeNull();
  });

  test('every preset place has a valid IANA time zone', () => {
    for (const p of PLACES) expect(() => zoneOffsetHours(p.timeZone, new Date())).not.toThrow();
  });
  test('Phoenix keeps one offset all year; Burlington follows daylight saving', () => {
    const tz = (id) => PLACES.find((p) => p.id === id).timeZone;
    const summer = new Date('2026-07-01T12:00Z'); const winter = new Date('2026-12-01T12:00Z');
    expect([zoneOffsetHours(tz('phoenix'), summer), zoneOffsetHours(tz('phoenix'), winter)]).toEqual([-7, -7]);
    expect([zoneOffsetHours(tz('burlington'), summer), zoneOffsetHours(tz('burlington'), winter)]).toEqual([-4, -5]);
  });
});

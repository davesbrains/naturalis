// Oracle tests: engine/sky against published tables (test/fixtures/published-ephemeris.json),
// not against itself. The tables are rounded to the minute, so agreement within two
// minutes is the expected result.

import { readFileSync } from 'node:fs';
import { describe, test, expect } from '@jest/globals';
import {
  seasons, sunLongitude, whenSunReaches, crossQuarters, moonPhase, nextQuarters, nextFullMoon,
  sunDay, dayLength, position, constellationAt,
} from '../engine/sky/index.js';

const published = JSON.parse(readFileSync(new URL('./fixtures/published-ephemeris.json', import.meta.url)));
const minutesApart = (a, b) => Math.abs(a - b) / 60e3;

describe('equinoxes and solstices against Espenak’s table', () => {
  for (const [year, values] of Object.entries(published.seasons.values)) {
    test(`${year}`, () => {
      const computed = seasons(Number(year));
      for (const [key, iso] of Object.entries(values)) {
        expect(minutesApart(computed[key], new Date(iso))).toBeLessThan(2);
      }
    });
  }
});

describe('moon phases against NASA’s 2026 table', () => {
  test('all 50 quarter phases of 2026 within two minutes', () => {
    const quarters = nextQuarters(new Date('2026-01-01T00:00:00Z'), 50);
    const names = ['new', 'firstQuarter', 'full', 'lastQuarter'];
    published.moonPhases2026.values.forEach((p, i) => {
      expect(quarters[i].quarter).toBe(names[p.quarter]);
      expect(minutesApart(quarters[i].date, new Date(p.utc))).toBeLessThan(2);
    });
  });

  test('nextFullMoon finds the October 2026 full moon', () => {
    const full = nextFullMoon(new Date('2026-10-01T00:00:00Z'));
    expect(minutesApart(full, new Date('2026-10-26T04:12Z'))).toBeLessThan(2);
  });

  test('phase angle and illumination at a full moon', () => {
    const p = moonPhase(new Date('2026-10-26T04:12Z'));
    expect(Math.abs(p.angle - 180)).toBeLessThan(0.5);
    expect(p.illumination).toBeGreaterThan(0.99);
  });
});

describe('the Sun’s longitude', () => {
  test('is 0 at the March equinox and 90 at the June solstice', () => {
    const s = seasons(2026);
    expect(Math.min(sunLongitude(s.marchEquinox), 360 - sunLongitude(s.marchEquinox))).toBeLessThan(0.01);
    expect(Math.abs(sunLongitude(s.juneSolstice) - 90)).toBeLessThan(0.01);
  });

  test('cross-quarters fall in early Feb, May, Aug and Nov, in order', () => {
    const q = crossQuarters(2026);
    expect([q.sun315, q.sun45, q.sun135, q.sun225].map((d) => d.getUTCMonth() + 1)).toEqual([2, 5, 8, 11]);
    expect(q.sun315 < q.sun45 && q.sun45 < q.sun135 && q.sun135 < q.sun225).toBe(true);
    expect(Math.abs(sunLongitude(q.sun225) - 225)).toBeLessThan(0.01);
  });

  test('whenSunReaches searches forward from the given instant', () => {
    const after = new Date('2026-12-01T00:00:00Z');
    expect(whenSunReaches(315, after).getUTCFullYear()).toBe(2027);
  });
});

describe('the day at a place', () => {
  const london = { latitude: 51.48, longitude: 0 };
  const tromso = { latitude: 69.65, longitude: 18.96 };

  test('midsummer day is far longer than midwinter in London', () => {
    const summer = dayLength(new Date('2026-06-21T12:00Z'), london);
    const winter = dayLength(new Date('2026-12-21T12:00Z'), london);
    expect(summer).toBeGreaterThan(16);
    expect(winter).toBeLessThan(8);
  });

  test('twilights come in order around sunrise', () => {
    const d = sunDay(new Date('2026-03-20T12:00Z'), london);
    expect(d.astronomicalDawn < d.nauticalDawn && d.nauticalDawn < d.civilDawn && d.civilDawn < d.sunrise).toBe(true);
    expect(d.sunset < d.civilDusk).toBe(true);
  });

  test('polar day and polar night give null events and 24 / 0 hours', () => {
    expect(sunDay(new Date('2026-06-21T12:00Z'), tromso, 1).sunrise).toBeNull();
    expect(dayLength(new Date('2026-06-21T12:00Z'), tromso, 1)).toBe(24);
    expect(dayLength(new Date('2026-12-21T12:00Z'), tromso, 1)).toBe(0);
  });
});

describe('positions', () => {
  test('the Sun is near the zenith-side of the sky at local noon on the June solstice in the tropics', () => {
    const p = position('Sun', new Date('2026-06-21T12:00Z'), { latitude: 23.44, longitude: 0 });
    expect(p.altitude).toBeGreaterThan(88);
  });

  test('constellation lookup uses IAU boundaries', () => {
    // Sirius: RA 6h45m (101.29°), Dec −16.72°.
    expect(constellationAt(101.29, -16.72).name).toBe('Canis Major');
  });

  test('unknown bodies are refused', () => {
    expect(() => position('Vulcan', new Date())).toThrow();
  });
});

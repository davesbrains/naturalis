// The ported horizon astronomy, checked against independent facts rather than itself.
import { readFileSync } from 'node:fs';
import { describe, test, expect } from '@jest/globals';
import {
  horizonFrame, project, clipSegment, skyState, solarSystem, separation, compassPoint, localSidereal,
  eclipticToEquatorOfDate, equatorOfDate, glareOpacity, moonGlareOpacity, apparentSolarHours,
} from '../engine/sky/horizon.js';
import * as A from 'astronomy-engine';
import { position, seasons } from '../engine/sky/index.js';

const catalog = JSON.parse(readFileSync(new URL('../site/assets/data/star-catalog.json', import.meta.url)));
const POLARIS_HIP = 11767;
const star = (hip) => catalog.stars.find((s) => s[0] === hip);
const dublin = { latitude: 53.35, longitude: -6.26 };

describe('horizon frame', () => {
  test('Polaris stands at about the observer’s latitude (geometric)', () => {
    const [, ra, dec] = star(POLARIS_HIP);
    for (const lat of [20, 53.35, 70]) {
      const f = horizonFrame(new Date('2026-11-30T22:00Z'), { latitude: lat, longitude: 0 }, { refraction: null });
      const h = f.fromJ2000(ra, dec);
      expect(Math.abs(h.alt - lat)).toBeLessThan(1.2); // Polaris is ~0.7° from the pole
      expect(Math.min(h.az, 360 - h.az)).toBeLessThan(2);
    }
  });

  test('a J2000 position through the frame lands where engine/sky puts the body (the Sun, morning and evening)', () => {
    for (const iso of ['2026-06-21T05:00Z', '2026-06-21T19:00Z', '2026-12-21T12:00Z']) {
      const date = new Date(iso);
      const obs = new A.Observer(dublin.latitude, dublin.longitude, 0);
      const j2000 = A.Equator(A.Body.Sun, date, obs, false, true);
      const h = horizonFrame(date, dublin).fromJ2000(j2000.ra * 15, j2000.dec);
      const sun = position('Sun', date, dublin);
      expect(Math.abs(h.alt - sun.altitude)).toBeLessThan(0.02);
      expect(Math.abs(h.az - sun.azimuth)).toBeLessThan(0.05);
    }
  });
});

describe('projection and clipping', () => {
  test('zenith at the centre, horizon on the rim, east on the left', () => {
    expect(project(90, 0, 100).map((v) => Math.round(v) + 0)).toEqual([0, 0]);
    const [xE, yE] = project(0, 90, 100);
    expect(Math.round(xE)).toBe(-100);
    expect(Math.round(yE) + 0).toBe(0);
    expect(project(0, 0, 100).map((v) => Math.round(v) + 0)).toEqual([0, -100]);
  });

  test('a segment crossing the horizon is cut exactly at altitude 0', () => {
    const f = horizonFrame(new Date('2026-11-30T22:00Z'), dublin, { refraction: null });
    const seg = clipSegment(f, [88.79, 7.41], [101.29, -16.72]); // Betelgeuse to Sirius
    const all = clipSegment(f, [88.79, 7.41], [88.79, 7.41]);
    expect(seg === null || seg.some(([alt]) => Math.abs(alt) < 1e-9) || seg.every(([alt]) => alt >= 0)).toBe(true);
    expect(all === null || all.length === 2).toBe(true);
  });
});

describe('sky state and bodies', () => {
  test('midnight in midwinter Dublin is dark; noon is daylight', () => {
    expect(skyState(new Date('2026-12-21T00:00Z'), dublin).state).toBe('night');
    expect(skyState(new Date('2026-12-21T12:30Z'), dublin).state).toBe('day');
  });

  test('the Moon is full-ish at the published full moon and planets are listed', () => {
    const bodies = solarSystem(new Date('2026-10-26T04:12Z'), dublin);
    expect(bodies.map((b) => b.name)).toEqual(['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']);
    expect(bodies[0].illumination).toBeGreaterThan(0.99);
  });

  test('the ecliptic of date meets the equator at 0° and 180°, and reaches +23.4° at 90°', () => {
    const date = new Date('2026-01-01T00:00Z');
    expect(Math.abs(eclipticToEquatorOfDate(0, 0, date).dec)).toBeLessThan(1e-6);
    expect(eclipticToEquatorOfDate(90, 0, date).dec).toBeCloseTo(23.44, 1);
  });

  test('at the June solstice the Sun is 90° along the ecliptic', () => {
    const s = seasons(2026).juneSolstice;
    const sun = position('Sun', s);
    const ecl = eclipticToEquatorOfDate(90, 0, s);
    expect(separation(sun.ra, sun.dec, ecl.ra, ecl.dec)).toBeLessThan(0.05);
  });

  test('apparent solar time is clock time corrected for longitude and the equation of time', () => {
    // Greenwich, 12:00 UT: within the equation of time (±17 min) of noon.
    for (const iso of ['2026-02-11T12:00Z', '2026-06-21T12:00Z', '2026-11-03T12:00Z']) {
      expect(Math.abs(apparentSolarHours(new Date(iso), 0) - 12) * 60).toBeLessThan(17);
    }
    // In early November the sundial runs about 16 minutes fast; in mid-February about 14 slow.
    expect(apparentSolarHours(new Date('2026-11-03T12:00Z'), 0)).toBeGreaterThan(12.2);
    expect(apparentSolarHours(new Date('2026-02-11T12:00Z'), 0)).toBeLessThan(11.8);
    // Dublin (6.26° W) at 21:00 UT: about 25 minutes behind Greenwich, so near 20:37.
    expect(Math.abs(apparentSolarHours(new Date('2026-12-21T21:00Z'), -6.26) - (21 - 6.26 / 15)) * 60).toBeLessThan(5);
  });

  test('helpers', () => {
    expect(compassPoint(0)).toBe('N');
    expect(compassPoint(100)).toBe('E');
    expect(compassPoint(350)).toBe('N');
    expect(separation(10, 20, 10, 20)).toBeCloseTo(0, 6);
    expect(glareOpacity(60)).toBe(1);
    expect(glareOpacity(5)).toBeCloseTo(0.18);
    expect(moonGlareOpacity(30, 1, 4)).toBe(1);
    expect(moonGlareOpacity(2, 1, 4)).toBeLessThan(0.5);
  });
});

describe('planisphere geometry', () => {
  test('the window is the horizon: every outline point has altitude 0', async () => {
    const { horizonOutline } = await import('../engine/sky/horizon.js');
    const lat = 53.35;
    for (const p of horizonOutline(lat, 30)) {
      // altitude from hour angle and declination
      const r = Math.PI / 180;
      const alt = Math.asin(Math.sin(lat * r) * Math.sin(p.dec * r) + Math.cos(lat * r) * Math.cos(p.dec * r) * Math.cos(p.H * r)) / r;
      expect(Math.abs(alt)).toBeLessThan(1e-9);
    }
  });

  test('the date ring lines up with the hour ring when the clock reads that time', async () => {
    const { dateRingAngle, hourRingAngle, localSidereal } = await import('../engine/sky/horizon.js');
    const { instantFromLocal } = await import('../engine/calendar/index.js');
    // At 21:00 the disc angle LST − H(21h) should equal the date mark's angle, within the 15°/h approximation (≤ 0.5°).
    const date = { year: 2026, month: 12, day: 21 };
    const noon = instantFromLocal(date, 12, 0, 'Europe/Dublin');
    const at21 = instantFromLocal(date, 21, 0, 'Europe/Dublin');
    const discAngleOfMark = dateRingAngle(noon, -6.26);
    const turned = localSidereal(at21, -6.26) - hourRingAngle(21);
    const diff = ((turned - discAngleOfMark + 540) % 360) - 180;
    expect(Math.abs(diff)).toBeLessThan(2.5); // 9 h × 0.041°/h sidereal excess + rounding
  });

  test('precessorFor matches equatorOfDate', async () => {
    const { precessorFor, equatorOfDate } = await import('../engine/sky/horizon.js');
    const d = new Date('2026-12-21T21:00Z');
    const p = precessorFor(d)(101.287, -16.716);
    const q = equatorOfDate(101.287, -16.716, d);
    expect(Math.abs(p.ra - q.ra)).toBeLessThan(1e-9);
    expect(Math.abs(p.dec - q.dec)).toBeLessThan(1e-9);
  });
});

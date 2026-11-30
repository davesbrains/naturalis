import { describe, test, expect } from '@jest/globals';
import { festivalSky, phaseName } from '../engine/sky/festival-sky.js';
import { seasons } from '../engine/sky/index.js';

const dublin = { latitude: 53.35, longitude: -6.26, timeZone: 'Europe/Dublin' };

describe('the sky on a festival day', () => {
  test('phase names divide the cycle into eight', () => {
    expect([0, 45, 90, 135, 180, 225, 270, 315, 359].map(phaseName)).toEqual(
      ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent', 'new moon']);
  });
  test('at the December solstice instant the Sun is at 270°, and Dublin has a short day', () => {
    const instant = seasons(2026).decemberSolstice;
    const s = festivalSky({ date: { year: 2026, month: 12, day: 21 }, instant, place: dublin, wheelKey: 'yule' });
    expect(s.sunLongitude).toBeCloseTo(270, 2);
    expect(s.daylightHours).toBeGreaterThan(7);
    expect(s.daylightHours).toBeLessThan(8);
    expect(s.crossQuarter).toBeNull();
  });
  test('Samhain on 31 October: the astronomical cross-quarter (225°) falls about a week later', () => {
    const s = festivalSky({ date: { year: 2026, month: 10, day: 31 }, place: dublin, wheelKey: 'samhain' });
    expect(s.crossQuarter.longitude).toBe(225);
    expect(s.crossQuarter.date).toEqual({ year: 2026, month: 11, day: 7 });
    expect(s.crossQuarter.daysFromFestival).toBe(7);
  });
  test('in the southern hemisphere a 1 May Samhain uses the opposite point (45°)', () => {
    const sydney = { latitude: -33.87, longitude: 151.21, timeZone: 'Australia/Sydney' };
    const s = festivalSky({ date: { year: 2026, month: 5, day: 1 }, place: sydney, wheelKey: 'samhain', hemisphere: 'south' });
    expect(s.crossQuarter.longitude).toBe(45);
    expect(Math.abs(s.crossQuarter.daysFromFestival)).toBeLessThan(10);
  });
});

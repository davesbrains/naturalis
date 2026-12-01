import { describe, test, expect } from '@jest/globals';
import { seasonStrip, dayIndex } from '../instruments/season-strip.js';

describe('season-systems strip', () => {
  const strip = seasonStrip({ year: 2026, hemisphere: 'north', timeZone: 'Europe/London', events: [
    { kind: 'festival', id: 'festival:samhain', label: 'Samhain', date: { year: 2026, month: 10, day: 31 }, festivalKey: 'samhain' },
    { kind: 'solar', id: 'x', date: { year: 2026, month: 6, day: 21 } },
  ] });
  const row = (id) => strip.rows.find((r) => r.id === id);
  test('astronomical rows cover the whole year, starting in last year\'s winter', () => {
    const segs = row('astronomical').segments;
    expect(segs[0]).toMatchObject({ season: 'winter', start: 0 });
    expect(segs.at(-1).end).toBe(365);
    expect(segs.map((s) => s.season)).toEqual(['winter', 'spring', 'summer', 'autumn', 'winter']);
    for (let i = 1; i < segs.length; i += 1) expect(segs[i].start).toBe(segs[i - 1].end);
  });
  test('meteorological seasons are whole months', () => {
    const segs = row('meteorological').segments;
    expect(segs[1]).toMatchObject({ season: 'spring', start: dayIndex({ year: 2026, month: 3, day: 1 }), end: dayIndex({ year: 2026, month: 6, day: 1 }) });
    expect(segs.at(-1)).toMatchObject({ season: 'winter', start: dayIndex({ year: 2026, month: 12, day: 1 }), end: 365 });
  });
  test('the southern hemisphere swaps the names, not the dates', () => {
    const south = seasonStrip({ year: 2026, hemisphere: 'south' });
    expect(south.rows[0].segments.map((s) => s.season)).toEqual(['summer', 'autumn', 'winter', 'spring', 'summer']);
    expect(south.rows[0].segments[1].start).toBe(row('astronomical').segments[1].start);
  });
  test('the Wheel row takes festival marks only; regional systems say there is no data', () => {
    expect(row('wheel').marks).toEqual([expect.objectContaining({ id: 'festival:samhain', day: dayIndex({ year: 2026, month: 10, day: 31 }) })]);
    expect(row('ecological').note).toMatch(/No ecological seasons/);
    expect(row('agricultural').segments).toBeUndefined();
  });
});

describe('a people\'s own calendar in the strip', () => {
  const cal = { id: 'calendar:x', label: 'Test months', path: 'p/', yearBegins: 6, contextPlaces: ['phoenix'],
    entries: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, name: `M${i + 1}`, gloss: `Gloss ${i + 1}` })) };
  test('shown for the place it belongs to, with the year start marked', () => {
    const row = seasonStrip({ year: 2026, placeId: 'phoenix', calendars: [cal] }).rows.find((r) => r.id === 'cultural');
    expect(row.segments).toHaveLength(12);
    expect(row.segments.find((s) => s.yearStart).month).toBe(6);
    expect(row.segments.at(-1).end).toBe(365);
  });
  test('elsewhere the row says there is none yet', () => {
    const row = seasonStrip({ year: 2026, placeId: 'dublin', calendars: [cal] }).rows.find((r) => r.id === 'cultural');
    expect(row.segments).toBeUndefined();
    expect(row.note).toMatch(/No calendar/);
  });
});

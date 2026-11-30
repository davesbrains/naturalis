// Festival profiles (docs/14 item 3): grouping by season, recorded dates and
// the evidence timeline. Uses a small in-memory, fictional knowledge set.
import { describe, test, expect } from '@jest/globals';
import { buildIndexes, recordedDate, VOCAB } from '../knowledge/index.js';
import { evidenceTimeline, entityPage } from '../site/templates.js';

const src = (id, extra = {}) => ({ id, type: 'source', kind: 'primaryText', citation: { title: id }, access: { licence: 'publicDomain', use: 'reproduce', checked: '2026-11-30' }, reliability: { tier: 'A' }, ...extra });
const claim = (id, subject, object, extra = {}) => ({
  id, subject, predicate: 'occursDuring', object, objectIsLiteral: !object.includes(':'), statement: `Statement for ${id}.`,
  evidenceClass: 'primaryHistorical', confidence: 'high', evidence: [{ source: 'src:old', locator: 'p. 1', supports: true }],
  status: 'published', provenance: { draftedBy: 'human', reviewedBy: 'owner' }, ...extra,
});
const knowledge = () => ({
  entities: [
    { id: 'festival:samhain', type: 'festival', names: { en: 'Hub' }, wheelKey: 'samhain' },
    { id: 'festival:old-feast', type: 'festival', names: { en: 'Old feast' }, wheelKey: 'samhain' },
    { id: 'festival:elsewhere', type: 'festival', names: { en: 'Elsewhere' }, wheelKey: 'beltane' },
    { id: 'custom:fire', type: 'custom', names: { en: 'Fire custom' } },
    { id: 'tradition:modern', type: 'tradition', names: { en: 'Modern group' } },
  ],
  sources: [src('src:old', { written: { year: 900, approx: true, basis: 'test' } }), src('src:page', { kind: 'practitionerLiterature', reliability: { tier: 'C' } })],
  claims: [
    claim('claim:old', 'festival:old-feast', 'midwinter', { context: { period: { to: 900, precision: 'decade' } } }),
    claim('claim:fire', 'custom:fire', 'festival:old-feast'),
    claim('claim:fire-later', 'custom:fire', 'a later date', { evidence: [{ source: 'src:old', locator: 'note 2', supports: true, written: 1844 }], evidenceClass: 'speculative', confidence: 'low' }),
    claim('claim:modern', 'festival:samhain', 'tradition:modern', { predicate: 'keptBy', objectIsLiteral: false, evidenceClass: 'modernReligious', evidence: [{ source: 'src:page', locator: 's. 1', supports: true }] }),
    claim('claim:kept-by', 'festival:old-feast', 'tradition:modern', { predicate: 'keptBy', objectIsLiteral: false }),
    claim('claim:other-season', 'festival:elsewhere', 'spring'),
    claim('claim:draft', 'festival:old-feast', 'x', { status: 'draft' }),
  ],
});

describe('recorded dates', () => {
  const k = knowledge();
  const byId = new Map(k.sources.map((s) => [s.id, s]));
  test('a source with a writing date is placed then', () => {
    expect(recordedDate(k.claims[0], byId)).toEqual({ year: 900, approx: true, current: false });
  });
  test('a part written later (a translator\'s note) uses its own year', () => {
    expect(recordedDate(k.claims[2], byId).year).toBe(1844);
  });
  test('a modern page without a writing date describes the present (year checked)', () => {
    expect(recordedDate(k.claims[3], byId)).toEqual({ year: 2026, approx: false, current: true });
  });
});

describe('festival profile', () => {
  const pages = buildIndexes(knowledge()).pages;
  const hub = pages.find((p) => p.entity.id === 'festival:samhain');
  test('the hub gathers its season group and linked customs, not other seasons or traditions\' other claims', () => {
    const ids = hub.profile.claims.map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining(['claim:old', 'claim:fire', 'claim:fire-later', 'claim:modern', 'claim:kept-by']));
    expect(ids).not.toContain('claim:other-season');
    expect(ids).not.toContain('claim:draft');
    expect(hub.profile.group.map((g) => g.id)).toEqual(['festival:old-feast']);
  });
  test('claims are ordered by when their evidence was written', () => {
    expect(hub.profile.claims.map((c) => c.recorded.year)).toEqual([...hub.profile.claims.map((c) => c.recorded.year)].sort((a, b) => a - b));
  });
  test('a group member links back to the hub', () => {
    expect(pages.find((p) => p.entity.id === 'festival:old-feast').profile.hub.id).toBe('festival:samhain');
    expect(pages.find((p) => p.entity.id === 'festival:elsewhere').profile).toBeNull();
  });
  test('the timeline lists every dated claim in order, as text, with an earlier-time bar where one is described', () => {
    const html = evidenceTimeline(hub.profile.claims, VOCAB);
    expect((html.match(/class="tl-row"/g) ?? []).length).toBe(hub.profile.claims.length);
    expect(html).toContain('c. 900');
    expect(html).toContain('today (2026)');
    expect(html).toContain('tl-describes tl-open');
    expect(html.indexOf('c. 900')).toBeLessThan(html.indexOf('1844'));
  });
  test('the profile page has the timeline, sections by evidence family and the season group', () => {
    const { body } = entityPage(hub, { vocab: VOCAB, root: '../', sourceById: new Map() });
    expect(body).toContain('Old and new: the evidence timeline');
    expect(body).toContain('In the historical record');
    expect(body).toContain('Modern practice');
    expect(body).toContain('Interpretations and debates');
    expect(body).toContain('The same season, across traditions');
  });
});

describe('plant flowering months (meteorological convention)', () => {
  test('season words become months; early and late pick one month', async () => {
    const { seasonMonths } = await import('../site/templates.js');
    expect(seasonMonths([{ season: 'spring' }])).toEqual([3, 4, 5]);
    expect(seasonMonths([{ season: 'spring', part: 'early' }])).toEqual([3]);
    expect(seasonMonths([{ season: 'summer', part: 'late' }, { season: 'autumn' }])).toEqual([8, 9, 10, 11]);
    expect(seasonMonths([{ season: 'winter' }])).toEqual([1, 2, 12]);
  });
});

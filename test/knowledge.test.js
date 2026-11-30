// The knowledge pipeline on a fictional fixture set: valid content passes, and each
// integrity rule (docs/05, docs/15) is shown to catch the problem it exists for.
import { describe, test, expect } from '@jest/globals';
import { loadKnowledge, validateKnowledge, buildIndexes } from '../knowledge/index.js';

const ROOT = new URL('./fixtures/content/', import.meta.url).pathname;
const fresh = () => structuredClone(loadKnowledge(ROOT));
const messages = (k) => validateKnowledge(k).errors.map((e) => e.message);
const claim = (k, id) => k.claims.find((c) => c.id === id);

describe('valid content', () => {
  test('loads every file and validates without errors', () => {
    const k = fresh();
    expect([k.entities.length, k.claims.length, k.sources.length]).toEqual([4, 3, 3]);
    expect(validateKnowledge(k).errors).toEqual([]);
  });
});

describe('integrity rules', () => {
  test('a published claim without a locator is rejected', () => {
    const k = fresh();
    delete claim(k, 'claim:emberleaf-ember-boughs').evidence[0].locator;
    expect(messages(k)).toContain('published claim cites src:fixture-folklore without a locator');
  });

  test('an unreviewed claim cannot be published (AI drafts included)', () => {
    const k = fresh();
    claim(k, 'claim:emberleaf-ancient-popular').status = 'published';
    expect(messages(k)).toContain('published claim has not been reviewed');
  });

  test('"attested" evidence classes need a tier A or B source', () => {
    const k = fresh();
    claim(k, 'claim:emberleaf-ancient-popular').evidenceClass = 'primaryHistorical';
    expect(messages(k)).toContain('evidence class primaryHistorical needs at least one tier A or B source');
  });

  test('unknown predicates, evidence classes and missing entities are rejected', () => {
    const k = fresh();
    Object.assign(claim(k, 'claim:ember-boughs-at-ember-night'), { predicate: 'vibesWith', evidenceClass: 'ancientWisdom', object: 'festival:nowhere' });
    const m = messages(k);
    expect(m).toContain('unknown predicate "vibesWith"');
    expect(m).toContain('unknown evidence class "ancientWisdom"');
    expect(m).toContain('object festival:nowhere does not exist');
  });

  test('a licence outside the allowed list is rejected (ADR-0007)', () => {
    const k = fresh();
    k.sources[0].access.licence = 'CC-BY-NC';
    expect(messages(k).some((m) => m.includes('not on the allowed list'))).toBe(true);
  });

  test('a source not seen must say where it is cited', () => {
    const k = fresh();
    k.sources[0].seen = false;
    expect(messages(k)).toContain('a source not seen must say where it is cited (citedIn)');
  });

  test('reversed periods and duplicate ids are rejected', () => {
    const k = fresh();
    k.entities.find((e) => e.id === 'tradition:valdor').period = { from: 1900, to: 1700, precision: 'century' };
    k.claims.push({ ...claim(k, 'claim:ember-boughs-at-ember-night') });
    const m = messages(k);
    expect(m).toContain('period ends before it begins');
    expect(m.some((x) => x.startsWith('duplicate id'))).toBe(true);
  });

  test('schema errors are reported (a plant without a scientific name)', () => {
    const k = fresh();
    delete k.entities.find((e) => e.type === 'plant').names.scientific;
    expect(messages(k)).toContain('a plant needs a scientific name');
  });

  test('confidence below high without a note is a warning, not an error', () => {
    const k = fresh();
    delete claim(k, 'claim:emberleaf-ember-boughs').confidenceNote;
    const { errors, warnings } = validateKnowledge(k);
    expect(errors).toEqual([]);
    expect(warnings.map((w) => w.message)).toContain('confidence below high without a note explaining why');
  });
});

describe('indexes', () => {
  test('pages show only published claims, in both directions, with their sources', () => {
    const { pages, sourcePages, edges, byType, search } = buildIndexes(fresh());
    const plant = pages.find((p) => p.entity.id === 'plant:fictiva-exemplaris');
    expect(plant.entity.label).toBe('Emberleaf'); // common names are capitalised for labels
    expect(plant.claims.map((c) => c.id)).toEqual(['claim:emberleaf-ember-boughs']); // the draft is left out
    expect(plant.sources.map((s) => s.id).sort()).toEqual(['src:fixture-flora', 'src:fixture-folklore']);
    expect(plant.claims[0].contextLabels.traditions).toEqual(['Valdor folk tradition']);
    const custom = pages.find((p) => p.entity.id === 'custom:ember-boughs');
    expect(custom.claims.map((c) => [c.id, c.direction])).toEqual([['claim:ember-boughs-at-ember-night', 'out'], ['claim:emberleaf-ember-boughs', 'in']]);
    expect(sourcePages.find((s) => s.source.id === 'src:fixture-folklore').supports).toHaveLength(2);
    expect(edges).toHaveLength(2);
    expect(byType.plant).toEqual([{ id: 'plant:fictiva-exemplaris', label: 'Emberleaf' }]);
    expect(search.find((s) => s.id === 'plant:fictiva-exemplaris').terms).toContain('fictiva exemplaris');
  });
});

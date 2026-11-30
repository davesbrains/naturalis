import { readFileSync } from 'node:fs';
import { describe, test, expect } from '@jest/globals';
import { load } from 'js-yaml';
import { checkCredits } from '../knowledge/credits.js';

const manifest = load(readFileSync(new URL('../site/credits.yaml', import.meta.url), 'utf8'));
const shipped = ['vendor/astronomy-engine.js', 'assets/data/star-catalog.json', 'assets/data/LICENSE-d3-celestial.txt',
  '/assets/data/star-catalog.json', '/assets/data/LICENSE-d3-celestial.txt', 'assets/fonts/cinzel-latin-600-normal.woff2', '/assets/fonts/OFL-cinzel.txt',
  '/assets/fonts/OFL-cormorant-garamond.txt', '/assets/fonts/OFL-source-serif-4.txt', '/assets/fonts/OFL-source-sans-3.txt', '/assets/fonts/OFL-ibm-plex-mono.txt'];

describe('credits manifest', () => {
  test('the real manifest covers the shipped files with allowed licences', () => {
    expect(checkCredits(manifest, shipped)).toEqual([]);
  });
  test('an uncredited image is caught', () => {
    expect(checkCredits(manifest, [...shipped, 'assets/images/plate.png'])).toContain('shipped file assets/images/plate.png has no credits entry');
  });
  test('a non-commercial licence is refused, and CC-BY-SA needs approval', () => {
    const bad = [...manifest, { id: 'x', what: 'a', author: 'b', source: 'c', licence: 'CC-BY-NC-4.0', changes: 'none', files: [] },
      { id: 'y', what: 'a', author: 'b', source: 'c', licence: 'CC-BY-SA-4.0', changes: 'none', files: [] }];
    const problems = checkCredits(bad, shipped);
    expect(problems).toContain('x: licence CC-BY-NC-4.0 is not allowed (ADR-0007)');
    expect(problems).toContain('y: CC-BY-SA needs approved: true (case by case)');
  });
  test('missing fields and unshipped licence texts are caught', () => {
    const bad = [{ id: 'z', licence: 'MIT', licenceText: '/assets/nowhere.txt', files: [] }];
    const problems = checkCredits(bad, []);
    expect(problems).toContain('z: missing author');
    expect(problems).toContain('z: licence text /assets/nowhere.txt is not shipped');
  });
});

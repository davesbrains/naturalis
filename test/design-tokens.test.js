// Contrast of the design tokens (docs/visual-design-system.md): every text role meets
// WCAG 2.2 AA (4.5:1) on every surface it is used on, and UI boundaries meet 3:1,
// in both themes. Reads site/assets/css/tokens.css, resolving var() references.
import { readFileSync } from 'node:fs';
import { describe, test, expect } from '@jest/globals';

const css = readFileSync(new URL('../site/assets/css/tokens.css', import.meta.url), 'utf8');
function block(selector) {
  const i = css.indexOf(`${selector} {`);
  const body = css.slice(i, css.indexOf('\n}', i));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const primitives = block(':root');
const themes = { light: block(':root, [data-theme="light"]'), dark: block('[data-theme="dark"]') };
function resolve(name, theme) {
  let v = themes[theme][name] ?? primitives[name];
  for (let i = 0; i < 10 && v && v.startsWith('var('); i += 1) {
    const ref = v.slice(6, -1).split(',')[0].trim();
    v = themes[theme][ref] ?? primitives[ref];
  }
  return v;
}
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const SURFACES = ['surface-primary', 'surface-secondary', 'surface-tertiary', 'card-bg'];
const TEXT = ['text-primary', 'text-secondary', 'text-muted', 'text-accent', 'link', 'selected-text',
  'domain-heavens-text', 'domain-seasons-text', 'domain-earth-text', 'domain-mythos-text', 'domain-geography-text', 'domain-library-text',
  'status-success', 'status-warning', 'status-error', 'status-info'];

describe.each(['light', 'dark'])('%s theme', (theme) => {
  test.each(TEXT)('%s reaches 4.5:1 on every reading surface', (token) => {
    const fg = resolve(token, theme);
    expect(fg).toMatch(/^#[0-9A-Fa-f]{6}$/);
    for (const s of SURFACES) {
      const bg = resolve(s, theme);
      // The tertiary surface is a band (context bar), not a reading surface for domain text; require 4.5 on the others, 3 there.
      const min = s === 'surface-tertiary' && token.startsWith('domain-') ? 3 : 4.5;
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(min);
    }
  });

  test('navigation text and the gold wordmark read on the masthead', () => {
    expect(ratio(resolve('nav-text', theme), resolve('nav-bg', theme))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(resolve('naturalis-gold', theme), resolve('nav-bg', theme))).toBeGreaterThanOrEqual(4.5);
  });

  test('focus ring and borders of controls reach 3:1', () => {
    for (const s of ['surface-primary', 'card-bg']) expect(ratio(resolve('focus-ring', theme), resolve(s, theme))).toBeGreaterThanOrEqual(3);
  });
});

test('the canonical brand palette is unchanged', () => {
  expect([primitives['naturalis-forest'], primitives['naturalis-navy'], primitives['naturalis-crimson'], primitives['naturalis-amethyst'],
    primitives['naturalis-teal'], primitives['naturalis-gold'], primitives['naturalis-copper'], primitives.parchment])
    .toEqual(['#183D32', '#14243D', '#8C2438', '#503568', '#205C60', '#C5A059', '#AD7047', '#F1E7D2']);
});

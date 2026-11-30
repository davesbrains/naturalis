/**
 * Astrolabe (docs/10 #2): a planispheric astrolabe for the observer's
 * latitude. Stereographic projection from the south celestial pole onto the
 * plane of the equator, as on northern astrolabes: declination δ lies at
 * radius R·tan((90° − δ)/2). The plate (fixed) carries the horizon, altitude
 * circles every 10°, azimuth arcs, the twilight line (−18°) and the tropics;
 * the rete (turning, by local sidereal time) carries the ecliptic and
 * pointers to bright stars; the rule lies across the Sun and reads apparent
 * solar time on the limb. In the south the projection is mirrored.
 *
 * Ported from Calendrica `viewer/astrolabe.js` (commit c0ad6bb), copied once
 * (ADR-0002): geometry unchanged; astronomy now engine/sky (astronomy-engine);
 * the astrology readings are left out (they belong in sourced content).
 */

import * as d3 from 'd3';
import { localSidereal, eclipticToEquatorOfDate, equatorOfDate, apparentSolarHours } from '../engine/sky/horizon.js';
import { position } from '../engine/sky/index.js';

const DEG = Math.PI / 180;
const LIMIT_DEC = -30;
const R_LIMIT = 250;
const R_EQ = R_LIMIT / Math.tan(((90 - LIMIT_DEC) / 2) * DEG);
const radius = (dec) => R_EQ * Math.tan(((90 - dec) / 2) * DEG);
const proj = (dec, H) => [radius(dec) * Math.sin(H * DEG), -radius(dec) * Math.cos(H * DEG)];

function almucantar(a, phi) {
  const south = phi - 90 + a;
  const north = phi + 90 - a;
  const y1 = -radius(south);
  const y2 = north <= 90 ? -radius(north) : radius(180 - north);
  return { cy: (y1 + y2) / 2, r: Math.abs(y1 - y2) / 2 };
}

function drawPlate(g, phi, uid) {
  const plate = g.append('g').attr('class', 'astro-plate');
  plate.append('circle').attr('class', 'astro-limit').attr('r', R_LIMIT);
  plate.append('clipPath').attr('id', `${uid}-limit`).append('circle').attr('r', R_LIMIT);
  const inside = plate.append('g').attr('clip-path', `url(#${uid}-limit)`);
  const eps = 23.44;
  for (const [dec, cls] of [[eps, 'tropic'], [0, 'equator'], [-eps, 'tropic']]) inside.append('circle').attr('class', `astro-${cls}`).attr('r', radius(dec));
  const horizon = almucantar(0, phi);
  plate.append('clipPath').attr('id', `${uid}-horizon`).append('circle').attr('cy', horizon.cy).attr('r', horizon.r);
  for (let a = 10; a < 90; a += 10) { const c = almucantar(a, phi); inside.append('circle').attr('class', 'astro-almucantar').attr('cy', c.cy).attr('r', c.r); }
  const tw = almucantar(-18, phi);
  inside.append('circle').attr('class', 'astro-twilight').attr('cy', tw.cy).attr('r', tw.r);
  inside.append('circle').attr('class', 'astro-horizon').attr('cy', horizon.cy).attr('r', horizon.r);
  const yZ = -radius(phi);
  const yN = radius(-phi);
  const ym = (yZ + yN) / 2;
  const h = (yN - yZ) / 2;
  const az = inside.append('g').attr('clip-path', `url(#${uid}-horizon)`);
  for (const A0 of [30, 60, 90, 120, 150]) {
    const xc = h / Math.tan(A0 * DEG);
    for (const sign of [-1, 1]) az.append('circle').attr('class', 'astro-azimuth').attr('cx', sign * xc).attr('cy', ym).attr('r', Math.hypot(xc, h));
  }
  inside.append('line').attr('class', 'astro-meridian').attr('x1', 0).attr('x2', 0).attr('y1', -R_LIMIT).attr('y2', R_LIMIT);
  inside.append('line').attr('class', 'astro-meridian').attr('x1', -R_LIMIT).attr('x2', R_LIMIT).attr('y1', 0).attr('y2', 0);
  inside.append('circle').attr('class', 'astro-zenith').attr('cy', yZ).attr('r', 3);
  const label = (text, x, y) => plate.append('text').attr('class', 'astro-label').attr('x', x).attr('y', y).attr('text-anchor', 'middle').text(text);
  label('south', 0, Math.max(horizon.cy - horizon.r + 18, -R_LIMIT + 28));
  label('east · rising', -R_EQ + 34, -10);
  label('west · setting', R_EQ - 34, -10);
  label('north', 0, R_LIMIT - 26);
}

function drawLimb(g) {
  const limb = g.append('g').attr('class', 'astro-limb');
  limb.append('path').attr('d', d3.arc().innerRadius(R_LIMIT + 4).outerRadius(R_LIMIT + 44)({ startAngle: 0, endAngle: 2 * Math.PI }));
  for (let deg = 0; deg < 360; deg += 2.5) {
    const long = deg % 15 === 0;
    const r2 = R_LIMIT + (long ? 18 : 10);
    limb.append('line').attr('x1', Math.sin(deg * DEG) * (R_LIMIT + 4)).attr('y1', -Math.cos(deg * DEG) * (R_LIMIT + 4)).attr('x2', Math.sin(deg * DEG) * r2).attr('y2', -Math.cos(deg * DEG) * r2);
  }
  for (let hr = 0; hr < 24; hr += 1) {
    const ang = (hr - 12) * 15;
    limb.append('text').attr('class', 'astro-hour').attr('x', Math.sin(ang * DEG) * (R_LIMIT + 31)).attr('y', -Math.cos(ang * DEG) * (R_LIMIT + 31))
      .attr('dy', '0.35em').attr('text-anchor', 'middle').text(hr === 0 ? '24' : hr);
  }
}

/**
 * Draw the astrolabe for an instant and observer. `stars`: [{ name, ra, dec, mag }]
 * (J2000). Returns a text summary for the page's text equivalent.
 */
export function renderAstrolabe(svg, { date, observer, stars, placeName = '' }) {
  const south = observer.latitude < 0;
  const s = south ? -1 : 1;
  const phi = Math.abs(observer.latitude);
  const lst = localSidereal(date, observer.longitude);
  const uid = `astro-${Math.round(Math.random() * 1e9)}`;
  const root = d3.select(svg).attr('viewBox', '-310 -310 620 620').attr('class', 'astrolabe')
    .attr('role', 'img').attr('aria-label', `Astrolabe for ${placeName}, latitude ${observer.latitude.toFixed(1)}°. A text description follows it.`);
  root.selectAll('*').remove();
  const g = root.append('g').attr('transform', south ? 'scale(-1,1)' : null);
  drawLimb(g);
  drawPlate(g, phi, uid);
  const rete = g.append('g').attr('class', 'astro-rete');
  const at = (ra, dec) => proj(s * dec, -ra);
  const ecl = d3.range(0, 361, 2).map((l) => { const p = eclipticToEquatorOfDate(l, 0, date); return at(p.ra, p.dec); });
  rete.append('path').attr('class', 'astro-ecliptic').attr('d', d3.line()(ecl));
  for (let k = 0; k < 360; k += 10) {
    const p = eclipticToEquatorOfDate(k, 0, date);
    const [x, y] = at(p.ra, p.dec);
    rete.append('circle').attr('class', k % 30 ? 'astro-ecl-tick' : 'astro-ecl-major').attr('cx', x).attr('cy', y).attr('r', k % 30 ? 1.6 : 3);
  }
  const shown = [];
  for (const star of stars) {
    const pos = equatorOfDate(star.ra, star.dec, date);
    if (s * pos.dec < LIMIT_DEC) continue;
    const [x, y] = at(pos.ra, pos.dec);
    const ang = Math.atan2(y, x);
    const tail = [x - Math.cos(ang) * 12, y - Math.sin(ang) * 12];
    const pg = rete.append('g').attr('class', 'astro-star');
    pg.append('path').attr('d', `M${tail[0] + Math.sin(ang) * 4},${tail[1] - Math.cos(ang) * 4} L${x},${y} L${tail[0] - Math.sin(ang) * 4},${tail[1] + Math.cos(ang) * 4} Z`);
    pg.append('circle').attr('cx', x).attr('cy', y).attr('r', 1.8);
    pg.append('text').attr('class', 'astro-star-name').attr('x', tail[0]).attr('y', tail[1] - 6).attr('text-anchor', 'middle')
      .attr('transform', south ? `scale(-1,1) translate(${-2 * tail[0]},0)` : null).text(star.name);
    shown.push(star.name);
  }
  rete.attr('transform', `rotate(${s * lst})`);
  const sun = position('Sun', date, observer);
  const moon = position('Moon', date, observer);
  const [mx, my] = at(moon.ra, moon.dec);
  const [sx, sy] = at(sun.ra, sun.dec);
  rete.append('circle').attr('class', 'astro-moon').attr('cx', mx).attr('cy', my).attr('r', 6);
  rete.append('circle').attr('class', 'astro-sun').attr('cx', sx).attr('cy', sy).attr('r', 8);
  const sunAngle = Math.atan2(sx, -sy) / DEG + s * lst;
  g.append('line').attr('class', 'astro-rule').attr('x1', 0).attr('y1', 0).attr('x2', Math.sin(sunAngle * DEG) * (R_LIMIT + 44)).attr('y2', -Math.cos(sunAngle * DEG) * (R_LIMIT + 44));
  g.append('circle').attr('class', 'astro-pin').attr('r', 5);
  const solar = apparentSolarHours(date, observer.longitude);
  return {
    localSiderealHours: lst / 15,
    apparentSolarTime: `${String(Math.floor(solar)).padStart(2, '0')}:${String(Math.floor((solar % 1) * 60)).padStart(2, '0')}`,
    sunAltitude: sun.altitude,
    starsOnRete: shown,
  };
}

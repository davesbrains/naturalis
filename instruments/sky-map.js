/**
 * Sky map (docs/10 #3): the sky over a place at an instant, as a round chart
 * held overhead: the zenith at the centre, the horizon at the rim, north at
 * the top and east on the LEFT. Stars to magnitude 5 from the d3-celestial
 * catalog (BSD-3), constellation figures clipped at the horizon, the Sun,
 * Moon and naked-eye planets.
 *
 * Drawing after Calendrica's `viewer/star-wheel.js` (commit c0ad6bb), copied
 * once and simplified (ADR-0002). Draws what it is given; no names or myths
 * beyond the catalog's star and constellation names.
 */

import * as d3 from 'd3';
import {
  horizonFrame, project, starRadius, clipSegment, skyState, solarSystem, separation,
  glareOpacity, moonGlareOpacity, compassPoint,
} from '../engine/sky/horizon.js';

const R = 270;
const DIRECTIONS = [[0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'], [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW']];

/** Everything visible: stars, figures, labels and bodies above the horizon. */
export function computeSky(catalog, date, observer) {
  const frame = horizonFrame(date, observer);
  const sky = skyState(date, observer);
  const bodies = solarSystem(date, observer);
  const moon = bodies[0];
  const stars = [];
  for (const [hip, ra, dec, mag] of catalog.stars) {
    const h = frame.fromJ2000(ra, dec);
    if (h.alt < 0) continue;
    const fade = Math.min(glareOpacity(separation(ra, dec, sky.sun.ra, sky.sun.dec)), moonGlareOpacity(separation(ra, dec, moon.ra, moon.dec), moon.illumination, mag));
    stars.push({ hip, mag, alt: h.alt, az: h.az, name: catalog.names[hip] ?? null, opacity: fade });
  }
  const lines = [];
  const labels = [];
  for (const [id, name, rank, lra, ldec, polylines] of catalog.constellations) {
    const segs = [];
    for (const pl of polylines) for (let i = 1; i < pl.length; i += 1) { const s = clipSegment(frame, pl[i - 1], pl[i]); if (s) segs.push(s); }
    if (segs.length) lines.push({ id, name, segs });
    const lh = frame.fromJ2000(lra, ldec);
    if (rank === 1 && lh.alt >= 8) labels.push({ name, alt: lh.alt, az: lh.az });
  }
  const up = [...(sky.sun.alt >= 0 ? [sky.sun] : []), ...bodies.filter((b) => b.alt >= 0)];
  return { sky, stars, lines, labels, bodies: up, allBodies: [sky.sun, ...bodies] };
}

/**
 * Draw the sky map into an <svg>. Options: showLines, showNames,
 * onSelect(item) for a clicked or keyboard-selected body or named star.
 */
export function renderSkyMap(svg, sky, { showLines = true, showNames = true, onSelect } = {}) {
  const root = d3.select(svg).attr('viewBox', `${-R - 36} ${-R - 36} ${2 * R + 72} ${2 * R + 72}`).attr('class', 'sky-map')
    .attr('role', 'group').attr('aria-label', 'Sky map held overhead: zenith at the centre, horizon at the rim, north at the top, east on the left. The planets and bright stars are also listed beside it.');
  root.selectAll('*').remove();
  root.append('circle').attr('class', `sky-disc sky-${sky.sky.state}`).attr('r', R);
  for (const alt of [30, 60]) root.append('circle').attr('class', 'sky-grid').attr('r', (R * (90 - alt)) / 90);
  for (const [az, label] of DIRECTIONS) {
    const [x, y] = project(-8, az, R);
    root.append('text').attr('class', `sky-compass${label.length === 1 ? ' major' : ''}`).attr('x', x).attr('y', y).attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').text(label);
  }
  const clip = root.append('clipPath').attr('id', 'sky-clip');
  clip.append('circle').attr('r', R);
  const g = root.append('g').attr('clip-path', 'url(#sky-clip)');
  if (showLines) {
    for (const line of sky.lines) for (const [[a1, z1], [a2, z2]] of line.segs) {
      const [x1, y1] = project(a1, z1, R); const [x2, y2] = project(a2, z2, R);
      g.append('line').attr('class', 'sky-figure').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
    }
    for (const l of sky.labels) {
      const [x, y] = project(l.alt, l.az, R);
      g.append('text').attr('class', 'sky-constellation').attr('x', x).attr('y', y).attr('text-anchor', 'middle').text(l.name);
    }
  }
  for (const s of sky.stars) {
    const [x, y] = project(s.alt, s.az, R);
    g.append('circle').attr('class', 'sky-star').attr('cx', x).attr('cy', y).attr('r', starRadius(s.mag)).attr('opacity', s.opacity);
    if (showNames && s.name && s.mag <= 1.6) {
      g.append('text').attr('class', 'sky-star-name').attr('x', x + 5).attr('y', y - 4).attr('opacity', s.opacity).text(s.name);
    }
  }
  for (const b of sky.bodies) {
    const [x, y] = project(b.alt, b.az, R);
    const mark = g.append('g').attr('class', `sky-body sky-${b.kind}`).attr('transform', `translate(${x},${y})`)
      .attr('tabindex', 0).attr('role', 'button').attr('aria-label', describe(b))
      .on('click', () => onSelect?.(b)).on('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(b); } });
    mark.append('circle').attr('r', b.kind === 'sun' ? 10 : b.kind === 'moon' ? 8 : 4.5);
    mark.append('text').attr('x', 10).attr('y', 4).text(b.name);
  }
  root.append('circle').attr('class', 'sky-rim').attr('r', R);
}

/** A one-line description of a body or star for lists and screen readers. */
export function describe(o) {
  return `${o.name}: ${o.alt.toFixed(0)}° above the horizon, toward the ${compassPoint(o.az)} (azimuth ${o.az.toFixed(0)}°)`;
}

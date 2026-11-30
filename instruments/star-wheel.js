/**
 * Star wheel (planisphere): a star disc that turns under a fixed holder, like
 * the paper star wheels sold for stargazing. The disc carries the stars,
 * constellation figures, ecliptic, Sun, Moon and planets, and a date ring on
 * its rim; the holder carries the hour ring (local clock time) and a window
 * cut to the horizon of the latitude. Turning the disc (drag, or the keys)
 * changes the observing time: line up the date with the time and the window
 * shows the sky.
 *
 * Ported from Calendrica `viewer/planisphere.js` (commit c0ad6bb), copied once
 * (ADR-0002): drawing and interaction kept; astronomy now engine/sky
 * (astronomy-engine); colours from design tokens; the date ring is the
 * Gregorian year with festival marks.
 */

import * as d3 from 'd3';
import {
  planisphereFrame, planispherePoint, horizonOutline, hourRingAngle, localSidereal,
  precessorFor, eclipticToEquatorOfDate, starRadius, separation, glareOpacity, moonGlareOpacity,
} from '../engine/sky/horizon.js';

const RS = 222;
const RING_IN = RS + 6;
const RING_OUT = RS + 36;
const HOUR_IN = RS + 40;
const HOUR_OUT = RS + 66;
const SIDEREAL_RATE = 15.0410686; // degrees of sidereal time per hour
const moonGlowRadius = (illumination) => 6 + 16 * illumination;

/**
 * Draw the star wheel into an <svg>. ctx:
 *   catalog, date (instant), observer {latitude, longitude},
 *   clockMinutes (local clock time shown), sky (skyState), bodies (solarSystem),
 *   ring { title, months: [{label, startIndex, days}], length, todayIndex, angleOf(index) },
 *   marks: [{index, name}] (festivals on the date ring),
 *   show { lines, labels }, timeCaption,
 *   onTurn(deltaMinutes, done), onSelect(item)
 */
export function drawStarWheel(svgEl, ctx) {
  const svg = d3.select(svgEl);
  const lat = ctx.observer.latitude;
  const frame = planisphereFrame(lat, RS);
  const { s } = frame;
  const precess = precessorFor(ctx.date);
  let lst = localSidereal(ctx.date, ctx.observer.longitude);
  svg.selectAll('*').remove();
  svg.attr('viewBox', `${-HOUR_OUT - 34} ${-HOUR_OUT - 34} ${2 * HOUR_OUT + 68} ${2 * HOUR_OUT + 68}`).attr('class', 'star-wheel')
    .attr('tabindex', 0).attr('role', 'application')
    .attr('aria-label', 'Star wheel. Drag the star disc, or use the arrow keys (10 minutes), Page Up and Page Down (an hour), Shift with an arrow (a day), to turn it. The bright stars and planets are also listed beside it.');
  const defs = svg.append('defs');
  for (const [id, stops] of [['sw-sun-glow', [[0, 0.55], [35, 0.28], [100, 0]]], ['sw-moon-glow', [[0, 0.4], [45, 0.14], [100, 0]]]]) {
    const g = defs.append('radialGradient').attr('id', id);
    for (const [offset, opacity] of stops) g.append('stop').attr('class', 'sw-glow-stop').attr('offset', `${offset}%`).attr('stop-opacity', opacity);
  }
  svg.append('circle').attr('class', 'sw-holder-back').attr('r', HOUR_OUT + 4);

  // ---- The disc (turns) ----
  const disc = svg.append('g').attr('class', 'sw-disc');
  disc.append('circle').attr('class', 'sw-disc-face').attr('r', RING_OUT);
  disc.append('circle').attr('class', 'sw-field').attr('r', RS);
  defs.append('clipPath').attr('id', 'sw-field-clip').append('circle').attr('r', RS);
  const field = disc.append('g').attr('clip-path', 'url(#sw-field-clip)');
  const local = (ra, dec) => planispherePoint(frame, -ra, dec);
  const inField = (dec) => 90 - s * dec <= frame.pMax;
  for (const dec of [60, 30, 0, -30, -60]) {
    const p = 90 - s * dec;
    if (p < frame.pMax) field.append('circle').attr('class', `sw-grid${dec === 0 ? ' equator' : ''}`).attr('r', frame.k * p);
  }
  for (let h = 0; h < 24; h += 2) {
    const [x, y] = local(h * 15, -s * (frame.pMax - 90));
    field.append('line').attr('class', 'sw-grid').attr('x1', 0).attr('y1', 0).attr('x2', x).attr('y2', y);
  }
  const sun = ctx.sky.sun;
  const [sx, sy] = local(sun.ra, sun.dec);
  field.append('circle').attr('cx', sx).attr('cy', sy).attr('r', frame.k * 48).attr('fill', 'url(#sw-sun-glow)');
  const ecl = d3.range(0, 361, 3).map((lambda) => { const p = eclipticToEquatorOfDate(lambda, 0, ctx.date); return inField(p.dec) ? local(p.ra, p.dec) : null; });
  field.append('path').attr('class', 'sw-ecliptic').attr('d', d3.line().defined((p) => p).x((p) => p[0]).y((p) => p[1])(ecl));
  if (ctx.show.lines) {
    let d = '';
    for (const [, , , , , polylines] of ctx.catalog.constellations) {
      for (const pl of polylines) {
        const pts = pl.map(([ra, dec]) => precess(ra, dec));
        for (let i = 1; i < pts.length; i += 1) {
          if (!inField(pts[i - 1].dec) || !inField(pts[i].dec)) continue;
          d += `M${local(pts[i - 1].ra, pts[i - 1].dec).join(',')}L${local(pts[i].ra, pts[i].dec).join(',')}`;
        }
      }
    }
    field.append('path').attr('class', 'sw-line').attr('d', d);
  }
  const moon = ctx.bodies.find((b) => b.kind === 'moon');
  if (moon) {
    const [mx, my] = local(moon.ra, moon.dec);
    field.append('circle').attr('cx', mx).attr('cy', my).attr('r', frame.k * moonGlowRadius(moon.illumination))
      .attr('fill', 'url(#sw-moon-glow)').attr('opacity', 0.35 + 0.65 * moon.illumination);
  }
  const fade = (ra, dec, mag) => Math.min(glareOpacity(separation(ra, dec, sun.ra, sun.dec)), moon ? moonGlareOpacity(separation(ra, dec, moon.ra, moon.dec), moon.illumination, mag) : 1);
  const labels = [];
  const starsG = field.append('g');
  for (let i = ctx.catalog.stars.length - 1; i >= 0; i -= 1) {
    const [hip, ra0, dec0, mag] = ctx.catalog.stars[i];
    const { ra, dec } = precess(ra0, dec0);
    if (!inField(dec)) continue;
    const [x, y] = local(ra, dec);
    const name = ctx.catalog.names[hip];
    starsG.append('circle').attr('class', 'sw-star').attr('cx', x).attr('cy', y).attr('r', starRadius(mag) * 0.9)
      .attr('opacity', fade(ra, dec, mag)).datum({ name: name ?? `HIP ${hip}`, mag, star: true });
    if (name && mag <= 1.6) labels.push({ x, y, text: name, cls: 'sw-star-label', dx: 5, dy: -4, opacity: fade(ra, dec, mag) });
  }
  for (const [, cname, rank, lra, ldec] of ctx.catalog.constellations) {
    if (rank !== 1) continue;
    const { ra, dec } = precess(lra, ldec);
    if (!inField(dec)) continue;
    const [x, y] = local(ra, dec);
    labels.push({ x, y, text: cname.toUpperCase(), cls: 'sw-con-label', dx: 0, dy: 0, anchor: 'middle', opacity: glareOpacity(separation(ra, dec, sun.ra, sun.dec)) });
  }
  field.append('circle').attr('class', 'sw-sun').attr('cx', sx).attr('cy', sy).attr('r', 7);
  labels.push({ x: sx, y: sy, text: 'Sun', cls: 'sw-body-label', dx: 9, dy: 4 });
  for (const b of ctx.bodies) {
    if (!inField(b.dec)) continue;
    const [x, y] = local(b.ra, b.dec);
    field.append('circle').attr('class', `sw-body ${b.kind}`).attr('cx', x).attr('cy', y).attr('r', b.kind === 'moon' ? 6 : 3.8);
    labels.push({ x, y, text: b.name, cls: 'sw-body-label', dx: 8, dy: 4 });
  }

  // The date ring: a tick a day, months named, festivals marked, the chosen date highlighted.
  const ring = ctx.ring;
  const ringPoint = (angle, radius) => [s * radius * Math.sin((-angle * Math.PI) / 180), radius * Math.cos((-angle * Math.PI) / 180)];
  disc.append('circle').attr('class', 'sw-ring-face').attr('r', (RING_IN + RING_OUT) / 2).attr('stroke-width', RING_OUT - RING_IN);
  const monthStarts = new Set(ring.months.map((m) => m.startIndex));
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring.angleOf(i);
    const [x1, y1] = ringPoint(a, RING_IN);
    const [x2, y2] = ringPoint(a, RING_IN + (monthStarts.has(i) ? 14 : i % 5 === 0 ? 7 : 4));
    disc.append('line').attr('class', `sw-day${monthStarts.has(i) ? ' month' : ''}`).attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
  }
  for (const m of ring.months) {
    const [x, y] = ringPoint(ring.angleOf(m.startIndex + Math.floor(m.days / 2)), RING_OUT - 9);
    labels.push({ x, y, text: m.label, cls: 'sw-month-label', dx: 0, dy: 3.5, anchor: 'middle' });
  }
  for (const mark of ctx.marks) {
    const [x, y] = ringPoint(ring.angleOf(mark.index), RING_IN + 18);
    disc.append('path').attr('class', `sw-festival${mark.festivalKey ? ` festival-${mark.festivalKey}` : ''}`)
      .attr('d', d3.symbol(d3.symbolDiamond, 30)()).attr('transform', `translate(${x},${y})`).datum({ name: mark.name, festival: true })
      .append('title').text(`${mark.name} (on the date ring)`);
  }
  const [tx, ty] = ringPoint(ring.angleOf(ring.todayIndex), RING_OUT + 1);
  disc.append('circle').attr('class', 'sw-today').attr('cx', tx).attr('cy', ty).attr('r', 3.4);

  // Labels stay upright (counter-rotated); overlapping field labels are dropped, bodies first.
  const turn0 = (-s * lst * Math.PI) / 180;
  const placed = [];
  const rank = (l) => (l.cls === 'sw-body-label' ? 0 : l.cls === 'sw-star-label' ? 1 : 2);
  const keep = new Set();
  for (const l of labels.filter((x) => x.cls !== 'sw-month-label').sort((p, q) => rank(p) - rank(q))) {
    const X = l.x * Math.cos(turn0) - l.y * Math.sin(turn0);
    const Y = l.x * Math.sin(turn0) + l.y * Math.cos(turn0);
    const w = l.text.length * (l.cls === 'sw-con-label' ? 6.8 : 6);
    const x0 = l.anchor === 'middle' ? X - w / 2 : X + l.dx;
    const y0 = Y + l.dy - 10;
    if (placed.some(([a1, b1, c1, d1]) => x0 < c1 && x0 + w > a1 && y0 < d1 && y0 + 12 > b1)) continue;
    placed.push([x0, y0, x0 + w, y0 + 12]);
    keep.add(l);
  }
  const shown = labels.filter((l) => l.cls === 'sw-month-label' || (ctx.show.labels && keep.has(l)));
  field.append('g').attr('class', 'sw-labels').selectAll('g').data(shown.filter((l) => l.cls !== 'sw-month-label')).join('g');
  disc.append('g').attr('class', 'sw-labels').selectAll('g').data(shown.filter((l) => l.cls === 'sw-month-label')).join('g');
  const labelSel = disc.selectAll('.sw-labels > g').attr('opacity', (l) => l.opacity ?? 1);
  labelSel.append('text').attr('class', (l) => l.cls).attr('x', (l) => l.dx).attr('y', (l) => l.dy).attr('text-anchor', (l) => l.anchor ?? 'start').text((l) => l.text);

  // ---- The holder (fixed) ----
  const outline = horizonOutline(lat, 1).map((p) => ({ ...p, xy: planispherePoint(frame, p.H, p.dec) }));
  const windowPath = `M${outline.map((p) => p.xy.join(',')).join('L')}Z`;
  const holder = svg.append('g').attr('class', 'sw-holder');
  holder.append('path').attr('class', 'sw-mask').attr('fill-rule', 'evenodd')
    .attr('d', `M${-(RS + 3)},0a${RS + 3},${RS + 3} 0 1,0 ${2 * (RS + 3)},0a${RS + 3},${RS + 3} 0 1,0 ${-2 * (RS + 3)},0Z ${windowPath}`);
  holder.append('path').attr('class', `sw-window sky-${ctx.sky.state}-window`).attr('d', windowPath);
  holder.append('path').attr('class', 'sw-hour-band').attr('fill-rule', 'evenodd')
    .attr('d', `M${-HOUR_OUT},0a${HOUR_OUT},${HOUR_OUT} 0 1,0 ${2 * HOUR_OUT},0a${HOUR_OUT},${HOUR_OUT} 0 1,0 ${-2 * HOUR_OUT},0Z M${-HOUR_IN},0a${HOUR_IN},${HOUR_IN} 0 1,0 ${2 * HOUR_IN},0a${HOUR_IN},${HOUR_IN} 0 1,0 ${-2 * HOUR_IN},0Z`);
  const holderPoint = (H, r) => [s * r * Math.sin((H * Math.PI) / 180), r * Math.cos((H * Math.PI) / 180)];
  for (let q = 0; q < 96; q += 1) {
    const H = hourRingAngle(q / 4);
    const [x1, y1] = holderPoint(H, HOUR_IN);
    const [x2, y2] = holderPoint(H, HOUR_IN + (q % 4 === 0 ? 9 : 4));
    holder.append('line').attr('class', `sw-hour-tick${q % 4 === 0 ? ' major' : ''}`).attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
  }
  for (let h = 0; h < 24; h += 1) {
    const [x, y] = holderPoint(hourRingAngle(h), HOUR_IN + 17);
    holder.append('text').attr('class', `sw-hour-label${h % 6 === 0 ? ' major' : ''}`).attr('x', x).attr('y', y).attr('dy', '0.35em').attr('text-anchor', 'middle')
      .text(h === 0 ? 'Midnight' : h === 12 ? 'Noon' : String(h));
  }
  const pointer = holder.append('line').attr('class', 'sw-pointer');
  const setPointer = (minutes) => {
    const H = hourRingAngle(minutes / 60);
    const [p1x, p1y] = holderPoint(H, HOUR_OUT + 2);
    const [p2x, p2y] = holderPoint(H, RING_IN - 2);
    pointer.attr('x1', p1x).attr('y1', p1y).attr('x2', p2x).attr('y2', p2y);
  };
  setPointer(ctx.clockMinutes);
  const [zx, zy] = planispherePoint(frame, 0, lat);
  for (const [az, name] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) {
    const [ex, ey] = outline.find((o) => o.az === az).xy;
    const dz = Math.hypot(zx - ex, zy - ey);
    const f = dz > 1 ? Math.min(1, 16 / dz) : 0;
    holder.append('text').attr('class', 'sw-compass').attr('x', ex + (zx - ex) * f).attr('y', ey + (zy - ey) * f).attr('dy', '0.35em').attr('text-anchor', 'middle').text(name);
  }
  holder.append('path').attr('class', 'sw-zenith').attr('d', `M${zx - 6},${zy}h12M${zx},${zy - 6}v12`);
  holder.append('text').attr('class', 'sw-caption').attr('x', -HOUR_OUT - 30).attr('y', -HOUR_OUT - 16).text(ring.title);
  holder.append('text').attr('class', 'sw-caption').attr('x', HOUR_OUT + 30).attr('y', -HOUR_OUT - 16).attr('text-anchor', 'end').text(ctx.timeCaption);

  // ---- Turning ----
  const turnTo = (newLst) => {
    lst = newLst;
    disc.attr('transform', `rotate(${-s * lst})`);
    const turn = (-s * lst * Math.PI) / 180;
    labelSel.attr('transform', (l) => {
      if (l.cls !== 'sw-month-label') return `translate(${l.x},${l.y}) rotate(${s * lst})`;
      const x2 = l.x * Math.cos(turn) - l.y * Math.sin(turn);
      const y2 = l.x * Math.sin(turn) + l.y * Math.cos(turn);
      let along = (Math.atan2(y2, x2) * 180) / Math.PI + 90;
      along = ((along % 360) + 360) % 360;
      if (along > 90 && along < 270) along -= 180;
      return `translate(${l.x},${l.y}) rotate(${s * lst + along})`;
    });
  };
  turnTo(lst);
  const screenAngle = (event) => { const [x, y] = d3.pointer(event, svg.node()); return { a: (Math.atan2(y, x) * 180) / Math.PI, r: Math.hypot(x, y) }; };
  let drag = null;
  svg.on('pointerdown', (event) => {
    const { a, r } = screenAngle(event);
    if (r > RING_OUT) return;
    drag = { a, lst0: lst, moved: 0, total: 0, target: event.target };
    svg.node().setPointerCapture?.(event.pointerId);
  }).on('pointermove', (event) => {
    if (!drag) return;
    const { a } = screenAngle(event);
    const delta = ((a - drag.a + 540) % 360) - 180;
    drag.moved = Math.max(drag.moved, Math.abs(delta));
    if (drag.moved < 1) return;
    drag.a = a;
    drag.total += delta;
    turnTo(drag.lst0 - s * drag.total);
    const minutes = (-s * drag.total * 60) / SIDEREAL_RATE;
    setPointer(ctx.clockMinutes + minutes);
    ctx.onTurn(Math.round(minutes), false);
  }).on('pointerup pointercancel', () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.moved < 1) {
      const datum = d3.select(d.target).datum();
      if (datum?.name) ctx.onSelect?.(datum);
      return;
    }
    ctx.onTurn(Math.round((-s * d.total * 60) / SIDEREAL_RATE), true);
  });
  svg.on('keydown', (event) => {
    const step = event.shiftKey ? 1440 : event.key === 'PageUp' || event.key === 'PageDown' ? 60 : 10;
    const dir = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[event.key];
    if (!dir) return;
    event.preventDefault();
    ctx.onTurn(dir * step, true);
  });
}

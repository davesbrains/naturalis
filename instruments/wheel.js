/**
 * The Wheel of the Year instrument (docs/10 #1). Draws what it is given:
 * a year as a circle (1 January at the top, clockwise), month ticks,
 * season bands, event marks and a hand for the selected day. It contains no
 * cultural knowledge; events come from the page (computed astronomy and
 * festival data).
 *
 * Geometry after Calendrica's year wheel (viewer/main.js, commit c0ad6bb),
 * re-implemented here (ADR-0002).
 */

import * as d3 from 'd3';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dayOfYear = ({ year, month, day }) => Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 864e5);

/**
 * @param {SVGSVGElement} svg
 * @param {object} o
 * @param {number} o.year
 * @param {{year,month,day}} o.selected            the day the hand points at
 * @param {Array<{id,label,date,kind,detail?}>} o.events  kind: 'solar' | 'cross' | 'festival'
 * @param {Array<{season,start:{year,month,day}}>} o.seasons  astronomical seasons (four starts)
 * @param {string} o.hemisphere
 * @param {(event)=>void} o.onSelect
 */
export function renderWheel(svg, { year, selected, events, seasons, hemisphere, onSelect, selectedId = null }) {
  const days = isLeap(year) ? 366 : 365;
  const angle = (date) => (dayOfYear(date) + 0.5) / days * 2 * Math.PI;
  const R = { outer: 230, months: 214, events: 178, band: 150, inner: 110 };
  const root = d3.select(svg).attr('viewBox', '-260 -260 520 520').attr('class', 'wheel')
    .attr('role', 'group').attr('aria-label', `Wheel of the year ${year}, ${hemisphere}ern hemisphere. Each event is a button; the same events are listed in the table beside it.`);
  root.selectAll('*').remove();
  const polar = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];

  // Season bands (astronomical), each from its start to the next.
  const SEASON_COLOUR = { spring: 'var(--wheel-season-spring)', summer: 'var(--wheel-season-summer)', autumn: 'var(--wheel-season-autumn)', winter: 'var(--wheel-season-winter)' };
  const sorted = [...seasons].sort((a, b) => dayOfYear(a.start) - dayOfYear(b.start));
  const arc = d3.arc().innerRadius(R.inner).outerRadius(R.band);
  sorted.forEach((s, i) => {
    const start = angle(s.start);
    const next = sorted[(i + 1) % sorted.length];
    let end = angle(next.start);
    if (end <= start) end += 2 * Math.PI;
    root.append('path').attr('class', 'season-band').attr('d', arc({ startAngle: start, endAngle: end })).attr('fill', SEASON_COLOUR[s.season] ?? 'var(--border)');
    const mid = (start + end) / 2;
    const [x, y] = polar(mid, (R.inner + R.band) / 2);
    root.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').attr('class', 'month-label').text(s.season);
  });

  // Rings and month ticks.
  for (const r of [R.outer, R.events, R.inner]) root.append('circle').attr('class', 'ring').attr('r', r);
  MONTHS.forEach((m, i) => {
    const a = angle({ year, month: i + 1, day: 1 }) - 0.5 / days * 2 * Math.PI;
    const [x1, y1] = polar(a, R.events); const [x2, y2] = polar(a, R.outer);
    root.append('line').attr('class', 'tick').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
    const mid = a + (new Date(Date.UTC(year, i + 1, 0)).getUTCDate() / 2) / days * 2 * Math.PI;
    const [x, y] = polar(mid, R.months);
    root.append('text').attr('class', 'month-label').attr('x', x).attr('y', y).attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').text(m);
  });

  // The hand.
  const [hx, hy] = polar(angle(selected), R.outer);
  root.append('line').attr('class', 'hand').attr('x1', 0).attr('y1', 0).attr('x2', hx).attr('y2', hy);

  // Events: focusable marks with labels.
  const g = root.append('g');
  for (const e of events) {
    const a = angle(e.date);
    const r = e.kind === 'festival' ? R.events + 16 : R.events;
    const [x, y] = polar(a, r);
    const mark = g.append('g').attr('class', `event ${e.kind}${e.festivalKey ? ` festival-${e.festivalKey}` : ''}${e.id === selectedId ? ' selected' : ''}`).attr('transform', `translate(${x},${y})`)
      .attr('tabindex', 0).attr('role', 'button').attr('aria-label', `${e.label}, ${e.dateText ?? ''}`)
      .on('click', () => onSelect?.(e))
      .on('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSelect?.(e); } });
    mark.append('circle').attr('r', e.kind === 'festival' ? 5 : 7);
    mark.append('title').text(`${e.label}${e.dateText ? ` · ${e.dateText}` : ''}`);
    const [lx, ly] = polar(a, e.kind === 'festival' ? R.events + 34 : R.events - 22);
    g.append('text').attr('x', lx).attr('y', ly).attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
      .attr('font-size', 10).attr('aria-hidden', 'true').text(e.short ?? e.label);
  }

  // Hub.
  root.append('text').attr('class', 'hub-title').attr('text-anchor', 'middle').attr('y', -4).text(year);
  root.append('text').attr('class', 'hub-sub').attr('text-anchor', 'middle').attr('y', 16).text(`${hemisphere === 'south' ? 'southern' : 'northern'} hemisphere`);
}

// The global context bar (docs/08 §2): date, place and hemisphere, kept in the
// URL query so every view is shareable. Changing a control rewrites the URL
// (history.replaceState) and dispatches `naturalis:context` on document;
// pages and instruments listen and redraw. Internal links carry the query,
// so the context survives navigation.

import { contextFromQuery, queryFromContext, PLACES } from '../engine/context.js';
import { isoDate, localDate } from '../engine/calendar/index.js';

let context = contextFromQuery(location.search);

export const getContext = () => context;

/** Change part of the context from a page (e.g. the Heavens latitude); updates the URL and notifies listeners. */
export const updateContext = (patch) => setContext(patch);

/** The query string for a context (e.g. a link to another page for another date). */
export const contextQuery = (ctx) => queryFromContext(ctx);

function setContext(patch) {
  context = { ...context, ...patch };
  const q = queryFromContext(context);
  history.replaceState(null, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
  carryQueryOnLinks();
  document.dispatchEvent(new CustomEvent('naturalis:context', { detail: context }));
}

/** Keep the context on internal links (same origin, not anchors or external). */
function carryQueryOnLinks() {
  const q = queryFromContext(context);
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const base = a.dataset.baseHref ?? href.split('?')[0];
    a.dataset.baseHref = base;
    const [path, hash] = base.split('#');
    a.setAttribute('href', `${path}${q ? `?${q}` : ''}${hash ? `#${hash}` : ''}`);
  }
}

function render(host) {
  const today = localDate(new Date(), context.place.timeZone);
  const shown = context.date ?? today;
  host.innerHTML = '';
  const form = document.createElement('form');
  form.setAttribute('aria-label', 'Date and place');
  form.addEventListener('submit', (e) => e.preventDefault());
  form.innerHTML = `
    <label>Date <input type="date" name="date" value="${isoDate(shown)}" min="0001-01-01" max="9999-12-31"></label>
    <button type="button" name="today">Today</button>
    <label>Place <select name="place">${PLACES.map((p) => `<option value="${p.id}"${p.id === context.place.id ? ' selected' : ''}>${p.name}</option>`).join('')}${context.place.id === 'custom' ? `<option value="custom" selected>${context.place.name}</option>` : ''}</select></label>
    <label>Hemisphere <select name="hemisphere">
      <option value="auto"${context.hemisphereOverridden ? '' : ' selected'}>${context.hemisphere === 'south' && !context.hemisphereOverridden ? 'Southern' : 'Northern'} (from place)</option>
      <option value="north"${context.hemisphereOverridden && context.hemisphere === 'north' ? ' selected' : ''}>Northern</option>
      <option value="south"${context.hemisphereOverridden && context.hemisphere === 'south' ? ' selected' : ''}>Southern</option>
    </select></label>`;
  form.date.addEventListener('change', () => {
    const v = form.date.value;
    const next = contextFromQuery(`date=${v}`).date;
    if (next) setContext({ date: next, instant: new Date(Date.UTC(next.year, next.month - 1, next.day, 12)) });
  });
  form.today.addEventListener('click', () => { setContext({ date: null, instant: new Date() }); render(host); });
  form.place.addEventListener('change', () => {
    const place = PLACES.find((p) => p.id === form.place.value) ?? context.place;
    const hemisphere = context.hemisphereOverridden ? context.hemisphere : (place.latitude < 0 ? 'south' : 'north');
    setContext({ place, hemisphere, latitudeOverride: null }); // a new place clears any latitude override
    render(host);
  });
  form.hemisphere.addEventListener('change', () => {
    const v = form.hemisphere.value;
    if (v === 'auto') setContext({ hemisphereOverridden: false, hemisphere: context.place.latitude < 0 ? 'south' : 'north' });
    else setContext({ hemisphereOverridden: true, hemisphere: v });
    render(host);
  });
  host.append(form);
}

const host = document.getElementById('context-bar');
if (host) render(host);
carryQueryOnLinks();

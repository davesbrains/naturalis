// "In context" on an entity page with a date rule: its next date at the chosen place.
import { evaluateDateRule, localDate, isoDate } from '../engine/calendar/index.js';
import { getContext } from './context-bar.js';
import { formatDate, formatInstant } from './year-events.js';

const section = document.querySelector('.in-context[data-date-rule]');
function draw() {
  if (!section) return;
  const rule = JSON.parse(section.dataset.dateRule);
  const ctx = getContext();
  const from = ctx.date ?? localDate(new Date(), ctx.place.timeZone);
  let r = evaluateDateRule(rule, from.year, { timeZone: ctx.place.timeZone, hemisphere: ctx.hemisphere });
  if (isoDate(r.date) < isoDate(from)) r = evaluateDateRule(rule, from.year + 1, { timeZone: ctx.place.timeZone, hemisphere: ctx.hemisphere });
  section.innerHTML = `<h2>In context</h2><p>Next at ${ctx.place.name}: <strong>${r.instant ? formatInstant(r.instant, ctx.place.timeZone) : formatDate(r.date)}</strong></p><p class="muted">${r.method}${r.hemisphereNote ? `; ${r.hemisphereNote}` : ''}.</p>`;
}
document.addEventListener('naturalis:context', draw);
draw();

/**
 * knowledge — load, validate and index the knowledge repository (docs/04,
 * docs/05, docs/15). Runs in Node at build time; never in the browser.
 *
 * Layout read: <root>/entities/**.yaml (one entity per file),
 * <root>/claims/*.yaml (a list of claims per file), <root>/sources/*.yaml
 * (one source per file).
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { load as loadYaml } from 'js-yaml';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const SCHEMA_DIR = new URL('../schema/', import.meta.url);
const readJson = (name) => JSON.parse(readFileSync(new URL(name, SCHEMA_DIR)));
export const VOCAB = loadYaml(readFileSync(new URL('vocab/vocabularies.yaml', SCHEMA_DIR), 'utf8'));

function yamlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return yamlFiles(path);
    return /\.ya?ml$/.test(name) ? [path] : [];
  }).sort();
}

/** Read every content file under `root`: { entities, claims, sources, files } with the file each came from. */
export function loadKnowledge(root) {
  const read = (path) => {
    try {
      return { data: loadYaml(readFileSync(path, 'utf8')), file: relative(root, path) };
    } catch (e) {
      // Name the file and line, not the whole document.
      throw new Error(`${relative(root, path)}: ${e.reason ?? e.message}${e.mark ? ` (line ${e.mark.line + 1}, column ${e.mark.column + 1})` : ''}`);
    }
  };
  const entities = yamlFiles(join(root, 'entities')).map(read).map(({ data, file }) => ({ ...data, _file: file }));
  const sources = yamlFiles(join(root, 'sources')).map(read).map(({ data, file }) => ({ ...data, _file: file }));
  const claims = yamlFiles(join(root, 'claims')).flatMap((path) => {
    const { data, file } = read(path);
    return (Array.isArray(data) ? data : []).map((c) => ({ ...c, _file: file }));
  });
  return { entities, claims, sources };
}

const strip = ({ _file, ...rest }) => rest;

/**
 * Validate a loaded knowledge set. Returns { errors, warnings }, each a list
 * of { file, id, message }. Errors fail the build (docs/15 §2).
 */
export function validateKnowledge({ entities, claims, sources }) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const entitySchema = readJson('entity.schema.json');
  ajv.addSchema(entitySchema);
  const checkEntity = ajv.compile({ $ref: 'entity.schema.json' });
  const checkClaim = ajv.compile(readJson('claim.schema.json'));
  const checkSource = ajv.compile(readJson('source.schema.json'));
  const errors = [];
  const warnings = [];
  const err = (item, message) => errors.push({ file: item._file, id: item.id, message });
  const warn = (item, message) => warnings.push({ file: item._file, id: item.id, message });
  const schemaErrors = (item, fn) => { if (!fn(strip(item))) for (const e of fn.errors) err(item, `schema: ${e.instancePath || '(root)'} ${e.message}`); };

  // Unique ids across the whole repository.
  const seen = new Map();
  for (const item of [...entities, ...claims, ...sources]) {
    if (seen.has(item.id)) err(item, `duplicate id (also in ${seen.get(item.id)})`);
    else seen.set(item.id, item._file);
  }

  const sourceById = new Map(sources.map((s) => [s.id, s]));
  const entityIds = new Set(entities.map((e) => e.id));
  const claimById = new Map(claims.map((c) => [c.id, c]));

  for (const s of sources) {
    schemaErrors(s, checkSource);
    if (s.kind && !VOCAB.sourceKinds.includes(s.kind)) err(s, `unknown source kind "${s.kind}"`);
    if (s.reliability && !VOCAB.reliabilityTiers.includes(s.reliability.tier)) err(s, `unknown reliability tier "${s.reliability.tier}"`);
    if (s.access && !VOCAB.allowedLicences.includes(s.access.licence)) err(s, `licence "${s.access.licence}" is not on the allowed list (ADR-0007)`);
    if (s.access?.licence === 'copyrighted' && s.access.use === 'reproduce') err(s, 'a copyrighted source cannot be reproduced; use quoteShort or referenceOnly');
    if (s.seen === false && !s.citedIn) err(s, 'a source not seen must say where it is cited (citedIn)');
  }

  const names = new Map();
  for (const e of entities) {
    schemaErrors(e, checkEntity);
    if (e.type && !VOCAB.entityTypes.includes(e.type)) err(e, `unknown entity type "${e.type}"`);
    if (e.id && e.type && !e.id.startsWith(`${e.type}:`)) err(e, `id must start with "${e.type}:"`);
    if (e.type === 'plant' && !e.names?.scientific) err(e, 'a plant needs a scientific name');
    if (e.type === 'festival' && !e.date) warn(e, 'festival has no date rule');
    if (e.safety?.source && !sourceById.has(e.safety.source)) err(e, `safety source ${e.safety.source} does not exist`);
    if (e.months) {
      if (!e.months.source || !sourceById.has(e.months.source)) err(e, 'calendar months need an existing source');
      const nums = (e.months.entries ?? []).map((m) => m.month);
      if (nums.some((n) => !(n >= 1 && n <= 12)) || new Set(nums).size !== nums.length) err(e, 'calendar months must be distinct month numbers 1–12');
    }
    if (e.taxonomy?.source && !sourceById.has(e.taxonomy.source)) err(e, `taxonomy source ${e.taxonomy.source} does not exist`);
    // Plant seasons (docs/04): the flora's words, its region, and season terms from a fixed list.
    for (const [kind, s] of Object.entries(e.season ?? {})) {
      if (!s.source || !sourceById.has(s.source)) err(e, `season.${kind} needs an existing source`);
      if (!s.locator) err(e, `season.${kind} needs a locator`);
      if (!s.region) err(e, `season.${kind} needs a region`);
      for (const p of s.periods ?? []) {
        if (!SEASON_TERMS.includes(p.season)) err(e, `season.${kind}: unknown season "${p.season}"`);
        if (p.part && !['early', 'late'].includes(p.part)) err(e, `season.${kind}: unknown part "${p.part}"`);
      }
    }
    if (e.tradition && !entityIds.has(e.tradition)) err(e, `tradition ${e.tradition} does not exist`);
    if (e.period?.from !== undefined && e.period?.to !== undefined && e.period.from > e.period.to) err(e, 'period ends before it begins');
    // Duplicate detection: same scientific name, or same primary name within a type.
    const key = e.names?.scientific ? `sci:${e.names.scientific.toLowerCase()}` : `${e.type}:${String(e.names?.en ?? '').toLowerCase()}:${e.tradition ?? ''}`;
    if (names.has(key) && key.split(':')[1]) warn(e, `possible duplicate of ${names.get(key)}`);
    else names.set(key, e.id);
  }

  for (const c of claims) {
    schemaErrors(c, checkClaim);
    if (!(c.predicate in VOCAB.predicates)) err(c, `unknown predicate "${c.predicate}"`);
    if (c.predicate === 'associatedWith') warn(c, 'generic predicate "associatedWith": use a more specific one');
    const cls = VOCAB.evidenceClasses[c.evidenceClass];
    if (!cls) err(c, `unknown evidence class "${c.evidenceClass}"`);
    if (!VOCAB.confidence.includes(c.confidence)) err(c, `unknown confidence "${c.confidence}"`);
    if (!VOCAB.status.includes(c.status)) err(c, `unknown status "${c.status}"`);
    if (c.confidence && c.confidence !== 'high' && !c.confidenceNote && !c.notes) warn(c, 'confidence below high without a note explaining why');
    if (!entityIds.has(c.subject)) err(c, `subject ${c.subject} does not exist`);
    if (!c.objectIsLiteral && !entityIds.has(c.object)) err(c, `object ${c.object} does not exist`);
    for (const t of c.context?.traditions ?? []) if (!entityIds.has(t)) err(c, `context tradition ${t} does not exist`);
    for (const r of c.context?.regions ?? []) if (!entityIds.has(r)) err(c, `context region ${r} does not exist`);
    for (const a of c.alternatives ?? []) if (!claimById.has(a)) err(c, `alternative ${a} does not exist`);
    if (c.interprets && !claimById.has(c.interprets)) err(c, `interprets ${c.interprets}, which does not exist`);
    if (c.context?.period?.from !== undefined && c.context?.period?.to !== undefined && c.context.period.from > c.context.period.to) err(c, 'context period ends before it begins');

    const evidence = c.evidence ?? [];
    for (const ev of evidence) {
      if (!sourceById.has(ev.source)) err(c, `evidence source ${ev.source} does not exist`);
    }
    // Publication gate (docs/05, docs/11): published claims must be fully sourced and reviewed.
    if (c.status === 'published') {
      if (!evidence.some((ev) => ev.supports)) err(c, 'published claim has no supporting evidence');
      for (const ev of evidence) if (!ev.locator) err(c, `published claim cites ${ev.source} without a locator`);
      if (!c.provenance?.reviewedBy) err(c, 'published claim has not been reviewed');
    }
    // Unsupported claims: "attested" classes need a primary or scholarly source, not tier C/D alone.
    if (cls?.needsPrimary && evidence.length) {
      const strong = evidence.some((ev) => ['A', 'B'].includes(sourceById.get(ev.source)?.reliability?.tier));
      if (!strong) err(c, `evidence class ${c.evidenceClass} needs at least one tier A or B source`);
    }
  }
  return { errors, warnings };
}

/**
 * Build the browsing and graph indexes from validated knowledge.
 * `publishedOnly` (default true) leaves out claims that are not published.
 */
/** Entity types gathered into a festival profile when a claim links them to the festival. */
/** Season words used in floras' flowering statements. */
export const SEASON_TERMS = Object.freeze(['winter', 'spring', 'summer', 'autumn']);

const PROFILE_LINK_TYPES = new Set(['custom', 'plant', 'recipe', 'symbol', 'archaeologicalSite', 'season', 'deity', 'being']);
/** Source kinds that describe present-day practice. */
const MODERN_KINDS = new Set(['practitionerLiterature', 'popular', 'communitySource']);

/**
 * When a claim's evidence was written: the earliest supporting evidence, using
 * the evidence's own `written` year, else the source's `written.year`, else
 * the year the source was checked (modern pages describe the present).
 */
export function recordedDate(claim, sourceById) {
  let best = null;
  for (const ev of claim.evidence.filter((x) => x.supports)) {
    const s = sourceById.get(ev.source);
    // A page about practice today describes the present (dated by when it was checked);
    // an older work with no known writing date stays undated rather than looking modern.
    const current = !ev.written && !s?.written && (MODERN_KINDS.has(s?.kind) || VOCAB.evidenceClasses[claim.evidenceClass]?.family === 'modern');
    const year = ev.written ?? s?.written?.year ?? (current && s?.access?.checked ? Number(String(s.access.checked).slice(0, 4)) : null);
    if (year === null || Number.isNaN(year)) continue;
    const cand = { year, approx: ev.written ? false : Boolean(s?.written?.approx), current };
    if (!best || cand.year < best.year) best = cand;
  }
  return best ?? { year: null, approx: false, current: false };
}

export function buildIndexes({ entities, claims, sources }, { publishedOnly = true } = {}) {
  const live = claims.filter((c) => !publishedOnly || c.status === 'published');
  const entityById = new Map(entities.map((e) => [e.id, e]));
  const label = (id) => {
    const e = entityById.get(id);
    if (!e) return id;
    const en = e.names?.en ?? e.names?.common?.en;
    const first = Array.isArray(en) ? en[0] : en;
    // Common names are stored as written in running text ("yew"); a label starts with a capital.
    return (first ? first[0].toUpperCase() + first.slice(1) : null) ?? e.names?.scientific ?? id;
  };
  const byType = {};
  for (const e of entities) (byType[e.type] ??= []).push({ id: e.id, label: label(e.id) });
  for (const list of Object.values(byType)) list.sort((a, b) => a.label.localeCompare(b.label));

  const sourceById = new Map(sources.map((s) => [s.id, s]));
  const claimView = (c, perspective) => {
    const { _file: f, ...rest } = c;
    return {
      ...rest, direction: c.subject === perspective ? 'out' : 'in',
      subjectLabel: label(c.subject),
      objectLabel: c.objectIsLiteral ? c.object : label(c.object),
      family: VOCAB.evidenceClasses[c.evidenceClass]?.family ?? null,
      recorded: recordedDate(c, sourceById),
      contextLabels: { traditions: (c.context?.traditions ?? []).map(label), regions: (c.context?.regions ?? []).map(label) },
      // Other readings, with their subject so the card can link to the page that shows them (only those shown).
      alternativeLinks: (c.alternatives ?? []).map((id) => live.find((x) => x.id === id)).filter(Boolean)
        .map((x) => ({ id: x.id, subject: x.subject, statement: x.statement })),
      otherId: c.subject === perspective ? c.object : c.subject,
      otherLabel: c.subject === perspective ? (c.objectIsLiteral ? c.object : label(c.object)) : label(c.subject),
    };
  };
  const pages = entities.map((e) => {
    const { _file, ...entity } = e;
    const outgoing = live.filter((c) => c.subject === e.id);
    const incoming = live.filter((c) => !c.objectIsLiteral && c.object === e.id);
    const cited = new Set([...outgoing, ...incoming].flatMap((c) => c.evidence.map((ev) => ev.source)));
    if (e.safety?.source) cited.add(e.safety.source);
    return {
      entity: { ...entity, label: label(e.id) },
      claims: [...outgoing, ...incoming].map((c) => claimView(c, e.id)),
      profile: festivalProfile(e),
      sources: sources.filter((s) => cited.has(s.id)).map(({ _file: f, ...s }) => s),
    };
  });
  /**
   * A Wheel festival's profile (docs/14 item 3): the hub is `festival:<wheelKey>`;
   * its season group is every festival sharing that wheelKey (grouped by season,
   * not by descent), plus customs, plants, recipes and symbols one claim away.
   */
  function festivalProfile(e) {
    if (e.type !== 'festival' || !e.wheelKey) return null;
    const hubId = `festival:${e.wheelKey}`;
    const group = entities.filter((x) => x.type === 'festival' && x.wheelKey === e.wheelKey);
    if (e.id !== hubId) return entityById.has(hubId) ? { hub: { id: hubId, label: label(hubId) } } : null;
    const members = new Set(group.map((x) => x.id));
    const linked = new Set(members);
    for (const c of live) {
      if (c.objectIsLiteral) continue;
      const pair = [[c.subject, c.object], [c.object, c.subject]];
      for (const [a, b] of pair) if (members.has(a) && PROFILE_LINK_TYPES.has(entityById.get(b)?.type)) linked.add(b);
    }
    const claims = live.filter((c) => linked.has(c.subject) || (!c.objectIsLiteral && linked.has(c.object)))
      .map((c) => claimView(c, c.subject));
    claims.sort((a, b) => (a.recorded.year ?? 9999) - (b.recorded.year ?? 9999) || a.id.localeCompare(b.id));
    const cited = new Set(claims.flatMap((c) => c.evidence.map((ev) => ev.source)));
    return {
      claims,
      group: group.filter((x) => x.id !== hubId).map((x) => ({ id: x.id, label: label(x.id), summary: x.summary ?? '', tradition: x.tradition ? label(x.tradition) : null })),
      sources: sources.filter((s) => cited.has(s.id)).map(({ _file: f, ...s }) => s),
    };
  }

  const sourcePages = sources.map(({ _file, ...s }) => ({
    source: s,
    supports: live.filter((c) => c.evidence.some((ev) => ev.source === s.id)).map((c) => ({ id: c.id, statement: c.statement, subject: c.subject, subjectLabel: label(c.subject) })),
  }));
  const search = entities.map((e) => {
    const terms = new Set();
    const add = (v) => { if (typeof v === 'string') terms.add(v.toLowerCase()); else if (Array.isArray(v)) v.forEach(add); else if (v && typeof v === 'object') Object.values(v).forEach(add); };
    add(e.names);
    return { id: e.id, type: e.type, label: label(e.id), terms: [...terms] };
  });
  const edges = live.filter((c) => !c.objectIsLiteral).map((c) => ({ id: c.id, source: c.subject, target: c.object, predicate: c.predicate, evidenceClass: c.evidenceClass, confidence: c.confidence }));
  return { byType, pages, sourcePages, search, edges };
}

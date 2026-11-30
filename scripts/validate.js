#!/usr/bin/env node
// Validate the knowledge repository (content/) without building the site.
// Prints errors and warnings with file and id; exits 1 on errors.
// Usage: node scripts/validate.js [--fixtures]
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadKnowledge, validateKnowledge } from '../knowledge/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.argv.includes('--fixtures') ? 'test/fixtures/content' : 'content';
const k = loadKnowledge(join(ROOT, dir));
const { errors, warnings } = validateKnowledge(k);
for (const w of warnings) console.log(`warning  ${w.file}  ${w.id ?? ''}  ${w.message}`);
for (const e of errors) console.log(`ERROR    ${e.file}  ${e.id ?? ''}  ${e.message}`);
console.log(`${dir}: ${k.entities.length} entities, ${k.claims.length} claims, ${k.sources.length} sources; ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);

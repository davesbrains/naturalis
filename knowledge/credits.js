/**
 * Credits manifest checks (ADR-0007): every shipped third-party file is
 * listed in site/credits.yaml with an allowed licence.
 */

/** Licences allowed for shipped assets and code. CC-BY-SA needs `approved: true` (case by case). */
export const ALLOWED_ASSET_LICENCES = Object.freeze(['public-domain', 'CC0-1.0', 'CC-BY-4.0', 'OFL-1.1', 'MIT', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'Apache-2.0', 'CC-BY-SA-4.0', 'own-work']);

/** Folders of shipped files that must all be credited (paths as in `files`). */
export const CREDITED_FOLDERS = Object.freeze(['assets/fonts/', 'assets/data/', 'vendor/', '/assets/fonts/', '/assets/data/', '/assets/images/', 'assets/images/']);

/**
 * Check a manifest against the list of shipped files (paths relative to the
 * versioned folder, or starting with "/" for the site root). Returns a list
 * of problem messages (empty when all is well).
 */
export function checkCredits(manifest, shippedFiles) {
  const problems = [];
  const ids = new Set();
  for (const e of manifest) {
    if (!e.id) { problems.push('a credits entry has no id'); continue; }
    if (ids.has(e.id)) problems.push(`duplicate credits id ${e.id}`);
    ids.add(e.id);
    for (const field of ['what', 'author', 'source', 'licence', 'changes']) if (!e[field]) problems.push(`${e.id}: missing ${field}`);
    if (e.licence && !ALLOWED_ASSET_LICENCES.includes(e.licence)) problems.push(`${e.id}: licence ${e.licence} is not allowed (ADR-0007)`);
    if (e.licence === 'CC-BY-SA-4.0' && e.approved !== true) problems.push(`${e.id}: CC-BY-SA needs approved: true (case by case)`);
    if (e.licenceText && !shippedFiles.includes(e.licenceText)) problems.push(`${e.id}: licence text ${e.licenceText} is not shipped`);
  }
  const covered = (file) => manifest.some((e) => (e.files ?? []).some((pattern) => file === pattern || (pattern.endsWith('-') || pattern.endsWith('/') ? file.startsWith(pattern) : false)));
  for (const file of shippedFiles) {
    if (CREDITED_FOLDERS.some((f) => file.startsWith(f)) && !covered(file)) problems.push(`shipped file ${file} has no credits entry`);
  }
  return problems;
}

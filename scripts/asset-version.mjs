// One version for every script and stylesheet the pages load: the first 10 hex characters of a
// sha256 over the asset sources. Pages and modules ask for their files with ?v=<version>, so a
// browser that cached an old script never runs it against new markup. Existing ?v= stamps and
// CRLF line endings are ignored while hashing, so the result does not depend on what is stamped
// already or on how the checkout converts lines.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const STAMP = /\?v=[0-9a-f]{10}/g;

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function sources() {
  const list = ['docs/site.css', 'docs/site.js', 'docs/fonts/fonts.css', 'docs/app/app.css'];
  // The service worker has its own cache hash (scripts/build-app.mjs), so it is left out here.
  for (const dir of ['src', 'docs/app/js']) {
    for (const file of walk(join(root, dir))) if (file.endsWith('.js')) list.push(relative(root, file).split(sep).join('/'));
  }
  return list.sort();
}

export function assetVersion() {
  const h = createHash('sha256');
  for (const rel of sources()) {
    const file = join(root, rel);
    if (existsSync(file)) h.update(rel).update(readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(STAMP, ''));
  }
  return h.digest('hex').slice(0, 10);
}

/** Adds ?v= to the relative module imports of a script: from './x.js', import('./x.js'), new URL('./x.js', import.meta.url). */
export function stampImports(text, v) {
  return text
    .replace(/(\bfrom\s*['"]|\bimport\s*\(\s*['"])(\.{1,2}\/[^'"?]+\.js)(\?v=[0-9a-f]{10})?(['"])/g, `$1$2?v=${v}$4`)
    .replace(/(new URL\(\s*['"])(\.{1,2}\/[^'"?]+\.js)(\?v=[0-9a-f]{10})?(['"]\s*,\s*import\.meta\.url)/g, `$1$2?v=${v}$4`);
}

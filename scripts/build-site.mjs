// Builds the landing page in four languages, the 404 page, sitemap.xml and robots.txt into docs/
// from site/page.mjs and the strings in site/i18n/*.json.
// Before writing anything it checks the translations: every key in en.json must exist, with the
// same shape and a non empty value, in pt, es and ja, and the meta title and description must fit
// in a search result. A missing or empty key fails the build.
// Usage: node scripts/build-site.mjs [--check]   (--check fails when docs/ is out of date)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, PATH, SITE, HREFLANG, render404, renderHome } from '../site/page.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const docs = join(root, 'docs');
const check = process.argv.includes('--check');
const LASTMOD = '2026-12-04';

const strings = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(join(root, 'site', 'i18n', `${l}.json`), 'utf8'))]));

/** Walks en.json and reports every key that another language lacks, leaves empty or shapes differently. */
export function compareKeys(base, other, path = '') {
  const problems = [];
  if (Array.isArray(base)) {
    if (!Array.isArray(other)) return [`${path}: expected a list`];
    if (other.length !== base.length) problems.push(`${path}: ${other.length} items, en has ${base.length}`);
    base.forEach((v, i) => problems.push(...compareKeys(v, other[i], `${path}[${i}]`)));
    return problems;
  }
  if (base && typeof base === 'object') {
    if (!other || typeof other !== 'object') return [`${path}: missing`];
    for (const k of Object.keys(base)) problems.push(...compareKeys(base[k], other[k], path ? `${path}.${k}` : k));
    for (const k of Object.keys(other)) if (!(k in base)) problems.push(`${path ? `${path}.` : ''}${k}: not in en.json`);
    return problems;
  }
  if (typeof other !== 'string' || other.trim() === '') return [`${path}: missing or empty`];
  return problems;
}

const problems = [];
for (const l of LANGS) {
  if (l !== 'en') problems.push(...compareKeys(strings.en, strings[l]).map((p) => `${l}: ${p}`));
  const m = strings[l].meta;
  if (m.title.length > 60) problems.push(`${l}: meta.title is ${m.title.length} characters (max 60)`);
  if (m.description.length > 155) problems.push(`${l}: meta.description is ${m.description.length} characters (max 155)`);
  if ((strings[l].notFound?.title ?? '').length > 60) problems.push(`${l}: notFound.title is too long`);
}
if (problems.length) {
  console.error(`Translation check failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
const keyCount = (o) => (typeof o === 'string' ? 1 : Object.values(o).reduce((n, v) => n + keyCount(v), 0));
console.log(`Translations: ${keyCount(strings.en)} strings in each of ${LANGS.join(', ')}, all present.`);

const outputs = new Map();
for (const l of LANGS) {
  const t = { ...strings[l], all: strings };
  outputs.set(join(docs, PATH[l], 'index.html'), renderHome(t, l));
}
outputs.set(join(docs, '404.html'), render404({ ...strings.en, all: strings }, 'en'));

const urls = LANGS.map(
  (l) => `  <url>
    <loc>${SITE}${PATH[l]}</loc>
    <lastmod>${LASTMOD}</lastmod>
${LANGS.map((a) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[a]}" href="${SITE}${PATH[a]}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}"/>
  </url>`,
);
urls.push(`  <url>
    <loc>${SITE}app/</loc>
    <lastmod>${LASTMOD}</lastmod>
  </url>`);
outputs.set(
  join(docs, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
);
outputs.set(join(docs, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

let changed = 0;
for (const [file, text] of outputs) {
  const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (current === text) continue;
  changed++;
  if (check) console.error(`Out of date: ${relative(root, file)}`);
  else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}
if (check && changed) {
  console.error('Run npm run build:site and commit the result.');
  process.exit(1);
}
console.log(check ? `Site is up to date (${outputs.size} files).` : `Site written (${outputs.size} files, ${changed} changed).`);

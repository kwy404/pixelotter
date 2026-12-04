// Self hosts the website fonts in docs/fonts/, so the pages and their QA need no font service at
// run time. Each font comes from the open font collection at github.com/google/fonts, pinned to
// one commit, together with its license, and is cut down with fontTools
// (python -m pip install fonttools brotli):
//   the Latin fonts keep the Latin range the four pages use (accents for Portuguese and Spanish
//   included) and their weight axis; Yomogi, the hand lettering of the Japanese page, keeps only
//   the characters that page uses, taken from site/i18n/ja.json.
// It writes the WOFF2 files, the licenses and docs/fonts/fonts.css with the @font-face rules.
// Usage: node scripts/site-fonts.mjs   (run it again after changing the Japanese strings)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMMIT = '4662aa00aa3cbe69de11428b65ead922c2ab9683';
const RAW = `https://raw.githubusercontent.com/google/fonts/${COMMIT}/`;
const cache = join(root, 'node_modules', '.cache', 'site-fonts');
const out = join(root, 'docs', 'fonts');
const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');

// The usual "latin" subset range: ASCII, Latin-1 (the accents of Portuguese and Spanish) and
// common punctuation.
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

const FONTS = [
  { family: 'Atkinson Hyperlegible Next', dir: 'ofl/atkinsonhyperlegiblenext', file: 'AtkinsonHyperlegibleNext[wght].ttf', out: 'atkinson-hyperlegible-next.woff2', weight: '200 800', style: 'normal', license: 'OFL.txt' },
  { family: 'Atkinson Hyperlegible Next', dir: 'ofl/atkinsonhyperlegiblenext', file: 'AtkinsonHyperlegibleNext-Italic[wght].ttf', out: 'atkinson-hyperlegible-next-italic.woff2', weight: '200 800', style: 'italic', license: 'OFL.txt' },
  { family: 'Familjen Grotesk', dir: 'ofl/familjengrotesk', file: 'FamiljenGrotesk[wght].ttf', out: 'familjen-grotesk.woff2', weight: '400 700', style: 'normal', license: 'OFL.txt' },
  { family: 'Sometype Mono', dir: 'ofl/sometypemono', file: 'SometypeMono[wght].ttf', out: 'sometype-mono.woff2', weight: '400 700', style: 'normal', license: 'OFL.txt' },
  { family: 'Permanent Marker', dir: 'apache/permanentmarker', file: 'PermanentMarker-Regular.ttf', out: 'permanent-marker.woff2', weight: '400', style: 'normal', license: 'LICENSE.txt' },
  { family: 'Yomogi', dir: 'ofl/yomogi', file: 'Yomogi-Regular.ttf', out: 'yomogi-ja.woff2', weight: '400', style: 'normal', license: 'OFL.txt', ja: true },
];

async function fetchTo(path, url) {
  if (existsSync(path)) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
}

/** Every character of the Japanese page that is not plain ASCII. */
function jaText() {
  const chars = new Set();
  const walk = (v) => (typeof v === 'string' ? [...v].forEach((c) => c.codePointAt(0) > 0x7f && chars.add(c)) : v && typeof v === 'object' && Object.values(v).forEach(walk));
  walk(JSON.parse(readFileSync(join(root, 'site', 'i18n', 'ja.json'), 'utf8')));
  return [...chars].sort().join('');
}

const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');
/** A unicode-range for a set of characters, with neighbours merged into runs. */
function ranges(text) {
  const cps = [...new Set([...text].map((c) => c.codePointAt(0)))].sort((a, b) => a - b);
  const parts = [];
  for (let i = 0; i < cps.length; i++) {
    let j = i;
    while (cps[j + 1] === cps[j] + 1) j++;
    parts.push(i === j ? `U+${hex(cps[i])}` : `U+${hex(cps[i])}-${hex(cps[j])}`);
    i = j;
  }
  return parts.join(',');
}

mkdirSync(out, { recursive: true });
const faces = [];
const ja = jaText();
for (const f of FONTS) {
  const src = join(cache, f.file);
  await fetchTo(src, RAW + f.dir + '/' + encodeURIComponent(f.file).replace(/%5B/g, '[').replace(/%5D/g, ']'));
  const license = join(cache, `${f.dir.split('/')[1]}-${f.license}`);
  await fetchTo(license, RAW + f.dir + '/' + f.license);
  const name = f.family.replace(/ /g, '');
  writeFileSync(join(out, `${name}-${f.license.replace('.txt', '')}.txt`), readFileSync(license));
  const args = ['-m', 'fontTools.subset', src, `--output-file=${join(out, f.out)}`, '--flavor=woff2', '--layout-features=*', '--no-hinting', '--desubroutinize'];
  if (f.ja) {
    const textFile = join(cache, 'ja-text.txt');
    writeFileSync(textFile, ja);
    args.push(`--text-file=${textFile}`);
  } else args.push(`--unicodes=${LATIN}`);
  execFileSync(python, args, { stdio: 'inherit' });
  faces.push(`@font-face {
  font-family: '${f.family}';
  font-style: ${f.style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url('${f.out}') format('woff2');
  unicode-range: ${f.ja ? ranges(ja) : LATIN};
}`);
}

writeFileSync(
  join(out, 'fonts.css'),
  `/* The website fonts, self hosted. Written by scripts/site-fonts.mjs: do not edit by hand.
   Atkinson Hyperlegible Next, Familjen Grotesk, Sometype Mono and Yomogi are under the SIL Open
   Font License 1.1 and Permanent Marker under the Apache License 2.0; the license texts sit next
   to this file. */
${faces.join('\n')}
`,
);
console.log(`Fonts written to docs/fonts/ (${FONTS.length} faces, ${[...ja].length} Japanese characters).`);

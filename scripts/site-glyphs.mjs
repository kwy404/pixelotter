// Copies the landing page icons from glyphfox (https://github.com/kwy404/glyphfox, MIT) into
// site/glyphs.mjs, so the pages inline them and make no icon request at run time.
// The version is pinned; run it again only to add an icon or move to a new glyphfox release.
// Usage: node scripts/site-glyphs.mjs
import { writeFileSync } from 'node:fs';

const VERSION = '1.3.1';
// Name on the site: name in glyphfox.
const NAMES = {
  layers: 'layers',
  wand: 'magic-wand',
  brush: 'paintbrush',
  sliders: 'sliders',
  file: 'file-image',
  print: 'printer',
  history: 'history',
  cut: 'scissors',
  users: 'users',
  chat: 'message-circle',
  mic: 'mic',
  camera: 'camera',
  screen: 'monitor',
  shield: 'shield-check',
  link: 'link',
  copy: 'copy',
  check: 'check',
  sun: 'sun',
  moon: 'moon',
  globe: 'globe',
  down: 'chevron-down',
  arrow: 'arrow-right',
  github: 'brand-github',
  book: 'book-open',
  image: 'image',
  offline: 'wifi-off',
  qr: 'qr-code',
  words: 'keyboard',
  crop: 'crop',
  eye: 'eye',
  x: 'x',
  plus: 'plus',
  minus: 'minus',
  external: 'external-link',
  play: 'play',
  film: 'film',
  help: 'circle-help',
  lock: 'lock',
  phone: 'smartphone',
  palette: 'palette',
  pencil: 'pencil',
};

const res = await fetch(`https://cdn.jsdelivr.net/npm/glyphfox@${VERSION}/dist/icons.json`);
if (!res.ok) throw new Error(`glyphfox ${VERSION}: HTTP ${res.status}`);
const all = await res.json();
const out = {};
for (const [name, source] of Object.entries(NAMES)) {
  if (!all[source]) throw new Error(`glyphfox ${VERSION} has no icon "${source}"`);
  out[name] = all[source].body;
}
const body = Object.entries(out)
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
  .join('\n');
writeFileSync(
  new URL('../site/glyphs.mjs', import.meta.url),
  `// Landing page icons from glyphfox ${VERSION} (https://github.com/kwy404/glyphfox, MIT).
// Written by scripts/site-glyphs.mjs: edit that script, not this file.
// Key: the name used on the site. Value: the icon body on the 24 grid.
export const GLYPHFOX_VERSION = '${VERSION}';
export const GLYPHS = {
${body}
};
`,
);
console.log(`wrote ${Object.keys(out).length} icons from glyphfox ${VERSION}`);

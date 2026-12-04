// Hand drawn illustrations for the light table site. They are inlined into the pages, so every
// color comes from a class styled in docs/site.css and follows the light and dark themes.
// Gradient ids carry a prefix because one page can hold several copies of a drawing.
import { encodeQr } from '../src/qr.js';

const grad = (id, stops, attrs = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${attrs}>${stops.map(([o, c]) => `<stop offset="${o}" class="${c}"/>`).join('')}</linearGradient>`;
const radial = (id, stops, attrs = 'cx=".5" cy=".5" r=".5"') =>
  `<radialGradient id="${id}" ${attrs}>${stops.map(([o, c]) => `<stop offset="${o}" class="${c}"/>`).join('')}</radialGradient>`;

/** Otto's head, centered on (0, 0), about 160 wide. `p` prefixes the gradient ids. */
function head(p, { loupe = false, wink = false } = {}) {
  return `
  <g class="a-head">
    <ellipse cx="-58" cy="-50" rx="17" ry="16" class="a-fur-dark"/>
    <ellipse cx="58" cy="-50" rx="17" ry="16" class="a-fur-dark"/>
    <ellipse cx="-58" cy="-48" rx="9" ry="8" class="a-ear"/>
    <ellipse cx="58" cy="-48" rx="9" ry="8" class="a-ear"/>
    <path d="M-76 6C-80 -46 -44 -72 0 -72C44 -72 80 -46 76 6C72 50 40 70 0 70C-40 70 -72 50 -76 6Z" fill="url(#${p}-fur)"/>
    <path d="M-60 -40C-46 -60 -22 -66 0 -66C10 -66 20 -64 28 -61C6 -58 -30 -50 -60 -40Z" class="a-shine"/>
    <path d="M-50 22C-50 0 -30 -8 0 -8C30 -8 50 0 50 22C50 46 28 60 0 60C-28 60 -50 46 -50 22Z" class="a-belly"/>
    <ellipse cx="-44" cy="20" rx="11" ry="6" class="a-blush"/>
    <ellipse cx="44" cy="20" rx="11" ry="6" class="a-blush"/>
    ${wink ? '<path d="M-36 -14q10 -8 20 0" class="a-line" stroke-width="4"/>' : '<ellipse cx="-26" cy="-14" rx="8" ry="9.5" class="a-eye"/><circle cx="-23" cy="-18" r="3" class="a-glint"/>'}
    ${
      loupe
        ? ''
        : '<ellipse cx="26" cy="-14" rx="8" ry="9.5" class="a-eye"/><circle cx="29" cy="-18" r="3" class="a-glint"/>'
    }
    <path d="M-12 6C-12 -1 12 -1 12 6C12 12 5 17 0 17C-5 17 -12 12 -12 6Z" class="a-nose"/>
    <ellipse cx="-4" cy="3" rx="4" ry="2" class="a-glint" opacity=".6"/>
    <path d="M0 17v7M0 24c-4 6 -12 6 -15 1M0 24c4 6 12 6 15 1" class="a-line"/>
    <g class="a-whisker">
      <path d="M-24 20c-18 -4 -34 -4 -52 0M-24 26c-18 0 -32 4 -48 10M24 20c18 -4 34 -4 52 0M24 26c18 0 32 4 48 10"/>
    </g>
    <g class="a-dots"><circle cx="-30" cy="22" r="1.6"/><circle cx="-24" cy="28" r="1.6"/><circle cx="-34" cy="30" r="1.6"/><circle cx="30" cy="22" r="1.6"/><circle cx="24" cy="28" r="1.6"/><circle cx="34" cy="30" r="1.6"/></g>
  </g>`;
}

function furDefs(p) {
  return (
    radial(`${p}-fur`, [['0', 'a-s-fur-hi'], ['.6', 'a-s-fur'], ['1', 'a-s-fur-lo']], 'cx=".38" cy=".3" r=".8"') +
    grad(`${p}-coat`, [['0', 'a-s-coat-hi'], ['1', 'a-s-coat-lo']]) +
    radial(`${p}-glass`, [['0', 'a-s-glass-hi'], ['.7', 'a-s-glass'], ['1', 'a-s-glass-lo']], 'cx=".35" cy=".3" r=".75"')
  );
}

/** Otto the lab technician, loupe to his eye, a slide in his paw and a grease pencil behind the ear. */
export function ottoLab(p, label) {
  return `<svg class="lt-art lt-otto" viewBox="0 0 320 430" width="320" height="430" role="img" aria-label="${label}">
  <defs>${furDefs(p)}</defs>
  <ellipse cx="160" cy="418" rx="110" ry="10" class="a-shadow"/>
  <path d="M236 330c40 -6 66 18 62 46c-2 16 -18 22 -30 12c-10 -8 -8 -26 -32 -30Z" fill="url(#${p}-fur)"/>
  <path d="M70 262C74 226 110 206 160 206C210 206 246 226 250 262L266 410C230 422 90 422 54 410Z" fill="url(#${p}-coat)"/>
  <path d="M132 210L160 268L188 210C178 206 142 206 132 210Z" class="a-belly"/>
  <path d="M132 210L160 268L146 296L118 222Z" class="a-coat-fold"/>
  <path d="M188 210L160 268L174 296L202 222Z" class="a-coat-fold"/>
  <path d="M160 268V410" class="a-seam"/>
  <circle cx="168" cy="306" r="3.5" class="a-button"/><circle cx="168" cy="344" r="3.5" class="a-button"/><circle cx="168" cy="382" r="3.5" class="a-button"/>
  <rect x="190" y="320" width="44" height="40" rx="5" class="a-pocket"/>
  <rect x="198" y="300" width="6" height="30" rx="2" class="a-pencil-red"/>
  <rect x="208" y="306" width="6" height="24" rx="2" class="a-pencil-cyan"/>
  <rect x="218" y="303" width="6" height="27" rx="2" class="a-pencil-orange"/>
  <rect x="86" y="300" width="50" height="18" rx="3" class="a-badge"/>
  <rect x="91" y="305" width="12" height="8" rx="1.5" class="a-badge-photo"/>
  <path d="M108 307h22M108 312h14" class="a-badge-line"/>
  <path d="M96 236C76 262 74 300 92 330C102 346 120 344 126 330" fill="url(#${p}-coat)" class="a-sleeve"/>
  <g class="a-slide" transform="rotate(-10 120 338)">
    <rect x="94" y="312" width="58" height="54" rx="6" class="a-mount"/>
    <rect x="106" y="324" width="34" height="28" rx="2" class="a-slide-film"/>
    <path d="M106 346l9 -9l7 6l8 -10l10 13v6h-34Z" class="a-slide-hill"/>
    <circle cx="132" cy="331" r="3" class="a-slide-sun"/>
  </g>
  <ellipse cx="124" cy="336" rx="13" ry="11" fill="url(#${p}-fur)"/>
  <path d="M227 240C252 252 262 222 258 196" class="a-arm" fill="none" stroke="url(#${p}-coat)" stroke-width="34" stroke-linecap="round"/>
  <g transform="translate(160 132)">${head(p, { loupe: true })}</g>
  <g class="a-grease" transform="rotate(-38 98 84)"><rect x="56" y="78" width="76" height="11" rx="5" class="a-pencil-red"/><path d="M132 78l14 5.5l-14 5.5Z" class="a-pencil-tip"/><path d="M70 78v11M76 78v11" class="a-pencil-wrap"/></g>
  <path d="M186 118L252 188" class="a-loupe-handle"/>
  <path d="M168 200C150 236 150 262 160 268" class="a-cord"/>
  <circle cx="186" cy="118" r="34" class="a-loupe-rim"/>
  <circle cx="186" cy="118" r="28" fill="url(#${p}-glass)"/>
  <ellipse cx="186" cy="118" rx="14" ry="16" class="a-eye"/>
  <circle cx="192" cy="110" r="5" class="a-glint"/>
  <path d="M168 102a26 26 0 0 1 20 -10" class="a-glass-hl"/>
  <ellipse cx="256" cy="194" rx="14" ry="12" fill="url(#${p}-fur)"/>
  <path d="M248 186q8 -4 14 2" class="a-line" stroke-width="2"/>
</svg>`;
}

/** Three otters around one light box seen from the front, each with a cursor of their own. */
export function viewingRoom(p, label) {
  const friend = (x, y, s, cls, cursor) => `
  <g transform="translate(${x} ${y}) scale(${s})"><path d="M-64 124C-64 74 -38 50 0 50C38 50 64 74 64 124Z" class="a-sweater ${cursor}"/><path d="M-20 54q20 14 40 0" class="a-collar"/>${head(`${p}`, { wink: cls === 'w' })}</g>
  <g class="a-cursor ${cursor}" transform="translate(${x + 40 * s} ${y + 84 * s})"><path d="M0 0l0 26l7 -7l6 13l5 -2l-6 -13l10 0Z"/></g>`;
  return `<svg class="lt-art lt-room-art" viewBox="0 0 560 400" width="560" height="400" role="img" aria-label="${label}">
  <defs>${furDefs(p)}${radial(`${p}-box`, [['0', 'a-s-glow-hi'], ['.7', 'a-s-glow'], ['1', 'a-s-glow-lo']], 'cx=".5" cy=".4" r=".7"')}</defs>
  <ellipse cx="280" cy="380" rx="250" ry="14" class="a-shadow"/>
  ${friend(110, 150, 0.82, 'a', 'c-cyan')}
  ${friend(450, 150, 0.82, 'w', 'c-orange')}
  ${friend(280, 112, 0.92, 'a', 'c-red')}
  <path d="M40 258h480l-22 110h-436Z" class="a-box-body"/>
  <path d="M40 258h480l-10 26h-460Z" fill="url(#${p}-box)"/>
  <rect x="60" y="226" width="440" height="40" rx="8" fill="url(#${p}-box)" class="a-box-top"/>
  <g class="a-trans">
    <rect x="96" y="232" width="78" height="28" rx="3" transform="rotate(-4 135 246)"/>
    <rect x="236" y="230" width="88" height="30" rx="3" transform="rotate(2 280 245)"/>
    <rect x="380" y="232" width="80" height="28" rx="3" transform="rotate(5 420 246)"/>
  </g>
  <g class="a-paw"><ellipse cx="160" cy="232" rx="16" ry="11"/><ellipse cx="400" cy="232" rx="16" ry="11"/><ellipse cx="262" cy="228" rx="15" ry="10"/><ellipse cx="300" cy="228" rx="15" ry="10"/></g>
  <path d="M70 300h420M80 326h400" class="a-box-vent"/>
  <circle cx="486" cy="340" r="7" class="a-led"/>
</svg>`;
}

/** A film canister for the file formats section. */
export function canister(p) {
  return `<svg class="lt-art lt-can" viewBox="0 0 200 220" width="200" height="220" aria-hidden="true" focusable="false">
  <defs>${grad(`${p}-can`, [['0', 'a-s-can-lo'], ['.35', 'a-s-can-hi'], ['1', 'a-s-can-lo']], 'x1="0" y1="0" x2="1" y2="0"')}</defs>
  <ellipse cx="100" cy="206" rx="80" ry="9" class="a-shadow"/>
  <path d="M120 66c34 -2 64 6 68 30c4 26 -14 42 -40 46l-6 -24c14 -2 22 -10 20 -22c-2 -12 -18 -14 -36 -12Z" class="a-film-strip"/>
  <g class="a-film-holes"><rect x="150" y="76" width="6" height="5" rx="1"/><rect x="166" y="82" width="6" height="5" rx="1"/><rect x="176" y="98" width="6" height="5" rx="1"/><rect x="172" y="116" width="6" height="5" rx="1"/></g>
  <rect x="28" y="44" width="110" height="150" rx="10" fill="url(#${p}-can)"/>
  <rect x="22" y="34" width="122" height="22" rx="6" class="a-can-cap"/>
  <rect x="22" y="182" width="122" height="18" rx="6" class="a-can-cap"/>
  <rect x="62" y="24" width="42" height="14" rx="4" class="a-can-cap"/>
  <rect x="36" y="78" width="94" height="70" rx="4" class="a-can-label"/>
  <path d="M46 96h52M46 110h70M46 124h40" class="a-can-text"/>
  <circle cx="114" cy="134" r="8" class="a-can-dot"/>
</svg>`;
}

/** The light box switched on, with slides on it, a film strip hanging off the edge and Otto peeking over. */
export function lightboxOn(p, label) {
  return `<svg class="lt-art lt-close-art" viewBox="0 0 520 330" width="520" height="330" role="img" aria-label="${label}">
  <defs>${furDefs(p)}${radial(`${p}-on`, [['0', 'a-s-glow-hi'], ['.6', 'a-s-glow'], ['1', 'a-s-glow-lo']], 'cx=".5" cy=".5" r=".7"')}</defs>
  <ellipse cx="260" cy="318" rx="230" ry="11" class="a-shadow"/>
  <g class="a-rays"><path d="M80 136l-14 -30M150 128l-6 -34M230 124l-2 -36M310 128l4 -34"/></g>
  <g transform="translate(410 112) scale(.78)">${head(p)}</g>
  <path d="M46 186h428l-16 122h-396Z" class="a-box-body"/>
  <path d="M46 186h428l-2 14h-424Z" class="a-box-lip"/>
  <rect x="34" y="150" width="452" height="42" rx="10" fill="url(#${p}-on)" class="a-box-top"/>
  <g class="a-trans"><rect x="66" y="156" width="84" height="30" rx="3" transform="rotate(-3 108 171)"/><rect x="170" y="154" width="92" height="32" rx="3" transform="rotate(2 216 170)"/><rect x="282" y="156" width="70" height="28" rx="3" transform="rotate(-2 317 170)"/></g>
  <ellipse cx="372" cy="152" rx="15" ry="10" fill="url(#${p}-fur)"/>
  <ellipse cx="448" cy="152" rx="15" ry="10" fill="url(#${p}-fur)"/>
  <path d="M92 296h110l-4 14h-106Z" class="a-strip-tongue"/>
  <g class="a-strip-frames"><rect x="104" y="299" width="16" height="8" rx="1.5"/><rect x="128" y="299" width="16" height="8" rx="1.5"/><rect x="152" y="299" width="16" height="8" rx="1.5"/><rect x="176" y="299" width="16" height="8" rx="1.5"/></g>
  <circle cx="80" cy="292" r="24" class="a-roll"/><circle cx="80" cy="292" r="9" class="a-roll-hub"/><path d="M62 280a22 22 0 0 1 14 -10" class="a-roll-hl"/>
  <rect x="436" y="226" width="22" height="34" rx="6" class="a-switch"/>
  <rect x="441" y="230" width="12" height="14" rx="3" class="a-switch-on"/>
  <path d="M86 236h320M90 266h312" class="a-box-vent"/>
</svg>`;
}

/** An empty slide mount with a grease pencil question mark, for the 404 page. */
export function emptyMount(label) {
  return `<svg class="lt-art lt-empty" viewBox="0 0 260 260" width="260" height="260" role="img" aria-label="${label}">
  <ellipse cx="130" cy="244" rx="96" ry="9" class="a-shadow"/>
  <g transform="rotate(-5 130 124)">
    <rect x="30" y="24" width="200" height="200" rx="18" class="a-mount"/>
    <rect x="62" y="64" width="136" height="104" rx="4" class="a-slide-empty"/>
    <path d="M70 194h70M70 206h46" class="a-badge-line"/>
    <path d="M110 92c0 -18 40 -20 40 2c0 16 -20 16 -20 34M130 146v4" class="a-pencil-mark"/>
  </g>
</svg>`;
}

/** A QR code drawn as one SVG path from the project's own encoder. */
export function qrSvg(text, label) {
  const { size, modules } = encodeQr(text, { ecl: 'M' });
  let d = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) if (modules[y * size + x]) d += `M${x + 2} ${y + 2}h1v1h-1Z`;
  }
  const n = size + 4;
  return `<svg class="lt-qr" viewBox="0 0 ${n} ${n}" width="${n * 4}" height="${n * 4}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" class="a-qr-bg"/><path d="${d}" class="a-qr-fg"/></svg>`;
}

/** The pixelotter mark: a slide mount with an otter face in the window. */
export function mark(cls = 'lt-mark') {
  return `<svg class="${cls}" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false">
  <rect x="2" y="2" width="36" height="36" rx="8" class="m-mount"/>
  <rect x="9" y="10" width="22" height="20" rx="2.5" class="m-window"/>
  <ellipse cx="13.5" cy="13.5" rx="3" ry="2.8" class="m-fur"/><ellipse cx="26.5" cy="13.5" rx="3" ry="2.8" class="m-fur"/>
  <path d="M11 22c0 -6 4 -9 9 -9s9 3 9 9c0 4 -4 6 -9 6s-9 -2 -9 -6Z" class="m-fur"/>
  <path d="M15 24c0 -2.6 2.2 -4 5 -4s5 1.4 5 4c0 2 -2.2 3 -5 3s-5 -1 -5 -3Z" class="m-belly"/>
  <circle cx="16.4" cy="19.6" r="1.3" class="m-eye"/><circle cx="23.6" cy="19.6" r="1.3" class="m-eye"/>
  <path d="M18.6 22.2h2.8l-1.4 1.4Z" class="m-eye"/>
  <rect x="30" y="4" width="6" height="2.6" rx="1" class="m-pencil"/>
</svg>`;
}

/** Small scenes inside the slide windows of the feature sheet, one per feature. */
export function mini(i) {
  const scenes = [
    // Layers: three sheets slightly offset
    '<rect x="34" y="30" width="62" height="42" rx="4" class="mi-cyan"/><rect x="50" y="22" width="62" height="42" rx="4" class="mi-orange"/><rect x="66" y="14" width="62" height="42" rx="4" class="mi-red"/>',
    // Selections: marching ants around a shape
    '<rect x="28" y="16" width="104" height="58" rx="3" class="mi-photo"/><path d="M28 60l26 -20l20 14l22 -22l36 28v14h-104Z" class="mi-hill"/><ellipse cx="80" cy="44" rx="34" ry="22" class="mi-ants"/>',
    // Brush: a stroke and the round tool cursor
    '<path d="M24 62c20 -30 38 -30 50 -10s30 18 46 -12" class="mi-stroke"/><circle cx="124" cy="38" r="11" class="mi-cursor"/><path d="M124 34v8M120 38h8" class="mi-cursor-x"/>',
    // Curves: grid, histogram and an S curve
    '<path d="M30 16v58h100" class="mi-axis"/><g class="mi-bars"><rect x="38" y="58" width="8" height="16"/><rect x="50" y="46" width="8" height="28"/><rect x="62" y="36" width="8" height="38"/><rect x="74" y="42" width="8" height="32"/><rect x="86" y="30" width="8" height="44"/><rect x="98" y="50" width="8" height="24"/><rect x="110" y="60" width="8" height="14"/></g><path d="M30 74C70 74 60 16 130 16" class="mi-curve"/><circle cx="80" cy="45" r="4" class="mi-dot"/>',
    // Files: three file tags
    '<g class="mi-file"><path d="M28 22h30l8 8v38h-38Z"/><path d="M66 22h30l8 8v38h-38Z"/><path d="M104 22h28l8 8v38h-36Z"/></g><g class="mi-ext"><rect x="30" y="50" width="26" height="12" rx="2" class="mi-tag-cyan"/><rect x="68" y="50" width="28" height="12" rx="2" class="mi-tag-orange"/><rect x="106" y="50" width="26" height="12" rx="2" class="mi-tag-red"/></g>',
    // Print: CMYK dots
    '<g class="mi-ink"><circle cx="66" cy="38" r="18" class="mi-c"/><circle cx="90" cy="38" r="18" class="mi-m"/><circle cx="78" cy="56" r="18" class="mi-y"/></g><g class="mi-k"><circle cx="122" cy="20" r="3"/><circle cx="130" cy="20" r="2"/><circle cx="122" cy="28" r="2"/><circle cx="130" cy="28" r="3"/></g>',
    // History: steps on a timeline and an undo arrow
    '<path d="M26 54h108" class="mi-axis"/><g class="mi-steps"><circle cx="34" cy="54" r="6"/><circle cx="58" cy="54" r="6"/><circle cx="82" cy="54" r="6"/><circle cx="106" cy="54" r="6"/></g><circle cx="130" cy="54" r="6" class="mi-step-off"/><path d="M118 38c0 -12 -8 -18 -22 -18h-16M80 20l8 -7M80 20l8 7" class="mi-undo"/>',
    // Cutout: a subject lifted off a checkerboard
    '<defs><pattern id="mi-chk" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" class="mi-chk-a"/><rect width="5" height="5" class="mi-chk-b"/><rect x="5" y="5" width="5" height="5" class="mi-chk-b"/></pattern></defs><rect x="30" y="14" width="100" height="62" rx="3" fill="url(#mi-chk)" class="mi-check"/><path d="M62 76c0 -18 4 -26 18 -26s18 8 18 26Z" class="mi-sil"/><circle cx="80" cy="38" r="13" class="mi-sil"/><circle cx="69" cy="28" r="4" class="mi-sil"/><circle cx="91" cy="28" r="4" class="mi-sil"/><path d="M44 22l8 0M44 22v8" class="mi-cropmark"/><path d="M116 68h-8M116 68v-8" class="mi-cropmark"/>',
    // Together: three cursors with their tags
    '<g class="mi-c1"><path d="M38 24l0 22l6 -6l5 10l4 -2l-5 -10l8 0Z"/><rect x="50" y="46" width="22" height="8" rx="3"/></g><g class="mi-c2"><path d="M96 16l0 22l6 -6l5 10l4 -2l-5 -10l8 0Z"/><rect x="108" y="38" width="22" height="8" rx="3"/></g><g class="mi-c3"><path d="M74 46l0 22l6 -6l5 10l4 -2l-5 -10l8 0Z"/><rect x="86" y="68" width="22" height="8" rx="3"/></g>',
  ];
  return `<svg class="lt-mini" viewBox="0 0 160 90" aria-hidden="true" focusable="false">${scenes[i]}</svg>`;
}

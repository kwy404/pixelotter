// The light table landing page and the 404 page, rendered from one strings file per language.
// scripts/build-site.mjs calls these and writes docs/. Interactive parts are Voodoo.js islands
// (v-data scopes) whose helpers live in docs/site.js.
import { GLYPHS, GLYPHFOX_VERSION } from './glyphs.mjs';
import { assetVersion } from '../scripts/asset-version.mjs';
import { canister, emptyMount, lightboxOn, mark, mini, ottoLab, qrSvg, viewingRoom } from './art.mjs';

export const SITE = 'https://kwy404.github.io/pixelotter/';
export const BASE = '/pixelotter/';
// the stylesheets and scripts of the pages carry ?v=<content hash> (scripts/asset-version.mjs)
const ASSET_V = assetVersion();
export const LANGS = ['en', 'pt', 'es', 'ja'];
export const HREFLANG = { en: 'en', pt: 'pt-BR', es: 'es', ja: 'ja' };
export const PATH = { en: '', pt: 'pt/', es: 'es/', ja: 'ja/' };
export const VERSIONS = { monsoon: '0.2.1', voodoo: '1.1.1', glyphfox: GLYPHFOX_VERSION };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// *words* become an accent; everything else is escaped.
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const icon = (name, cls = 'lt-ic') => {
  if (!GLYPHS[name]) throw new Error(`No glyph named ${name}`);
  return `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${GLYPHS[name]}</svg>`;
};
const pad = (n) => String(n).padStart(2, '0');
const rebate = (n, text, id) => `<p class="lt-rebate"${id ? ` id="${id}"` : ''}><span class="lt-rebate-n" aria-hidden="true">${pad(n)}A</span><span>${esc(text)}</span><span class="lt-rebate-n" aria-hidden="true">${pad(n + 1)}</span></p>`;

// The fonts are self hosted in docs/fonts/ (scripts/site-fonts.mjs writes them).
export const FONTS = `${BASE}fonts/fonts.css?v=${ASSET_V}`;

// Runs first in <head>: resolve the theme before paint and opt out of forced dark modes, which
// repaint light pages. The `only` keyword in color-scheme forbids the browser from doing that.
const HEAD_SCRIPT = `(function(){var r=document.documentElement,q=matchMedia('(prefers-color-scheme: dark)'),t=null;try{t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t)}catch(e){}if(t==='light'||t==='dark')r.setAttribute('data-theme',t);function s(){var a=r.getAttribute('data-theme'),d=a?a==='dark':q.matches,c='only '+(d?'dark':'light'),m=document.querySelector('meta[name=color-scheme]');if(r.style.colorScheme!==c)r.style.colorScheme=c;if(m&&m.content!==c)m.content=c;var k=document.querySelectorAll('meta[name=theme-color]');for(var i=0;i<k.length;i++)k[i].content=d?'#0d0e10':'#e9e7e0'}s();new MutationObserver(s).observe(r,{attributes:true,attributeFilter:['data-theme','style']});if(q.addEventListener)q.addEventListener('change',s);document.addEventListener('DOMContentLoaded',s)})();`;
// On the English root only: a first visit from a pt, es or ja browser goes to that page once.
const LANG_SCRIPT = `(function(){try{if(localStorage.getItem('pixelotter:lang'))return;var l=(navigator.language||'').slice(0,2).toLowerCase(),m={pt:'pt/',es:'es/',ja:'ja/'};localStorage.setItem('pixelotter:lang',m[l]?l:'en');if(m[l]&&!/bot|crawl|spider/i.test(navigator.userAgent))location.replace('${BASE}'+m[l]+location.hash)}catch(e){}})();`;

function head(t, lang, { title, description, canonical, alternates = true, jsonld = [], noindex = false }) {
  const alt = alternates
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${SITE}${PATH[l]}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`
    : '';
  const ogLocales = LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${t.all[l].meta.locale}">`).join('\n');
  return `<head>
<meta charset="utf-8">
<script>${HEAD_SCRIPT}</script>
${lang === 'en' && !noindex ? `<script>${LANG_SCRIPT}</script>\n` : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
${alt}
<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#e9e7e0">
<meta property="og:type" content="website">
<meta property="og:site_name" content="pixelotter">
<meta property="og:locale" content="${t.meta.locale}">
${ogLocales}
<meta property="og:title" content="${esc(t.meta.ogTitle)}">
<meta property="og:description" content="${esc(t.meta.ogDescription)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.meta.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.meta.ogTitle)}">
<meta name="twitter:description" content="${esc(t.meta.ogDescription)}">
<meta name="twitter:image" content="${SITE}og.png">
<meta name="twitter:image:alt" content="${esc(t.meta.ogAlt)}">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${BASE}app/icons/apple-touch-icon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="${BASE}fonts/familjen-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${BASE}fonts/atkinson-hyperlegible-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/monsooncss@${VERSIONS.monsoon}/dist/monsoon.min.css">
<link rel="stylesheet" href="${BASE}site.css?v=${ASSET_V}">
<script src="https://cdn.jsdelivr.net/npm/voodoojs@${VERSIONS.voodoo}/dist/voodoo.full.min.js" data-manual defer></script>
<script type="module" src="${BASE}site.js?v=${ASSET_V}"></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>`;
}

function header(t, lang, here) {
  const nav = here
    ? `<nav class="lt-nav" aria-label="${esc(t.ui.navLabel)}">
    ${Object.entries(t.ui.nav)
      .map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`)
      .join('\n    ')}
  </nav>`
    : '<span class="lt-nav-gap"></span>';
  const items = LANGS.map(
    (l) =>
      `<li role="none"><a role="menuitem" tabindex="-1" href="${BASE}${PATH[l]}" hreflang="${HREFLANG[l]}" lang="${HREFLANG[l]}" data-lang="${l}"${l === lang ? ' aria-current="page"' : ''}><span class="lt-lang-code" aria-hidden="true">${l.toUpperCase()}</span>${esc(t.all[l].meta.name)}${l === lang ? icon('check', 'lt-ic lt-ic-sm') : ''}</a></li>`,
  ).join('\n        ');
  return `<header class="lt-bar" data-bar>
  <a class="lt-brand" href="${BASE}${PATH[lang]}" aria-label="${esc(t.ui.home)}">${mark()}<span class="lt-brand-name">pixelotter</span></a>
  ${nav}
  <div class="lt-tools">
    <div class="lt-lang" v-data="{ open: false }" @keydown.esc="open = closeMenu(open, $el)" @click.outside="open = false" @focusout="open = leaveMenu($event, open, $el)">
      <button type="button" class="lt-chip" id="lt-lang-btn" aria-haspopup="menu" aria-controls="lt-lang-menu" aria-expanded="false" :aria-expanded="open ? 'true' : 'false'" @click="open = toggleMenu(open, $el)" @keydown.down.prevent="open = openMenu($el, 0)" @keydown.up.prevent="open = openMenu($el, -1)">
        ${icon('globe')}<span class="lt-chip-label"><span class="sr-only">${esc(t.ui.language)}: </span>${esc(t.meta.name)}</span>${icon('down', 'lt-ic lt-ic-sm')}
      </button>
      <ul class="lt-menu" id="lt-lang-menu" role="menu" aria-labelledby="lt-lang-btn" hidden :hidden="!open" @keydown="open = menuKey($event, open, $el)">
        ${items}
      </ul>
    </div>
    <button type="button" class="lt-switch lt-theme" role="switch" aria-checked="false" :aria-checked="dark ? 'true' : 'false'" aria-label="${esc(t.ui.theme)}" :title="dark ? '${esc(t.ui.themeLight)}' : '${esc(t.ui.themeDark)}'" v-data="{ dark: isDark() }" v-init="watchTheme($el)" @lttheme="dark = $detail" @click="dark = setTheme(!dark)">
      <span class="lt-switch-track" aria-hidden="true"><span class="lt-switch-knob">${icon('sun', 'lt-ic lt-ic-sun')}${icon('moon', 'lt-ic lt-ic-moon')}</span></span>
    </button>
    <style>@media(max-width:400px){.sponsor-link{display:none!important}}</style><a class="lt-sponsor sponsor-link" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor" style="display:inline-grid;place-items:center;min-width:36px;min-height:36px"><svg viewBox="0 0 24 24" width="20" height="20" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><a class="lt-btn lt-btn-sm lt-open" href="${BASE}app/">${esc(t.ui.open)}</a>
  </div>
</header>`;
}

function footer(t, lang) {
  const a = (href, text) => `<a href="${href}" rel="noopener">${esc(text)}</a>`;
  const made = esc(t.footer.made)
    .replace('{github}', a('https://github.com/kwy404', 'GitHub'))
    .replace('{linkedin}', a('https://www.linkedin.com/in/alexandre-silva-173687256/', 'LinkedIn'));
  const built = esc(t.footer.built)
    .replace('{monsoon}', a('https://github.com/kwy404/monsoon', 'Monsoon'))
    .replace('{voodoo}', a('https://github.com/kwy404/Voodoo.js', 'Voodoo.js'))
    .replace('{glyphfox}', a('https://github.com/kwy404/glyphfox', 'glyphfox'));
  const more = [
    ['Monsoon', 'monsoon'],
    ['Voodoo.js', 'Voodoo.js'],
    ['glyphfox', 'glyphfox'],
    ['kastor', 'kastor'],
    ['installkite', 'installkite'],
    ['fontsketch', 'fontsketch'],
    ['filefinch', 'filefinch'],
    ['cookieowl', 'cookieowl'],
  ];
  return `<footer class="lt-foot">
  <div class="lt-foot-grid">
    <div class="lt-foot-brand">
      <a class="lt-brand" href="${BASE}${PATH[lang]}">${mark()}<span class="lt-brand-name">pixelotter</span></a>
      <p>${made}</p>
      <p class="lt-built">${built}</p>
      <p>${esc(t.footer.license)}</p>
    </div>
    <nav aria-label="${esc(t.footer.project)}">
      <p class="lt-foot-title">${esc(t.footer.project)}</p>
      <ul>
        <li><a href="${BASE}app/">${esc(t.ui.open)}</a></li>
        <li><a href="https://github.com/kwy404/pixelotter" rel="noopener">${esc(t.footer.source)}</a></li>
        <li><a href="https://github.com/kwy404/pixelotter/blob/main/CHANGELOG.md" rel="noopener">${esc(t.footer.changelog)}</a></li>
      </ul>
    </nav>
    <nav aria-label="${esc(t.footer.languages)}">
      <p class="lt-foot-title">${esc(t.footer.languages)}</p>
      <ul>
        ${LANGS.map((l) => `<li><a href="${BASE}${PATH[l]}" hreflang="${HREFLANG[l]}" lang="${HREFLANG[l]}">${esc(t.all[l].meta.name)}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <nav aria-label="${esc(t.footer.more)}">
      <p class="lt-foot-title">${esc(t.footer.more)}</p>
      <ul class="lt-more">
        ${more.map(([name, slug]) => `<li><a href="https://kwy404.github.io/${slug}/" rel="noopener">${name}</a></li>`).join('\n        ')}
      </ul>
    </nav>
  </div>
  <p class="lt-foot-strip" aria-hidden="true"><span>pixelotter</span><span>KW 404</span><span>${'&#9646;'.repeat(3)}</span><span>2026</span></p>
</footer>`;
}

function hero(t) {
  return `<section class="lt-hero" id="top" aria-labelledby="hero-title">
  <div class="lt-wrap lt-hero-grid">
    <div class="lt-hero-copy">
      ${rebate(1, t.hero.rebate)}
      <h1 id="hero-title">${rich(t.hero.title)}</h1>
      <p class="lt-lede">${esc(t.hero.lede)}</p>
      <div class="lt-cta">
        <a class="lt-btn lt-btn-lg" href="${BASE}app/">${icon('image')}${esc(t.hero.cta)}</a>
        <a class="lt-btn lt-btn-lg lt-btn-ghost" href="${BASE}app/#quick">${icon('phone')}${esc(t.hero.quick)}</a>
      </div>
      <p class="lt-meta">${icon('offline', 'lt-ic lt-ic-sm')}<span>${esc(t.hero.meta)}</span></p>
    </div>
    <div class="lt-hero-stage">
      <div class="lt-box" data-box>
        <span class="lt-reg lt-reg-a" aria-hidden="true"></span><span class="lt-reg lt-reg-b" aria-hidden="true"></span><span class="lt-reg lt-reg-c" aria-hidden="true"></span><span class="lt-reg lt-reg-d" aria-hidden="true"></span>
        <figure class="lt-trans lt-trans-sea"><img src="${BASE}assets/prints/seascape.jpg" width="600" height="450" alt="${esc(t.hero.seaAlt)}" decoding="async"></figure>
        <figure class="lt-trans lt-trans-portrait"><img src="${BASE}assets/prints/portrait.jpg" width="450" height="600" alt="${esc(t.hero.portraitAlt)}" decoding="async"></figure>
        <div class="lt-hero-print" v-data v-init="drift($el)" @pointermove="lens($event, $el)" @pointerleave="unlens($el)">
          <div class="lt-mount lt-mount-hero">
            <img src="${BASE}assets/sample/before.jpg" width="1200" height="900" alt="${esc(t.hero.printAlt)}" fetchpriority="high">
          </div>
          <div class="lt-loupe" aria-hidden="true"><div class="lt-loupe-px"></div></div>
          <svg class="lt-circle" viewBox="0 0 200 120" aria-hidden="true" focusable="false"><path d="M18 64C14 30 70 10 118 14C168 18 192 44 184 72C176 100 120 112 74 106C34 100 12 86 20 58"/></svg>
          <p class="lt-note lt-note-hero" aria-hidden="true">${esc(t.hero.note)}</p>
        </div>
        <p class="sr-only">${esc(t.hero.loupe)}</p>
      </div>
      ${ottoLab('oh', esc(t.hero.otto))}
    </div>
  </div>
</section>`;
}

const SHEET_ICONS = ['layers', 'wand', 'brush', 'sliders', 'file', 'print', 'history', 'cut', 'users'];
function sheet(t) {
  return `<section class="lt-sec lt-sheet-sec" id="sheet" aria-labelledby="sheet-title">
  <div class="lt-wrap">
    <div class="lt-head">
      ${rebate(3, t.sheet.rebate)}
      <h2 id="sheet-title">${rich(t.sheet.title)}</h2>
      <p class="lt-sub">${esc(t.sheet.sub)}</p>
    </div>
    <ol class="lt-pockets">
      ${t.sheet.items
        .map(
          (it, i) => `<li class="lt-pocket"><article class="lt-slide">
        <div class="lt-slide-window">${mini(i)}${icon(SHEET_ICONS[i], 'lt-ic lt-ic-lg')}<span class="lt-slide-n" aria-hidden="true">${pad(12 + i)}A</span></div>
        <h3>${esc(it.t)}</h3>
        <p>${esc(it.d)}</p>
      </article></li>`,
        )
        .join('\n      ')}
    </ol>
  </div>
</section>`;
}

function stack(t) {
  const modes = Object.entries(t.stack.modes);
  return `<section class="lt-sec lt-stack-sec" id="stack" aria-labelledby="stack-title">
  <div class="lt-wrap lt-split" v-data="{ mode: 'multiply', fan: false }">
    <div class="lt-split-copy">
      ${rebate(5, t.stack.rebate)}
      <h2 id="stack-title">${rich(t.stack.title)}</h2>
      <p class="lt-sub">${esc(t.stack.sub)}</p>
      <p class="lt-label" id="blend-label">${esc(t.stack.blend)}</p>
      <div class="lt-seg" role="radiogroup" aria-labelledby="blend-label" @keydown="mode = radioKey($event, mode, $el)">
        ${modes
          .map(
            ([k, label]) =>
              `<button type="button" role="radio" data-v="${k}" aria-checked="${k === 'multiply'}" tabindex="${k === 'multiply' ? 0 : -1}" :aria-checked="mode === '${k}' ? 'true' : 'false'" :tabindex="mode === '${k}' ? 0 : -1" @click="mode = '${k}'">${esc(label)}</button>`,
          )
          .join('\n        ')}
      </div>
      <button type="button" class="lt-switch lt-switch-row" role="switch" aria-checked="false" :aria-checked="fan ? 'true' : 'false'" @click="fan = !fan">
        <span class="lt-switch-track" aria-hidden="true"><span class="lt-switch-knob">${icon('layers', 'lt-ic lt-ic-xs')}</span></span>
        <span>${esc(t.stack.fan)}</span>
      </button>
    </div>
    <figure class="lt-stack" :data-mode="mode" data-mode="multiply" :class="{ 'is-fanned': fan }">
      <div class="lt-stack-scene">
        <div class="lt-sheet lt-sheet-1"><img src="${BASE}assets/prints/teapot.jpg" width="600" height="450" alt="" loading="lazy" decoding="async"><span class="lt-sheet-tag">1 ${esc(t.stack.layers[0])}</span></div>
        <div class="lt-sheet lt-sheet-2"><span class="lt-sheet-tag">2 ${esc(t.stack.layers[1])}</span></div>
        <div class="lt-sheet lt-sheet-3"><svg viewBox="0 0 400 300" aria-hidden="true" focusable="false"><path class="lt-gp" d="M60 70h40M60 70v40M340 70h-40M340 70v40M60 230h40M60 230v-40M340 230h-40M340 230v-40"/><path class="lt-gp" d="M196 112c-34 -4 -58 18 -54 44c4 28 46 40 76 28c26 -10 30 -44 10 -60c-10 -8 -24 -12 -40 -10"/><path class="lt-gp lt-gp-thin" d="M250 150c30 -10 44 -30 50 -50M300 100l-14 2M300 100l2 14"/></svg><span class="lt-sheet-tag">3 ${esc(t.stack.layers[2])}</span></div>
      </div>
      <figcaption>${esc(t.stack.caption)}</figcaption>
      <p class="lt-note lt-note-stack" aria-hidden="true">${esc(t.stack.note)}</p>
    </figure>
  </div>
</section>`;
}

function cut(t) {
  return `<section class="lt-sec lt-cut-sec" id="cut" aria-labelledby="cut-title">
  <div class="lt-wrap">
    <div class="lt-head lt-head-center">
      ${rebate(21, t.cut.rebate)}
      <h2 id="cut-title">${rich(t.cut.title)}</h2>
      <p class="lt-sub">${esc(t.cut.sub)}</p>
    </div>
    <figure class="lt-compare-frame">
      <div class="lt-compare" v-data="{ pos: 40, dragging: false }" v-init="sweep($el)" @ltpos="pos = $detail" :style="{ '--pos': pos + '%' }" @pointerdown="dragging = true; pos = at($event, $el)" @pointermove="dragging && (pos = at($event, $el))" @pointerup="dragging = false" @pointercancel="dragging = false" @pointerleave="dragging = false">
        <img class="lt-compare-before" src="${BASE}assets/sample/before.jpg" width="1200" height="900" alt="${esc(t.cut.beforeAlt)}" draggable="false" loading="lazy" decoding="async">
        <div class="lt-compare-after"><img src="${BASE}assets/sample/after.png" width="1200" height="900" alt="${esc(t.cut.afterAlt)}" draggable="false" loading="lazy" decoding="async"></div>
        <div class="lt-compare-line"><span class="lt-compare-knob" role="slider" tabindex="0" aria-label="${esc(t.cut.slider)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" :aria-valuenow="Math.round(pos)" :aria-valuetext="Math.round(pos) + '%'" @keydown="pos = slideKey($event, pos)">${icon('cut')}</span></div>
        <span class="lt-compare-tag lt-compare-tag-l" aria-hidden="true">${esc(t.cut.before)}</span>
        <span class="lt-compare-tag lt-compare-tag-r" aria-hidden="true">${esc(t.cut.after)}</span>
      </div>
      <figcaption><span class="lt-mono">21A</span> ${esc(t.cut.caption)}</figcaption>
    </figure>
  </div>
</section>`;
}

function invite(t) {
  const words = ['amber', 'otter', 'paper', 'river', 'silver', 'velvet'];
  const link = `app/#join=${words.join('-')}`;
  return `<section class="lt-sec lt-invite-sec" id="invite" aria-labelledby="invite-title">
  <div class="lt-wrap">
    <div class="lt-head">
      ${rebate(22, t.invite.rebate)}
      <h2 id="invite-title">${rich(t.invite.title)}</h2>
      <p class="lt-sub">${esc(t.invite.sub)}</p>
    </div>
    <div class="lt-envelope" role="group" aria-label="${esc(t.invite.envelope)}">
      <div class="lt-envelope-flap" aria-hidden="true"></div>
      <div class="lt-envelope-field lt-field-words">
        <h3><span class="lt-pencil-n" aria-hidden="true">1</span>${icon('words', 'lt-ic lt-ic-sm')}<span>${esc(t.invite.words.t)}</span></h3>
        <p>${esc(t.invite.words.d)}</p>
        <ul class="lt-words" aria-label="${esc(t.invite.example)}">${words.map((w) => `<li>${w}</li>`).join('')}</ul>
      </div>
      <div class="lt-envelope-field lt-field-qr">
        <h3><span class="lt-pencil-n" aria-hidden="true">2</span>${icon('qr', 'lt-ic lt-ic-sm')}<span>${esc(t.invite.qr.t)}</span></h3>
        <p>${esc(t.invite.qr.d)}</p>
        ${qrSvg(`${SITE}app/`, esc(t.invite.qrAlt))}
      </div>
      <div class="lt-envelope-field lt-field-link" v-data="{ copied: false }" @ltcopied="copied = $detail">
        <h3><span class="lt-pencil-n" aria-hidden="true">3</span>${icon('link', 'lt-ic lt-ic-sm')}<span>${esc(t.invite.link.t)}</span></h3>
        <p>${esc(t.invite.link.d)}</p>
        <div class="lt-linkline"><code class="lt-mono">${link}</code>
          <button type="button" class="lt-btn lt-btn-sm lt-btn-ghost" @click="copied = copyText('${link}', $el)" aria-label="${esc(t.invite.copy)}">${icon('copy', 'lt-ic lt-ic-sm')}<span v-show="!copied">${esc(t.invite.copy)}</span><span v-show="copied" hidden :hidden="!copied">${esc(t.invite.copied)}</span></button>
        </div>
        <p class="sr-only" role="status" aria-live="polite"><span v-show="copied" hidden :hidden="!copied">${esc(t.invite.copied)}</span></p>
      </div>
    </div>
  </div>
</section>`;
}

const ROOM_ICONS = ['chat', 'mic', 'camera', 'screen', 'shield'];
function room(t) {
  return `<section class="lt-sec lt-room-sec" id="room" aria-labelledby="room-title">
  <div class="lt-wrap lt-split lt-split-rev">
    <div class="lt-room-stage">${viewingRoom('or', esc(t.room.art))}</div>
    <div class="lt-split-copy">
      ${rebate(23, t.room.rebate)}
      <h2 id="room-title">${rich(t.room.title)}</h2>
      <p class="lt-sub">${esc(t.room.sub)}</p>
      <ul class="lt-strip">
        ${t.room.items.map((it, i) => `<li><span class="lt-chip-ic">${icon(ROOM_ICONS[i])}</span><div><h3>${esc(it.t)}</h3><p>${esc(it.d)}</p></div></li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;
}

function formats(t) {
  const cell = (v, col) => {
    const label = v === 'yes' ? t.formats.yes : v === 'no' ? t.formats.no : t.formats.browser;
    const mark = v === 'yes' ? icon('check', 'lt-ic lt-ic-sm') : v === 'no' ? icon('minus', 'lt-ic lt-ic-sm') : icon('globe', 'lt-ic lt-ic-sm');
    return `<td class="lt-cell-${v}" data-col="${esc(col)}">${mark}<span>${esc(label)}</span></td>`;
  };
  const h = t.formats.head;
  return `<section class="lt-sec lt-formats-sec" id="formats" aria-labelledby="formats-title">
  <div class="lt-wrap lt-formats">
    <div class="lt-head">
      ${rebate(24, t.formats.rebate)}
      <h2 id="formats-title">${rich(t.formats.title)}</h2>
      <p class="lt-sub">${esc(t.formats.sub)}</p>
      ${canister('fc')}
    </div>
    <table class="lt-table">
      <caption class="sr-only">${esc(t.formats.caption)}</caption>
      <thead><tr><th scope="col">${esc(h.format)}</th><th scope="col">${esc(h.open)}</th><th scope="col">${esc(h.save)}</th><th scope="col" class="lt-hl">${esc(h.layers)}</th><th scope="col">${esc(h.note)}</th></tr></thead>
      <tbody>
        ${t.formats.rows.map((r) => `<tr><th scope="row">${esc(r.f)}</th>${cell(r.o, h.open)}${cell(r.s, h.save)}${cell(r.l, h.layers).replace('<td class="', '<td class="lt-hl ')}<td class="lt-cell-note" data-col="${esc(h.note)}">${esc(r.n)}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
</section>`;
}

function howto(t) {
  return `<section class="lt-sec lt-howto-sec" id="howto" aria-labelledby="howto-title">
  <div class="lt-wrap">
    <div class="lt-notebook">
      ${rebate(25, t.howto.rebate)}
      <h2 id="howto-title">${rich(t.howto.title)}</h2>
      <p>${esc(t.howto.intro)}</p>
      <ol class="lt-steps">
        ${t.howto.steps.map((s) => `<li>${esc(s)}</li>`).join('\n        ')}
      </ol>
      <p class="lt-note lt-note-tip">${esc(t.howto.tip)}</p>
    </div>
  </div>
</section>`;
}

function faq(t) {
  return `<section class="lt-sec lt-faq-sec" id="faq" aria-labelledby="faq-title">
  <div class="lt-wrap lt-faq" v-data="{ open: 0 }">
    <div class="lt-head">
      ${rebate(26, t.faq.rebate)}
      <h2 id="faq-title">${rich(t.faq.title)}</h2>
    </div>
    <div class="lt-acc">
      ${t.faq.items
        .map(
          (it, i) => `<div class="lt-acc-item${i === 0 ? ' is-open' : ''}" :class="{ 'is-open': open === ${i} }">
        <h3><button type="button" id="faq-q${i}" aria-controls="faq-a${i}" aria-expanded="${i === 0}" :aria-expanded="open === ${i} ? 'true' : 'false'" @click="open = open === ${i} ? -1 : ${i}"><span>${esc(it.q)}</span>${icon('plus', 'lt-ic lt-ic-sm lt-acc-ic')}</button></h3>
        <div class="lt-acc-panel" id="faq-a${i}" role="region" aria-labelledby="faq-q${i}"${i === 0 ? '' : ' hidden'} :hidden="open !== ${i}"><p>${esc(it.a)}</p></div>
      </div>`,
        )
        .join('\n      ')}
    </div>
  </div>
</section>`;
}

function limits(t) {
  return `<section class="lt-sec lt-limits-sec" id="limits" aria-labelledby="limits-title">
  <div class="lt-wrap">
    <div class="lt-mount-back">
      ${rebate(27, t.limits.rebate)}
      <h2 id="limits-title">${rich(t.limits.title)}</h2>
      <ul class="lt-fine">
        ${t.limits.items.map((s) => `<li>${esc(s)}</li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;
}

function closing(t) {
  return `<section class="lt-close" aria-labelledby="close-title">
  <div class="lt-wrap lt-close-grid">
    <div>
      <h2 id="close-title">${rich(t.close.title)}</h2>
      <p class="lt-sub">${esc(t.close.sub)}</p>
      <a class="lt-btn lt-btn-lg" href="${BASE}app/">${icon('arrow')}${esc(t.close.cta)}</a>
    </div>
    ${lightboxOn('oc', esc(t.close.art))}
  </div>
</section>`;
}

function jsonLd(t, lang) {
  const url = SITE + PATH[lang];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: t.meta.appName,
      alternateName: 'pixelotter',
      description: t.meta.appDescription,
      url,
      applicationCategory: 'MultimediaApplication',
      applicationSubCategory: 'Photo editor',
      operatingSystem: 'Any (web browser)',
      inLanguage: HREFLANG[lang],
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      image: `${SITE}og.png`,
      author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: 'pixelotter',
      description: t.meta.appDescription,
      codeRepository: 'https://github.com/kwy404/pixelotter',
      programmingLanguage: 'JavaScript',
      license: 'https://opensource.org/licenses/MIT',
      url,
      author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: HREFLANG[lang],
      mainEntity: t.faq.items.map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })),
    },
  ];
}

export function renderHome(t, lang) {
  return `<!doctype html>
<html lang="${HREFLANG[lang]}">
${head(t, lang, { title: t.meta.title, description: t.meta.description, canonical: SITE + PATH[lang], jsonld: jsonLd(t, lang) })}
<body class="lt-page" data-lang="${lang}">
<a class="lt-skip" href="#main">${esc(t.ui.skip)}</a>
${header(t, lang, true)}
<main id="main">
${hero(t)}
${sheet(t)}
${stack(t)}
${cut(t)}
${invite(t)}
${room(t)}
${formats(t)}
${howto(t)}
${faq(t)}
${limits(t)}
${closing(t)}
</main>
${footer(t, lang)}
</body>
</html>
`;
}

export function render404(t, lang) {
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'pixelotter', item: SITE },
      { '@type': 'ListItem', position: 2, name: t.notFound.crumb },
    ],
  };
  return `<!doctype html>
<html lang="${HREFLANG[lang]}">
${head(t, lang, { title: t.notFound.title, description: t.notFound.description, canonical: `${SITE}404.html`, alternates: false, noindex: true, jsonld: [crumbs] })}
<body class="lt-page lt-page-404" data-lang="${lang}">
<a class="lt-skip" href="#main">${esc(t.ui.skip)}</a>
${header(t, lang, false)}
<main id="main" class="lt-404">
  <nav class="lt-crumbs" aria-label="${esc(t.notFound.crumbsLabel)}"><ol><li><a href="${BASE}">pixelotter</a></li><li aria-current="page">${esc(t.notFound.crumb)}</li></ol></nav>
  <div class="lt-404-grid">
    ${emptyMount(esc(t.notFound.art))}
    <div>
      ${rebate(404, '404')}
      <h1>${esc(t.notFound.heading)}</h1>
      <p class="lt-sub">${esc(t.notFound.text)}</p>
      <div class="lt-cta"><a class="lt-btn lt-btn-lg" href="${BASE}">${icon('arrow')}${esc(t.notFound.home)}</a><a class="lt-btn lt-btn-lg lt-btn-ghost" href="${BASE}app/">${icon('image')}${esc(t.ui.open)}</a></div>
    </div>
  </div>
</main>
${footer(t, lang)}
</body>
</html>
`;
}

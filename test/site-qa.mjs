// Browser checks for the landing page in all four languages and the 404 page:
//   - at 320, 375, 414, 768, 1024, 1280, 1440 and 1920 px, in light and dark, nothing scrolls
//     sideways, nothing sticks out of the viewport and no text overflows its own box
//   - search basics: one h1, title and description lengths, canonical, hreflang, og image, alt text
//   - no native looking form controls on the site
//   - the custom controls work from the keyboard: theme switch, language menu, blend mode radio
//     group, layer fan switch, compare slider and the questions accordion
//   - no console errors, and no request to a font service (the fonts are self hosted)
// Usage: node test/site-qa.mjs   (set BROWSER_PATH to use another Chromium based browser)
import { chromium } from 'playwright-core';
import { browserPath, serve } from './e2e-helpers.mjs';

const WIDTHS = [320, 375, 414, 768, 1024, 1280, 1440, 1920];
const PAGES = [
  ['en', ''],
  ['pt', 'pt/'],
  ['es', 'es/'],
  ['ja', 'ja/'],
  ['404', '404.html'],
];
const { server, base } = await serve();
const browser = await chromium.launch({ executablePath: browserPath(), headless: true });
const problems = [];
let checks = 0;
const check = (ok, what) => {
  checks++;
  if (!ok) problems.push(what);
};

async function open(path, { width = 1440, theme = 'light' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem('voodoo:theme', JSON.stringify(t));
      localStorage.setItem('pixelotter:lang', 'en');
    } catch {}
  }, theme);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()));
  // the fonts are self hosted: a request to a font service means a page still depends on one
  page.on('request', (r) => /fonts\.(googleapis|gstatic)\.com/.test(r.url()) && errors.push(`font service request: ${r.url()}`));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelector('.lt-theme')?.hasAttribute('aria-checked') && window.V?.started !== false);
  await page.waitForTimeout(300);
  return { ctx, page, errors };
}

const layout = () =>
  document.fonts.ready.then(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    const clipped = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (/(hidden|clip)/.test(s.overflowX) || s.display === 'none') return true;
      }
      return false;
    };
    if (document.documentElement.scrollWidth > vw) out.push(`page scrolls sideways (${document.documentElement.scrollWidth} > ${vw})`);
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || el.closest('[hidden], .sr-only, .lt-skip')) continue;
      if ((r.right > vw + 1 || r.left < -1) && !clipped(el)) out.push(`sticks out of the viewport: ${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
    }
    for (const el of document.querySelectorAll('h1, h2, h3, p, li, a, button, th, td, code')) {
      if (el.closest('[hidden], .sr-only') || clipped(el)) continue;
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'visible' && el.clientWidth > 0)
        out.push(`text overflows: ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}" (${el.scrollWidth} > ${el.clientWidth})`);
    }
    return [...new Set(out)];
  });

const seo = () => {
  const q = (s) => document.querySelector(s);
  return {
    h1: document.querySelectorAll('h1').length,
    title: document.title.length,
    desc: q('meta[name="description"]')?.content.length ?? 0,
    canonical: !!q('link[rel="canonical"]') || q('meta[name="robots"]')?.content === 'noindex',
    hreflang: document.querySelectorAll('link[rel="alternate"][hreflang]').length,
    og: q('meta[property="og:image"]')?.content.endsWith('.png'),
    lang: document.documentElement.lang,
    noAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
    unnamedSvg: [...document.querySelectorAll('svg[role="img"]')].filter((s) => !s.getAttribute('aria-label')).length,
    native: document.querySelectorAll('select, input:not([type="text"]):not([type="search"]):not([type="email"]):not([type="url"]), textarea').length,
    jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].every((s) => {
      try {
        JSON.parse(s.textContent);
        return true;
      } catch {
        return false;
      }
    }),
  };
};

try {
  for (const [lang, path] of PAGES) {
    for (const theme of ['light', 'dark']) {
      for (const width of WIDTHS) {
        const { ctx, page, errors } = await open(path, { width, theme });
        for (const p of await page.evaluate(layout)) check(false, `${lang} ${width} ${theme}: ${p}`);
        check(errors.length === 0, `${lang} ${width} ${theme}: console errors: ${errors.join(' | ')}`);
        check((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === theme, `${lang} ${width}: theme ${theme} applied`);
        await ctx.close();
      }
    }
    const { ctx, page } = await open(path);
    const s = await page.evaluate(seo);
    check(s.h1 === 1, `${lang}: one h1 (found ${s.h1})`);
    check(s.title > 10 && s.title <= 60, `${lang}: title length ${s.title}`);
    check(s.desc > 50 && s.desc <= 155, `${lang}: description length ${s.desc}`);
    check(s.canonical, `${lang}: canonical`);
    check(lang === '404' || s.hreflang === 5, `${lang}: hreflang links (${s.hreflang})`);
    check(s.og, `${lang}: PNG og image`);
    check(s.noAlt === 0 && s.unnamedSvg === 0, `${lang}: every image has alt text`);
    check(s.native === 0, `${lang}: no native form controls (${s.native})`);
    check(s.jsonld, `${lang}: JSON-LD parses`);
    check(lang === '404' || s.lang.startsWith(lang), `${lang}: html lang ${s.lang}`);
    await ctx.close();
  }

  // Keyboard and pointer behavior of the custom controls, on the English page.
  const { ctx, page, errors } = await open('', { width: 1280, theme: 'light' });
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const before = await bg();
  await page.click('.lt-theme');
  await page.waitForTimeout(200);
  check((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark', 'theme switch turns dark');
  check((await page.getAttribute('.lt-theme', 'aria-checked')) === 'true', 'theme switch reports checked');
  check((await bg()) !== before, 'theme switch changes the page background');
  check((await page.evaluate(() => document.documentElement.style.colorScheme)).includes('only'), 'theme switch opts out of forced dark');
  await page.click('.lt-theme');

  await page.focus('#lt-lang-btn');
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(150);
  check(await page.isVisible('#lt-lang-menu'), 'language menu opens with ArrowDown');
  check((await page.evaluate(() => document.activeElement.getAttribute('role'))) === 'menuitem', 'focus moves into the language menu');
  await page.keyboard.press('End');
  await page.waitForTimeout(100);
  check((await page.evaluate(() => document.activeElement.dataset.lang)) === 'ja', 'End goes to the last language');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  check(!(await page.isVisible('#lt-lang-menu')), 'Escape closes the language menu');
  check((await page.evaluate(() => document.activeElement.id)) === 'lt-lang-btn', 'focus returns to the language button');

  await page.focus('.lt-seg [aria-checked="true"]');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  check((await page.getAttribute('.lt-seg [data-v="screen"]', 'aria-checked')) === 'true', 'ArrowRight picks the next blend mode');
  check((await page.getAttribute('.lt-stack', 'data-mode')) === 'screen', 'the layer stack follows the blend mode');
  check((await page.evaluate(() => document.activeElement.dataset.v)) === 'screen', 'focus follows the checked radio');

  await page.click('.lt-switch-row');
  await page.waitForTimeout(100);
  check((await page.getAttribute('.lt-switch-row', 'aria-checked')) === 'true', 'fan switch turns on');
  check(await page.evaluate(() => document.querySelector('.lt-stack').classList.contains('is-fanned')), 'layers fan apart');

  await page.focus('.lt-compare-knob');
  await page.keyboard.press('End');
  await page.waitForTimeout(100);
  check((await page.getAttribute('.lt-compare-knob', 'aria-valuenow')) === '100', 'compare slider End reaches 100');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  check((await page.getAttribute('.lt-compare-knob', 'aria-valuenow')) === '95', 'compare slider ArrowLeft steps back');

  await page.click('#faq-q2');
  await page.waitForTimeout(100);
  check(await page.isVisible('#faq-a2'), 'a question opens its answer');
  check(!(await page.isVisible('#faq-a0')), 'the previous answer closes');
  check((await page.getAttribute('#faq-q2', 'aria-expanded')) === 'true', 'the question reports expanded');
  check(errors.length === 0, `no console errors while using the controls: ${errors.join(' | ')}`);
  await ctx.close();
} finally {
  await browser.close();
  server.close();
}

if (problems.length) {
  console.error(`Site QA: ${problems.length} of ${checks} checks failed:\n  ${problems.slice(0, 80).join('\n  ')}`);
  process.exit(1);
}
console.log(`Site QA: all ${checks} checks passed (${PAGES.length} pages, ${WIDTHS.length} widths, light and dark).`);

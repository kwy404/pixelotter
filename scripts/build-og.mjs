// Renders the social preview card docs/og.png (1200 x 630) from the landing page's own styles,
// fonts and art, with a local Chrome or Edge. Run it after changing the hero copy or the art.
// Usage: node scripts/build-og.mjs   (set BROWSER_PATH to use another Chromium based browser)
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { browserPath, serve } from '../test/e2e-helpers.mjs';
import { ottoLab } from '../site/art.mjs';
import { BASE, FONTS } from '../site/page.mjs';

const t = JSON.parse(readFileSync(new URL('../site/i18n/en.json', import.meta.url), 'utf8'));
const strip = (s) => s.replace(/\*/g, '');
const { server, base } = await serve();
const origin = new URL(base).origin;
const html = `<!doctype html><html lang="en" data-theme="light" style="color-scheme: only light"><head><meta charset="utf-8">
<base href="${origin}${BASE}">
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css">
<link rel="stylesheet" href="site.css">
<style>
  html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
  .og { position: relative; display: grid; grid-template-columns: 1fr 360px; gap: 40px; align-items: center; height: 100%; padding: 0 72px; box-sizing: border-box; }
  .og h1 { margin: 26px 0 22px; font-size: 76px; line-height: .98; letter-spacing: -.03em; }
  .og h1 em { font-style: normal; color: var(--lt-pencil-text); }
  .og p.lead { margin: 0; max-width: 34ch; font-size: 26px; line-height: 1.35; color: var(--lt-muted); }
  .og .url { margin-top: 30px; font-family: var(--lt-mono); font-size: 22px; color: var(--lt-ink); }
  .og .lt-otto { position: static; width: 360px; height: auto; }
  .og .lt-rebate { font-size: 16px; }
</style></head><body class="lt-page">
<main class="og">
  <div>
    <p class="lt-rebate"><span class="lt-rebate-n">01A</span><span>pixelotter</span><span class="lt-rebate-n">02</span></p>
    <h1>A layered photo editor that lives <em>in your browser.</em></h1>
    <p class="lead">Layers, masks, PSD and TIFF, background removal and live rooms with friends. Free, open source, nothing uploaded.</p>
    <p class="url">kwy404.github.io/pixelotter</p>
  </div>
  ${ottoLab('og', strip(t.hero.otto))}
</main></body></html>`;

const browser = await chromium.launch({ executablePath: browserPath(), headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.route(`${origin}/og`, (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.goto(`${origin}/og`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('../docs/og.png', import.meta.url)) });
  console.log('Wrote docs/og.png (1200 x 630).');
} finally {
  await browser.close();
  server.close();
}

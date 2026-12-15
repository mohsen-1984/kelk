/**
 * The README's pictures (docs/screenshots/*.png), taken again from the app as it is: run it in the release's pull
 * request after the version is set, so every picture of the page shows it.
 *   node tools/release/screenshots.js [--only slides,ocr] [--lang en,fa]      (Node + Playwright; CHROME=/path/to/chrome)
 * 1280 × 800, light theme, English, Persian and Arabic; kelk-pdf.png and kelk-slides-gallery-en.png are made of a PDF's
 * pages and of the slides preview.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }

const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'docs', 'screenshots');
const arg = (n, all) => { const i = process.argv.indexOf('--' + n); return i < 0 ? all : process.argv[i + 1].split(','); };
const LANGS = arg('lang', ['en', 'fa', 'ar']);
const read = (f) => fs.readFileSync(path.join(ROOT, f));
const wait = (page, ms) => page.waitForTimeout(ms);

/** The app in a language, with the settings pane open and one group of it (its heading's key) open at its top. */
async function app(browser, lang, ui) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: lang });
  await ctx.addInitScript((u) => { if (!window.localStorage.getItem('kelk.ui')) window.localStorage.setItem('kelk.ui', JSON.stringify(u)); }, { lang, theme: 'light', paneOpen: true, ...ui });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('page error (' + lang + '): ' + e.message));
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await wait(page, 1500);
  return page;
}
/** Open the group that holds a word (its i18n key) and bring that word to the pane's top. */
async function group(page, key) {
  await page.evaluate((k) => {
    document.querySelectorAll('details.group[open]').forEach((d) => { d.open = false; });
    const el = Array.from(document.querySelectorAll('details.group [data-i18n="' + k + '"]')).find((x) => !x.closest('.link-btn') && !x.matches('.link-btn'));
    const d = el.closest('details.group');
    d.open = true;
    (el.closest('summary') || el.closest('.sub-head, label, .field') || el).scrollIntoView({ block: 'start' });
    document.scrollingElement.scrollTop = 0;
  }, key);
  await wait(page, 500);
}
const view = async (page, v) => { await page.click('[data-view="' + v + '"]'); await wait(page, 2500); };
/** Bring the preview's element that holds a text (and the editor with it) to the top. */
const show = (page, sel, text) => page.evaluate(([s, t]) => {
  const el = Array.from(document.querySelectorAll(s)).find((x) => x.textContent.indexOf(t) >= 0);
  if (!el) throw new Error('not found: ' + t);
  el.scrollIntoView({ block: 'start' });
  document.scrollingElement.scrollTop = 0;
}, [sel, text]).then(() => wait(page, 1200));

const SHOTS = {
  /** The about document with its cover; Settings → Document → Markdown (3.14.0; in App settings before). */
  app: async (b, l) => { const p = await app(b, l); await group(p, 'gMarkdown'); return [p, 'kelk-' + l]; },
  /** The slides sample at its timeline; Settings → Slides. */
  slides: async (b, l) => {
    const p = await app(b, l);
    await p.evaluate(() => Kelk.slides.setView('slides', true));
    await wait(p, 3000);
    await group(p, 'slidesSmartArt');
    await p.evaluate(() => { const w = Array.from(document.querySelectorAll('.kelk-slide-wrap')).find((x) => /^timeline/.test(x.querySelector('.kelk-slide-meta code').textContent)); w.scrollIntoView({ block: 'start' }); document.scrollingElement.scrollTop = 0; });
    await wait(p, 1500);
    return [p, 'kelk-slides-' + l];
  },
  /** A deck pasted from an AI chat with its signs escaped: repaired, opened in Slides, reported. */
  incoming: async (b, l) => {
    const p = await app(b, l), f = 'deck-' + (l === 'en' ? 'en' : 'fa') + '-turndown.md';
    await p.setInputFiles('#file-import', { name: 'deck.md', mimeType: 'text/markdown', buffer: read('tests/incoming/fixtures/' + f) });
    await wait(p, 3500);
    return [p, 'kelk-incoming-' + l];
  },
  excel: async (b, l) => { const p = await app(b, l); await view(p, 'excel'); await group(p, 'gExcel'); return [p, 'kelk-excel-' + l]; },
  /** The formulas of the samples' section 6.5. */
  math: async (b, l) => {
    const p = await app(b, l, { paneOpen: false });
    await wait(p, 3500);
    await show(p, '#preview h4', { en: 'Mathematics:', fa: 'ریاضی', ar: 'الرياضيات' }[l]);
    return [p, 'kelk-math-' + l];
  },
  /** A .zip: the order of its files, and those that cannot be converted. */
  import: async (b, l) => {
    const p = await app(b, l);
    await p.evaluate(() => Kelk.libs.need('jszip'));
    const z = await p.evaluate(async () => {
      const zip = new JSZip(), files = { 'report/01-introduction.md': 900, 'report/02-requirements.docx': 18400, 'report/03-budget.pdf': 22900, 'appendix/glossary.html': 2100, 'appendix/notes.txt': 640, 'data/survey.xlsx': 9000, 'data/orders.csv': 300, 'img/chart.png': 4000 };
      Object.keys(files).forEach((n) => zip.file(n, 'x'.repeat(files[n])));
      return zip.generateAsync({ type: 'base64' });
    });
    await p.setInputFiles('#file-import', { name: 'demo.zip', mimeType: 'application/zip', buffer: Buffer.from(z, 'base64') });
    await wait(p, 2000);
    return [p, 'kelk-import-' + l];
  },
  /** A scanned PDF: the import report with «Read with OCR»; App settings → Scanned pages. */
  ocr: async (b, l) => {
    const p = await app(b, l);
    await p.setInputFiles('#file-import', { name: 'scan.pdf', mimeType: 'application/pdf', buffer: read('tests/pdf-lab/pdf/rtl/scan-300--scan-plain-fa.pdf') });
    await wait(p, 9000);
    await group(p, 'gImport');
    return [p, 'kelk-ocr-' + l];
  }
};

/** Pictures made of other things than the page's window: { name: async (browser, file) }. */
const MADE = {
  /** Ten slides of the English slides sample, as the preview draws them, two in a row. */
  'kelk-slides-gallery-en': async (b, file) => {
    const p = await app(b, 'en');
    await p.evaluate(() => Kelk.slides.setView('slides', true));
    await wait(p, 4000);
    await p.setViewportSize({ width: 2030, height: 2920 });
    await p.evaluate(async () => {
      const all = Array.from(document.querySelectorAll('.kelk-slide-wrap')), used = new Set(), box = document.createElement('div');
      box.id = 'gallery';
      box.className = 'kelk-slides';
      box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#e9edeb;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px;max-width:none;align-content:start';
      for (const want of ['title', 'timeline horizontal', 'process', 'timeline vertical', 'pyramid', 'hierarchy', 'cycle', 'chart', 'cards', 'matrix']) {
        const w = all.find((x) => !used.has(x) && Array.from(x.querySelectorAll('.kelk-slide-meta code')).some((c) => c.textContent.trim() === want)) ||
          all.find((x) => !used.has(x) && x.querySelector('.kelk-slide-meta code').textContent.indexOf(want.split(' ')[0]) === 0);
        if (!w) { console.error('no slide: ' + want); continue; }
        used.add(w);
        w.scrollIntoView();
        await new Promise((r) => setTimeout(r, 400));          // the preview draws a slide when it comes into view
        const c = w.querySelector('.kelk-slide').cloneNode(true);
        c.style.margin = '0';
        box.appendChild(c);
      }
      document.body.appendChild(box);
    });
    await wait(p, 800);
    await (await p.$('#gallery')).screenshot({ path: file });
    await p.context().close();
  },
  /** The first page (its table of contents) and a later one of a PDF Kelk made, side by side (needs poppler's pdftoppm and ImageMagick). */
  'kelk-pdf': async (b, file) => {
    const p = await app(b, 'fa'), dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'kelk-shot-'));
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), p.click('[data-export="pdf"]')]);
    await d.saveAs(path.join(dir, 'a.pdf'));
    const run = (c, a) => { const r = require('node:child_process').spawnSync(c, a, { encoding: 'utf8' }); if (r.status) throw new Error(c + ': ' + (r.stderr || r.error)); };
    run('pdftoppm', ['-r', '78', '-png', path.join(dir, 'a.pdf'), path.join(dir, 'p')]);
    const pages = fs.readdirSync(dir).filter((f) => /^p-\d+\.png$/.test(f)).sort().map((f) => path.join(dir, f));
    run('montage', [pages[1], pages[pages.length - 5], '-tile', '2x1', '-geometry', '+10+10', '-background', '#dfe5e2', file]);
    await p.context().close();
  }
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
  for (const k of arg('only', Object.keys(MADE)).filter((x) => MADE[x])) { await MADE[k](browser, path.join(OUT, k + '.png')); console.log(k); }
  for (const k of arg('only', Object.keys(SHOTS)).filter((x) => SHOTS[x])) {
    for (const l of LANGS) {
      const [page, name] = await SHOTS[k](browser, l);
      await page.screenshot({ path: path.join(OUT, name + '.png') });
      console.log(name);
      await page.context().close();
    }
  }
  await browser.close();
})();

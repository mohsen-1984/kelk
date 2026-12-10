#!/usr/bin/env node
/**
 * The app's pictures and OCR pages in IndexedDB (3.7), in Chromium, index.html from file:// as a user opens it:
 *   1. a picture added is kept: in IndexedDB (Kelk.store.imagesIn() 'idb'), not in localStorage, and back after a reload
 *   2. 3.6's copy in localStorage moves to IndexedDB: the old copy removed once the pictures are read back, and back
 *      after a reload
 *   3. a browser where IndexedDB does not open: the localStorage copy stays, the pictures shown, nothing lost; and where it
 *      fails before the pictures have moved (an open refused, as in Firefox's private windows; a write aborted mid-move, a
 *      quota error; a read-back that differs): the same, no notice; once they have moved, a refused write is «not kept»
 *   4. a second tab follows a picture the first one added
 *   5. a file's OCR pages: kept by its SHA-256 and the importer's version, taken back into a new state
 * Exit 1 on a failure. Part of CI's site job (beside the accessibility check).
 *   node tools/check/check-storage.js
 */
'use strict';
/* global window, document, Kelk, IDBObjectStore -- the functions passed to the page run there */
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const PAGE = 'file://' + path.join(ROOT, 'index.html').split(path.sep).join('/');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const SEEN = JSON.stringify({ lang: 'en', sampleSeen: true });
// the first visit's settings, once: an init script runs again on a reload, and writing localStorage there raced the
// page's own keys (the text and the pictures' flag came back empty in about one run in three)
const FIRST = `if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('kelk.ui', ${JSON.stringify(SEEN)}); }`;

let bad = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad++; };

async function open(ctx, pre) {
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  if (pre) await page.addInitScript(pre);
  await page.goto(PAGE);
  await page.waitForFunction(() => window.Kelk && Kelk.images && Kelk.images.ready && Kelk.editor && Kelk.store);
  await page.evaluate(() => Kelk.images.ready);
  page.errs = errs;
  return page;
}
const settled = (page) => page.evaluate(() => Kelk.images.settled());
const local = (page) => page.evaluate(() => ({ where: Kelk.store.imagesIn(), legacy: Object.keys(Kelk.store.images()) }));
const idbNames = (page) => page.evaluate(async () => Object.keys(await (await Kelk.libs.need('idbstore')).images()));

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });

  // 1. a picture added, kept in IndexedDB, back after a reload
  // (now and then, Chromium in a test context gives the reloaded page an empty localStorage — kelk.ui gone too, which Kelk
  // never removes: the run is said and made again once in a fresh context)
  for (let attempt = 1; attempt <= 2; attempt++) {
    const lostAll = await (async () => {
      const ctx = await b.newContext();
      const page = await open(ctx, FIRST);
      const name = await page.evaluate(async (png) => {
        const blob = await (await fetch(png)).blob();
        const n = await Kelk.images.add(new File([blob], 'dot.png', { type: 'image/png' }));
        Kelk.editor.set('![a dot](' + n + ')\n');
        return n;
      }, PNG);
      check(await settled(page), '1. a picture added: kept');
      const l = await local(page);
      check(l.where === 'idb' && !l.legacy.length, '1. in IndexedDB, not in localStorage');
      await page.reload();
      await page.waitForFunction(() => window.Kelk && Kelk.images && Kelk.images.ready);
      await page.evaluate(() => Kelk.images.ready);
      const back = await page.evaluate(([n, png]) => Kelk.images.get(n) === png, [name, PNG]);
      if (!back && attempt === 1 && !(await page.evaluate(() => localStorage.getItem('kelk.ui')))) { await ctx.close(); return true; }
      check(back, '1. back after a reload, the same picture');
      if (!back) console.log('     ' + JSON.stringify(await page.evaluate(async (n) => ({ ls: (() => { try { return Object.keys(localStorage).sort().join(','); } catch (e) { return 'throws: ' + e.message; } })(), text: Kelk.editor.value(), where: Kelk.store.imagesIn(), map: Object.keys(Kelk.images.all()), idb: Object.keys(await (await Kelk.libs.need('idbstore')).images()) }), name)));
      check(!page.errs.length, '1. no page error ' + page.errs.join(' | '));
      await ctx.close();
      return false;
    })();
    if (!lostAll) break;
    console.log('     (the browser gave the reloaded page an empty localStorage — not Kelk\'s: run again)');
  }
  // 2. 3.6's localStorage copy moves to IndexedDB
  {
    const ctx = await b.newContext();
    const page = await open(ctx, `if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('kelk.ui', ${JSON.stringify(SEEN)}); localStorage.setItem('kelk.content', '![old](old)\\n'); localStorage.setItem('kelk.images', JSON.stringify({ old: ${JSON.stringify(PNG)} })); }`);
    await page.waitForFunction(() => Kelk.store.imagesIn() === 'idb', null, { timeout: 10000 }).catch(() => null);
    await settled(page);
    const l = await local(page);
    check(l.where === 'idb' && !l.legacy.length, '2. the localStorage copy moved (flag set, old copy removed)');
    check((await idbNames(page)).indexOf('old') >= 0, '2. the picture in IndexedDB');
    await page.reload();
    await page.waitForFunction(() => window.Kelk && Kelk.images && Kelk.images.ready);
    await page.evaluate(() => Kelk.images.ready);
    check(await page.evaluate((png) => Kelk.images.get('old') === png, PNG), '2. back after a reload, the same picture');
    check(!page.errs.length, '2. no page error ' + page.errs.join(' | '));
    await ctx.close();
  }

  // 3. no IndexedDB: the localStorage copy stays
  {
    const ctx = await b.newContext();
    const page = await open(ctx, `delete window.indexedDB; Object.defineProperty(window, 'indexedDB', { value: undefined }); localStorage.setItem('kelk.ui', ${JSON.stringify(SEEN)}); localStorage.setItem('kelk.content', '![old](old)\\n'); localStorage.setItem('kelk.images', JSON.stringify({ old: ${JSON.stringify(PNG)} }));`);
    await page.waitForTimeout(500);
    await settled(page);
    const l = await local(page);
    check(l.where !== 'idb' && l.legacy.indexOf('old') >= 0, '3. no IndexedDB: the localStorage copy stays');
    check(await page.evaluate(() => !!Kelk.images.get('old')), '3. the picture shown');
    check(!page.errs.length, '3. no page error ' + page.errs.join(' | '));
    await ctx.close();
  }

  // 3b–3d. IndexedDB fails before the pictures have moved: the localStorage copy stays, untouched, and keeps them — no
  // notice, nothing lost (3.7, the owner's check before the release)
  const LEGACY = `localStorage.setItem('kelk.ui', ${JSON.stringify(SEEN)}); localStorage.setItem('kelk.content', '![old](old)\\n'); localStorage.setItem('kelk.images', JSON.stringify({ old: ${JSON.stringify(PNG)} }));`;
  const FAILS = {
    // Firefox's private windows, a blocked open: the request answers with an error
    '3b. the open refused': `indexedDB.open = function () { const r = { result: null, error: new DOMException('refused', 'InvalidStateError') }; setTimeout(function () { if (r.onerror) r.onerror({ target: r }); }, 0); return r; };`,
    // a quota error mid-move: the write's transaction aborts
    '3c. a write aborted mid-move (quota)': `(function () { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function () { const r = put.apply(this, arguments); this.transaction.abort(); return r; }; })();`,
    // the read-back gives another picture
    '3d. a read-back that differs': `(function () { const get = IDBObjectStore.prototype.get; IDBObjectStore.prototype.get = function () { const r = get.apply(this, arguments); r.addEventListener('success', function () { Object.defineProperty(r, 'result', { value: new Blob(['x'], { type: 'image/png' }) }); }); return r; }; })();`
  };
  for (const what of Object.keys(FAILS)) {
    const ctx = await b.newContext();
    const page = await open(ctx, FAILS[what] + LEGACY);
    await settled(page);
    const l = await local(page);
    const r = await page.evaluate((png) => ({ shown: Kelk.images.get('old') === png, stored: Kelk.images.stored(), text: Kelk.editor.value() }), PNG);
    check(l.where !== 'idb' && l.legacy.indexOf('old') >= 0, what + ': the localStorage copy stays');
    check(r.shown && /!\[old\]\(old\)/.test(r.text), what + ': the document and its picture shown');
    check(r.stored === true, what + ': kept (in localStorage): no notice');
    check(!page.errs.length, what + ': no page error ' + page.errs.join(' | '));
    await ctx.close();
  }

  // 3e. the pictures already in IndexedDB, then a write fails: not kept — the import report's one line (stored() false);
  // the pictures written before are still there after a reload
  {
    const ctx = await b.newContext();
    const page = await open(ctx, FIRST);
    await page.evaluate(async (png) => {
      const blob = await (await fetch(png)).blob();
      const n = await Kelk.images.add(new File([blob], 'one.png', { type: 'image/png' }));
      Kelk.editor.set('![one](' + n + ')\n');
      await Kelk.images.settled();
    }, PNG);
    const ok = await page.evaluate(async (png) => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function () { const r = put.apply(this, arguments); this.transaction.abort(); return r; };
      const blob = await (await fetch(png)).blob();
      const n = await Kelk.images.add(new File([blob], 'two.png', { type: 'image/png' }));
      Kelk.editor.set(Kelk.editor.value() + '![two](' + n + ')\n');
      const kept = await Kelk.images.settled();
      IDBObjectStore.prototype.put = put;
      return { kept: kept, stored: Kelk.images.stored(), where: Kelk.store.imagesIn() };
    }, PNG);
    check(ok.kept === false && ok.stored === false && ok.where === 'idb', '3e. in IndexedDB, a write refused: not kept (the report\'s one line)');
    await page.reload();
    await page.waitForFunction(() => window.Kelk && Kelk.images && Kelk.images.ready);
    await page.evaluate(() => Kelk.images.ready);
    const back = await page.evaluate(() => ({ one: !!Kelk.images.get('one'), ls: localStorage.getItem('kelk.ui') }));
    if (back.ls) check(back.one, '3e. the picture written before is back after a reload');
    else console.log('     (the browser gave the reloaded page an empty localStorage — not Kelk\'s: 3e\'s reload not judged)');
    await ctx.close();
  }

  // 4. a second tab follows
  // (now and then, Chromium in a test context gives the second file:// page a localStorage of its own — tab A's kelk.ui
  // missing there, the welcome sample shown: the run is said and made again once)
  for (let attempt = 1; attempt <= 2; attempt++) {
    const apart = await (async () => {
      const ctx = await b.newContext();
      const a = await open(ctx, `localStorage.setItem('kelk.ui', ${JSON.stringify(SEEN)})`);
      const c = await open(ctx);
      const name = await a.evaluate(async (png) => {
        const blob = await (await fetch(png)).blob();
        const n = await Kelk.images.add(new File([blob], 'tab.png', { type: 'image/png' }));
        Kelk.editor.set('![t](' + n + ')\n');
        await Kelk.images.settled();
        return n;
      }, PNG);
      // (the other tab in front: a background tab of headless Chromium takes its storage event, but may run its work late)
      await c.bringToFront();
      await c.waitForFunction((n) => !!Kelk.images.get(n), name, { timeout: 20000 }).catch(() => null);
      const has = await c.evaluate((n) => !!Kelk.images.get(n), name);
      // the second page's storage apart from the first: tab A's kelk.ui missing there, or — when tab B, shown the welcome
      // sample, wrote a kelk.ui of its own — tab A's picture revision missing (#127's run: rev null, where '')
      const keys = function () { return { ui: localStorage.getItem('kelk.ui'), rev: localStorage.getItem('kelk.imagesRev') }; };
      const ka = await a.evaluate(keys), kc = await c.evaluate(keys);
      const apartNow = !kc.ui || (ka.rev != null && kc.rev == null);
      if (!has && attempt === 1 && apartNow) { await ctx.close(); return true; }
      check(has, '4. the other tab has the picture');
      if (!has) console.log('     ' + JSON.stringify(await c.evaluate(async (n) => ({ where: Kelk.store.imagesIn(), rev: Kelk.store.get ? localStorage.getItem('kelk.imagesRev') : '', text: Kelk.editor.value(), map: Object.keys(Kelk.images.all()), idb: Object.keys(await (await Kelk.libs.need('idbstore')).images()) }), name)));
      await ctx.close();
      return false;
    })();
    if (!apart) break;
    console.log('     (the browser gave the second page a localStorage of its own — not Kelk\'s: run again)');
  }
  // 5. a file's OCR pages, kept and taken back
  {
    const ctx = await b.newContext();
    const page = await open(ctx, `localStorage.setItem('kelk.ui', ${JSON.stringify(SEEN)})`);
    const r = await page.evaluate(async () => {
      const db = await Kelk.libs.need('idbstore'), bytes = new Uint8Array([37, 80, 68, 70, 1, 2, 3]);
      const st = { read: [], cache: new Map(), pages: new Map() };
      await db.ocrInto(st, bytes, 'test');
      st.cache.set(2, { glyphs: [{ ch: 'ب', x: 1 }], conf: 0.9, lines: 1, notes: [] }); st.read.push(2);
      await db.ocrSave(st);
      const again = { read: [], cache: new Map(), pages: new Map() };
      await db.ocrInto(again, bytes.slice(), 'test');
      const other = { read: [], cache: new Map(), pages: new Map() };
      await db.ocrInto(other, bytes.slice(), 'another version');
      return { key: /^[0-9a-f]{64}:test$/.test(again.key), page: again.cache.has(2) && again.cache.get(2).glyphs[0].ch === 'ب', read: again.read.join(), other: other.cache.size };
    });
    check(r.key && r.page && r.read === '2', '5. a file\'s OCR pages kept by its SHA-256, taken back');
    check(r.other === 0, '5. another importer version reads them again');
    await ctx.close();
  }

  await b.close();
  console.log(bad ? bad + ' failed' : 'storage: all passed');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

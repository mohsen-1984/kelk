/**
 * Text coming in, in the app (3.9.0): index.html driven by Playwright with real key presses and mouse clicks, on our own
 * fixtures (tests/incoming/make-fixtures.js). Each case puts a text in the way a user does — Ctrl+V, the Paste and
 * Clear & paste buttons, an opened file — then checks the editor's text, the view, the report of what came in and its
 * actions («Back to the document view», «Text as it came»), the slide-format report, and what the toolbar's Undo,
 * Ctrl+Z and Ctrl+Y give back.
 *   node tests/run-incoming.js                    Chromium, from file:// and from http://localhost (a static server
 *                                                 standing in for GitHub Pages); exit code 1 when a case fails
 *   BROWSER=firefox | msedge | chromium node …    another browser (msedge: Playwright's Edge channel)
 *   ORIGIN=file | http | both                     one origin only (default both)
 *   CHROME=/path/to/chrome node …                 another Chromium than Playwright's own
 * A paste is a real Ctrl+C (its copy event answered by the test with the text) and a real Ctrl+V, the browser's own,
 * in every browser. Only a whole text may switch the view, in either direction; a fragment paste never does.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const ROOT = path.resolve(__dirname, '..');
const fixtures = require('./incoming/make-fixtures.js').build();
const remark = require('./incoming/make-fixtures.js').remark;
const source = (n) => fs.readFileSync(path.join(__dirname, 'incoming', 'source', n + '.md'), 'utf8');
const lf = (s) => s.replace(/\r\n?/g, '\n');
const BROWSER = process.env.BROWSER || 'chromium';
const ORIGINS = (process.env.ORIGIN || 'both') === 'both' ? ['file', 'http'] : [process.env.ORIGIN];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
    '.json': 'application/json', '.wasm': 'application/wasm', '.md': 'text/markdown; charset=utf-8' };
function serve() {
    return new Promise(function (resolve) {
        const srv = http.createServer(function (req, res) {
            const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
            if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
            res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
            fs.createReadStream(p).pipe(res);
        }).listen(0, '127.0.0.1', function () { resolve(srv); });
    });
}

async function launch() {
    if (BROWSER === 'firefox') return pw.firefox.launch();
    if (BROWSER === 'msedge') return pw.chromium.launch({ channel: 'msedge' });
    return pw.chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
}

async function run(browser, origin, url) {
    const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(() => window.Kelk && window.Kelk.editor && window.Kelk.slides && window.Kelk.incoming && document.querySelector('#editor'));

    const results = [];
    const tag = BROWSER + ' ' + origin + ': ';
    const check = (name, ok, detail) => { results.push(!!ok); console.log((ok ? 'ok   ' : 'FAIL ') + tag + name + (ok ? '' : '  — ' + detail)); };
    const settle = (ms) => page.waitForTimeout(ms || 900);
    const state = () => page.evaluate(() => {
        const K = window.Kelk, box = document.querySelector('#import-report');
        return {
            text: K.editor.value(), view: K.slides.view(),
            toasts: Array.from(document.querySelectorAll('#toasts .toast')).map((t) => t.textContent),
            report: !!(box && !box.hidden) || !!(K.ui.report.isCustom && K.ui.report.isCustom()),
            // the slide-format report («Not in slide format»: its findings carry a data-code)
            slideReport: !!(box && !box.hidden && box.querySelector('li[data-code]')),
            // the report of a text that came in (3.9.0): its actions
            back: !!(box && !box.hidden && box.querySelector('#incoming-back')),
            raw: !!(box && !box.hidden && box.querySelector('#incoming-raw')),
            rawOff: !!(box && box.querySelector('#incoming-raw[disabled]')),
            focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : ''
        };
    });
    const closeReport = () => page.evaluate(() => {
        const K = window.Kelk, box = document.querySelector('#import-report');
        if (K.ui.report.isCustom && K.ui.report.isCustom()) K.ui.report.close(false);
        if (box) box.hidden = true;
    });
    /** A fresh start: the given view and text, no messages, no report, the cursor at the text's end. */
    const start = async (view, text) => {
        await closeReport();
        await page.evaluate(async ([v, t]) => { window.Kelk.editor.set(t, ''); await window.Kelk.slides.setView(v, true); }, [view, text || '']);
        await settle(400);
        await page.evaluate(() => document.querySelectorAll('#toasts .toast').forEach((x) => x.remove()));
        await closeReport();
        await page.click('#editor');
        await page.keyboard.press('Control+End');
    };
    /** Select a part of the text (from, to: offsets; -1 to: the end). */
    const select = (from, to) => page.evaluate(([a, b]) => { const ta = document.querySelector('#editor'); ta.focus(); ta.setSelectionRange(a, b < 0 ? ta.value.length : b); }, [from, to]);
    /**
     * Ctrl+V of a clipboard holding plain text (and HTML), in every browser: the clipboard is filled by a real Ctrl+C
     * whose copy event the test answers once (setData), then the editor gets a real Ctrl+V — the browser's own paste.
     */
    const paste = async (plain, html) => {
        const sel = await page.evaluate(() => { const ta = document.querySelector('#editor'); return [ta.selectionStart, ta.selectionEnd]; });
        await page.evaluate(([t, h]) => {
            const box = document.createElement('textarea');
            box.id = 'kelk-test-copy';
            box.value = 'x';
            document.body.appendChild(box);
            box.select();
            document.addEventListener('copy', function once(e) {
                document.removeEventListener('copy', once, true);
                e.clipboardData.setData('text/plain', t);
                if (h) e.clipboardData.setData('text/html', h);
                e.preventDefault();
                e.stopImmediatePropagation();
            }, true);
        }, [plain, html || '']);
        await page.keyboard.press('Control+C');
        await page.evaluate(([a, b]) => {
            document.querySelector('#kelk-test-copy').remove();
            const ta = document.querySelector('#editor');
            ta.focus();
            ta.setSelectionRange(a, b);
        }, sel);
        await page.keyboard.press('Control+V');
        await settle(1500);
    };
    const click = async (sel) => { const b = await page.$(sel); if (!b) return false; await b.click(); await settle(); return true; };

    // 1. an escaped deck pasted into an empty editor: repaired, to Slides; one report says both, with its two actions
    await start('document', '');
    await paste(fixtures['deck-fa-remark.md']);
    let s = await state();
    check('escaped deck → repaired to its source', s.text === source('deck-fa'), s.text.slice(0, 80));
    check('escaped deck, whole → Slides', s.view === 'slides', s.view);
    check('… the report of what came in, with «Back» and «Text as it came»; no message, no slide report',
        s.back && s.raw && !s.slideReport && s.toasts.length === 0, JSON.stringify(s));
    // «Back to the document view» (a real click): the view only; the report stays with «Text as it came»
    check('«Back» clicked', await click('#incoming-back'), 'no button');
    s = await state();
    check('… document view, the repaired text kept, «Text as it came» still offered', s.view === 'document' && s.text === source('deck-fa') && s.raw && !s.back, JSON.stringify(s).slice(0, 200));
    check('«Text as it came» clicked', await click('#incoming-raw'), 'no button');
    s = await state();
    check('… the text as it came, document view, no slide report', s.text === lf(fixtures['deck-fa-remark.md']) && s.view === 'document' && !s.slideReport, s.view + ' ' + s.text.slice(0, 40));
    // Ctrl+Y with the focus where the click left it (outside the editor): the repair again, no switch, no report
    await page.keyboard.press('Control+Y');
    await settle();
    s = await state();
    check('Ctrl+Y outside the editor → the repaired text, document view, no slide report',
        s.text === source('deck-fa') && s.view === 'document' && !s.slideReport, s.view + ' ' + s.focus + ' ' + JSON.stringify(s.text.slice(0, 30)));
    await page.keyboard.press('Control+Z');
    await settle();
    s = await state();
    check('Ctrl+Z outside the editor → the text as it came, no slide report', s.text === lf(fixtures['deck-fa-remark.md']) && !s.slideReport, s.focus + ' ' + JSON.stringify(s.text.slice(0, 30)));

    // 2. «Text as it came» straight away, in Slides: the text only; the view stays
    await start('document', '');
    await paste(fixtures['deck-en-remark.md']);
    await click('#incoming-raw');
    s = await state();
    check('«Text as it came» in Slides → the text as it came, Slides kept, no slide report', s.text === lf(fixtures['deck-en-remark.md']) && s.view === 'slides' && !s.slideReport, s.view);
    // after an edit, «Text as it came» does nothing and says to use Undo
    await start('document', '');
    await paste(fixtures['deck-en-remark.md']);
    await page.focus('#editor');
    await page.keyboard.press('Control+End');
    await page.keyboard.type('x');
    await settle();
    await click('#incoming-raw');
    s = await state();
    check('… after an edit: the text unchanged, the button off', s.text === source('deck-en') + 'x' && s.rawOff, s.rawOff + ' ' + JSON.stringify(s.text.slice(-20)));

    // 3. Ctrl+Z alone after the switch: the text as it came, the view stays Slides, no slide report; a PPTX export's check catches it
    await start('document', '');
    await paste(fixtures['deck-fa-remark.md']);
    await page.focus('#editor');
    await page.keyboard.press('Control+Z');
    await settle();
    s = await state();
    check('Ctrl+Z in the editor after the switch → the text as it came', s.text === lf(fixtures['deck-fa-remark.md']), s.text.slice(0, 60));
    check('… the view stays Slides, no slide report', s.view === 'slides' && !s.slideReport, s.view + ' ' + s.slideReport);
    const exportOk = await page.evaluate(() => window.Kelk.slides.exportOk(function () {}));
    s = await state();
    check('… a PPTX export\'s check catches it (its report)', exportOk === false && s.slideReport, 'exportOk ' + exportOk + ' report ' + s.slideReport);
    await closeReport();
    await page.focus('#editor');
    await page.keyboard.press('Control+Y');
    await settle();
    s = await state();
    check('… Ctrl+Y → the repaired text, Slides, no report', s.text === source('deck-fa') && s.view === 'slides' && !s.report, s.view + ' report ' + s.report);

    // the toolbar's Undo after a switch: the text only (its own history), the view stays
    await start('document', '');
    await paste(fixtures['deck-en-remark.md']);
    await page.click('#btn-undo');
    await settle();
    s = await state();
    check('toolbar Undo after the switch → the text as it came, Slides kept, no slide report',
        s.text === lf(fixtures['deck-en-remark.md']) && s.view === 'slides' && !s.slideReport, s.view + ' ' + s.text.slice(0, 40));
    await page.keyboard.press('Control+Z');
    await settle();
    s = await state();
    check('… then Ctrl+Z with the focus on the toolbar → the empty text', s.text === '', JSON.stringify(s.text.slice(0, 30)) + ' focus ' + s.focus);

    // 4. a clean deck (nothing to repair): the report says why it switched, «Back» only
    await start('document', '');
    await paste(source('deck-en'));
    s = await state();
    check('clean deck → Slides, the report with «Back» only', s.view === 'slides' && s.back && !s.raw && s.toasts.length === 0, JSON.stringify(s).slice(0, 200));
    await click('#incoming-back');
    s = await state();
    check('… «Back» → document view, text unchanged, the report closed', s.view === 'document' && s.text === source('deck-en') && !s.report, s.view + ' ' + s.report);

    // 5. a document, escaped: repaired, stays a document
    await start('document', '');
    await paste(fixtures['doc-en-remark.md']);
    s = await state();
    check('escaped document → repaired, document view, the report with «Text as it came» only', s.text === source('doc-en') && s.view === 'document' && s.raw && !s.back, s.view + ' ' + s.text.slice(0, 60));

    // 6. fragments never switch the view
    const doc = source('doc-en'), at = doc.indexOf('## The first year');
    await start('document', doc);
    await paste('\n## A\n\n<!-- layout: cards -->\n- **a** — 1\n- **b** — 2\n\n## B\n\n- c\n\n## C\n\n- d\n');
    check('a fragment with ## slides and a layout comment, at the end of a document → document view', (await state()).view === 'document', 'switched');
    await start('document', doc);
    await select(at, at);
    await paste(source('deck-en'));
    check('a whole deck (front matter first) pasted inside a document → document view', (await state()).view === 'document', 'switched');
    await start('document', doc);
    await select(0, at);
    await paste(source('deck-fa'));
    s = await state();
    check('a deck pasted over part of the text (its start) → document view', s.view === 'document', s.view);
    await start('document', doc);
    await paste(fixtures['deck-en-fenced.md']);
    s = await state();
    check('a fenced deck as a fragment → unwrapped, document view', s.view === 'document' && s.text.endsWith(source('deck-en')), s.view);
    await start('slides', source('deck-en'));
    await paste('\n\n' + doc.repeat(4));
    s = await state();
    check('a long fragment pasted in Slides → stays in Slides, no report', s.view === 'slides' && !s.slideReport, s.view + ' report ' + s.slideReport);
    await start('slides', source('deck-en'));
    await select(0, 20);
    await paste(doc.replace(/^#+ .*$/gm, ''));
    check('a document pasted over part of a deck in Slides → stays in Slides', (await state()).view === 'slides', 'switched');

    // 7. whole texts switch
    await start('document', '  \n\n \n');
    await paste(source('deck-en'));
    s = await state();
    check('a deck pasted into an editor holding only blanks → Slides, the deck first', s.view === 'slides' && s.text === source('deck-en'), s.view + ' ' + JSON.stringify(s.text.slice(0, 12)));
    await start('document', doc);
    await select(0, -1);
    await paste(source('deck-fa'));
    check('a deck pasted over all of a document → Slides', (await state()).view === 'slides', (await state()).view);
    await start('slides', source('deck-en'));
    await select(0, -1);
    await paste(doc.replace(/^#+ .*$/gm, ''));
    s = await state();
    check('a text with no ## pasted over all of a deck in Slides → document view, with its report', s.view === 'document' && s.slideReport, s.view + ' report ' + s.slideReport);
    // an escaped document (one long ## section) pasted over all of a deck in Slides: the slide report, with the repair among
    // its findings and «Text as it came»
    await start('slides', source('deck-en'));
    await select(0, -1);
    const longDoc = source('doc-en').replace('## The first year\n\n', '') + '\n' + source('doc-en').split('\n').filter((l) => !/^#/.test(l)).join('\n');
    await paste(remark(longDoc));
    s = await state();
    check('an escaped document over a deck in Slides → document view, the slide report with «Text as it came»', s.view === 'document' && s.slideReport && s.raw, JSON.stringify(s).slice(0, 200));
    await closeReport();

    // 8. a model's copy button: rendered HTML and the Markdown as plain text → the plain text, to Slides
    await start('document', '');
    await paste(source('deck-en'), '<h1>Rain Gardens</h1><p>A short guide for school grounds</p><h2>Why a rain garden</h2><blockquote><p>Every roof</p></blockquote><ul><li><strong>Collect</strong></li><li>Slow</li></ul>');
    s = await state();
    check('plain Markdown beside its rendered HTML → the plain text, Slides', s.text === source('deck-en') && s.view === 'slides', s.view + ' ' + s.text.slice(0, 60));

    // 9. texts that must stay as they are
    for (const k of Object.keys(fixtures).filter((n) => /^keep-/.test(n))) {
        await start('document', '');
        await paste(fixtures[k]);
        s = await state();
        check(k + ' → unchanged, document view', s.text === lf(fixtures[k]) && s.view === 'document', s.view + ' ' + JSON.stringify(s.text.slice(0, 60)));
    }

    // 10. the Excel view: a whole deck → Slides; «Back» → Excel
    await start('excel', '');
    await paste(source('deck-fa'));
    check('a deck pasted in the Excel view → Slides', (await state()).view === 'slides', (await state()).view);
    s = await state();
    check('… the report offers «Back» (to the Excel view)', s.back, JSON.stringify(s).slice(0, 120));
    await click('#incoming-back');
    check('… «Back» → the Excel view', (await state()).view === 'excel', (await state()).view);

    // 11. an opened file (Windows line ends, escaped): repaired, Slides; «Back» and «Text as it came» → the file as it came
    await start('document', '');
    await page.evaluate(async (t) => { await window.Kelk.importer.fromFiles([new window.File([t], 'deck.md', { type: 'text/markdown' })]); }, fixtures['deck-fa-remark-crlf.md']);
    await settle(1800);
    s = await state();
    check('an escaped .md opened → repaired, Slides', s.text === source('deck-fa') && s.view === 'slides', s.view + ' ' + s.text.slice(0, 40));
    check('… the report with «Back» and «Text as it came»', s.back && s.raw, JSON.stringify(s).slice(0, 120));
    await click('#incoming-back');
    await click('#incoming-raw');
    s = await state();
    check('… «Back», then «Text as it came» → the file as it came, document view', s.text === lf(fixtures['deck-fa-remark-crlf.md']) && s.view === 'document', s.view + ' ' + s.text.slice(0, 40));

    // 12. the Paste buttons, the clipboard stubbed: Clear & paste is whole, Paste into a document is a fragment
    const stub = (t) => page.evaluate((x) => {
        const item = { types: ['text/plain'], getType: async () => new window.Blob([x], { type: 'text/plain' }) };
        Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { read: async () => [item], readText: async () => x } });
    }, t);
    await start('document', doc);
    await stub(fixtures['deck-en-fenced-bare.md']);
    await page.evaluate(() => window.Kelk.importer.fromClipboardButton({ replace: true }));
    await settle();
    s = await state();
    check('Clear & paste of a fenced deck → unwrapped, Slides', s.text === source('deck-en') && s.view === 'slides', s.view + ' ' + s.text.slice(0, 40));
    await start('document', doc);
    await page.evaluate(() => window.Kelk.importer.fromClipboardButton({}));
    await settle();
    check('Paste (not Clear) of a deck into a document → document view', (await state()).view === 'document', 'switched');
    await start('document', ' \n ');
    await page.evaluate(() => window.Kelk.importer.fromClipboardButton({}));
    await settle();
    s = await state();
    check('Paste into an editor holding only blanks → Slides, the deck first', s.view === 'slides' && s.text === source('deck-en'), s.view + ' ' + JSON.stringify(s.text.slice(0, 12)));

    if (errors.length) check('no page errors', false, errors.join(' | '));
    await context.close();
    return results;
}

(async () => {
    const browser = await launch();
    let srv = null, all = [];
    for (const o of ORIGINS) {
        let url = 'file://' + path.join(ROOT, 'index.html');
        if (o === 'http') { srv = srv || await serve(); url = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
        all = all.concat(await run(browser, o, url));
    }
    if (srv) srv.close();
    await browser.close();
    const fail = all.filter((r) => !r).length;
    console.log(`\n${all.length - fail} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

/**
 * Text coming in, in the app (3.9.0): index.html driven by Playwright with real key presses and mouse clicks, on our own
 * fixtures (tests/incoming/make-fixtures.js). Each case puts a text in the way a user does — Ctrl+V, the Paste and
 * Clear & paste buttons, an opened file — then checks the editor's text, the view, the messages, the reports, and
 * what the message's Undo, the toolbar's Undo, Ctrl+Z and Ctrl+Y give back.
 *   node tests/run-incoming.js                    Chromium, from file:// and from http://localhost (a static server
 *                                                 standing in for GitHub Pages); exit code 1 when a case fails
 *   BROWSER=firefox | msedge | chromium node …    another browser (msedge: Playwright's Edge channel)
 *   ORIGIN=file | http | both                     one origin only (default both)
 *   CHROME=/path/to/chrome node …                 another Chromium than Playwright's own
 * A paste is a real Ctrl+V where the browser lets the test fill the clipboard (Chromium, Edge); in Firefox, which
 * does not, it is the same paste event the browser fires, with the browser's own insertion played when the page does
 * not take it. Only a whole text may switch the view, in either direction; a fragment paste never does.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const ROOT = path.resolve(__dirname, '..');
const fixtures = require('./incoming/make-fixtures.js').build();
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
    const realClipboard = BROWSER !== 'firefox';
    const context = await browser.newContext(Object.assign({ viewport: { width: 1400, height: 900 } },
        realClipboard ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}));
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
    /** Ctrl+V of a clipboard holding plain text (and HTML). */
    const paste = async (plain, html) => {
        if (realClipboard) {
            await page.evaluate(async ([t, h]) => {
                const items = { 'text/plain': new window.Blob([t], { type: 'text/plain' }) };
                if (h) items['text/html'] = new window.Blob([h], { type: 'text/html' });
                await window.navigator.clipboard.write([new window.ClipboardItem(items)]);
            }, [plain, html || '']);
            await page.keyboard.press('Control+V');
        } else {
            await page.evaluate(([t, h]) => {
                const ta = document.querySelector('#editor');
                ta.focus();
                const dt = new window.DataTransfer();
                dt.setData('text/plain', t);
                if (h) dt.setData('text/html', h);
                if (ta.dispatchEvent(new window.ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))) {
                    ta.setRangeText(t.replace(/\r\n?/g, '\n'), ta.selectionStart, ta.selectionEnd, 'end');
                    ta.dispatchEvent(new window.InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
                }
            }, [plain, html || '']);
        }
        await settle(1500);
    };
    const clickMessageUndo = async () => {
        const b = await page.$('#toasts .toast-action');
        if (!b) return false;
        await b.click();
        await settle();
        return true;
    };

    // 1. an escaped deck pasted into an empty editor: repaired, to Slides, two messages, no report
    await start('document', '');
    await paste(fixtures['deck-fa-remark.md']);
    let s = await state();
    check('escaped deck → repaired to its source', s.text === source('deck-fa'), s.text.slice(0, 80));
    check('escaped deck, whole → Slides, no report', s.view === 'slides' && !s.report, s.view + ' report ' + s.report);
    check('escaped deck → two messages, one with Undo', s.toasts.length === 2 && !!(await page.$('#toasts .toast-action')), JSON.stringify(s.toasts));
    // the message's Undo (a real click): the text as it came, in the document view, no report
    check('the message has an Undo button', await clickMessageUndo(), 'none');
    s = await state();
    check('message Undo → document view', s.view === 'document', s.view);
    check('message Undo → the text as it came', s.text === lf(fixtures['deck-fa-remark.md']), s.text.slice(0, 60));
    check('message Undo → no report', !s.report, 'report shown');
    // Ctrl+Y with the focus where the click left it (outside the editor): the repair again, no switch, no report
    await page.keyboard.press('Control+Y');
    await settle();
    s = await state();
    check('Ctrl+Y outside the editor → the repaired text, document view, no report',
        s.text === source('deck-fa') && s.view === 'document' && !s.report, s.view + ' ' + s.focus + ' ' + JSON.stringify(s.text.slice(0, 30)));
    await page.keyboard.press('Control+Z');
    await settle();
    s = await state();
    check('Ctrl+Z outside the editor → the text as it came, no report', s.text === lf(fixtures['deck-fa-remark.md']) && !s.report, s.focus + ' ' + JSON.stringify(s.text.slice(0, 30)));

    // 2. Ctrl+Z alone after the switch: the text as it came, the view stays Slides, no report; a PPTX export's check catches it
    await start('document', '');
    await paste(fixtures['deck-fa-remark.md']);
    await page.keyboard.press('Control+Z');
    await settle();
    s = await state();
    check('Ctrl+Z in the editor after the switch → the text as it came', s.text === lf(fixtures['deck-fa-remark.md']), s.text.slice(0, 60));
    check('… the view stays Slides, no report', s.view === 'slides' && !s.report, s.view + ' report ' + s.report);
    const exportOk = await page.evaluate(() => window.Kelk.slides.exportOk(function () {}));
    s = await state();
    check('… a PPTX export\'s check catches it (its report)', exportOk === false && s.report, 'exportOk ' + exportOk + ' report ' + s.report);
    await closeReport();
    await page.focus('#editor');
    await page.keyboard.press('Control+Y');
    await settle();
    s = await state();
    check('… Ctrl+Y → the repaired text, Slides, no report', s.text === source('deck-fa') && s.view === 'slides' && !s.report, s.view + ' report ' + s.report);

    // 3. the toolbar's Undo after a switch: the text only (its own history), the view stays
    await start('document', '');
    await paste(fixtures['deck-en-remark.md']);
    await page.click('#btn-undo');
    await settle();
    s = await state();
    check('toolbar Undo after the switch → the text as it came, Slides kept, no report',
        s.text === lf(fixtures['deck-en-remark.md']) && s.view === 'slides' && !s.report, s.view + ' ' + s.text.slice(0, 40));
    await page.keyboard.press('Control+Z');
    await settle();
    s = await state();
    check('… then Ctrl+Z with the focus on the toolbar → the empty text', s.text === '', JSON.stringify(s.text.slice(0, 30)) + ' focus ' + s.focus);

    // 4. a clean deck (nothing to repair): the message's Undo brings back the document view, the text unchanged
    await start('document', '');
    await paste(source('deck-en'));
    s = await state();
    check('clean deck → Slides, one message', s.view === 'slides' && s.toasts.length === 1, s.view + ' ' + JSON.stringify(s.toasts));
    await clickMessageUndo();
    s = await state();
    check('… message Undo → document view, text unchanged', s.view === 'document' && s.text === source('deck-en'), s.view);

    // 5. a document, escaped: repaired, stays a document
    await start('document', '');
    await paste(fixtures['doc-en-remark.md']);
    s = await state();
    check('escaped document → repaired, document view', s.text === source('doc-en') && s.view === 'document', s.view + ' ' + s.text.slice(0, 60));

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
    check('a long fragment pasted in Slides → stays in Slides, no report', s.view === 'slides' && !s.report, s.view + ' report ' + s.report);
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
    check('a text with no ## pasted over all of a deck in Slides → document view, with its report', s.view === 'document' && s.report, s.view + ' report ' + s.report);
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

    // 10. the Excel view: a whole deck → Slides; the message's Undo → Excel
    await start('excel', '');
    await paste(source('deck-fa'));
    check('a deck pasted in the Excel view → Slides', (await state()).view === 'slides', (await state()).view);
    await clickMessageUndo();
    check('… message Undo → back to Excel', (await state()).view === 'excel', (await state()).view);

    // 11. an opened file (Windows line ends, escaped): repaired, Slides; the message's Undo → the file as it came, document view
    await start('document', '');
    await page.evaluate(async (t) => { await window.Kelk.importer.fromFiles([new window.File([t], 'deck.md', { type: 'text/markdown' })]); }, fixtures['deck-fa-remark-crlf.md']);
    await settle(1800);
    s = await state();
    check('an escaped .md opened → repaired, Slides', s.text === source('deck-fa') && s.view === 'slides', s.view + ' ' + s.text.slice(0, 40));
    await clickMessageUndo();
    s = await state();
    check('… message Undo → the file as it came, document view', s.text === lf(fixtures['deck-fa-remark-crlf.md']) && s.view === 'document', s.view + ' ' + s.text.slice(0, 40));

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

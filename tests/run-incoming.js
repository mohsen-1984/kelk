/**
 * Text coming in, in the app (3.9.0): index.html headless (Node + Playwright), our own fixtures
 * (tests/incoming/make-fixtures.js). Each case puts a text in the way a user does — Ctrl+V (a paste event: when the
 * page does not take it, the browser's own insertion is played), the Paste button (the clipboard stubbed), an opened
 * file — then checks the editor's text, the view, the message, and what Undo gives back.
 *   node tests/run-incoming.js            exit code 1 when a case fails (CI: the builders check)
 *   CHROME=/path/to/chrome node …         another Chromium than Playwright's own
 * Only a whole text may switch the view, in either direction; a fragment paste never does.
 */
/* global window, document, DataTransfer, ClipboardEvent, File, Kelk -- the functions passed to page.evaluate run in the page */
'use strict';
const path = require('path');
const fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const fixtures = require('./incoming/make-fixtures.js').build();
const source = (n) => fs.readFileSync(path.join(__dirname, 'incoming', 'source', n + '.md'), 'utf8');
const lf = (s) => s.replace(/\r\n?/g, '\n');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await page.waitForFunction(() => window.Kelk && Kelk.editor && Kelk.slides && Kelk.incoming && document.querySelector('#editor'));

    const results = [];
    const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '  — ' + detail)); };
    const settle = () => page.waitForTimeout(700);
    const state = () => page.evaluate(() => ({
        text: Kelk.editor.value(), view: Kelk.slides.view(),
        toasts: Array.from(document.querySelectorAll('#toasts .toast')).map((t) => t.textContent)
    }));
    /** A fresh start: the given view, the given text, no toasts. */
    const start = async (view, text) => {
        await page.evaluate(async ([v, t]) => {
            document.querySelectorAll('#toasts .toast').forEach((x) => x.remove());
            if (Kelk.ui.report.isCustom && Kelk.ui.report.isCustom()) Kelk.ui.report.close(false);
            Kelk.editor.set(t, '');
            await Kelk.slides.setView(v, true);
        }, [view, text || '']);
        await settle();
        await page.evaluate(() => document.querySelectorAll('#toasts .toast').forEach((x) => x.remove()));
    };
    /** Ctrl+V: a paste event at the cursor (all: over all the text); the browser's own insertion when not taken. */
    const paste = async (plain, html, all) => {
        await page.evaluate(([t, h, a]) => {
            const ta = document.querySelector('#editor');
            ta.focus();
            if (a) ta.select(); else ta.setSelectionRange(ta.value.length, ta.value.length);
            const dt = new DataTransfer();
            dt.setData('text/plain', t);
            if (h) dt.setData('text/html', h);
            const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
            if (ta.dispatchEvent(ev)) {
                ta.setRangeText(t.replace(/\r\n?/g, '\n'), ta.selectionStart, ta.selectionEnd, 'end');
                ta.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }, [plain, html || '', !!all]);
        await settle();
    };

    // 1. an escaped deck pasted into an empty document view: repaired, to Slides, a message; Undo goes back step by step
    await start('document', '');
    await paste(fixtures['deck-fa-remark.md']);
    let s = await state();
    check('escaped deck → repaired to its source', s.text === source('deck-fa'), s.text.slice(0, 80));
    check('escaped deck, whole → Slides', s.view === 'slides', s.view);
    check('escaped deck → a message', s.toasts.length >= 1, JSON.stringify(s.toasts));
    await page.evaluate(() => { const b = Array.from(document.querySelectorAll('#toasts .toast-action')).pop(); if (b) b.click(); });
    await settle();
    s = await state();
    check('the view switch\'s Undo → back to the document view, text kept', s.view === 'document' && s.text === source('deck-fa'), s.view);
    await page.evaluate(() => Kelk.editor.undo());
    s = await state();
    check('Undo → the text as it came', s.text === lf(fixtures['deck-fa-remark.md']), s.text.slice(0, 60));

    // 2. a document, escaped: repaired, stays a document
    await start('document', '');
    await paste(fixtures['doc-en-remark.md']);
    s = await state();
    check('escaped document → repaired, document view', s.text === source('doc-en') && s.view === 'document', s.view + ' ' + s.text.slice(0, 60));

    // 3. a fragment pasted into a document never switches (a deck fenced, pasted after existing text)
    await start('document', source('doc-en'));
    await paste(fixtures['deck-en-fenced.md']);
    s = await state();
    check('fenced deck as a fragment → unwrapped, stays in the document view', s.view === 'document' && s.text.endsWith(source('deck-en')), s.view);

    // 4. a fragment pasted into Slides never switches, even when the deck no longer fits the slide format
    await start('slides', source('deck-en'));
    await paste('\n\n' + source('doc-en').repeat(4));
    s = await state();
    check('a long fragment pasted in Slides → stays in Slides', s.view === 'slides', s.view);

    // 5. a whole text plainly not in slide format (no ## heading) pasted over a deck in Slides → the document view
    await start('slides', source('deck-en'));
    await paste(source('doc-en').replace(/^#+ .*$/gm, ''), '', true);
    s = await state();
    check('a whole document pasted over a deck in Slides → document view', s.view === 'document', s.view);

    // 6. a model's copy button: rendered HTML and the Markdown as plain text → the plain text, to Slides
    await start('document', '');
    await paste(source('deck-en'), '<h1>Rain Gardens</h1><p>A short guide for school grounds</p><h2>Why a rain garden</h2><blockquote><p>Every roof</p></blockquote><ul><li><strong>Collect</strong></li><li>Slow</li></ul>');
    s = await state();
    check('plain Markdown beside its rendered HTML → the plain text', s.text === source('deck-en'), s.text.slice(0, 80));
    check('… and to Slides', s.view === 'slides', s.view);

    // 7. texts that must stay as they are
    for (const k of Object.keys(fixtures).filter((n) => /^keep-/.test(n))) {
        await start('document', '');
        await paste(fixtures[k]);
        s = await state();
        check(k + ' → unchanged, document view', s.text === lf(fixtures[k]) && s.view === 'document', s.view + ' ' + JSON.stringify(s.text.slice(0, 60)));
    }

    // 8. the Excel view: a whole deck → Slides; Undo → Excel
    await start('excel', '');
    await paste(source('deck-fa'));
    s = await state();
    check('a deck pasted in the Excel view → Slides', s.view === 'slides', s.view);
    await page.evaluate(() => { const b = Array.from(document.querySelectorAll('#toasts .toast-action')).pop(); if (b) b.click(); });
    await settle();
    s = await state();
    check('… Undo → back to Excel', s.view === 'excel', s.view);

    // 9. an opened file (Windows line ends, escaped): repaired, to Slides; Undo → the file as it came
    await start('document', '');
    await page.evaluate(async (t) => { await Kelk.importer.fromFiles([new File([t], 'deck.md', { type: 'text/markdown' })]); }, fixtures['deck-fa-remark-crlf.md']);
    await page.waitForTimeout(1500);
    s = await state();
    check('an escaped .md opened → repaired', s.text === source('deck-fa'), s.text.slice(0, 60));
    check('… to Slides', s.view === 'slides', s.view);
    await page.evaluate(() => Kelk.editor.undo());
    s = await state();
    check('… Undo → the file as it came', s.text === lf(fixtures['deck-fa-remark-crlf.md']), s.text.slice(0, 60));

    // 10. Clear & paste (the button), the clipboard stubbed: a fenced deck → unwrapped, to Slides
    await start('document', source('doc-en'));
    await page.evaluate((t) => {
        const item = { types: ['text/plain'], getType: async () => new Blob([t], { type: 'text/plain' }) };
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => [item], readText: async () => t } });
    }, fixtures['deck-en-fenced-bare.md']);
    await page.evaluate(() => Kelk.importer.fromClipboardButton({ replace: true }));
    await settle();
    s = await state();
    check('Clear & paste of a fenced deck → unwrapped, Slides', s.text === source('deck-en') && s.view === 'slides', s.view + ' ' + s.text.slice(0, 40));

    // 11. the Paste button into a non-empty document: a fragment, never a switch
    await start('document', source('doc-en'));
    await page.evaluate(() => Kelk.importer.fromClipboardButton({}));
    await settle();
    s = await state();
    check('Paste (not Clear) of a deck into a document → stays a document', s.view === 'document', s.view);

    const fail = results.filter((r) => !r.ok).length;
    console.log(`\n${results.length - fail} passed, ${fail} failed`);
    if (errors.length) console.log('page errors:\n' + errors.join('\n'));
    await browser.close();
    process.exit(fail || errors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

/**
 * The test decks as .pptx files, to open in PowerPoint (lib/docs/SLIDES.md §9): every tests/slides-decks/*.md and the
 * three slides samples, built as the slides suite builds them (tests/slides-suite.html, headless Chromium). CI's
 * builders job uploads them as the artifact slides-files.
 *
 *   node tests/slides-files.js --out DIR [--only text-ltr,text-rtl]
 *     → DIR/<name>.pptx, DIR/slides-sample-<lang>.pptx; the SmartArt decks and the samples also as …-shapes.pptx, with
 *     SmartArt off. Each of these must hold every list item's text (3.14.1): a lost one fails the run.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }

function args() {
    const a = process.argv.slice(2), o = { out: 'slides-files', only: null };
    for (let i = 0; i < a.length; i++) {
        if (a[i] === '--out') o.out = path.resolve(a[++i]);
        else if (a[i] === '--only') o.only = a[++i].split(',').filter(Boolean);
    }
    return o;
}

/**
 * Every list item's text — its label and its detail — in the deck's slides or SmartArt (3.14.1): a layout drawn as
 * shapes, or as SmartArt, loses none. Compared without spaces, as a text box or a graphic breaks lines its own way.
 */
async function lostItems(md, buf) {
    const JSZip = require(path.join(__dirname, '..', 'vendor', fs.readdirSync(path.join(__dirname, '..', 'vendor')).find(function (f) { return /^jszip.*\.js$/.test(f); })));
    const zip = await JSZip.loadAsync(buf);
    let text = '';
    for (const f of Object.keys(zip.files).filter(function (n) { return /^ppt\/(slides\/slide|diagrams\/data)\d+\.xml$/.test(n); })) {
        text += ((await zip.file(f).async('string')).match(/<a:t>[^<]*<\/a:t>/g) || []).map(function (t) { return t.slice(5, -6); }).join('');
    }
    const flat = function (t) { return t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/\s+/g, ''); };
    text = flat(text);
    const body = md.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '\u0001')
        .replace(/<!--[\s\S]*?-->/g, '');
    const lost = [];
    body.split('\n').forEach(function (line) {
        const m = /^\s*(?:[-*+]|\d{1,3}[.)])\s+(.*)$/.exec(line);
        if (!m) return;
        const item = m[1].replace(/^\[[ xX]\]\s*/, '').replace(/^:[a-z0-9-]+:\s*/, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/[*_]/g, '').replace(/\$[^$]*\$/g, '\u0001');
        // a formula or a piece of code is written its own way: the words on each side of it are checked
        item.split(' — ').forEach(function (part) {
            part.split('\u0001').forEach(function (piece) { const p = flat(piece); if (p && text.indexOf(p) < 0) lost.push(piece.trim()); });
        });
    });
    return lost;
}

(async () => {
    const o = args();
    fs.mkdirSync(o.out, { recursive: true });
    const dir = path.join(__dirname, 'slides-decks');
    const decks = fs.readdirSync(dir).filter(function (f) { return /\.md$/.test(f) && f !== 'README.md'; })
        .map(function (f) { return { name: f.replace(/\.md$/, ''), md: fs.readFileSync(path.join(dir, f), 'utf8') }; })
        .filter(function (d) { return !o.only || o.only.indexOf(d.name) >= 0; });
    const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    await page.goto('file://' + path.join(__dirname, 'slides-suite.html'));
    await page.waitForFunction(function () { return typeof window.runCase === 'function' && window.KelkSlideSamples; });
    const samples = await page.evaluate(function () { return Object.keys(window.KelkSlideSamples); });
    // the SmartArt decks and the samples also with SmartArt off, to compare with Kelk's shapes (3.14.0; 3.14.1: all of
    // them, since a layout drawn as shapes lost its items)
    const off = { slides: { smartArt: false } };
    decks.filter(function (d) { return /^smartart-(forms|named)-/.test(d.name); }).forEach(function (d) {
        decks.push({ name: d.name + '-shapes', md: d.md, config: off, items: true });
        d.items = true;
    });
    const all = decks.concat((o.only ? [] : samples).reduce(function (a, l) {
        return a.concat([{ name: 'slides-sample-' + l, sample: l, items: true }, { name: 'slides-sample-' + l + '-shapes', sample: l, config: off, items: true }]);
    }, []));
    let fail = 0;
    for (const d of all) {
        try {
            const r = await page.evaluate(async function (d) {
                await Promise.all([document.fonts.load('400 16px Vazirmatn'), document.fonts.load('700 16px Vazirmatn')]).catch(function () {});
                const md = d.sample ? window.KelkSlideSamples[d.sample].markdown : d.md;
                const res = await window.runCase({ name: d.name, md: md, config: d.config, expect: {} });
                const bytes = new Uint8Array(await res.blob.arrayBuffer());
                let bin = '';
                for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
                return { b64: window.btoa(bin), slides: res.model.slides.length, over: res.over, pp: res.pp, md: md };
            }, d);
            const buf = Buffer.from(r.b64, 'base64');
            fs.writeFileSync(path.join(o.out, d.name + '.pptx'), buf);
            const lost = d.items ? await lostItems(r.md, buf) : [];
            if (lost.length) fail++;
            const note = [].concat(r.over.length ? ['preview overflow on ' + r.over.map(function (i) { return i + 1; }).join(', ')] : [], r.pp,
                lost.length ? ['LOST ' + lost.length + ' list texts: ' + lost.slice(0, 5).join(' | ')] : []);
            console.log(d.name + '.pptx: ' + r.slides + ' slides' + (note.length ? ' — ' + note.join('; ') : ''));
        } catch (e) {
            fail++;
            console.log(d.name + ': ' + (e && e.message || e));
        }
    }
    await browser.close();
    process.exit(fail ? 1 : 0);
})();

/**
 * The test decks as .pptx files, to open in PowerPoint (lib/docs/SLIDES.md §9): every tests/slides-decks/*.md and the
 * three slides samples, built as the slides suite builds them (tests/slides-suite.html, headless Chromium). CI's
 * builders job uploads them as the artifact slides-files.
 *
 *   node tests/slides-files.js --out DIR [--only text-ltr,text-rtl]
 *     → DIR/<name>.pptx, DIR/slides-sample-<lang>.pptx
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
    // the SmartArt forms decks also with SmartArt off, to compare with Kelk's shapes (3.14.0)
    decks.filter(function (d) { return /^smartart-forms-/.test(d.name); }).forEach(function (d) {
        decks.push({ name: d.name + '-shapes', md: d.md, config: { slides: { smartArt: false } } });
    });
    const all = decks.concat((o.only ? [] : samples).map(function (l) { return { name: 'slides-sample-' + l, sample: l }; }));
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
                return { b64: window.btoa(bin), slides: res.model.slides.length, over: res.over, pp: res.pp };
            }, d);
            fs.writeFileSync(path.join(o.out, d.name + '.pptx'), Buffer.from(r.b64, 'base64'));
            const note = [].concat(r.over.length ? ['preview overflow on ' + r.over.map(function (i) { return i + 1; }).join(', ')] : [], r.pp);
            console.log(d.name + '.pptx: ' + r.slides + ' slides' + (note.length ? ' — ' + note.join('; ') : ''));
        } catch (e) {
            fail++;
            console.log(d.name + ': ' + (e && e.message || e));
        }
    }
    await browser.close();
    process.exit(fail ? 1 : 0);
})();

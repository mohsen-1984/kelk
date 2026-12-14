/**
 * Build lib/pptx/smart-art-parts.js (and the gallery names in lib/pptx/pptx-builder.js): the SmartArt layouts Kelk
 * writes (3.14.0, decision record 0015), from the table «Kelk's layouts» in tools/smartart/CATALOG.md and the reference
 * decks beside it, and the style presets of its table «Kelk's styles». Each definition — a layout, a SmartArt Style, a
 * color set — is copied unchanged from the first deck that has it; a layout with its gallery category (the loCatId
 * PowerPoint wrote) and the table's facts: pattern, items, orientation, form, status, prompt line.
 *   node tools/build/build-smartart.js        rewrite the file (npm run check:fresh runs it)
 * It fails on a definition no deck has, a layout definition over 50 KB, or more than 30 layouts.
 */
'use strict';
const fs = require('fs'), path = require('path');
let JSZip;
try { JSZip = require('jszip'); } catch (e) { JSZip = require(path.join(__dirname, '..', '..', 'vendor', 'jszip.min_3.10.2.js')); }

const root = path.join(__dirname, '..', '..'), dir = path.join(root, 'tools', 'smartart');
const out = path.join(root, 'lib', 'pptx', 'smart-art-parts.js');
const URN = 'urn:microsoft.com/office/officeart/', MAX_BYTES = 50 * 1024, MAX_LAYOUTS = 30;

/** The style presets of the catalog's «Kelk's styles» table: { key, name, qs, cs } (full ids). */
function styles() {
    const md = fs.readFileSync(path.join(dir, 'CATALOG.md'), 'utf8');
    const at = md.indexOf('## Kelk\'s styles'), end = md.indexOf('\n## ', at + 5);
    return md.slice(at, end).split('\n').filter(function (l) { return /^\| [^-|]/.test(l) && !/^\| Preset \|/.test(l); }).map(function (l) {
        const c = l.split('|').slice(1, -1).map(function (x) { return x.trim(); });
        return { key: c[0], name: c[1], qs: URN + '2005/8/' + /`([^`]+)`/.exec(c[2])[1], cs: URN + '2005/8/' + /`([^`]+)`/.exec(c[3])[1] };
    });
}
/** The rows of the catalog's «Kelk's layouts» table. */
function rows() {
    const md = fs.readFileSync(path.join(dir, 'CATALOG.md'), 'utf8');
    const at = md.indexOf('## Kelk\'s layouts'), end = md.indexOf('\n## ', at + 5);
    const lines = md.slice(at, end).split('\n').filter(function (l) { return /^\| [^-|]/.test(l) && !/^\| Layout \|/.test(l); });
    return lines.map(function (l) {
        const c = l.split('|').slice(1, -1).map(function (s) { return s.trim(); });
        const items = /^(1 \+ )?(\d+)(?:–(\d+))?$/.exec(c[3]);
        if (!items) throw new Error('CATALOG.md: items «' + c[3] + '» of ' + c[0]);
        return {
            name: c[0], id: URN + c[1].replace(/`/g, ''), pattern: c[2], center: !!items[1], min: +items[2], max: +(items[3] || items[2]),
            orient: c[4], form: c[5], status: c[6].split(/,\s*/)[0], collides: /collides/.test(c[6]), prompt: c[7]
        };
    });
}

(async function () {
    const want = rows();
    if (want.length > MAX_LAYOUTS) throw new Error('CATALOG.md: ' + want.length + ' layouts, at most ' + MAX_LAYOUTS);
    const found = {};
    const decks = fs.readdirSync(dir).filter(function (f) { return /\.pptx$/.test(f); }).sort();
    for (const f of decks) {
        const zip = await JSZip.loadAsync(fs.readFileSync(path.join(dir, f)));
        const names = Object.keys(zip.files).filter(function (n) { return /^ppt\/diagrams\/(layout|colors|quickStyle)\d+\.xml$/.test(n); });
        for (const n of names) {
            const xml = await zip.file(n).async('string');
            const id = (/uniqueId="([^"]+)"/.exec(xml) || [])[1];
            if (!id || found[id]) continue;
            const data = /layout\d/.test(n) ? zip.file(n.replace('layout', 'data')) : null;
            const cat = data ? (/loCatId="([^"]*)"/.exec(await data.async('string')) || [])[1] : '';
            found[id] = { xml: xml, cat: cat || '', deck: f };
        }
    }
    const defs = want.map(function (r) {
        const d = found[r.id];
        if (!d) throw new Error('no reference deck has ' + r.name + ' (' + r.id + ')');
        const bytes = Buffer.byteLength(d.xml);
        if (bytes > MAX_BYTES) throw new Error(r.name + ': definition ' + bytes + ' bytes, over 50 KB');
        return Object.assign({}, r, { cat: d.cat, deck: d.deck, xml: d.xml });
    });
    const q = function (v) { return JSON.stringify(v); };
    const presets = styles();
    const defOf = function (id) { if (!found[id]) throw new Error('no reference deck has ' + id); return found[id].xml; };
    const sty = {}, col = {};
    presets.forEach(function (p) { sty[p.qs] = defOf(p.qs); col[p.cs] = defOf(p.cs); });
    const obj = function (m) { return '{\n' + Object.keys(m).map(function (k) { return '        ' + q(k) + ': ' + q(m[k]); }).join(',\n') + '\n    }'; };
    const body = defs.map(function (d) {
        return '        { name: ' + q(d.name) + ', id: ' + q(d.id) + ', cat: ' + q(d.cat) + ', pattern: ' + q(d.pattern) + ', center: ' + d.center +
            ', min: ' + d.min + ', max: ' + d.max + ', orient: ' + q(d.orient) + ', form: ' + q(d.form) + ', status: ' + q(d.status) +
            ', collides: ' + d.collides + ',\n          prompt: ' + q(d.prompt) + ',\n          xml: ' + q(d.xml) + ' }';
    }).join(',\n');
    const src = '/**\n * SmartArtParts — the SmartArt layouts Kelk writes and its style presets (3.14.0): each Office definition copied\n' +
        ' * unchanged from the reference decks in tools/smartart/, with the facts of the catalog\'s tables «Kelk\'s layouts» and\n' +
        ' * «Kelk\'s styles». Generated by tools/build/build-smartart.js: never edit by hand. The definitions are Microsoft\'s\n' +
        ' * (see THIRD-PARTY-NOTICES.md).\n */\n' +
        '(function (global) {\n    \'use strict\';\n    const LAYOUTS = [\n' + body + '\n    ];\n' +
        '    /** The style presets (Settings → Slides → SmartArt style): a SmartArt Style and a color set each; the first is the default. */\n' +
        '    const PRESETS = ' + JSON.stringify(presets) + ';\n' +
        '    const STYLES = ' + obj(sty) + ';\n    const COLORS = ' + obj(col) + ';\n' +
        '    /** A layout by its gallery name (any case, spaces as written) or its id. */\n' +
        '    const byName = {};\n' +
        '    LAYOUTS.forEach(function (d) { byName[d.name.toLowerCase()] = d; byName[d.id] = d; });\n' +
        '    const SmartArtParts = { LAYOUTS: LAYOUTS, PRESETS: PRESETS, STYLES: STYLES, COLORS: COLORS,\n' +
        '        get: function (k) { return byName[String(k || \'\').trim().replace(/\\s+/g, \' \').toLowerCase()] || byName[k] || null; },\n' +
        '        preset: function (k) { return PRESETS.find(function (p) { return p.key === k; }) || PRESETS[0]; } };\n' +
        '    if (typeof module !== \'undefined\' && module.exports) module.exports = SmartArtParts;\n' +
        '    else global.SmartArtParts = SmartArtParts;\n' +
        '})(typeof window !== \'undefined\' ? window : this);\n';
    const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
    if (old !== src) fs.writeFileSync(out, src);
    const kb = Math.round(Buffer.byteLength(src) / 1024);
    console.log('smart-art-parts.js: ' + defs.length + ' layouts, ' + presets.length + ' style presets, ' + kb + ' KB' + (old !== src ? ' (written)' : ' (unchanged)'));
})().catch(function (e) { console.error(e.message); process.exit(1); });

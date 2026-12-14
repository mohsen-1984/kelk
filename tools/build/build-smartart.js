/**
 * Build lib/pptx/smart-art-parts.js (and the gallery names in lib/pptx/pptx-builder.js): the SmartArt layouts Kelk
 * writes (3.14.0, decision record 0015), from the table «Kelk's layouts» in tools/smartart/CATALOG.md and the reference
 * decks beside it, and the style presets of its table «Kelk's styles». Each definition — a layout, a SmartArt Style, a
 * color set — is copied unchanged from the first deck that has it; a layout with its gallery category (the loCatId
 * PowerPoint wrote) and the table's facts: pattern, items, orientation, form, status, prompt line; and its text boxes,
 * measured in the deck PowerPoint drew it in (box).
 *   node tools/build/build-smartart.js        rewrite the file (npm run check:fresh runs it)
 * It fails on a definition no deck has, a layout definition over 50 KB, a layout no deck draws, or more than 30 layouts.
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

/**
 * The text boxes PowerPoint drew for a layout in a reference deck (its drawing part, 3.14.0): for each depth of the data
 * (0 the items, 1 their details, …) the smallest box showing it, as parts of the graphic's frame, and whether that box
 * also shows the next depth (a combined box). Taken from the deck's diagram with the most depths, then the most items.
 * The builder scales them to the slide's box and the number of items, to size the text (lib/docs/SLIDES.md).
 */
async function geometry(zip, slide, rels, out) {
    const tgt = function (t) { const m = new RegExp('<Relationship [^>]*Type="[^"]*/' + t + '"[^>]*>').exec(rels); return m && /Target="\.\.\/diagrams\/([^"]+)"/.exec(m[0])[1]; };
    const lo = tgt('diagramLayout'), da = tgt('diagramData'), dr = tgt('diagramDrawing');
    if (!lo || !da || !dr || !zip.file('ppt/diagrams/' + dr)) return;
    const id = /uniqueId="([^"]+)"/.exec(await zip.file('ppt/diagrams/' + lo).async('string'))[1];
    const sx = await zip.file(slide).async('string'), fr = /<p:graphicFrame>[\s\S]*?<a:ext cx="(\d+)" cy="(\d+)"/.exec(sx);
    const dx = await zip.file('ppt/diagrams/' + da).async('string'), wx = await zip.file('ppt/diagrams/' + dr).async('string');
    const type = {}, par = {}, shows = {};
    for (const m of dx.matchAll(/<dgm:pt modelId="([^"]+)"([^>]*)>/g)) type[m[1]] = (/ type="([^"]+)"/.exec(m[2]) || [0, 'node'])[1];
    for (const m of dx.matchAll(/<dgm:cxn [^>]*>/g)) {
        const a = function (k) { return (new RegExp(' ' + k + '="([^"]+)"').exec(m[0]) || [])[1]; }, t = a('type');
        if (!t || t === 'parOf') par[a('destId')] = a('srcId');
        else if (t === 'presOf') (shows[a('destId')] = shows[a('destId')] || []).push(a('srcId'));
    }
    const depth = function (i) { let d = -1; while (i && type[i] && type[i] !== 'doc') { d++; i = par[i]; } return d; };
    const nodes = Object.keys(type).filter(function (k) { return type[k] === 'node' || type[k] === 'asst'; });
    const per = {};
    nodes.forEach(function (k) { const d = depth(k); per[d] = (per[d] || 0) + 1; });
    const W = +fr[1], H = +fr[2], roles = {};
    for (const m of wx.matchAll(/<dsp:sp modelId="([^"]+)">([\s\S]*?)<\/dsp:sp>/g)) {
        const ds = (shows[m[1]] || []).filter(function (k) { return type[k] === 'node' || type[k] === 'asst'; }).map(depth);
        if (!ds.length || !/<dsp:txBody>/.test(m[2])) continue;
        // the text's own box (txXfrm, as the text runs), else the shape's, its sides swapped when it is turned a quarter
        const own = /<dsp:txXfrm[^>]*><a:off [^>]*\/><a:ext cx="(\d+)" cy="(\d+)"/.exec(m[2]);
        const tx = own ? [0, 0, 0].concat(own.slice(1)) : /<a:xfrm( rot="(-?\d+)")?[^>]*><a:off [^>]*\/><a:ext cx="(\d+)" cy="(\d+)"/.exec(m[2]);
        const turned = !own && Math.round(Math.abs(+(tx[2] || 0)) / 5400000) % 2 === 1;
        const d = Math.min.apply(null, ds), w = +tx[turned ? 4 : 3] / W, h = +tx[turned ? 3 : 4] / H, r = roles[d];
        const comb = Math.max.apply(null, ds) > d;                      // a box that also shows deeper points
        if (!r || w * h < r.w * r.h) roles[d] = { w: +w.toFixed(4), h: +h.toFixed(4), comb: comb || (r ? r.comb : false) };
        else if (comb) r.comb = true;
    }
    // a picture layout's picture slot: its width over its height, as drawn (an icon is drawn at that shape, 3.14.0)
    const lx = await zip.file('ppt/diagrams/' + lo).async('string'), slots = {}, presName = {};
    for (const m of lx.matchAll(/<dgm:layoutNode name="([^"]+)"[^>]*>(?:(?!<dgm:layoutNode)[\s\S])*?<dgm:shape [^>]*blipPhldr="1"/g)) slots[m[1]] = true;
    for (const m of dx.matchAll(/<dgm:pt modelId="([^"]+)" type="pres"[^>]*>\s*<dgm:prSet [^>]*presName="([^"]+)"/g)) presName[m[1]] = m[2];
    let pic = null;
    for (const m of wx.matchAll(/<dsp:sp modelId="([^"]+)">([\s\S]*?)<\/dsp:sp>/g)) {
        if (!slots[presName[m[1]]]) continue;
        const e = /<a:xfrm[^>]*><a:off [^>]*\/><a:ext cx="(\d+)" cy="(\d+)"/.exec(m[2]), rot = /<a:xfrm rot="(-?\d+)"/.exec(m[2]);
        if (e) { const turned = rot && Math.round(Math.abs(+rot[1]) / 5400000) % 2 === 1; pic = +(turned ? e[2] / e[1] : e[1] / e[2]).toFixed(3); break; }
    }
    const levels = Object.keys(per).length, items = per[0] || 0, score = levels * 1000 + items;
    if (out[id] && out[id].score >= score) return;
    out[id] = { score: score, W: +(W / 914400).toFixed(3), H: +(H / 914400).toFixed(3), per: per, roles: roles, pic: pic };
}

/**
 * Whether a layout's shapes stretch with the frame on each side alone (true) or keep their proportions: no constraint ties
 * a shape's height to its width or the reverse, no composite has a fixed aspect ratio (ar), no cycle places them.
 */
function free(xml) {
    return !/type="h"[^>]*refType="w"|type="w"[^>]*refType="h"|<dgm:param type="ar"|<dgm:alg type="cycle"/.test(xml);
}

(async function () {
    const want = rows();
    if (want.length > MAX_LAYOUTS) throw new Error('CATALOG.md: ' + want.length + ' layouts, at most ' + MAX_LAYOUTS);
    const found = {}, geo = {};
    const decks = fs.readdirSync(dir).filter(function (f) { return /\.pptx$/.test(f); }).sort();
    for (const f of decks) {
        const zip = await JSZip.loadAsync(fs.readFileSync(path.join(dir, f)));
        for (const sl of Object.keys(zip.files).filter(function (n) { return /^ppt\/slides\/slide\d+\.xml$/.test(n); })) {
            const rf = zip.file(sl.replace('slides/', 'slides/_rels/') + '.rels');
            if (rf) await geometry(zip, sl, await rf.async('string'), geo);
        }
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
        const g = geo[r.id];
        if (!g) throw new Error('no reference deck has a drawing of ' + r.name);
        // the details in the item's own box when the deck's sample has none and the definition shows them there
        if (/^(L2\+?|N)$/.test(r.pattern) && g.roles[0] && !g.roles[1] && /<dgm:presOf axis="[^"]*desOrSelf"/.test(d.xml)) g.roles[0].comb = true;
        return Object.assign({}, r, { cat: d.cat, deck: d.deck, xml: d.xml, box: Object.assign({ W: g.W, H: g.H, per: g.per, roles: g.roles, free: free(d.xml) }, g.pic ? { pic: g.pic } : {}) });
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
            ', collides: ' + d.collides + ',\n          box: ' + q(d.box) + ',\n          prompt: ' + q(d.prompt) + ',\n          xml: ' + q(d.xml) + ' }';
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

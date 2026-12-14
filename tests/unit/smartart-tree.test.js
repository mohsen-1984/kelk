'use strict';
// The SmartArt presentation tree (lib/pptx/smart-art-tree.js, 3.14.0): for each layout Kelk writes, the tree generated
// from its definition is the tree PowerPoint itself wrote in the reference decks (tools/smartart/*.pptx) — the same
// presentation points (name, the data point they stand for, style label, index and count, variables) and the same
// presOf / presParOf connections. Also the catalog's layouts in lib/pptx/smart-art-parts.js and the gallery's patterns.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
let JSZip;
try { JSZip = require('jszip'); } catch (e) { JSZip = require('../../vendor/jszip.min_3.10.2.js'); }

const ROOT = path.join(__dirname, '..', '..');
const Tree = require(path.join(ROOT, 'lib', 'pptx', 'smart-art-tree.js'));
const Defs = require(path.join(ROOT, 'lib', 'pptx', 'smart-art-parts.js'));
const SmartArt = require(path.join(ROOT, 'lib', 'pptx', 'smart-art.js'));

const attrs = function (s) { const a = {}; s.replace(/([\w:]+)="([^"]*)"/g, function (m, k, v) { a[k] = v; return m; }); return a; };

/** A data part's points and connections. */
function load(xml) {
    const pts = {}, order = [], cx = [];
    const re = /<dgm:pt ([^>]*?)(\/>|>([\s\S]*?)<\/dgm:pt>)/g;
    let m;
    while ((m = re.exec(xml))) {
        const a = attrs(m[1]), body = m[3] || '', p = { id: a.modelId, type: a.type || 'node' };
        if (p.type === 'pres') {
            const pa = attrs(/<dgm:prSet ([^>]*?)\/?>/.exec(body)[1]);
            const v = /<dgm:presLayoutVars>([\s\S]*?)<\/dgm:presLayoutVars>/.exec(body);
            Object.assign(p, { assoc: pa.presAssocID, name: pa.presName, lbl: pa.presStyleLbl || null, idx: pa.presStyleIdx, cnt: pa.presStyleCnt, vars: v ? v[1] : '' });
        }
        pts[p.id] = p; order.push(p);
    }
    xml.replace(/<dgm:cxn ([^>]*?)\/>/g, function (s, a) { cx.push(attrs(a)); return s; });
    return { pts: pts, order: order, cx: cx };
}
/** The data as SmartArtTree takes it: doc → nodes with their transitions, in order. */
function semantic(D) {
    const doc = D.order.find(function (p) { return p.type === 'doc'; });
    const par = D.cx.filter(function (c) { return !c.type || c.type === 'parOf'; });
    const kids = function (id) { return par.filter(function (c) { return c.srcId === id; }).sort(function (a, b) { return a.srcOrd - b.srcOrd; }); };
    const mk = function (c) { return { id: c.destId, type: D.pts[c.destId].type, pt: c.parTransId, st: c.sibTransId, kids: kids(c.destId).map(mk) }; };
    return { doc: doc.id, roots: kids(doc.id).map(mk) };
}
/** A tree as text, its ids replaced by their place in the data (so two trees with other ids compare). */
function canon(pres, cxns, model) {
    const K = {};
    K[model.doc] = 'D';
    (function walk(ns, pre) { ns.forEach(function (n, i) { const p = pre + i; K[n.id] = 'n' + p; K[n.pt] = 'n' + p + '~p'; K[n.st] = 'n' + p + '~s'; walk(n.kids, p + '.'); }); })(model.roots, '');
    const by = {}, kids = {}, child = new Set(), at = {}, lines = [];
    pres.forEach(function (p) { by[p.id] = p; });
    cxns.filter(function (c) { return c.type === 'presParOf'; }).forEach(function (c) { (kids[c.src] = kids[c.src] || []).push(c); child.add(c.dest); });
    const rec = function (p, path, d) {
        at[p.id] = path;
        lines.push('  '.repeat(d) + [p.name, K[p.assoc] || '?', p.lbl || '', p.lbl ? p.idx : '', p.cnt, (p.vars || '').replace(/\s+/g, '')].join('|'));
        (kids[p.id] || []).sort(function (a, b) { return a.srcOrd - b.srcOrd; }).forEach(function (c, i) { rec(by[c.dest], path + '/' + i, d + 1); });
    };
    pres.filter(function (p) { return !child.has(p.id); }).forEach(function (r, i) { rec(r, 'R' + i, 0); });
    const of = cxns.filter(function (c) { return c.type === 'presOf'; }).map(function (c) { return (K[c.src] || '?') + '>' + at[c.dest] + ':' + c.srcOrd + ':' + c.destOrd; }).sort();
    return lines.join('\n') + '\n--\n' + of.join('\n');
}

let refs = null;
/** Every reference deck's graphics: { id → [{ layout, data }] }. */
async function references() {
    if (refs) return refs;
    refs = {};
    const dir = path.join(ROOT, 'tools', 'smartart');
    for (const f of fs.readdirSync(dir).filter(function (n) { return /\.pptx$/.test(n); })) {
        const zip = await JSZip.loadAsync(fs.readFileSync(path.join(dir, f)));
        for (const n of Object.keys(zip.files).filter(function (k) { return /^ppt\/diagrams\/data\d+\.xml$/.test(k); })) {
            const lo = zip.file(n.replace('data', 'layout'));
            if (!lo) continue;
            const layout = await lo.async('string'), id = /uniqueId="([^"]+)"/.exec(layout)[1];
            (refs[id] = refs[id] || []).push({ layout: layout, data: await zip.file(n).async('string') });
        }
    }
    return refs;
}

test('the catalog\'s layouts: at most 30, definitions under 50 KB, unchanged from the reference decks', async function () {
    const R = await references();
    assert.ok(Defs.LAYOUTS.length <= 30, Defs.LAYOUTS.length + ' layouts');
    Defs.LAYOUTS.forEach(function (d) {
        assert.ok(Buffer.byteLength(d.xml) <= 50 * 1024, d.name + ' is ' + Buffer.byteLength(d.xml) + ' bytes');
        assert.ok((R[d.id] || []).some(function (r) { return r.layout === d.xml; }), d.name + ': the definition is a reference deck\'s, unchanged');
    });
});

test('every layout Kelk writes gets the presentation tree PowerPoint wrote for it', async function () {
    const R = await references();
    for (const d of Defs.LAYOUTS) {
        const r = R[d.id][0], D = load(r.data), model = semantic(D);
        const want = canon(D.order.filter(function (p) { return p.type === 'pres'; }),
            D.cx.filter(function (c) { return c.type === 'presOf' || c.type === 'presParOf'; })
                .map(function (c) { return { type: c.type, src: c.srcId, dest: c.destId, srcOrd: +c.srcOrd, destOrd: +c.destOrd }; }), model);
        let k = 0;
        const got = Tree.build(d.xml, model, { id: function () { return 'G' + (k++); }, rtl: false });
        assert.equal(canon(got.pres, got.cxns, model), want, d.name);
    }
});

test('a right-to-left graphic gets its dir variables reversed', function () {
    const d = Defs.get('Basic Block List');
    let k = 0;
    const t = Tree.build(d.xml, { doc: 'D', roots: [{ id: 'a', pt: 'ap', st: 'as', kids: [] }] }, { id: function () { return 'G' + (k++); }, rtl: true });
    assert.match(t.pres[0].vars, /<dgm:dir val="rev"\/>/);
});

test('a named layout takes content of its pattern and number of items, else the form stays', function () {
    const it = function (t, o) { return Object.assign({ runs: [{ t: t }] }, o || {}); };
    const lead = function (t, d) { return { lead: [{ t: t }], detail: [{ t: d }], runs: [{ t: t }] }; };
    const list = function (items) { return { type: 'list', items: items }; };
    assert.equal(SmartArt.gallery('No Such Layout', list([it('a')]), {}).why, 'unknown');
    // L1: items only
    assert.ok(SmartArt.gallery('basic pyramid', list([it('a'), it('b'), it('c')]), {}).nodes);
    assert.equal(SmartArt.gallery('Basic Pyramid', list([lead('a', 'x'), lead('b', 'y')]), {}).why, 'content');
    // L2+: a detail becomes the item's first sub-item
    const g = SmartArt.gallery('Vertical Block List', list([lead('a', 'x'), lead('b', 'y')]), {});
    assert.equal(g.nodes[0].kids[0].runs[0].t, 'x');
    // count: Basic Matrix takes exactly four
    assert.equal(SmartArt.gallery('Basic Matrix', list([it('a'), it('b'), it('c')]), {}).why, 'count');
    // C: one item and its items
    const c = SmartArt.gallery('Basic Radial', list([it('hub', { children: list([it('a'), it('b'), it('c')]) })]), {});
    assert.equal(c.nodes.length, 1);
    assert.equal(c.nodes[0].kids.length, 3);
    // P: an icon on every item
    assert.equal(SmartArt.gallery('Icon Circle Label List', list([it('a'), it('b')]), {}).why, 'content');
    assert.ok(SmartArt.gallery('Icon Circle Label List', list([it('a', { icon: { name: 'star' } }), it('b', { icon: { name: 'star' } })]), {}).nodes);
    // a title in the sibling transition (Name and Title), numbers there (Numbered Dots)
    assert.equal(SmartArt.gallery('Name and Title Organization Chart', list([lead('Ana', 'CEO'), lead('Ben', 'CTO')]), {}).nodes[0].trans.runs[0].t, 'CEO');
    assert.equal(SmartArt.gallery('Numbered Dots Horizontal', list([lead('a', 'x'), lead('b', 'y'), lead('c', 'z')]), {}).nodes[2].trans.runs[0].t, '3');
});

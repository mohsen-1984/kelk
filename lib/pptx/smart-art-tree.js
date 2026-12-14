/**
 * SmartArtTree — the presentation tree of a SmartArt graphic, generated from its layout's definition (3.14.0, decision
 * record 0015). PowerPoint stores, beside a graphic's data (its nodes and transitions), the points it lays the shapes out
 * by: one «pres» point for each layout node the definition makes for the data, joined by presParOf connections, and
 * presOf connections saying which data point's text each shows. A deck must carry them; written by hand, every layout
 * needs its own code. This module reads the definition instead: its layoutNode, forEach, choose/if/else and presOf
 * elements, run over the data as ECMA-376 Part 1 §21.4 describes. tests/unit/smartart-tree.test.js checks it against the
 * trees PowerPoint itself wrote in tools/smartart/.
 *
 *   SmartArtTree.build(def, model, opts) → { pres: [pt], cxns: [cxn] }
 *     def    a layout definition (layoutN.xml's text)
 *     model  { doc: id, roots: [node] }, node = { id, type: 'node'|'asst', pt: parTrans id, st: sibTrans id, kids: [node] }
 *     opts   { id(): a new model id, rtl: the graphic runs right to left (its dir variables are «rev»), vars(node, name) →
 *              a variable the data sets for a node (such as hierBranch), or undefined }
 *   pt   = { id, assoc, name, lbl, idx, cnt, vars, blip, drawn }   (vars: the presLayoutVars' inner XML, or ''; blip: a
 *          picture's place; drawn: it draws a visible shape)
 *   cxn  = { type: 'presOf'|'presParOf', src, dest, srcOrd, destOrd }
 */
(function (global) {
    'use strict';

    /** A small XML reader for definitions: elements with their attributes, children and their place in the text. */
    function parse(xml) {
        const root = { tag: '#root', attrs: {}, kids: [] }, stack = [root];
        const re = /<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|<\?[\s\S]*?\?>|<!--[\s\S]*?-->/g;
        let m;
        while ((m = re.exec(xml))) {
            if (!m[2]) continue;
            const tag = m[2].replace(/^[\w.-]+:/, '');
            if (m[1]) {
                const el = stack.pop();
                el.end = m.index;
                continue;
            }
            const attrs = {};
            m[3].replace(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, function (a, k, v1, v2) { attrs[k.replace(/^[\w.-]+:(?=.)/, function (p) { return p === 'xmlns:' ? p : ''; })] = v1 != null ? v1 : v2; return a; });
            const el = { tag: tag, attrs: attrs, kids: [], start: m.index + m[0].length, end: m.index + m[0].length };
            stack[stack.length - 1].kids.push(el);
            if (!m[4]) stack.push(el);
        }
        return root;
    }
    const inner = function (xml, el) { return xml.slice(el.start, el.end); };
    const list = function (v, d) { return v == null || v === '' ? [d] : String(v).trim().split(/\s+/); };

    /** Variables a layout node sets, with the values they take when none is given. */
    const VAR_DEFAULT = { dir: 'norm', hierBranch: 'std', orgChart: 'false', bulletEnabled: 'false', chMax: '-1', chPref: '-1', animLvl: 'none', animOne: 'one', resizeHandles: 'rel' };

    /** A layout node's first element of a kind, looking into its choose branches but not into nested layout nodes. */
    const own = function (el, tag) {
        for (const k of el.kids) {
            if (k.tag === tag) return k;
            if (k.tag === 'choose' || k.tag === 'if' || k.tag === 'else') { const a = own(k, tag); if (a) return a; }
        }
        return null;
    };
    const algOf = function (el) { return own(el, 'alg'); };
    /**
     * The style label PowerPoint gives a layout node that names none and has a shape to draw: by the point it shows —
     * node1… by depth, asst1…, sibTrans2D1 or 1D1, parChTrans1D2… — 1D for a 1D connector. No shape, no label.
     */
    function defaultLbl(el, q) {
        const shape = own(el, 'shape'), alg = algOf(el);
        if (!(shape ? shape.attrs.type : alg && alg.attrs.type === 'tx')) return null;
        const dimEl = alg && alg.kids.find(function (k) { return k.tag === 'param' && k.attrs.type === 'dim'; });
        const dim = dimEl && dimEl.attrs.val === '1D' ? '1D' : '2D';
        if (q.type === 'sibTrans') return 'sibTrans' + dim + '1';
        if (q.type === 'parTrans') return 'parChTrans' + dim + q.owner.depth;
        if (q.type === 'asst') return 'asst' + Math.max(1, q.depth - 1);
        return 'node' + Math.max(1, q.depth);
    }

    function build(def, model, opts) {
        opts = opts || {};
        const doc = parse(def), pres = [], cxns = [];
        const layoutDef = doc.kids.find(function (e) { return e.tag === 'layoutDef'; });
        const named = {};
        (function index(el) { if (el.tag === 'forEach' && el.attrs.name) named[el.attrs.name] = el; el.kids.forEach(index); })(layoutDef);

        // the data as points: doc → nodes, each with its transitions, in order
        const P = { id: model.doc, type: 'doc', kids: [], parent: null, depth: 0 };
        const add = function (n, parent) {
            const p = { id: n.id, type: n.type === 'asst' ? 'asst' : 'node', kids: [], parent: parent, depth: parent.depth + 1, src: n };
            p.pt = { id: n.pt, type: 'parTrans', owner: p, parent: parent };
            p.st = { id: n.st, type: 'sibTrans', owner: p, parent: parent };
            parent.kids.push(p);
            (n.kids || []).forEach(function (k) { add(k, p); });
        };
        model.roots.forEach(function (n) { add(n, P); });

        // the sequence of a point's children: each child's parent transition, the child, its sibling transition
        const seq = function (p) { const out = []; p.kids.forEach(function (k) { out.push(k.pt, k, k.st); }); return out; };
        const des = function (p) { const out = []; p.kids.forEach(function (k) { out.push(k.pt, k, k.st); des(k).forEach(function (d) { out.push(d); }); }); return out; };
        const nodeOf = function (q) { return q.owner || q; };
        const axis = function (p, a) {
            switch (a) {
                case 'self': return [p];
                case 'ch': return p.type === 'doc' || p.type === 'node' || p.type === 'asst' ? seq(p) : [];
                case 'des': return p.kids ? des(p) : [];
                case 'desOrSelf': return [p].concat(p.kids ? des(p) : []);
                case 'par': return p.parent ? [p.parent] : [];
                case 'ancst': { const out = []; let q = p.parent; while (q) { out.push(q); q = q.parent; } return out; }
                case 'ancstOrSelf': { const out = [p]; let q = p.parent; while (q) { out.push(q); q = q.parent; } return out; }
                case 'root': return [P];
                case 'followSib': case 'precedSib': {
                    if (!p.parent) return [];
                    const s = seq(p.parent), at = s.indexOf(p);
                    return a === 'followSib' ? s.slice(at + 1) : s.slice(0, at);        // both in document order (st="-1": the nearest before)
                }
                default: return [];
            }
        };
        const isType = function (q, t) {
            switch (t) {
                case 'all': return true;
                case 'node': return q.type === 'node' || q.type === 'asst';
                case 'norm': case 'nonAsst': return q.type === 'node';
                case 'nonNorm': case 'asst': return q.type === 'asst';
                default: return q.type === t;
            }
        };
        /** The points an element selects from p: its axis, ptType, st, cnt and step, one step of the path per list item. */
        const select = function (p, at, hideLast) {
            const axes = list(at.axis, 'none'), types = list(at.ptType, 'all'), sts = list(at.st, '1'), cnts = list(at.cnt, '0'), steps = list(at.step, '1');
            let cur = [p];
            for (let s = 0; s < axes.length; s++) {
                const out = [];
                cur.forEach(function (c) {
                    let got = axis(c, axes[s]).filter(function (q) { return isType(q, types[s] || types[types.length - 1]); });
                    if (hideLast && got.length) {
                        got = got.filter(function (q) { return !(q.type === 'sibTrans' && q.owner.parent.kids[q.owner.parent.kids.length - 1] === q.owner); });
                    }
                    const st = +(sts[s] || sts[sts.length - 1]), cnt = +(cnts[s] || cnts[cnts.length - 1]), step = +(steps[s] || steps[steps.length - 1]) || 1;
                    const from = st > 0 ? st - 1 : Math.max(0, got.length + st);
                    const picked = [];
                    for (let i = from; step > 0 ? i < got.length : i >= 0; i += step) { picked.push(got[i]); if (cnt && picked.length >= cnt) break; }
                    picked.forEach(function (q) { if (out.indexOf(q) < 0) out.push(q); });
                });
                cur = out;
            }
            return cur;
        };

        const varOf = function (ctx, name) {
            for (let c = ctx; c; c = c.up) if (c.vars && Object.prototype.hasOwnProperty.call(c.vars, name)) return c.vars[name];
            return VAR_DEFAULT[name];
        };
        const test = function (el, ctx) {
            const a = el.attrs, f = a.func, op = a.op || 'equ';
            let v;
            if (f === 'var') v = varOf(ctx, a.arg);
            else if (f === 'cnt') v = select(ctx.point, a).length;
            else if (f === 'depth') v = ctx.point.depth;
            else if (f === 'maxDepth') {
                const sel = select(ctx.point, a);
                v = 0;
                const down = function (q, d) { v = Math.max(v, d); (q.kids || []).forEach(function (k) { down(k, d + 1); }); };
                sel.forEach(function (q) { if (q.kids) down(q, 1); });
            } else if (f === 'pos' || f === 'revPos' || f === 'posEven' || f === 'posOdd') {
                const q = ctx.point, sib = q.parent ? q.parent.kids : [q], i = sib.indexOf(nodeOf(q));
                const pos = f === 'revPos' ? sib.length - i : i + 1;
                v = f === 'posEven' ? (pos % 2 === 0 ? 1 : 0) : f === 'posOdd' ? (pos % 2 === 1 ? 1 : 0) : pos;
            }
            let want = a.val === 'true' ? '1' : a.val === 'false' ? '0' : a.val;
            if (v === 'true') v = 1; else if (v === 'false') v = 0;
            const num = function (s) { return s !== '' && s != null && !isNaN(+s); };
            if (num(v) && num(want)) { v = +v; want = +want; } else { v = String(v); want = String(want); }
            switch (op) {
                case 'equ': return v === want;
                case 'neq': return v !== want;
                case 'gt': return v > want;
                case 'lt': return v < want;
                case 'gte': return v >= want;
                case 'lte': return v <= want;
                default: return false;
            }
        };

        const presOfCount = {};
        const link = function (type, src, dest, srcOrd, destOrd) { cxns.push({ type: type, src: src, dest: dest, srcOrd: srcOrd, destOrd: destOrd || 0 }); };
        const run = function (els, ctx) { els.forEach(function (el) { step(el, ctx); }); };
        function step(el, ctx) {
            switch (el.tag) {
                case 'layoutNode': {
                    const varEl = el.kids.find(function (k) { return k.tag === 'varLst'; });
                    let vars = varEl ? inner(def, varEl) : '';
                    if (opts.rtl) vars = vars.replace(/<dgm:dir\/>/g, '<dgm:dir val="rev"/>');
                    const vmap = {};
                    if (varEl) varEl.kids.forEach(function (k) { vmap[k.tag] = k.attrs.val != null ? k.attrs.val : VAR_DEFAULT[k.tag]; });
                    if (opts.rtl && 'dir' in vmap && vmap.dir === 'norm' && !(varEl.kids.find(function (k) { return k.tag === 'dir'; }).attrs.val)) vmap.dir = 'rev';
                    const extra = opts.vars ? opts.vars(ctx.point.src, el.attrs.name) : null;
                    if (extra) Object.keys(extra).forEach(function (k) { vmap[k] = extra[k]; });
                    // a shape with no geometry carries no label (PowerPoint drops even one the definition names)
                    const shp = own(el, 'shape'), inherit = el.attrs.styleLbl || ctx.lbl || defaultLbl(el, ctx.point);
                    const lbl = shp && !shp.attrs.type ? null : inherit;
                    const pt = { id: opts.id(), assoc: ctx.point.id, name: el.attrs.name || '', lbl: lbl, vars: vars, point: ctx.point };
                    const shape = own(el, 'shape');
                    pt.geom = !!(shape && shape.attrs.type && shape.attrs.type !== 'none');
                    pt.seen = pt.geom && !/^(1|true)$/.test(shape.attrs.hideGeom || '');
                    if (shape && /^(1|true)$/.test(shape.attrs.blipPhldr || '')) pt.blip = true;     // a picture's place
                    const alg = algOf(el);
                    pt.draws = pt.geom || !!(alg && alg.attrs.type === 'tx');
                    pres.push(pt);
                    if (ctx.pres) { ctx.pres.n = (ctx.pres.n || 0); link('presParOf', ctx.pres.id, pt.id, ctx.pres.n++); }
                    else { presOfCount[ctx.point.id] = (presOfCount[ctx.point.id] || 0) + 1; link('presOf', ctx.point.id, pt.id, 0); }
                    run(el.kids.filter(function (k) { return k.tag !== 'varLst'; }), { point: ctx.point, pres: pt, vars: vmap, up: ctx, lbl: el.attrs.styleLbl || ctx.lbl || lbl });
                    break;
                }
                case 'forEach': {
                    const src = el.attrs.ref ? named[el.attrs.ref] : el;
                    const hide = (src.attrs.hideLastTrans || '1') !== '0' && src.attrs.hideLastTrans !== 'false';
                    select(ctx.point, src.attrs, hide).forEach(function (q) { run(src.kids, { point: q, pres: ctx.pres, vars: null, up: ctx, lbl: ctx.lbl }); });
                    break;
                }
                case 'choose': {
                    const hit = el.kids.find(function (k) { return k.tag === 'if' && test(k, ctx); }) || el.kids.find(function (k) { return k.tag === 'else'; });
                    if (hit) run(hit.kids, ctx);
                    break;
                }
                case 'presOf': {
                    if (!el.attrs.axis || !ctx.pres.draws) break;
                    select(ctx.point, el.attrs).forEach(function (q, j) {
                        const n = presOfCount[q.id] || 0;
                        presOfCount[q.id] = n + 1;
                        link('presOf', q.id, ctx.pres.id, n, j);
                        if (!ctx.pres.shows) ctx.pres.shows = q.id;
                    });
                    break;
                }
                default: break;
            }
        }
        run(layoutDef.kids.filter(function (k) { return k.tag === 'layoutNode'; }), { point: P, pres: null, vars: null, up: null });
        // a label's index and count run over the data points its visible shapes show (the first presOf, else the point
        // the shape stands for), in order; a hidden shape (hideGeom) takes its point's place there, or 0 when its point
        // has none; a point that draws nothing has 0 and 0
        const keys = {};
        pres.forEach(function (p) {
            if (!p.lbl || !p.seen) return;
            const k = keys[p.lbl] = keys[p.lbl] || [], key = p.shows || p.assoc;
            if (k.indexOf(key) < 0) k.push(key);
        });
        pres.forEach(function (p) {
            const k = p.lbl && p.geom ? keys[p.lbl] || [] : [];
            p.idx = Math.max(0, k.indexOf(p.shows || p.assoc));
            p.cnt = k.length;
            p.drawn = !!p.seen;
            delete p.point; delete p.n; delete p.geom; delete p.seen; delete p.shows; delete p.draws;
        });
        return { pres: pres, cxns: cxns };
    }

    const SmartArtTree = { build: build, parse: parse };
    if (typeof module !== 'undefined' && module.exports) module.exports = SmartArtTree;
    else global.SmartArtTree = SmartArtTree;
})(typeof window !== 'undefined' ? window : this);

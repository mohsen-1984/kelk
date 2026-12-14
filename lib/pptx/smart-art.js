/**
 * SmartArt — a slide's diagram as PowerPoint's own SmartArt, written into the .pptx after PptxGenJS (PptxBuilder.toBlob;
 * the option slides.smartArt). The Markdown and the preview stay as they are.
 *
 *   SmartArt.pick(layout, list, opts)   the graphic for a slide's layout, or null: Kelk's shapes stay (an icon, a link …)
 *   SmartArt.nodes(type, list, opts)    the list as nodes { runs, kids, role, trans }
 *   SmartArt.apply(zip, i, xml, smart, o)   slide i's XML with Kelk's shapes replaced by a graphic frame, its parts added
 *   SmartArt.themeAccents(xml, theme)   the deck's colors as the theme's accents, which SmartArt draws with
 *   SmartArt.gallery(name, list, opts)  a layout the deck names by its gallery name (3.14.0): { def, nodes } or
 *                                       { why: 'unknown' | 'content' | 'count' }, the slide then keeps its form
 *
 * The definitions are Office's (smart-art-parts.js, smart-art-defs.js) or Kelk's (smart-art-layouts.js). The data part
 * holds the nodes and the whole presentation tree, as PowerPoint writes it — for a named layout generated from its
 * definition (smart-art-tree.js); there is no drawing part: PowerPoint lays the graphic out itself.
 * The ids in it must look random: with ids that count up, PowerPoint asked for a repair (lib/docs/SLIDES.md section 9).
 */
(function (global) {
    'use strict';
    const NS_D = 'http://schemas.openxmlformats.org/drawingml/2006/diagram', NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
    const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', URN = 'urn:microsoft.com/office/officeart/2005/8/';
    const KELK = 'urn:kelk/smartart/';
    /** The graphics: the definition's name, its category, the definition (from SmartArtParts or SmartArtLayouts). */
    const TYPES = {
        chevrons: { id: KELK + 'process', cat: 'process', own: 'chevrons' },
        org: { id: URN + 'layout/orgChart1', cat: 'hierarchy', part: 'orgChart1' },
        names: { id: KELK + 'names', cat: 'hierarchy', own: 'names' },
        cycle: { id: URN + 'layout/cycle2', cat: 'cycle', part: 'cycle2' },
        pyramid: { id: KELK + 'pyramid', cat: 'pyramid', own: 'pyramid' },
        pyramidList: { id: URN + 'layout/pyramid2', cat: 'pyramid', part: 'pyramid2' },
        blocks: { id: URN + 'layout/default', cat: 'list', part: 'default' },
        dots: { id: KELK + 'timeline', cat: 'process', own: 'dots' },
        dotsV: { id: KELK + 'timeline-vertical', cat: 'process', own: 'dotsV' },
        steps: { id: KELK + 'steps', cat: 'process', own: 'steps' },
        stepsV: { id: KELK + 'steps-vertical', cat: 'process', own: 'stepsV' }
    };
    const x = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    const MARK = '<!--smartart-->';
    const emu = function (n) { return Math.round(n * 914400); };
    let seed = 0;                     // set by apply() for each graphic: the same deck gives the same file
    /** A version 4 GUID from a seeded generator (mulberry32). */
    const guid = function () {
        let h = '';
        for (let k = 0; k < 4; k++) {
            seed = (seed + 0x6D2B79F5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            h += ((t ^ (t >>> 14)) >>> 0).toString(16).padStart(8, '0');
        }
        h = h.toUpperCase();
        return '{' + h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-' + '89AB'.charAt(parseInt(h.charAt(16), 16) & 3) + h.slice(17, 20) + '-' + h.slice(20) + '}';
    };

    const PLAIN = ['eq', 'img', 'math', 'link', 's', 'u', 'sup', 'sub', 'hl', 'color'];        // a run with one of these stays in Kelk's shapes
    const LEAST = { process: 2, hierarchy: 1, cycle: 3, pyramid: 2, timeline: 2, steps: 2, cards: 2 };
    const each = function (items, f) { return items.every(function (it) { return f(it) && (!it.children || each(it.children.items, f)); }); };

    /**
     * Which graphic holds all of a slide's list? opts: the layout comment's words, and vertical as the timeline was drawn.
     * null: Kelk's shapes stay — icons, formulas, links, sub-items the graphic has no place for, a vertical process.
     */
    function pick(layout, L, opts) {
        if (!LEAST[layout] || !L || L.items.length < LEAST[layout]) return null;
        const tree = layout === 'hierarchy', blocks = layout === 'cards';
        if ((layout === 'process' && opts.vertical) || (blocks && !opts.blocks && !opts.smartart) || (layout === 'timeline' && !opts.vertical && L.items.length > 8)) return null;
        const ok = each(L.items, function (it) {
            return (tree || !it.icon) && (tree || blocks || !it.children) &&
                ![].concat(it.lead || it.runs || [], it.detail || []).some(function (r) { return PLAIN.some(function (k) { return r[k]; }); });
        });
        if (!ok) return null;
        if (layout === 'process') return 'chevrons';
        if (layout === 'steps') return 'steps';
        if (layout === 'timeline') return (opts.numbered ? 'steps' : 'dots') + (opts.vertical ? 'V' : '');
        if (layout === 'pyramid') return opts.list ? 'pyramidList' : 'pyramid';
        if (tree) return opts.titles || each(L.items, function (it) { return it.detail && it.detail.length; }) ? 'names' : 'org';
        return blocks ? 'blocks' : 'cycle';
    }

    /**
     * The list as nodes. A detail is second-level text, a second line in an organization chart's box, or the title box
     * (trans: the text between two items, where the steps keep their numbers too). role: the text's color (PptxBuilder).
     */
    function nodes(type, L, opts) {
        const line = /^(dots|steps)/.test(type), tree = type === 'org' || type === 'names', on = parseInt(opts.highlight, 10) || 0;
        const role = line ? 'primary' : type === 'pyramidList' ? 'dark' : 'on';
        const below = type === 'blocks' ? 'on' : type === 'pyramid' || type === 'pyramidList' ? 'dark' : 'ink';
        const node = function (it, i) {
            const n = { runs: (it.lead || it.runs).map(function (r) { return Object.assign({}, r, { b: true }); }), kids: [], role: role };
            const d = it.detail && it.detail.length ? it.detail : null;
            if (line && on === i + 1) { n.role = 'accent'; n.key = true; }
            if (/^steps/.test(type)) n.trans = { runs: [{ t: String((L.start || 1) + i), b: true }], role: n.key ? 'onAccent' : 'on' };
            if (type === 'names') n.trans = d ? { runs: d, role: 'dark' } : null;
            else if (type === 'org') { if (d) n.runs = n.runs.concat([{ t: '\n' }], d); }
            else if (d && type !== 'cycle') n.kids.push({ runs: d, kids: [], role: below });
            if (it.children) {
                n.kids = n.kids.concat(tree ? it.children.items.map(node) : it.children.items.map(function sub(k) {
                    return { runs: (k.lead ? k.lead.concat(k.detail && k.detail.length ? [{ t: ' — ' }].concat(k.detail) : []) : k.runs), role: below, kids: k.children ? k.children.items.map(sub) : [] };
                }));
            }
            return n;
        };
        return L.items.slice(0, type === 'cycle' ? 8 : type === 'pyramid' ? 7 : undefined).map(node);
    }

    const node = typeof module !== 'undefined' && module.exports;
    const defs = function () { return node ? require('./smart-art-defs.js') : global.SmartArtDefs; };
    const treeLib = function () { return node ? require('./smart-art-tree.js') : global.SmartArtTree; };
    /** What a definition shows beyond its nodes' text: numbers in the sibling transitions, a title there, bullets. */
    const traits = function (def) {
        if (def._traits) return def._traits;
        const out = { numbers: false, title: false, bulleted: /<dgm:bulletEnabled val="1"\/>/.test(def.xml), picture: /blipPhldr="1"/.test(def.xml) };
        (function walk(e) {
            if (e.tag === 'presOf' && /sibTrans/.test(e.attrs.ptType || '')) { if (/followSib/.test(e.attrs.axis || '')) out.title = true; else out.numbers = true; }
            e.kids.forEach(walk);
        })(treeLib().parse(def.xml));
        def._traits = out;
        return out;
    };
    /** Layouts whose picture sits on a colored shape take the white icon; the others the dark one. */
    const ICON_ON_COLOR = { 'Icon Circle Label List': true };

    /**
     * A layout the deck names (<!-- layout: Vertical Block List -->): its definition and the list as its nodes, when the
     * content is of its pattern (catalog «Kelk's layouts»): L1 items only, L2 a label and a detail, L2+ sub-items too,
     * P an icon per item, T a tree, C one item and its items, N a fixed count; and of its number of items.
     */
    function gallery(name, L, opts) {
        const def = defs() && defs().get(name);
        if (!def) return { why: 'unknown' };
        if (!L || !L.items.length) return { why: 'content', def: def };
        const items = L.items, tr = traits(def), pat = def.pattern;
        const has = function (it) { return it.detail && it.detail.length; };
        const depth = function (list) { return 1 + Math.max.apply(null, [0].concat(list.items.map(function (it) { return it.children ? depth(it.children) : 0; }))); };
        const plainOk = each(items, function (it) { return ![].concat(it.lead || it.runs || [], it.detail || []).some(function (r) { return PLAIN.some(function (k) { return r[k]; }); }); });
        const kids = items.some(function (it) { return it.children; }), detail = items.some(has), d = depth(L);
        const ok = plainOk && (
            pat === 'L1' ? !kids && !detail :
                pat === 'L2' ? !kids :
                    pat === 'L2+' || pat === 'N' ? d <= 2 :
                        pat === 'P' ? !kids && items.every(function (it) { return it.icon; }) :
                            pat === 'C' ? items.length === 1 && !!items[0].children && depth(items[0].children) === 1 :
                                pat === 'T');
        if (!ok) return { why: 'content', def: def };
        const count = pat === 'C' ? items[0].children.items.length : pat === 'T' ? (function n(list) { return list.items.reduce(function (a, it) { return a + 1 + (it.children ? n(it.children) : 0); }, 0); })(L) : items.length;
        if (count < def.min || count > def.max) return { why: 'count', def: def };
        const start = L.start || 1;
        const label = function (it) { return it.lead ? it.lead.map(function (r) { return Object.assign({}, r, { b: true }); }) : it.runs; };
        const line = function (it) { return label(it).concat(has(it) ? [{ t: ' — ' }].concat(it.detail) : []); };
        const sub = function (k) { return { runs: line(k), kids: k.children ? k.children.items.map(sub) : [], free: true }; };
        const make = function (it, i, top) {
            const n = { runs: label(it), kids: [], free: true };
            if (has(it)) {
                if (tr.title) n.trans = { runs: it.detail, free: true };
                else if (pat === 'T' || pat === 'C') n.runs = n.runs.concat([{ t: '\n' }], it.detail);
                else n.kids.push({ runs: it.detail, kids: [], free: true });
            }
            if (top && tr.numbers) n.trans = { runs: [{ t: String(start + i), b: true }], free: true };
            if (it.icon) n.icon = it.icon.name;
            if (it.children) n.kids = n.kids.concat(it.children.items.map(pat === 'T' || pat === 'C' ? function (k, j) { return make(k, j, false); } : sub));
            return n;
        };
        return { def: def, nodes: items.map(function (it, i) { return make(it, i, true); }), traits: tr, iconOnColor: !!ICON_ON_COLOR[def.name] };
    }

    function dataXml(name, roots, o) {
        const G = o.def, lo = G ? G.id : TYPES[name].id, pts = [], cxn = [];
        const empty = '<dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="' + (o.rtl ? 'fa-IR' : 'en-US') + '"/></a:p></dgm:t>';
        const doc = guid();
        pts.push('<dgm:pt modelId="' + doc + '" type="doc"><dgm:prSet loTypeId="' + lo + '" loCatId="' + (G ? G.cat : TYPES[name].cat) + '" qsTypeId="' + URN +
            'quickstyle/simple1" qsCatId="simple" csTypeId="' + URN + 'colors/accent1_2" csCatId="accent1"/><dgm:spPr/>' + empty + '</dgm:pt>');
        const add = function (n, par, ord, level) {
            n.id = guid(); n.pt = guid(); n.st = guid(); n.level = level;
            const c = guid();
            // a capped text (n.size, 3.14.0): custT keeps the size Kelk wrote, as PowerPoint does after a person sets one
            pts.push('<dgm:pt modelId="' + n.id + '"><dgm:prSet' + (n.size ? ' custT="1"' : '') + '/><dgm:spPr/><dgm:t><a:bodyPr/><a:lstStyle/>' + o.para(n) + '</dgm:t></dgm:pt>');
            [['parTrans', n.pt], ['sibTrans', n.st]].forEach(function (t) {
                pts.push('<dgm:pt modelId="' + t[1] + '" type="' + t[0] + '" cxnId="' + c + '"><dgm:prSet/><dgm:spPr/>' +
                    (t[0] === 'sibTrans' && n.trans ? '<dgm:t><a:bodyPr/><a:lstStyle/>' + o.para(n.trans) + '</dgm:t>' : empty) + '</dgm:pt>');
            });
            cxn.push('<dgm:cxn modelId="' + c + '" srcId="' + par + '" destId="' + n.id + '" srcOrd="' + ord + '" destOrd="0" parTransId="' + n.pt + '" sibTransId="' + n.st + '"/>');
            n.kids.forEach(function (k, i) { add(k, n.id, i, level + 1); });
        };
        roots.forEach(function (n, i) { add(n, doc, i, 0); });

        // a named layout: the presentation tree generated from its definition (smart-art-tree.js)
        if (G) {
            const model = { doc: doc, roots: roots };
            const byId = {};
            (function walk(ns) { ns.forEach(function (n) { byId[n.id] = n; walk(n.kids); }); })(roots);
            const t = treeLib().build(G.xml, model, { id: guid, rtl: o.rtl });
            t.cxns.forEach(function (c) {
                cxn.push('<dgm:cxn modelId="' + guid() + '" type="' + c.type + '" srcId="' + c.src + '" destId="' + c.dest + '" srcOrd="' + c.srcOrd + '" destOrd="' + c.destOrd + '" presId="' + lo + '"/>');
            });
            t.pres.forEach(function (p) {
                const img = p.blip && byId[p.assoc] && byId[p.assoc].rid;
                pts.push('<dgm:pt modelId="' + p.id + '" type="pres"><dgm:prSet presAssocID="' + p.assoc + '" presName="' + x(p.name) + '"' +
                    (p.lbl ? ' presStyleLbl="' + p.lbl + '" presStyleIdx="' + p.idx + '"' : '') + ' presStyleCnt="' + p.cnt + '">' +
                    (p.vars ? '<dgm:presLayoutVars>' + p.vars + '</dgm:presLayoutVars>' : '') + '</dgm:prSet>' +
                    (img ? '<dgm:spPr><a:blipFill rotWithShape="1"><a:blip xmlns:r="' + NS_R + '" r:embed="' + img + '"/><a:srcRect/><a:stretch><a:fillRect/></a:stretch></a:blipFill></dgm:spPr>' : '<dgm:spPr/>') + '</dgm:pt>');
            });
            return HEAD + '<dgm:dataModel xmlns:dgm="' + NS_D + '" xmlns:a="' + NS_A + '"><dgm:ptLst>' + pts.join('') +
                '</dgm:ptLst><dgm:cxnLst>' + cxn.join('') + '</dgm:cxnLst><dgm:bg/><dgm:whole/></dgm:dataModel>';
        }

        // the presentation tree, as PowerPoint stores it for these layouts
        const link = function (type, s, d, so, dord) { cxn.push('<dgm:cxn modelId="' + guid() + '" type="' + type + '" srcId="' + s + '" destId="' + d + '" srcOrd="' + so + '" destOrd="' + (dord || 0) + '" presId="' + lo + '"/>'); };
        const kidsOf = {}, cnt = {}, idx = {}, later = [];
        const pres = function (parent, assoc, pname, p) {
            p = p || {};
            const id = guid();
            if (p.lbl) { cnt[p.lbl] = cnt[p.lbl] || 0; if (!p.same) { idx[p.lbl] = cnt[p.lbl]++; } }
            const i = p.lbl ? idx[p.lbl] : 0;
            later.push(function () {
                return '<dgm:pt modelId="' + id + '" type="pres"><dgm:prSet presAssocID="' + assoc + '" presName="' + pname + '"' +
                    (p.lbl ? ' presStyleLbl="' + p.lbl + '" presStyleIdx="' + i + '"' : '') + ' presStyleCnt="' + (p.zero ? 0 : p.lbl ? cnt[p.lbl] : 0) + '">' +
                    (p.vars ? '<dgm:presLayoutVars>' + p.vars + '</dgm:presLayoutVars>' : '') + '</dgm:prSet>' +
                    (p.fill ? '<dgm:spPr><a:solidFill><a:schemeClr val="' + p.fill + '"/></a:solidFill></dgm:spPr>' : '<dgm:spPr/>') + '</dgm:pt>';
            });
            if (parent) { kidsOf[parent] = kidsOf[parent] || 0; link('presParOf', parent, id, kidsOf[parent]++); }
            if (p.of != null) link('presOf', assoc, id, p.of);
            return id;
        };
        const dir = o.rtl ? '<dgm:dir val="rev"/>' : '<dgm:dir/>';
        const plain = '<dgm:chMax val="0"/><dgm:chPref val="0"/>', bullets = '<dgm:bulletEnabled val="1"/>';
        const below = function (n, id, from) { let j = from; (function des(m) { m.kids.forEach(function (k) { link('presOf', k.id, id, 0, j++); des(k); }); })(n); };
        if (/^(dots|steps)/.test(name)) {
            const root = pres(null, doc, 'root', { of: 0, vars: dir });
            roots.forEach(function (n) {
                const it = pres(root, n.id, 'item'), fill = n.key ? 'accent2' : null;
                pres(it, n.id, 'bar', { lbl: 'dkBgShp' });
                if (n.trans) pres(it, n.st, 'num', { lbl: 'node1', of: 0, vars: plain, fill: fill });
                else pres(it, n.id, 'dot', { lbl: 'node1', fill: fill });
                pres(it, n.id, 'title', { lbl: 'revTx', of: 0, vars: plain });
                below(n, pres(it, n.id, 'text', { lbl: 'revTx', vars: plain }), 0);
            });
        } else if (name === 'pyramid') {
            const root = pres(null, doc, 'root', { of: 0, vars: dir });
            roots.forEach(function (n) {
                const it = pres(root, n.id, 'item');
                if (n.kids.length) {
                    below(n, pres(it, n.id, 'side', { lbl: 'alignAcc1' }), 0);
                    const id = pres(it, n.id, 'note', { lbl: 'alignAcc1', same: true, vars: plain });
                    n.kids.forEach(function (k, j) { link('presOf', k.id, id, 1, j); });
                }
                pres(it, n.id, 'level', { lbl: 'node1', of: 0, vars: plain });
            });
        } else if (name === 'pyramidList') {
            const root = pres(null, doc, 'compositeShape', { of: 0, vars: dir + '<dgm:resizeHandles/>' });
            pres(root, doc, 'pyramid', { lbl: 'node1' });
            const li = pres(root, doc, 'theList');
            roots.forEach(function (n) { below(n, pres(li, n.id, 'aNode', { lbl: 'fgAcc1', of: 0, vars: bullets }), 1); pres(li, n.id, 'aSpace'); });
        } else if (name === 'blocks') {
            const root = pres(null, doc, 'diagram', { of: 0, vars: dir + '<dgm:resizeHandles val="exact"/>' });
            roots.forEach(function (n, i) { below(n, pres(root, n.id, 'node', { lbl: 'node1', of: 0, vars: bullets }), 1); if (i < roots.length - 1) pres(root, n.st, 'sibTrans'); });
        } else if (name === 'chevrons') {
            const deep = roots.some(function (n) { return n.kids.length; });
            const root = pres(null, doc, 'Name0', { of: 0, vars: dir + '<dgm:animLvl val="lvl"/>' });
            roots.forEach(function (n, i) {
                const g = pres(root, n.id, 'parentChildGroup');
                pres(g, n.id, 'parent', { lbl: 'node1', of: 0, vars: '<dgm:chMax val="1"/><dgm:bulletEnabled val="1"/>' });
                if (deep) {
                    const c = pres(g, n.id, 'child', { lbl: 'revTx', vars: '<dgm:bulletEnabled val="1"/>' });
                    n.kids.forEach(function (k, j) { link('presOf', k.id, c, 0, j); });
                }
                if (i < roots.length - 1) pres(root, n.st, 'spacing');
            });
        } else if (name === 'cycle') {
            const root = pres(null, doc, 'Name0', { of: 0, vars: dir + '<dgm:resizeHandles val="exact"/>' });
            roots.forEach(function (n) {
                pres(root, n.id, 'node', { lbl: 'node1', of: 0, vars: '<dgm:bulletEnabled val="1"/>' });
                if (roots.length < 2) return;
                const t = pres(root, n.st, 'sibTrans', { lbl: 'sibTrans2D1', of: 0 });
                pres(t, n.st, 'connectorText', { lbl: 'sibTrans2D1', same: true, of: 1 });
            });
        } else {
            const branch = '<dgm:hierBranch val="init"/>', lv = function (l) { return Math.min(4, l + 1); };
            const root = pres(null, doc, 'hierChild1', { of: 0, vars: '<dgm:orgChart val="1"/><dgm:chPref val="1"/>' + dir + '<dgm:animOne val="branch"/><dgm:animLvl val="lvl"/><dgm:resizeHandles/>' });
            const put = function (n, par) {
                const top = n.level === 0, s = top ? '1' : '', lbl = top ? 'node0' : 'node' + lv(n.level);
                const h = pres(par, n.id, top ? 'hierRoot1' : 'hierRoot2', { vars: branch }), c = pres(h, n.id, 'rootComposite' + s);
                pres(c, n.id, 'rootText' + s, { lbl: lbl, of: 0, vars: '<dgm:chPref val="3"/>' });
                if (name === 'names') pres(c, n.st, 'titleText' + s, { lbl: 'fgAcc1', of: 0, vars: plain });
                pres(c, n.id, 'rootConnector' + s, top ? { lbl: 'node1', same: true, zero: true, of: 1 } : { lbl: lbl, same: true, of: 1 });
                const ch = pres(h, n.id, top ? 'hierChild2' : 'hierChild4');
                n.kids.forEach(function (k) { pres(ch, k.pt, 'Name37', { lbl: 'parChTrans1D' + lv(k.level), of: 0 }); put(k, ch); });
                pres(h, n.id, top ? 'hierChild3' : 'hierChild5');
            };
            idx.node1 = 0;
            roots.forEach(function (n) { put(n, root); });
        }
        return HEAD + '<dgm:dataModel xmlns:dgm="' + NS_D + '" xmlns:a="' + NS_A + '"><dgm:ptLst>' + pts.join('') + later.map(function (f) { return f(); }).join('') +
            '</dgm:ptLst><dgm:cxnLst>' + cxn.join('') + '</dgm:cxnLst><dgm:bg/><dgm:whole/></dgm:dataModel>';
    }

    const parts = function () { return node ? require('./smart-art-parts.js') : global.SmartArtParts; };
    const layoutXml = function (t) { return t.part ? parts()[t.part] : (node ? require('./smart-art-layouts.js') : global.SmartArtLayouts)[t.own](parts()); };

    /** One slide: Kelk's marked shapes out, a graphicFrame and its parts in. smart: { type, nodes, box (in) }; o: { rtl, para(node), alt } */
    async function apply(zip, i, xml, smart, o) {
        const n = zip._kelkSmartArt = (zip._kelkSmartArt || 0) + 1;
        seed = n;
        let first = true;
        xml = xml.replace(/<p:(sp|cxnSp|pic)>[\s\S]*?<\/p:\1>/g, function (m) {
            if (!/<p:cNvPr [^>]*name="KelkSmartArt"/.test(m)) return m;
            const at = first ? MARK : '';
            first = false;
            return at;
        });
        const rp = 'ppt/slides/_rels/slide' + (i + 1) + '.xml.rels';
        let rels = await zip.file(rp).async('string');
        let top = Math.max.apply(null, (rels.match(/Id="rId\d+"/g) || ['0']).map(function (r) { return +/\d+/.exec(r)[0]; }));
        const R = {}, types = [];
        const part = function (key, file, body, type, rel) {
            R[key] = 'rId' + (++top);
            const path = 'diagrams/' + file + n + '.xml';
            zip.file('ppt/' + path, body);
            rels = rels.replace('</Relationships>', '<Relationship Id="' + R[key] + '" Type="' + rel + '" Target="../' + path + '"/></Relationships>');
            types.push('<Override PartName="/ppt/' + path + '" ContentType="' + type + '"/>');
        };
        const CT = 'application/vnd.openxmlformats-officedocument.drawingml.', REL = NS_R + '/';
        // a named layout's pictures (an icon per item): media of their own, related from the data part
        const media = [];
        if (smart.def) {
            (function walk(ns) {
                ns.forEach(function (k) {
                    const im = k.icon && o.image ? o.image(k, smart) : null;
                    if (im) { k.rid = 'rId' + (media.length + 1); media.push({ rid: k.rid, name: 'kelkSmartArt' + n + '-' + media.length + '.png', base64: im.base64 }); }
                    walk(k.kids);
                });
            })(smart.nodes);
        }
        part('dm', 'data', dataXml(smart.def ? 'gallery' : smart.type, smart.nodes, Object.assign({}, o, { def: smart.def })), CT + 'diagramData+xml', REL + 'diagramData');
        if (media.length) {
            media.forEach(function (m) { zip.file('ppt/media/' + m.name, m.base64, { base64: true }); });
            zip.file('ppt/diagrams/_rels/data' + n + '.xml.rels', HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                media.map(function (m) { return '<Relationship Id="' + m.rid + '" Type="' + REL + 'image" Target="../media/' + m.name + '"/>'; }).join('') + '</Relationships>');
        }
        part('lo', 'layout', smart.def ? smart.def.xml : layoutXml(TYPES[smart.type]), CT + 'diagramLayout+xml', REL + 'diagramLayout');
        part('qs', 'quickStyle', parts().style, CT + 'diagramStyle+xml', REL + 'diagramQuickStyle');
        part('cs', 'colors', parts().colors, CT + 'diagramColors+xml', REL + 'diagramColors');
        zip.file(rp, rels);
        let ct = await zip.file('[Content_Types].xml').async('string');
        if (media.length && !/<Default Extension="png"/i.test(ct)) ct = ct.replace(/(<Types[^>]*>)/, '$1<Default Extension="png" ContentType="image/png"/>');
        zip.file('[Content_Types].xml', ct.replace('</Types>', types.join('') + '</Types>'));
        const id = 1 + Math.max.apply(null, xml.match(/<p:cNvPr id="\d+"/g).map(function (m) { return +/\d+/.exec(m)[0]; })), b = smart.box;
        return xml.replace(MARK, '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="' + id + '" name="SmartArt ' + n + '" descr="' + x(o.alt || '') + '"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>' +
            '<p:xfrm><a:off x="' + emu(b.x) + '" y="' + emu(b.y) + '"/><a:ext cx="' + emu(b.w) + '" cy="' + emu(b.h) + '"/></p:xfrm><a:graphic><a:graphicData uri="' + NS_D + '">' +
            '<dgm:relIds xmlns:dgm="' + NS_D + '" xmlns:r="' + NS_R + '" r:dm="' + R.dm + '" r:lo="' + R.lo + '" r:qs="' + R.qs + '" r:cs="' + R.cs + '"/></a:graphicData></a:graphic></p:graphicFrame>');
    }

    /** The deck's colors as the theme's accents: SmartArt (and its gallery in PowerPoint) follows them. */
    function themeAccents(xml, T) {
        [['accent1', T.primary], ['accent2', T.accent]].forEach(function (c) {
            xml = xml.replace(new RegExp('<a:' + c[0] + '>[\\s\\S]*?</a:' + c[0] + '>'), '<a:' + c[0] + '><a:srgbClr val="' + c[1] + '"/></a:' + c[0] + '>');
        });
        return xml;
    }
    /** The layouts that show a node's children as bulleted lines in its own shape (bulletEnabled): their bullet is Kelk's. */
    const BULLETED = { blocks: true, chevrons: true, pyramidList: true, cycle: true };
    const SmartArt = { TYPES: TYPES, BULLETED: BULLETED, pick: pick, nodes: nodes, gallery: gallery, traits: traits, apply: apply, themeAccents: themeAccents };
    if (typeof module !== 'undefined' && module.exports) module.exports = SmartArt;
    else global.SmartArt = SmartArt;
})(typeof window !== 'undefined' ? window : this);

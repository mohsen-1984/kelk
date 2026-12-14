/**
 * SmartArt — a slide's diagram as PowerPoint's own SmartArt, written into the .pptx after PptxGenJS (PptxBuilder.toBlob;
 * the option slides.smartArt). The Markdown and the preview stay as they are.
 *
 *   SmartArt.pick(layout, list, opts)   the graphic for a slide's layout, or null: Kelk's shapes stay (an icon, a link …)
 *   SmartArt.nodes(type, list, opts)    the list as nodes { runs, kids, role, trans }
 *   SmartArt.apply(zip, i, xml, smart, o)   slide i's XML with Kelk's shapes replaced by a graphic frame, its parts added
 *   SmartArt.themeAccents(xml, theme)   the deck's colors as the theme's accents, which SmartArt draws with
 *
 * The definitions are Office's (smart-art-parts.js) or Kelk's (smart-art-layouts.js). The data part holds the nodes and the
 * whole presentation tree, as PowerPoint writes it; there is no drawing part: PowerPoint lays the graphic out itself.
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

    function dataXml(name, roots, o) {
        const lo = TYPES[name].id, pts = [], cxn = [];
        const empty = '<dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="' + (o.rtl ? 'fa-IR' : 'en-US') + '"/></a:p></dgm:t>';
        const doc = guid();
        pts.push('<dgm:pt modelId="' + doc + '" type="doc"><dgm:prSet loTypeId="' + lo + '" loCatId="' + TYPES[name].cat + '" qsTypeId="' + URN +
            'quickstyle/simple1" qsCatId="simple" csTypeId="' + URN + 'colors/accent1_2" csCatId="accent1"/><dgm:spPr/>' + empty + '</dgm:pt>');
        const add = function (n, par, ord, level) {
            n.id = guid(); n.pt = guid(); n.st = guid(); n.level = level;
            const c = guid();
            pts.push('<dgm:pt modelId="' + n.id + '"><dgm:prSet/><dgm:spPr/><dgm:t><a:bodyPr/><a:lstStyle/>' + o.para(n) + '</dgm:t></dgm:pt>');
            [['parTrans', n.pt], ['sibTrans', n.st]].forEach(function (t) {
                pts.push('<dgm:pt modelId="' + t[1] + '" type="' + t[0] + '" cxnId="' + c + '"><dgm:prSet/><dgm:spPr/>' +
                    (t[0] === 'sibTrans' && n.trans ? '<dgm:t><a:bodyPr/><a:lstStyle/>' + o.para(n.trans) + '</dgm:t>' : empty) + '</dgm:pt>');
            });
            cxn.push('<dgm:cxn modelId="' + c + '" srcId="' + par + '" destId="' + n.id + '" srcOrd="' + ord + '" destOrd="0" parTransId="' + n.pt + '" sibTransId="' + n.st + '"/>');
            n.kids.forEach(function (k, i) { add(k, n.id, i, level + 1); });
        };
        roots.forEach(function (n, i) { add(n, doc, i, 0); });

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

    const node = typeof module !== 'undefined' && module.exports;
    const parts = function () { return node ? require('./smart-art-parts.js') : global.SmartArtParts; };
    const layoutXml = function (t) { return t.part ? parts()[t.part] : (node ? require('./smart-art-layouts.js') : global.SmartArtLayouts)[t.own](parts()); };

    /** One slide: Kelk's marked shapes out, a graphicFrame and its parts in. smart: { type, nodes, box (in) }; o: { rtl, para(node), alt } */
    async function apply(zip, i, xml, smart, o) {
        const n = zip._kelkSmartArt = (zip._kelkSmartArt || 0) + 1;
        seed = n;
        let first = true;
        xml = xml.replace(/<p:(sp|cxnSp)>[\s\S]*?<\/p:\1>/g, function (m) {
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
        part('dm', 'data', dataXml(smart.type, smart.nodes, o), CT + 'diagramData+xml', REL + 'diagramData');
        part('lo', 'layout', layoutXml(TYPES[smart.type]), CT + 'diagramLayout+xml', REL + 'diagramLayout');
        part('qs', 'quickStyle', parts().style, CT + 'diagramStyle+xml', REL + 'diagramQuickStyle');
        part('cs', 'colors', parts().colors, CT + 'diagramColors+xml', REL + 'diagramColors');
        zip.file(rp, rels);
        const ct = await zip.file('[Content_Types].xml').async('string');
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
    const SmartArt = { TYPES: TYPES, BULLETED: BULLETED, pick: pick, nodes: nodes, apply: apply, themeAccents: themeAccents };
    if (typeof module !== 'undefined' && module.exports) module.exports = SmartArt;
    else global.SmartArt = SmartArt;
})(typeof window !== 'undefined' ? window : this);

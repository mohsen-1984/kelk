/**
 * SmartArt — a slide's process, hierarchy or cycle as PowerPoint's own SmartArt, written into the .pptx after PptxGenJS
 * (PptxBuilder.toBlob; the option slides.smartArt). The Markdown, the preview and the other layouts stay as they are.
 *
 *   SmartArt.fits(layout, list, opts)   can SmartArt hold all of the slide's list? If not, Kelk's shapes stay
 *   SmartArt.nodes(layout, list)        the list as nodes { runs, kids, text }
 *   SmartArt.apply(zip, i, xml, smart, o)   slide i's XML with Kelk's shapes replaced by a graphic frame, its parts added
 *   SmartArt.themeAccents(xml, theme)   the deck's colors as the theme's accents, which SmartArt draws with
 *
 * The definitions are Office's (SmartArtParts.js). The data part holds the nodes and the whole presentation tree, as
 * PowerPoint writes it; there is no drawing part: PowerPoint lays the graphic out itself when it opens the deck. A
 * drawing part made of Kelk's shapes, and a definition of our own under Office's name, both made PowerPoint ask for a
 * repair (the owner's check, 2026-12-08; lib/SLIDES.md section 9).
 */
(function (global) {
    'use strict';
    const NS_D = 'http://schemas.openxmlformats.org/drawingml/2006/diagram', NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
    const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', URN = 'urn:microsoft.com/office/officeart/2005/8/';
    const KIND = { process: ['chevron1', 'process'], hierarchy: ['orgChart1', 'hierarchy'], cycle: ['cycle2', 'cycle'] };
    const x = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    const MARK = '<!--smartart-->';
    const emu = function (n) { return Math.round(n * 914400); };
    let seq = 0;                      // set by apply() for each graphic: the same deck gives the same file
    const guid = function () { return '{4B454C4B-0000-4000-8000-' + (++seq).toString(16).toUpperCase().padStart(12, '0') + '}'; };

    const PLAIN = ['eq', 'img', 'math', 'link', 's', 'u', 'sup', 'sub', 'hl', 'color'];        // a run with one of these stays in Kelk's shapes
    const LEAST = { process: 2, hierarchy: 1, cycle: 3 };

    /** Can SmartArt hold all of this slide's list? Icons, formulas, links and vertical steps keep Kelk's shapes. */
    function fits(name, L, opts) {
        if (!KIND[name] || !L || L.items.length < LEAST[name] || (name === 'process' && opts.vertical)) return false;
        const ok = function (it) {
            const runs = [].concat(it.lead || it.runs || [], it.detail || []);
            if ((it.icon && name !== 'hierarchy') || runs.some(function (r) { return PLAIN.some(function (k) { return r[k]; }); })) return false;
            if (it.children && name !== 'hierarchy') return false;
            return !it.children || it.children.items.every(ok);
        };
        return L.items.every(ok);
    }

    /** The nodes: process details are second-level text, a hierarchy's are a second line in the box. */
    function nodes(name, L) {
        const node = function (it) {
            const n = { runs: (it.lead || it.runs).map(function (r) { return Object.assign({}, r, { b: true }); }), kids: [] };
            const d = it.detail && it.detail.length ? it.detail : null;
            if (d && name === 'process') n.kids.push({ runs: d, kids: [], text: true });
            else if (d && name === 'hierarchy') n.runs = n.runs.concat([{ t: '\n' }], d);
            if (name === 'hierarchy' && it.children) n.kids = it.children.items.map(node);
            return n;
        };
        return L.items.slice(0, name === 'cycle' ? 8 : undefined).map(node);
    }

    function dataXml(name, roots, o) {
        const lo = URN + 'layout/' + KIND[name][0], pts = [], cxn = [];
        const empty = '<dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="' + (o.rtl ? 'fa-IR' : 'en-US') + '"/></a:p></dgm:t>';
        const doc = guid();
        pts.push('<dgm:pt modelId="' + doc + '" type="doc"><dgm:prSet loTypeId="' + lo + '" loCatId="' + KIND[name][1] + '" qsTypeId="' + URN +
            'quickstyle/simple1" qsCatId="simple" csTypeId="' + URN + 'colors/accent1_2" csCatId="accent1"/><dgm:spPr/>' + empty + '</dgm:pt>');
        const add = function (n, par, ord, level) {
            n.id = guid(); n.pt = guid(); n.st = guid(); n.level = level;
            const c = guid();
            pts.push('<dgm:pt modelId="' + n.id + '"><dgm:prSet/><dgm:spPr/><dgm:t><a:bodyPr/><a:lstStyle/>' + o.para(n) + '</dgm:t></dgm:pt>');
            [['parTrans', n.pt], ['sibTrans', n.st]].forEach(function (t) {
                pts.push('<dgm:pt modelId="' + t[1] + '" type="' + t[0] + '" cxnId="' + c + '"><dgm:prSet/><dgm:spPr/>' + empty + '</dgm:pt>');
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
                    (p.vars ? '<dgm:presLayoutVars>' + p.vars + '</dgm:presLayoutVars>' : '') + '</dgm:prSet><dgm:spPr/></dgm:pt>';
            });
            if (parent) { kidsOf[parent] = kidsOf[parent] || 0; link('presParOf', parent, id, kidsOf[parent]++); }
            if (p.of != null) link('presOf', assoc, id, p.of);
            return id;
        };
        const dir = o.rtl ? '<dgm:dir val="rev"/>' : '<dgm:dir/>';
        if (name === 'process') {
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

    const parts = function () { return typeof module !== 'undefined' && module.exports ? require('./SmartArtParts.js') : global.SmartArtParts; };

    /** One slide: Kelk's marked shapes out, a graphicFrame and its parts in. smart: { name, nodes, box (in) }; o: { rtl, para(node), alt } */
    async function apply(zip, i, xml, smart, o) {
        const n = zip._kelkSmartArt = (zip._kelkSmartArt || 0) + 1, name = smart.name;
        seq = n * 65536;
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
        part('dm', 'data', dataXml(name, smart.nodes, o), CT + 'diagramData+xml', REL + 'diagramData');
        part('lo', 'layout', parts()[KIND[name][0]], CT + 'diagramLayout+xml', REL + 'diagramLayout');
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
    const SmartArt = { fits: fits, nodes: nodes, apply: apply, themeAccents: themeAccents };
    if (typeof module !== 'undefined' && module.exports) module.exports = SmartArt;
    else global.SmartArt = SmartArt;
})(typeof window !== 'undefined' ? window : this);

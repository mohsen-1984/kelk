/**
 * SmartArt — a slide's diagram as PowerPoint's own SmartArt, written into the .pptx after PptxGenJS (PptxBuilder.toBlob;
 * the option slides.smartArt). The Markdown and the preview stay as they are.
 *
 *   SmartArt.pick(layout, list, opts)   the graphic Kelk picks for a slide's form, or null: Kelk's shapes stay (an icon,
 *                                       a link, more items than the layout takes …)
 *   SmartArt.auto(type, list, opts)     a picked graphic: { type, def, traits, nodes }
 *   SmartArt.gallery(name, list, opts)  a layout the deck names by its gallery name (3.14.0): { def, traits, nodes } or
 *                                       { why: 'unknown' | 'content' | 'count' }, the slide then keeps its form
 *   SmartArt.apply(zip, i, xml, smart, o)   slide i's XML with Kelk's shapes replaced by a graphic frame, its parts added
 *   SmartArt.themeAccents(xml, theme)   the deck's colors as the theme's accents, which SmartArt draws with
 *
 * The definitions are Office's, copied unchanged from tools/smartart/ (smart-art-parts.js, decision record 0015), as are the
 * SmartArt Styles and color sets of the style presets. The data part holds the nodes and the presentation tree generated
 * from the layout's definition (smart-art-tree.js), the same as PowerPoint writes it; there is no drawing part: PowerPoint
 * lays the graphic out itself. The ids in it must look random: with ids that count up, PowerPoint asked for a repair
 * (lib/docs/SLIDES.md section 9). The text takes the graphic's style colors, so a person's change of style keeps it legible.
 */
(function (global) {
    'use strict';
    const NS_D = 'http://schemas.openxmlformats.org/drawingml/2006/diagram', NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
    const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    /** The graphics Kelk picks from a slide's form: the gallery name of each (catalog «Kelk's layouts», status auto). */
    const TYPES = {
        chevrons: 'Basic Chevron Process', org: 'Organization Chart', names: 'Name and Title Organization Chart',
        cycle: 'Basic Cycle', pyramid: 'Basic Pyramid', pyramidList: 'Pyramid List', blocks: 'Basic Block List',
        dots: 'Small Dots Horizontal', dotsV: 'Small Dots Vertical', steps: 'Numbered Dots Horizontal', stepsV: 'Numbered Dots Vertical',
        timeline: 'Basic Timeline',
        // 3.14.0: forms with details where the layout has no second level — the item's label and detail in one point
        venn: 'Basic Venn', radialVenn: 'Radial Venn', matrix: 'Basic Matrix', icons: 'Icon Circle Label List', pictures: 'Horizontal Picture List'
    };
    /** The types whose details join their label in one point (the label bold, the detail after a line break). */
    const JOINED = { venn: true, radialVenn: true, matrix: true, icons: true, pictures: true };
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
    const LEAST = { process: 2, hierarchy: 1, cycle: 3, pyramid: 2, timeline: 2, steps: 2, cards: 2, venn: 2, matrix: 4 };
    const each = function (items, f) { return items.every(function (it) { return f(it) && (!it.children || each(it.children.items, f)); }); };
    const plain = function (it) { return ![].concat(it.lead || it.runs || [], it.detail || []).some(function (r) { return PLAIN.some(function (k) { return r[k]; }); }); };
    const count = function (list) { return list.items.reduce(function (a, it) { return a + 1 + (it.children ? count(it.children) : 0); }, 0); };

    const node = typeof module !== 'undefined' && module.exports;
    const parts = function () { return node ? require('./smart-art-parts.js') : global.SmartArtParts; };
    const treeLib = function () { return node ? require('./smart-art-tree.js') : global.SmartArtTree; };
    /** What a definition shows beyond its nodes' text: numbers in the sibling transitions, a title there, bullets. */
    const traits = function (def) {
        if (def._traits) return def._traits;
        const out = { numbers: false, title: false, bulleted: /<dgm:bulletEnabled val="1"\/>/.test(def.xml), picture: /blipPhldr="1"/.test(def.xml) };
        (function walk(e) {
            if (e.tag === 'presOf' && /sibTrans/.test(e.attrs.ptType || '')) { if (/followSib/.test(e.attrs.axis || '')) out.title = true; else out.numbers = true; }
            e.kids.forEach(walk);
        })(treeLib().parse(def.xml));
        // the largest size Office gives its text (primFontSz): what a cap at the title's size is weighed against
        out.maxPt = Math.max.apply(null, [0].concat((def.xml.match(/type="primFontSz"[^>]*val="(\d+(?:\.\d+)?)"/g) || []).map(function (m) { return +/val="([\d.]+)"/.exec(m)[1]; })));
        def._traits = out;
        return out;
    };
    /** Layouts whose picture sits on a colored shape take the white icon; the others the dark one. */
    const ICON_ON_COLOR = { 'Icon Circle Label List': true };

    /**
     * Which graphic holds all of a slide's list? opts: the layout comment's words, and vertical as the timeline was drawn.
     * null: Kelk's shapes stay — icons, formulas, links, sub-items the graphic has no place for, a vertical process, more
     * items than the layout takes.
     */
    /** The definitions and the tree are loaded (3.14.0): without either, every slide keeps Kelk's shapes. */
    const ready = function () { return !!(parts() && treeLib()); };
    function pick(layout, L, opts) {
        if (!ready() || !LEAST[layout] || !L || L.items.length < LEAST[layout]) return null;
        // a venn (Radial Venn when it has a shared text), a matrix of four, cards with a Lucide icon on every item (3.14.0)
        const flat = each(L.items, function (it) { return !it.children && plain(it); });
        if (layout === 'venn') return flat && L.items.length <= 3 && !L.items.some(function (it) { return it.icon; }) ? (opts.shared ? 'radialVenn' : 'venn') : null;
        if (layout === 'matrix') return flat && L.items.length === 4 && !L.items.some(function (it) { return it.icon; }) ? 'matrix' : null;
        if (layout === 'cards' && L.items.every(function (it) { return it.icon && it.icon.name; })) return flat && L.items.length <= 6 ? (opts.pictures ? 'pictures' : 'icons') : null;
        const tree = layout === 'hierarchy', blocks = layout === 'cards';
        if ((layout === 'process' && opts.vertical) || (blocks && !opts.blocks && !opts.smartart)) return null;
        const ok = each(L.items, function (it) { return (tree || !it.icon) && (tree || blocks || !it.children) && plain(it); });
        if (!ok) return null;
        let type;
        if (layout === 'process') type = 'chevrons';
        else if (layout === 'steps') type = 'steps';
        else if (layout === 'timeline') type = opts.numbered ? 'steps' + (opts.vertical ? 'V' : '') : opts.vertical ? 'dotsV' : L.items.length > 8 ? 'timeline' : 'dots';
        else if (layout === 'pyramid') type = opts.list ? 'pyramidList' : 'pyramid';
        else if (tree) type = opts.titles || each(L.items, function (it) { return it.detail && it.detail.length; }) ? 'names' : 'org';
        else type = blocks ? 'blocks' : 'cycle';
        const def = parts().get(TYPES[type]), n = tree ? count(L) : L.items.length;
        return def && n <= def.max ? type : null;
    }

    /**
     * The list as a layout's nodes { runs, kids, trans, icon, key, free }. A detail goes where the layout shows it: the
     * title box of a name-and-title chart (the sibling transition), a second line in a tree's or a center's box, else a
     * sub-item; a numbered layout gets its numbers in the sibling transitions. free: the text takes the graphic's colors.
     * key: the highlighted item (opts.highlight), drawn in the accent.
     */
    function build(def, L, opts) {
        const tr = traits(def), pat = def.pattern, start = L.start || 1, on = parseInt(opts.highlight, 10) || 0;
        const has = function (it) { return it.detail && it.detail.length; };
        const label = function (it) { return it.lead ? it.lead.map(function (r) { return Object.assign({}, r, { b: true }); }) : it.runs; };
        const line = function (it) { return label(it).concat(has(it) ? [{ t: ' — ' }].concat(it.detail) : []); };
        const sub = function (k) { return { runs: line(k), kids: k.children ? k.children.items.map(sub) : [], free: true }; };
        const make = function (it, i, top) {
            const n = { runs: label(it), kids: [], free: true };
            if (has(it)) {
                if (opts.joined) n.runs = n.runs.concat([{ t: '\n' }], it.detail);
                else if (tr.title) n.trans = { runs: it.detail, free: true };
                else if (pat === 'T' || pat === 'C') n.runs = n.runs.concat([{ t: '\n' }], it.detail);
                else if (!opts.noDetail) n.kids.push({ runs: it.detail, kids: [], free: true });
            }
            if (top && tr.numbers) n.trans = { runs: [{ t: String(start + i), b: true }], free: true };
            if (top && on === i + 1) n.key = true;
            if (it.icon) n.icon = it.icon.name;
            if (it.children) n.kids = n.kids.concat(it.children.items.map(pat === 'T' || pat === 'C' ? function (k, j) { return make(k, j, false); } : sub));
            return n;
        };
        return L.items.map(function (it, i) { return make(it, i, true); });
    }

    /** A picked graphic (pick's type): its definition and nodes. A cycle's details stay beside it as text. */
    function auto(type, L, opts) {
        const def = parts().get(TYPES[type]);
        let nodes = build(def, L, Object.assign({}, opts, { noDetail: type === 'cycle', joined: !!JOINED[type] }));
        // Radial Venn: the shared text in the center circle, the items around it
        if (type === 'radialVenn') nodes = [{ runs: opts.shared.map(function (r) { return Object.assign({}, r, { b: true }); }), kids: nodes, free: true }];
        if (type === 'pictures' && def.max < L.items.length) return null;
        return { type: type, def: def, traits: traits(def), nodes: nodes, iconOnColor: !!ICON_ON_COLOR[def.name] };
    }

    /**
     * A layout the deck names (<!-- layout: Vertical Block List -->): its definition and the list as its nodes, when the
     * content is of its pattern (catalog «Kelk's layouts»): L1 items only, L2 a label and a detail, L2+ sub-items too,
     * P an icon per item, T a tree, C one item and its items, N a fixed count; and of its number of items.
     */
    function gallery(name, L, opts) {
        const def = ready() && parts().get(name);
        if (!def) return { why: 'unknown' };
        if (!L || !L.items.length) return { why: 'content', def: def };
        const items = L.items, pat = def.pattern;
        const depth = function (list) { return 1 + Math.max.apply(null, [0].concat(list.items.map(function (it) { return it.children ? depth(it.children) : 0; }))); };
        const kids = items.some(function (it) { return it.children; }), detail = items.some(function (it) { return it.detail && it.detail.length; }), d = depth(L);
        const ok = each(items, plain) && (
            pat === 'L1' ? !kids && !detail :
                pat === 'L2' ? !kids :
                    pat === 'L2+' || pat === 'N' ? d <= 2 :
                        pat === 'P' ? !kids && items.every(function (it) { return it.icon; }) :
                            pat === 'C' ? items.length === 1 && !!items[0].children && depth(items[0].children) === 1 :
                                pat === 'T');
        if (!ok) return { why: 'content', def: def };
        const n = pat === 'C' ? items[0].children.items.length : pat === 'T' ? count(L) : items.length;
        if (n < def.min || n > def.max) return { why: 'count', def: def };
        return { def: def, traits: traits(def), nodes: build(def, L, opts || {}), iconOnColor: !!ICON_ON_COLOR[def.name] };
    }

    function dataXml(def, roots, o) {
        const lo = def.id, pts = [], cxn = [], preset = parts().preset(o.preset);
        const cat = function (id) { const m = /\/(colorful|accent\d)/.exec(id); return m ? m[1] : 'accent1'; };
        const empty = '<dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="' + (o.rtl ? 'fa-IR' : 'en-US') + '"/></a:p></dgm:t>';
        const doc = guid();
        pts.push('<dgm:pt modelId="' + doc + '" type="doc"><dgm:prSet loTypeId="' + lo + '" loCatId="' + def.cat + '" qsTypeId="' + preset.qs +
            '" qsCatId="simple" csTypeId="' + preset.cs + '" csCatId="' + cat(preset.cs) + '"/><dgm:spPr/>' + empty + '</dgm:pt>');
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

        // the presentation tree, generated from the definition (smart-art-tree.js)
        const byId = {}, key = {};
        (function walk(ns) { ns.forEach(function (n) { byId[n.id] = n; if (n.key) { key[n.id] = true; key[n.st] = true; } walk(n.kids); }); })(roots);
        const t = treeLib().build(def.xml, { doc: doc, roots: roots }, { id: guid, rtl: o.rtl });
        t.cxns.forEach(function (c) {
            cxn.push('<dgm:cxn modelId="' + guid() + '" type="' + c.type + '" srcId="' + c.src + '" destId="' + c.dest + '" srcOrd="' + c.srcOrd + '" destOrd="' + c.destOrd + '" presId="' + lo + '"/>');
        });
        t.pres.forEach(function (p) {
            const img = p.blip && byId[p.assoc] && byId[p.assoc].rid;
            // the highlighted item: its visible shapes (and its number's) in the accent
            const fill = !img && p.drawn && key[p.assoc] ? '<a:solidFill><a:schemeClr val="accent2"/></a:solidFill>' : '';
            pts.push('<dgm:pt modelId="' + p.id + '" type="pres"><dgm:prSet presAssocID="' + p.assoc + '" presName="' + x(p.name) + '"' +
                (p.lbl ? ' presStyleLbl="' + p.lbl + '" presStyleIdx="' + p.idx + '"' : '') + ' presStyleCnt="' + p.cnt + '">' +
                (p.vars ? '<dgm:presLayoutVars>' + p.vars + '</dgm:presLayoutVars>' : '') + '</dgm:prSet>' +
                (img ? '<dgm:spPr><a:blipFill rotWithShape="1"><a:blip xmlns:r="' + NS_R + '" r:embed="' + img + '"/><a:srcRect/><a:stretch><a:fillRect/></a:stretch></a:blipFill></dgm:spPr>' :
                    fill ? '<dgm:spPr>' + fill + '</dgm:spPr>' : '<dgm:spPr/>') + '</dgm:pt>');
        });
        return HEAD + '<dgm:dataModel xmlns:dgm="' + NS_D + '" xmlns:a="' + NS_A + '"><dgm:ptLst>' + pts.join('') +
            '</dgm:ptLst><dgm:cxnLst>' + cxn.join('') + '</dgm:cxnLst><dgm:bg/><dgm:whole/></dgm:dataModel>';
    }

    /**
     * One slide: Kelk's marked shapes out, a graphicFrame and its parts in. smart: { def, nodes, box (in) };
     * o: { rtl, para(node), alt, image(node) → { base64 } for a picture layout's icon, preset: the style preset's key }
     */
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
        {
            (function walk(ns) {
                ns.forEach(function (k) {
                    const im = k.icon && o.image ? o.image(k, smart) : null;
                    if (im) { k.rid = 'rId' + (media.length + 1); media.push({ rid: k.rid, name: 'kelkSmartArt' + n + '-' + media.length + '.png', base64: im.base64 }); }
                    walk(k.kids);
                });
            })(smart.nodes);
        }
        part('dm', 'data', dataXml(smart.def, smart.nodes, o), CT + 'diagramData+xml', REL + 'diagramData');
        if (media.length) {
            media.forEach(function (m) { zip.file('ppt/media/' + m.name, m.base64, { base64: true }); });
            zip.file('ppt/diagrams/_rels/data' + n + '.xml.rels', HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                media.map(function (m) { return '<Relationship Id="' + m.rid + '" Type="' + REL + 'image" Target="../media/' + m.name + '"/>'; }).join('') + '</Relationships>');
        }
        const preset = parts().preset(o.preset);
        part('lo', 'layout', smart.def.xml, CT + 'diagramLayout+xml', REL + 'diagramLayout');
        part('qs', 'quickStyle', parts().STYLES[preset.qs], CT + 'diagramStyle+xml', REL + 'diagramQuickStyle');
        part('cs', 'colors', parts().COLORS[preset.cs], CT + 'diagramColors+xml', REL + 'diagramColors');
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
    const SmartArt = { TYPES: TYPES, pick: pick, auto: auto, gallery: gallery, traits: traits, apply: apply, themeAccents: themeAccents };
    if (typeof module !== 'undefined' && module.exports) module.exports = SmartArt;
    else global.SmartArt = SmartArt;
})(typeof window !== 'undefined' ? window : this);

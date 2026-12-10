/**
 * SmartArtLayouts — Kelk's own SmartArt layout definitions (data for smart-art.js), under Kelk's own names (urn:kelk/…):
 *   dots, dotsV     a timeline: small dots on a line, the label on one side, its text on the other
 *   steps, stepsV   numbered circles on a line (the number is the text between two items, as Office's layouts keep it)
 *   pyramid         a pyramid, top first; second-level text in a block beside each level
 *   names           Office's Organization Chart (smart-art-parts.js) with a small box for a title on every box
 *   chevrons        Office's Basic Chevron Process with its text's size capped
 * Each follows the graphic's direction (dir), and text starts at a size that suits a slide and shrinks to fit.
 */
(function (global) {
    'use strict';
    const NS_D = 'http://schemas.openxmlformats.org/drawingml/2006/diagram', NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
    const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const shape = function (type, more) { return '<dgm:shape xmlns:r="' + NS_R + '"' + (type ? ' type="' + type + '"' : '') + ' r:blip=""' + (more || '') + '><dgm:adjLst/></dgm:shape>'; };
    const param = function (o) { return Object.keys(o).map(function (k) { return '<dgm:param type="' + k + '" val="' + o[k] + '"/>'; }).join(''); };
    const alg = function (type, o) { return '<dgm:alg type="' + type + '">' + param(o || {}) + '</dgm:alg>'; };
    const list = function (c) { return '<dgm:constrLst>' + c + '</dgm:constrLst>'; };
    /** Places of a composite's child: { l: ['w', 0.5], … } — a type, what it is measured by, the share. */
    const at = function (name, o) { return Object.keys(o).map(function (k) { return '<dgm:constr type="' + k + '" for="ch" forName="' + name + '" refType="' + o[k][0] + '" fact="' + o[k][1] + '"/>'; }).join(''); };
    const equal = function (names) { return names.map(function (n) { return '<dgm:constr type="primFontSz" for="des" forName="' + n + '" op="equ"/>'; }).join(''); };
    /** One thing when the graphic runs from the left, another from the right. */
    const byDir = function (name, ltr, rtl) {
        return '<dgm:choose name="' + name + '"><dgm:if name="' + name + 'Norm" func="var" arg="dir" op="equ" val="norm">' + ltr + '</dgm:if><dgm:else name="' + name + 'Rev">' + rtl + '</dgm:else></dgm:choose>';
    };
    const box = function (name, type, label) { return '<dgm:layoutNode name="' + name + '" styleLbl="' + label + '">' + alg('sp') + shape(type) + '<dgm:presOf/><dgm:constrLst/><dgm:ruleLst/></dgm:layoutNode>'; };
    /** A node holding text (o.of: whose), from o.size down to 7 pt. */
    const text = function (name, o) {
        const sizes = ['primFontSz', 'secFontSz'];
        return '<dgm:layoutNode name="' + name + '" styleLbl="' + o.label + '"><dgm:varLst><dgm:chMax val="0"/><dgm:chPref val="0"/></dgm:varLst>' +
            alg('tx', { parTxLTRAlign: o.align[0], parTxRTLAlign: o.align[1], txAnchorVert: o.anchor || 'mid' }) + shape(o.shape || 'rect', o.hide ? ' hideGeom="1"' : '') +
            '<dgm:presOf ' + o.of + '/>' + list(sizes.map(function (t) { return '<dgm:constr type="' + t + '" val="' + o.size + '"/>'; }).join('') +
                ['lMarg', 'rMarg', 'tMarg', 'bMarg'].map(function (t) { return '<dgm:constr type="' + t + '" refType="primFontSz" fact="' + (o.margin || 0.15) + '"/>'; }).join('')) +
            '<dgm:ruleLst>' + sizes.map(function (t) { return '<dgm:rule type="' + t + '" val="7" fact="NaN" max="NaN"/>'; }).join('') + '</dgm:ruleLst></dgm:layoutNode>';
    };
    /** The text between this item and the next (the last has one too): a number, a title. */
    const between = function (name, node) { return '<dgm:forEach name="' + name + '" axis="followSib" ptType="sibTrans" hideLastTrans="0" cnt="1">' + node + '</dgm:forEach>'; };
    const SELF = 'axis="self" ptType="node"', BELOW = 'axis="des" ptType="node"', TRANS = 'axis="self" ptType="sibTrans"';
    const CTR = ['ctr', 'ctr'], START = ['l', 'r'], END = ['r', 'l'];
    const def = function (name, cat, title, body) {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<dgm:layoutDef xmlns:dgm="' + NS_D + '" xmlns:a="' + NS_A + '" uniqueId="urn:kelk/smartart/' + name + '"><dgm:title val="' + title + '"/><dgm:desc val=""/>' +
            '<dgm:catLst><dgm:cat type="' + cat + '" pri="1000"/></dgm:catLst>' + body + '</dgm:layoutDef>';
    };

    /** One of Office's definitions, changed: under a name of Kelk's own. */
    const renamed = function (xml, name, title) { return xml.replace(/uniqueId="[^"]*"/, 'uniqueId="urn:kelk/smartart/' + name + '"').replace(/<dgm:title val="[^"]*"\/>/, '<dgm:title val="' + title + '"/>'); };

    /** The items side by side (or one under another), each a composite; the pieces of the line meet, with no gap. */
    // (the line's style has no outline: node1's white one hid the thin line in PowerPoint's thumbnails and PNG export)
    function line(vertical, numbered) {
        const mid = numbered ? 'num' : 'dot', one = { l: ['w', 0], w: ['w', 1] }, all = { t: ['h', 0], h: ['h', 1] };
        let places;
        if (vertical) {
            const d = numbered ? 0.062 : 0.02;
            const put = function (c, title, tx) {
                return list(at('bar', Object.assign({ ctrX: ['w', c], w: ['w', 0.003] }, all)) + at(mid, { ctrX: ['w', c], ctrY: ['h', 0.5], w: ['w', d], h: ['w', d] }) + at('title', title) + at('text', tx));
            };
            places = numbered
                ? byDir('place', put(0.05, { l: ['w', 0.1], w: ['w', 0.9], t: ['h', 0.06], h: ['h', 0.42] }, { l: ['w', 0.1], w: ['w', 0.9], t: ['h', 0.48], h: ['h', 0.46] }),
                    put(0.95, { l: ['w', 0], w: ['w', 0.9], t: ['h', 0.06], h: ['h', 0.42] }, { l: ['w', 0], w: ['w', 0.9], t: ['h', 0.48], h: ['h', 0.46] }))
                : byDir('place', put(0.26, Object.assign({ l: ['w', 0], w: ['w', 0.23] }, all), Object.assign({ l: ['w', 0.29], w: ['w', 0.71] }, all)),
                    put(0.74, Object.assign({ l: ['w', 0.77], w: ['w', 0.23] }, all), Object.assign({ l: ['w', 0], w: ['w', 0.71] }, all)));
        } else {
            const d = numbered ? 0.16 : 0.05;
            places = list(at('bar', Object.assign({ ctrY: ['h', 0.42], h: ['h', 0.008] }, one)) + at(mid, { ctrX: ['w', 0.5], ctrY: ['h', 0.42], w: ['h', d], h: ['h', d] }) +
                at('title', Object.assign({ t: ['h', 0.05], h: ['h', numbered ? 0.26 : 0.31] }, one)) + at('text', { l: ['w', 0.04], w: ['w', 0.92], t: ['h', numbered ? 0.53 : 0.48], h: ['h', 0.47] }));
        }
        const below = vertical && numbered;
        return '<dgm:layoutNode name="root"><dgm:varLst><dgm:dir/></dgm:varLst>' + (vertical ? alg('lin', { linDir: 'fromT' }) : byDir('flow', alg('lin', { linDir: 'fromL' }), alg('lin', { linDir: 'fromR' }))) + shape() + '<dgm:presOf/>' +
            list('<dgm:constr type="w" for="ch" forName="item" refType="w"/><dgm:constr type="h" for="ch" forName="item" refType="h"/>' + equal(['title', 'text'])) + '<dgm:ruleLst/>' +
            '<dgm:forEach name="each" axis="ch" ptType="node"><dgm:layoutNode name="item">' + alg('composite') + shape() + '<dgm:presOf/>' + places + '<dgm:ruleLst/>' + box('bar', 'rect', 'dkBgShp') +
            (numbered ? between('number', text('num', { label: 'node1', align: CTR, shape: 'ellipse', of: TRANS, size: 20, margin: 0.05 })) : box('dot', 'ellipse', 'node1')) +
            text('title', { label: 'revTx', align: vertical ? (numbered ? START : END) : CTR, anchor: vertical && !numbered ? 'mid' : 'b', of: SELF, size: 18 }) +
            text('text', { label: 'revTx', align: vertical ? START : CTR, anchor: vertical && !below ? 'mid' : 't', of: BELOW, size: 14 }) +
            '</dgm:layoutNode></dgm:forEach></dgm:layoutNode>';
    }

    function pyramid() {
        const pyra = function (side) { return alg('pyra', { linDir: 'fromB', txDir: 'fromT', pyraAcctPos: side, pyraAcctTxMar: 'step', pyraAcctBkgdNode: 'side', pyraAcctTxNode: 'note', pyraLvlNode: 'level' }); };
        const unit = function (n) { return ['ctrX', 'ctrY', 'w', 'h'].map(function (t) { return '<dgm:constr type="' + t + '" for="ch" forName="' + n + '" val="1"/>'; }).join(''); };
        const ratio = function (v) { return list(equal(['level']) + '<dgm:constr type="secFontSz" for="des" forName="note" op="equ"/><dgm:constr type="pyraAcctRatio" val="' + v + '"/>'); };
        return '<dgm:layoutNode name="root"><dgm:varLst><dgm:dir/></dgm:varLst>' + byDir('flow', pyra('aft'), pyra('bef')) + shape() + '<dgm:presOf/>' +
            '<dgm:choose name="notes"><dgm:if name="withNotes" axis="root des" ptType="all node" func="maxDepth" op="gte" val="2">' + ratio(0.45) + '</dgm:if><dgm:else name="noNotes">' + ratio(0) + '</dgm:else></dgm:choose><dgm:ruleLst/>' +
            '<dgm:forEach name="each" axis="ch" ptType="node"><dgm:layoutNode name="item">' + alg('composite', { horzAlign: 'none' }) + shape() + '<dgm:presOf/>' + list(unit('side') + unit('note') + unit('level')) + '<dgm:ruleLst/>' +
            '<dgm:choose name="hasNote"><dgm:if name="note1" axis="ch" ptType="node" func="cnt" op="gte" val="1">' +
            '<dgm:layoutNode name="side" styleLbl="alignAcc1">' + alg('sp') + shape('nonIsoscelesTrapezoid') + '<dgm:presOf ' + BELOW + '/><dgm:constrLst/><dgm:ruleLst/></dgm:layoutNode>' +
            text('note', { label: 'alignAcc1', align: START, shape: 'nonIsoscelesTrapezoid', hide: true, of: BELOW, size: 14 }) +
            '</dgm:if><dgm:else name="note0"/></dgm:choose>' + text('level', { label: 'node1', align: CTR, shape: 'trapezoid', of: SELF, size: 20 }) +
            '</dgm:layoutNode></dgm:forEach></dgm:layoutNode>';
    }

    /**
     * Organization Chart with a title box over each box's lower corner, as in Office's Name and Title Organization Chart
     * (its text: the one between two boxes). The title box ends where its composite does: below it, PowerPoint
     * flattened every box.
     */
    function names(org) {
        let s = renamed(org, 'names', 'Names and titles (Kelk)');
        ['1', '', '3'].forEach(function (k) {
            const tall = '<dgm:constr type="h" for="ch" forName="rootText' + k + '" refType="h"/>';
            s = s.split(tall).join(at('rootText' + k, { h: ['h', 0.9] }) + at('titleText' + k, { l: ['w', 0.2], t: ['h', 0.7], w: ['w', 0.9], h: ['h', 0.3] }));
            const i = s.indexOf('<dgm:layoutNode name="rootText' + k + '"'), j = s.indexOf('</dgm:layoutNode>', i) + 17;
            s = s.slice(0, j) + between('titleFor' + k, text('titleText' + k, { label: 'fgAcc1', align: CTR, of: TRANS, size: 14, margin: 0.05 })) + s.slice(j);
        });
        return s.replace('<dgm:constr type="primFontSz" for="des" ptType="node" op="equ"/>', function (m) { return m + equal(['titleText1', 'titleText', 'titleText3']); });
    }

    /** Basic Chevron Process with its text capped at 24 and 18 pt: Office's grows until short steps outdo the slide's title. */
    function chevrons(process) {
        return renamed(process, 'process', 'Process (Kelk)').replace(/type="primFontSz" val="100"/g, 'type="primFontSz" val="24"').replace(/type="secFontSz" val="100"/g, 'type="secFontSz" val="18"');
    }

    const SmartArtLayouts = {
        dots: function () { return def('timeline', 'process', 'Timeline (Kelk)', line(false, false)); },
        dotsV: function () { return def('timeline-vertical', 'process', 'Vertical timeline (Kelk)', line(true, false)); },
        steps: function () { return def('steps', 'process', 'Numbered steps (Kelk)', line(false, true)); },
        stepsV: function () { return def('steps-vertical', 'process', 'Vertical numbered steps (Kelk)', line(true, true)); },
        pyramid: function () { return def('pyramid', 'pyramid', 'Pyramid (Kelk)', pyramid()); },
        names: function (parts) { return names(parts.orgChart1); },
        chevrons: function (parts) { return chevrons(parts.chevron1); }
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = SmartArtLayouts;
    else global.SmartArtLayouts = SmartArtLayouts;
})(typeof window !== 'undefined' ? window : this);

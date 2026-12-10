/**
 * Kelk.preview — Markdown → sanitized HTML in the preview pane:
 * marked (GFM + MathCore formulas) → DOMPurify → images → highlight.js →
 * lib/html/preview-builder.js (HtmlBuilder's logic and stylesheet: table of contents,
 * directions, table widths, code frames with copy buttons, formulas).
 * This file keeps only the pane: rendering on input, copying, the stylesheet
 * slot; the dark theme and pane spacing are styles/preview.css.
 * html() hands the builders the preview WITHOUT the BidiView classes and with
 * the formulas still as placeholders (data-tex); the code frames they strip
 * themselves.
 */
(function (K) {
    'use strict';

    let box, clean = '', mathRun = 0, soon = 0, docStale = false;

    // DOMPurify's own URI rules: http(s), mailto, tel, relative names; data: for images.
    // The document shares the page with the app: its id / name values get DOMPurify's
    // "user-content-" prefix (a <div id="toasts"> cannot take over the app's elements), and no
    // <style> (it would restyle the app) or form control (a fake dialog) reaches the pane.
    const PURIFY = {
        ADD_ATTR: ['target', 'dir', 'align'],
        SANITIZE_NAMED_PROPS: true,
        FORBID_TAGS: ['form', 'input', 'button', 'textarea', 'select', 'style']
    };
    const NAMED_PREFIX = 'user-content-';

    const TASK = 'data-kelk-task';

    /**
     * A task-list checkbox (GFM "- [ ]", marked's <input type="checkbox" disabled>) is the one
     * input a document has: the sanitiser leaves a mark in its place (the <input> itself is
     * forbidden), and taskBoxes() puts a disabled checkbox made by the app back.
     */
    function markTask(node, data) {
        if (data.tagName !== 'input' || !node.parentNode) return;
        if (String(node.getAttribute('type') || '').toLowerCase() !== 'checkbox') return;
        const mark = node.ownerDocument.createElement('span');
        mark.setAttribute(TASK, node.hasAttribute('checked') ? 'done' : 'open');
        node.parentNode.insertBefore(mark, node);
    }
    function taskBoxes(root) {
        K.$$('span[' + TASK + ']', root).forEach(function (mark) {
            const box = document.createElement('input');
            if (mark.getAttribute(TASK) === 'done') box.setAttribute('checked', '');
            box.setAttribute('disabled', '');
            box.setAttribute('type', 'checkbox');
            mark.replaceWith(box);
        });
    }

    /**
     * The pane only — WCAG fixes found by tools/check/check-a11y.js. Applied after `clean` is taken for the builders and
     * stripped again by copyAll() (unA11y), so neither the exports nor Copy carry them; every attribute set here
     * is marked with A11Y.
     * - a task checkbox (tight list: li > input; loose list: li > p > input) is named by its item's own text, its
     *   nested lists left out (axe `label`);
     * - scrollers(): a code block or display formula whose content is wider than its box can be reached and
     *   scrolled from the keyboard (axe `scrollable-region-focusable`): tabindex="0" on the element that scrolls —
     *   only while it really overflows, so a short block adds no tab stop. Re-checked on every render (the pane's
     *   resize and the web fonts' arrival re-render) and once the formulas are typeset.
     */
    const A11Y = 'data-kelk-a11y';
    function a11y(root) {
        K.$$('li input[type="checkbox"]', root).forEach(function (box) {
            const li = box.closest('li');
            if (!li) return;
            const own = li.cloneNode(true);
            K.$$('ul, ol', own).forEach(function (l) { l.remove(); });
            const name = own.textContent.replace(/\s+/g, ' ').trim().slice(0, 120);
            if (name) { box.setAttribute('aria-label', name); box.setAttribute(A11Y, 'aria-label'); }
        });
        scrollers(root);
    }
    function scrollers(root) {
        const overflows = function (el) { return el.scrollWidth > el.clientWidth + 1; };
        K.$$('pre, .kelk-math', root).forEach(function (el) {
            const code = el.tagName === 'PRE' ? el.querySelector(':scope > code') : null;
            [el, code].forEach(function (x) {
                if (x && x.getAttribute(A11Y) === 'tabindex') { x.removeAttribute('tabindex'); x.removeAttribute(A11Y); }
            });
            const target = code && overflows(code) ? code : overflows(el) ? el : null;
            if (target && !target.hasAttribute('tabindex')) {
                target.setAttribute('tabindex', '0');
                target.setAttribute(A11Y, 'tabindex');
            }
        });
    }
    /** A copy of the pane without what a11y() added (for Copy). */
    function unA11y(root) {
        K.$$('[' + A11Y + ']', root).forEach(function (el) {
            const a = el.getAttribute(A11Y);
            if (a === 'aria-label' || a === 'tabindex') el.removeAttribute(a);
            el.removeAttribute(A11Y);
        });
        return root;
    }

    /** HTML of the user through DOMPurify with the preview's rules; without DOMPurify only its text is kept. */
    function sanitize(html) {
        if (typeof DOMPurify !== 'undefined') {
            DOMPurify.addHook('uponSanitizeElement', markTask);
            try { return DOMPurify.sanitize(String(html || ''), PURIFY); }
            finally { DOMPurify.removeHook('uponSanitizeElement', markTask); }
        }
        const t = document.createElement('template');
        t.innerHTML = String(html || '');
        return String(t.content.textContent || '').replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    /**
     * After the prefix, a link of the document to one of its own ids ([x](#part) → <a id="part">)
     * points to the prefixed id; web links open a new tab, and every link that does gets
     * rel="noopener noreferrer".
     */
    function fixLinks(root) {
        // the prefixed names: ids, and the name of an <a name> anchor or an image <map>
        const named = {};
        K.$$('[id], a[name], map[name]', root).forEach(function (el) {
            if (el.id) named[el.id] = true;
            if (el.getAttribute('name')) named[el.getAttribute('name')] = true;
        });
        function follow(el, attr) {
            let id = el.getAttribute(attr).slice(1);
            try { id = decodeURIComponent(id); } catch (e) { /* as written */ }
            if (!id || id.indexOf(NAMED_PREFIX) === 0) return;
            if (named[NAMED_PREFIX + id]) el.setAttribute(attr, '#' + NAMED_PREFIX + id);
        }
        K.$$('a[href^="#"], area[href^="#"]', root).forEach(function (a) { follow(a, 'href'); });
        K.$$('img[usemap^="#"]', root).forEach(function (img) { follow(img, 'usemap'); });
        K.$$('a[href^="http"]', root).forEach(function (a) { a.target = '_blank'; });
        K.$$('a[target], area[target]', root).forEach(function (a) { a.rel = 'noopener noreferrer'; });
    }

    // ── the app's dark theme: the document's own colors, translated for the preview only ──────
    // The exports keep the chosen colors; in the dark preview a light fill becomes a dark fill of
    // the same hue, a line a lighter one, a text color a light one — so tables, code and quotes
    // read like the rest of the dark page and their text turns light by itself (BuilderBase.isDarkColor).

    function hexToHsl(hex) {
        const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex || '').trim());
        if (!m) return null;
        const r = parseInt(m[1], 16) / 255, g = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
        let h = 0, s = 0;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
            h /= 6;
        }
        return { h: h, s: s, l: l };
    }
    function hslToHex(c) {
        const f = function (n) {
            const k = (n + c.h * 12) % 12, a = c.s * Math.min(c.l, 1 - c.l);
            const v = c.l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
            return ('0' + Math.round(v * 255).toString(16)).slice(-2);
        };
        return '#' + f(0) + f(8) + f(4);
    }
    const NAMED = { black: '#000000', white: '#ffffff', darkgreen: '#006400', gray: '#808080', grey: '#808080', windowtext: '#000000' };
    const asHex = function (c) { c = String(c || '').trim().toLowerCase(); return NAMED[c] || c; };
    /** A fill: a light one turns into a dark fill of its hue, just above the page (#1e2124). */
    function darkFill(c) {
        const x = hexToHsl(asHex(c));
        if (!x || x.l < 0.5) return c;                           // already dark: as chosen
        return hslToHex({ h: x.h, s: Math.min(x.s, 0.32), l: 0.14 + (1 - x.l) * 0.9 });
    }
    /** A line: colored lines keep their hue at mid lightness, gray and black ones a quiet gray. */
    function darkLine(c) {
        const x = hexToHsl(asHex(c));
        if (!x) return c;
        return x.s >= 0.2 ? hslToHex({ h: x.h, s: Math.min(x.s, 0.55), l: 0.55 }) : hslToHex({ h: x.h, s: x.s, l: 0.34 });
    }
    /** A text color: a dark one turns light, keeping a little of its hue. */
    function darkText(c) {
        const x = hexToHsl(asHex(c));
        if (!x || x.l >= 0.6) return c;
        return hslToHex({ h: x.h, s: Math.min(x.s, 0.3), l: Math.min(0.88, Math.max(0.72, 1 - x.l)) });
    }
    /** "0.75pt solid #d4d0c8" → the same border with darkLine's color. */
    function darkBorder(b) {
        return String(b || '').replace(/(#[0-9a-f]{3,6}\b|\b(?:black|darkgreen|gray|grey|windowtext)\b)/i, function (c) { return darkLine(c); });
    }
    /**
     * Designed tables in the dark theme (3.8.0), in the pane only (`clean` is taken before): the table's and its
     * cells' own fills, text colors and lines translated like the table style's — a light fill becomes a dark one
     * of the same hue, its text light — so a designed cover reads like the rest of the dark page.
     */
    function darkDesigned(root) {
        K.$$('table.kelk-designed', root).forEach(function (table) {
            [table].concat(K.$$('td, th', table).filter(function (c) { return c.closest('table') === table; })).forEach(function (el) {
                const st = el.style;
                if (st.backgroundColor) st.backgroundColor = darkFill(asHex(rgbHex(st.backgroundColor)));
                if (st.color) st.color = darkText(asHex(rgbHex(st.color)));
                ['Top', 'Right', 'Bottom', 'Left'].forEach(function (sd) {
                    const c = st['border' + sd + 'Color'];
                    if (c) st['border' + sd + 'Color'] = darkLine(asHex(rgbHex(c)));
                });
            });
        });
    }
    /** 'rgb(r, g, b)' (the style object's form) → '#rrggbb'; anything else as it is. */
    function rgbHex(c) {
        const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(String(c || ''));
        if (!m) return c;
        return '#' + [m[1], m[2], m[3]].map(function (n) { return ('0' + (+n).toString(16)).slice(-2); }).join('');
    }

    /** Translate a preview builder's document colors for the dark theme. */
    function darkPaper(pb) {
        const T = pb.getTemplateOptions();
        const bar = darkFill(T.codeHeaderBg || '#EDEDED');
        pb.setTemplateOptions({
            codeBlockBg: darkFill(T.codeBlockBg || '#FFFDF7'),
            codeHeaderBg: bar,
            codeHeaderColor: BuilderBase.isDarkColor(bar) ? '#c9c5bd' : (T.codeHeaderColor || '#595959'),
            codeBlockBorder: darkBorder(T.codeBlockBorder || '1px solid darkgreen'),
            quoteBg: T.quoteBg ? darkFill(T.quoteBg) : T.quoteBg,
            quoteBorderColor: darkLine(T.quoteBorderColor || '#C07030'),
            quoteTextColor: darkText(T.quoteTextColor || '#4A4A4A'),
            tableHeaderBg: darkFill(T.tableHeaderBg || '#D9E2F3'),
            tocHeadingColor: darkText(T.tocHeadingColor || '#2F5496'),
            linkColor: darkText(T.linkColor || '#0563C1')
        });
        const st = pb._config.tableStyle;
        if (st) pb.setTableStyle(Object.assign({}, st, {
            headerColor: st.headerColor ? darkFill(st.headerColor) : null,
            stripeColor: st.stripeColor ? darkFill(st.stripeColor) : darkFill(BuilderBase.TABLE_STYLE_DEFAULTS.stripeColor),
            borderColor: darkLine(st.borderColor || BuilderBase.TABLE_STYLE_DEFAULTS.borderColor)
        }));
    }

    K.preview = {
        /** The dark theme's color translation (the Excel view's sheets use it too: scripts/sheets.js). */
        dark: { fill: darkFill, line: darkLine, text: darkText },

        init: function () {
            box = K.$('#preview');
            if (typeof marked !== 'undefined') marked.setOptions({ gfm: true, breaks: false });
            if (typeof marked !== 'undefined' && typeof MathCore !== 'undefined') {
                MathCore.configure(K.config.math || {});
                marked.use(MathCore.markedExtension());
                const mst = document.createElement('style');
                mst.id = 'mathcore-css';
                mst.textContent = MathCore.css();
                document.head.appendChild(mst);
            }
            if (typeof BidiView !== 'undefined') {           // the classes' CSS, once
                const st = document.createElement('style');
                st.id = 'bidiview-css';
                st.textContent = BidiView.css();
                document.head.appendChild(st);
            }
            this.render();
            // web fonts that arrive after the first drawing change text widths (tables are fitted
            // to them): draw again once they are in
            if (document.fonts && document.fonts.addEventListener) {
                let ft = 0;
                const again = function () { clearTimeout(ft); ft = setTimeout(function () { K.preview.render(); }, 120); };
                document.fonts.addEventListener('loadingdone', again);
                if (document.fonts.ready) document.fonts.ready.then(again);
            }
            // table widths and sides are fitted to the pane's width: when it changes (window,
            // Settings opened or closed, maximize, layout), draw again after a short pause
            if (typeof ResizeObserver !== 'undefined') {
                let lastW = box.clientWidth, timer = 0;
                const self = this;
                new ResizeObserver(function () {
                    const w = box.clientWidth;
                    if (Math.abs(w - lastW) < 2) return;
                    lastW = w;
                    clearTimeout(timer);
                    timer = setTimeout(function () { self.render(); }, 150);
                }).observe(box);
            }
        },

        /**
         * The rendered, sanitized HTML for the builders: highlighted, taken
         * BEFORE BidiView and the code frames decorate it, so they decide
         * directions and frame code on exactly the Markdown's HTML.
         */
        html: function () {
            if (box && docStale) this.renderDoc();      // the Slides view leaves the document undrawn until it is needed
            return box ? clean : '';
        },
        /** HTML of the user (the document, the custom header / footer) through the preview's sanitiser. */
        sanitize: sanitize,

        /** Document direction the preview decided ('rtl' | 'ltr'). */
        dir: function () { return (box && box.getAttribute('dir')) || 'rtl'; },

        /** Draw after a pause (typing: `ms`, default config.renderMs); a newer call or a render() replaces it. */
        renderSoon: function (ms) {
            clearTimeout(soon);
            soon = setTimeout(function () { K.preview.render(); }, ms == null ? K.config.renderMs : ms);
        },

        /**
         * A drawing still waiting (renderSoon) is made now: whoever reads html() or the page's
         * title right after a keystroke (the exports, Copy) gets the text as typed.
         */
        flush: function () { if (soon) this.render(); },

        /**
         * Draw the preview of the active view. In the Slides view only the slides are drawn (Kelk.slides), in the
         * Excel view only the sheets (scripts/sheets.js, loaded on first use); the document is drawn when its HTML is
         * asked for (an export) or the view changes back.
         */
        render: function () {
            clearTimeout(soon); soon = 0;
            if (!box) return;
            const view = K.slides ? K.slides.view() : 'document';
            if (view === 'slides') { docStale = true; K.names.refresh(); K.slides.render(); return; }
            if (view === 'excel') {
                docStale = true; K.names.refresh();
                K.libs.need('sheets').then(function (sh) { sh.render(); }, function (e) { K.ui.toast(K.i18n.t('failed', e.message), 'error'); });
                return;
            }
            this.renderDoc();
        },

        renderDoc: function () {
            if (!box) return;
            docStale = false;
            const md = K.editor.value();
            if (!md.trim()) {
                // the empty pane's hint is in the interface's language: its direction, not the last document's
                box.innerHTML = ''; clean = '';
                box.setAttribute('dir', K.i18n.dir());
                K.names.refresh(); return;
            }
            // Settings → Text → line breaks: a single new line is a line break (as chat apps show a model's
            // answer) — on by default; off: GFM's soft break, the lines of a paragraph run together
            let html = marked.parse(md, { breaks: K.store.get('text.breaks') !== false });
            box.innerHTML = sanitize(html);
            // the CSS subset, designed tables and page breaks (3.8.0) — on the pane itself, so `clean` (every
            // export's input) already has them; the builders run the same step again, which changes nothing
            BidiCore.designHtml(box, { designedTables: K.store.getUi('markdown.designedTables') !== false,
                                       coverSection: K.store.getUi('markdown.coverSection') !== false });
            taskBoxes(box);                              // task-list checkboxes, disabled
            // (the pane's pictures load as they scroll into view, 3.6 — a scanned book's 291 page pictures were all
            // decoded at once; for display only: `clean`, which every export is built from, is taken without it)
            K.$$('img', box).forEach(function (img) { img.setAttribute('loading', 'lazy'); });
            K.images.resolve(box);                       // ![x](name) → registered image
            fixLinks(box);

            // highlight.js: fenced blocks with a language (and plain ones, auto)
            if (typeof hljs !== 'undefined') {
                K.$$('pre code', box).forEach(function (code) {
                    // a block without a language is colored by a guess, but the guess is
                    // not a label: drop the language-* class hljs adds, so neither the
                    // language bar nor the exports show "vbnet" for a box-drawing table
                    const declared = /(?:^|\s)language-\S/.test(code.className);
                    try { hljs.highlightElement(code); } catch (e) { /* unknown language */ }
                    if (!declared) code.className = code.className.replace(/(?:^|\s)language-\S+/g, '').trim();
                });
            }
            clean = box.innerHTML.replace(/(<img\b[^>]*?) loading="lazy"/g, '$1');   // for the builders: before any page decoration

            // the rest is PreviewBuilder (lib): HtmlBuilder's logic and stylesheet, in the pane
            const pb = this.builder();
            if (pb) {
                const cs = getComputedStyle(box);
                const r = pb.decorate(box, {
                    width: box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
                    fontSize: parseFloat(cs.fontSize) || 16,
                    onCopy: function (text, btn) { K.preview.copy(text, btn); }
                });
                box.setAttribute('dir', r.dir);          // the container only (read by names, HTML export)
                this.style(pb, r.dir);
                if (document.documentElement.getAttribute('data-theme') === 'dark') darkDesigned(box);
            } else if (typeof BidiView !== 'undefined') {
                box.setAttribute('dir', BidiView.apply(box, { dir: K.store.get('direction') }).dir);
            }
            K.ui.icons(box);
            a11y(box);
            K.names.refresh();
            this.typesetMath(pb);
        },

        /** A PreviewBuilder configured like the HTML export (null without lib/html/preview-builder.js). */
        builder: function () {
            if (typeof PreviewBuilder === 'undefined' || !K.exporter || !K.exporter._configure) return null;
            try {
                const pb = K.exporter._configure(PreviewBuilder.create(), 'html');
                pb._config.previewLabels = { copy: K.i18n.t('copy') };
                if (document.documentElement.getAttribute('data-theme') === 'dark') darkPaper(pb);
                return pb;
            } catch (e) { return null; }
        },

        /** The document stylesheet (HtmlBuilder's), refreshed when it changes. */
        style: function (pb, dir) {
            let st = document.getElementById('kelk-doc-css');
            if (!st) {
                st = document.createElement('style');
                st.id = 'kelk-doc-css';
                // before the page's own preview rules: they add the pane (padding, dark theme, buttons)
                const pageCss = document.querySelector('link[href*="styles/preview.css"]');
                document.head.insertBefore(st, pageCss || null);
            }
            const css = pb.css(dir);
            if (st.textContent !== css) st.textContent = css;
        },

        /**
         * Formulas → SVG or MathML (as the .html export), after the page is drawn
         * (MathJax is async; it loads with the first formula). A newer render
         * makes an older one stop.
         */
        typesetMath: function (pb) {
            if (typeof MathCore === 'undefined' || !MathCore.hasMath(box)) return;
            const run = ++mathRun;
            const s = K.store.settings();
            const job = pb ? pb.typeset(box) : MathCore.typeset(box, { mode: 'svg', textFont: s.fonts && s.fonts.bidi });
            job.then(function () { if (run === mathRun) scrollers(box); }, function () {});   // wide formulas: keyboard
            job.catch(function (e) {
                if (run !== mathRun) return;
                MathCore.fallbackText(box);
                K.ui.toast(K.i18n.t('mathFailed', e.message), 'error');
            });
        },

        copy: function (text, btn) {
            const done = function () {
                if (!btn) return;
                btn.classList.add('copied');
                setTimeout(function () { btn.classList.remove('copied'); }, 1400);
                K.ui.toast(K.i18n.t('copied'));
            };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
        },

        /** Rich copy of the whole preview (HTML + plain text) for pasting into Word/mail. */
        copyAll: async function () {
            this.flush();
            try {
                if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
                    const clone = unA11y(box.cloneNode(true));   // the pane's own aria-label / tabindex: not the document's
                    if (typeof BidiCore !== 'undefined') BidiCore.unwrapCodeBlocks(clone);
                    if (typeof BidiView !== 'undefined') BidiView.toAttributes(clone);   // Word reads dir, not classes
                    await navigator.clipboard.write([new ClipboardItem({
                        'text/html': new Blob(['<div dir="' + K.preview.dir() + '">' + clone.innerHTML + '</div>'], { type: 'text/html' }),
                        'text/plain': new Blob([box.innerText], { type: 'text/plain' })
                    })]);
                    K.ui.toast(K.i18n.t('copied'));
                }
            } catch (e) {
                K.ui.toast(K.i18n.t('failed', e.message), 'error');
            }
        }
    };
})(window.Kelk = window.Kelk || {});

/**
 * MarkdownImporter - Word / HTML / .docx → Markdown, in one pipeline
 * ============================================================================
 * Version: 3.11.0
 *
 * One path for every source — a .docx file (mammoth), an .html file, rich
 * text pasted from Word or a web page — so they are cleaned the same way and
 * each step runs exactly once:
 *
 *   0. .docx          Word's equations (OMML) read from the zip before mammoth,
 *                     as tokens → $…$ / $$…$$ (MathCore.ommlToTex)
 *   1. parse          inert DOMParser document (nothing loads, no scripts);
 *                     formulas kept aside as their TeX (Kelk, KaTeX — ChatGPT,
 *                     Claude —, MathML with a TeX annotation, MathJax 4, a Kelk
 *                     formula picture — alt = its TeX) and
 *                     written back at the end as $…$ / $$…$$
 *   2. word           Word HTML only: list paragraphs (mso-list) → real
 *                     <ul>/<ol> with levels, list markers taken from Word's
 *                     own <![if !supportLists]> part, <o:p> and Mso junk out
 *   3. sanitize       DOMPurify once (when loaded), then only the attributes
 *                     Markdown can use are kept (href, src, alt, title, dir,
 *                     colspan, rowspan, class="language-*")
 *   4. structure      spans/fonts unwrapped, empty paragraphs dropped,
 *                     <p> in list items unwrapped, headings/bold from Word
 *                     styles, table cells flattened (blocks → <br>), header
 *                     row made (<thead>)
 *   5. nested tables  'extract' (default): each nested table becomes its own
 *                     Markdown table below its parent, with a reference in
 *                     the cell (↳ Table 1.1) — any depth; 'html': the outer
 *                     table stays raw HTML (lossless; Markdown renderers and
 *                     the builders read it)
 *   6. turndown       GFM tables/strike, fenced code with language, images
 *                     as Markdown (or HTML, or dropped), <br> kept in cells
 *   7. tidy           blank lines collapsed, trailing spaces removed
 *
 * Needs: TurndownService (+ turndown-plugin-gfm). Optional: DOMPurify,
 * mammoth (for .docx).
 *
 * @example
 *   const imp = MarkdownImporter.create({ nestedTables: 'extract', labels: { table: 'جدول' } });
 *   const { markdown } = imp.fromHtml(clipboardHtml);
 *   const r = await imp.fromDocx(arrayBuffer);        // r.markdown, r.messages
 *   imp.fromDataTransfer(event.clipboardData)         // null when there is no HTML
 */
(function (global) {
    'use strict';

    const DEFAULTS = Object.freeze({
        nestedTables: 'extract',    // 'extract' | 'html'
        maxNestedDepth: 5,          // 'extract': deeper tables stay raw HTML
        images: 'markdown',         // 'markdown' | 'html' | 'drop'
        onImage: null,              // .docx: async ({ bytes, contentType, alt, index }) → the picture's src (a short name), so
                                    // the text does not carry it as a data URI; none (or null back): a data URI, as before
        labels: Object.freeze({ table: 'Table' }),   // text of the nested-table references
        keepDir: true,              // keep dir="rtl|ltr" on blocks (as HTML is dropped anyway)
        mergedRows: 'empty',        // a cell merged over rows: 'empty': first row only (the default since 3.1) | 'repeat' in each row
        asciiNumbers: true,         // digits ۰–۹ ٠–٩ → 0–9; in a number ٬ ، → ,  ٫ → .  ٪ → %  (code untouched)
        persianLetters: true        // in a Persian text (پ چ ژ گ in it): ي ك ى → ی ک ی; ە ھ → ه unless Urdu or Kurdish (code untouched)
    });

    /**
     * Numbers and letters written out (options.asciiNumbers, options.persianLetters), as PDF import does: the characters a
     * keyboard types and a search finds. Digits of any system become ASCII; inside a number the Arabic thousands
     * separator and comma become «,», the decimal separator «.», the percent sign next to a digit «%». In a Persian text
     * (پ چ ژ گ in it) the Arabic yeh, kaf and alef maksura become Persian, and ە ھ become ه unless the text has Urdu or
     * Kurdish letters (ٹ ڈ ڑ ں ے ڕ ڵ ۆ ێ: theirs are letters of their own). Fenced code and inline code are left as they are.
     */
    function writeOut(md, o) {
        const nums = !o || o.asciiNumbers !== false, letters = (!o || o.persianLetters !== false) && /[\u067E\u0686\u0698\u06AF]/.test(md);
        const heh = letters && !/[\u0679\u0688\u0691\u06BA\u06D2\u0695\u06B5\u06C6\u06CE]/.test(md);
        if (!nums && !letters) return md;
        const text = function (t) {
            if (nums) {
                t = t.replace(/[\u06F0-\u06F9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48); })
                     .replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); })
                     .replace(/([0-9])[\u066C\u060C](?=[0-9])/g, '$1,').replace(/([0-9])\u066B(?=[0-9])/g, '$1.')
                     .replace(/([0-9])\u066A|\u066A(?=[0-9])/g, function (m, d) { return d ? d + '%' : '%'; });
            }
            if (letters) t = t.replace(/[\u064A\u0649]/g, '\u06CC').replace(/\u0643/g, '\u06A9');
            if (heh) t = t.replace(/[\u06D5\u06BE]/g, '\u0647');
            return t;
        };
        let fence = null;
        return md.split('\n').map(function (line) {
            const f = /^\s*(`{3,}|~{3,})/.exec(line);
            if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; return line; }
            if (f) { fence = f[1]; return line; }
            // (inline code: a run of backticks to the same run)
            return line.split(/(`+[^`]*?`+)/).map(function (part, i) { return i % 2 ? part : text(part); }).join('');
        }).join('\n');
    }

    const KEEP_ATTR = { href: 1, src: 1, alt: 1, title: 1, colspan: 1, rowspan: 1, dir: 1, start: 1 };
    const BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|BLOCKQUOTE|PRE|HR|SECTION|ARTICLE|HEADER|FOOTER|FIGURE|FIGCAPTION)$/;
    const LIST_MARKER_TEXT = /^[\s\u00A0]*([\u00B7\u2022\u25AA\u25CF\u25CB\u25E6\u2023\u2043\u25BA\u00A7\u00D8\u00FCo\-*]|\(?[0-9a-zA-Z\u06F0-\u06F9\u0660-\u0669]{1,4}[.)])[\s\u00A0]*$/;

    // a formula kept aside (see _mathTokens): letters only, nothing Markdown escapes
    function MATH_TOKEN(i) { return '\u27E6KMATH' + i + '\u27E7'; }

    function restoreMath(md, formulas) {
        if (!formulas.length) return md;
        return md.replace(/\u27E6KMATH(\d+)\u27E7/g, function (m, i) {
            const f = formulas[+i];
            if (!f) return m;
            const tex = f.tex.replace(/\n\s*\n/g, '\n');
            return f.display ? '\n\n$$\n' + tex + '\n$$\n\n' : '$' + tex.replace(/\s*\n\s*/g, ' ') + '$';
        });
    }

    // =========================================================================
    // .docx equations: a .docx is a zip — Word's equations (OMML) are read from
    // word/document.xml before mammoth (which drops them), each replaced by a
    // token run, and come back as $…$ / $$…$$ (MathCore.ommlToTex).
    // A small zip reader/writer: DecompressionStream inflates, the rewritten
    // document.xml is stored uncompressed, every other entry copied as it is.
    // =========================================================================

    const CRC_TABLE = (function () {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
        return t;
    })();
    function crc32(u8) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
        return (c ^ 0xFFFFFFFF) >>> 0;
    }

    function readZip(ab) {
        const u8 = new Uint8Array(ab), dv = new DataView(ab);
        let eocd = -1;
        for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
        if (eocd < 0) throw new Error('not a zip');
        const count = dv.getUint16(eocd + 10, true);
        let p = dv.getUint32(eocd + 16, true);
        const entries = [];
        for (let k = 0; k < count; k++) {
            if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip directory');
            const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commLen = dv.getUint16(p + 32, true);
            const e = {
                flags: dv.getUint16(p + 8, true), method: dv.getUint16(p + 10, true), time: dv.getUint16(p + 12, true), date: dv.getUint16(p + 14, true),
                crc: dv.getUint32(p + 16, true), csize: dv.getUint32(p + 20, true), usize: dv.getUint32(p + 24, true),
                local: dv.getUint32(p + 42, true), nameBytes: u8.slice(p + 46, p + 46 + nameLen)
            };
            e.name = new TextDecoder().decode(e.nameBytes);
            const ln = dv.getUint16(e.local + 26, true), le = dv.getUint16(e.local + 28, true);
            e.data = u8.subarray(e.local + 30 + ln + le, e.local + 30 + ln + le + e.csize);
            entries.push(e);
            p += 46 + nameLen + extraLen + commLen;
        }
        return entries;
    }

    async function inflateEntry(e) {
        if (e.method === 0) return e.data;
        if (e.method !== 8) throw new Error('zip method ' + e.method);
        const stream = new Blob([e.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(stream).arrayBuffer());
    }

    function writeZip(entries) {
        const parts = [], central = [];
        let offset = 0;
        entries.forEach(function (e) {
            const lh = new DataView(new ArrayBuffer(30));
            const flags = e.flags & 0x0800;                        // UTF-8 names; no data descriptor
            lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, flags, true);
            lh.setUint16(8, e.method, true); lh.setUint16(10, e.time, true); lh.setUint16(12, e.date, true);
            lh.setUint32(14, e.crc, true); lh.setUint32(18, e.data.length, true); lh.setUint32(22, e.usize, true);
            lh.setUint16(26, e.nameBytes.length, true); lh.setUint16(28, 0, true);
            parts.push(new Uint8Array(lh.buffer), e.nameBytes, e.data);
            const ch = new DataView(new ArrayBuffer(46));
            ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, flags, true);
            ch.setUint16(10, e.method, true); ch.setUint16(12, e.time, true); ch.setUint16(14, e.date, true);
            ch.setUint32(16, e.crc, true); ch.setUint32(20, e.data.length, true); ch.setUint32(24, e.usize, true);
            ch.setUint16(28, e.nameBytes.length, true); ch.setUint32(42, offset, true);
            central.push(new Uint8Array(ch.buffer), e.nameBytes);
            offset += 30 + e.nameBytes.length + e.data.length;
        });
        const cdSize = central.reduce(function (s, a) { return s + a.length; }, 0);
        const end = new DataView(new ArrayBuffer(22));
        end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
        end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
        return new Blob(parts.concat(central, [new Uint8Array(end.buffer)])).arrayBuffer();
    }

    const OMML_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
    const WML_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const VML_O_NS = 'urn:schemas-microsoft-com:office:office';
    const HR_TOKEN = '\u27E6KHR\u27E7';            // a horizontal rule of a .docx, until fromHtml makes it <hr>

    /**
     * Word's equations out of a .docx, before mammoth (and VML's o:gfxdata taken out, 3.9.1): each <m:oMathPara> /
     * <m:oMath> in word/document.xml → a run with its token; the formulas as TeX.
     * @returns {Promise<{ buffer: ArrayBuffer, formulas: Array<{ tex, display }> }|null>} null: nothing to do
     */
    async function docxEquations(ab) {
        const MC = global.MathCore;
        if (!MC || !MC.ommlToTex || typeof DecompressionStream === 'undefined' || typeof DOMParser === 'undefined') return null;
        const entries = readZip(ab);
        const doc = entries.find(function (e) { return e.name === 'word/document.xml'; });
        if (!doc) return null;
        const raw = new TextDecoder().decode(await inflateEntry(doc));
        // VML's o:gfxdata (3.9.1): Word's base64 copy of a shape for its older versions, beside the shape itself; a
        // few pictures made document.xml 11 MB of it, which mammoth parsed for seconds and never uses — taken out
        const text = raw.indexOf('o:gfxdata="') >= 0 ? raw.replace(/\s+o:gfxdata="[^"]*"/g, '') : raw, slim = text !== raw;
        const stored = function (t) {
            const bytes = new TextEncoder().encode(t);
            Object.assign(doc, { method: 0, data: bytes, usize: bytes.length, crc: crc32(bytes) });
        };
        if (text.indexOf('oMath') < 0 && !/o:hr="t"|w:pBdr/.test(text)) {
            if (!slim) return null;
            stored(text);
            return { buffer: await writeZip(entries), formulas: [] };
        }
        const xml = new DOMParser().parseFromString(text, 'application/xml');
        if (xml.querySelector('parsererror')) return null;
        const formulas = [];
        const swap = function (el) {
            let f;
            try { f = MC.ommlToTex(el); } catch (e) { f = null; }
            if (!f || !f.tex) { f = { tex: el.textContent, display: el.localName === 'oMathPara' }; }
            const r = xml.createElementNS(WML_NS, 'w:r'), t = xml.createElementNS(WML_NS, 'w:t');
            t.setAttribute('xml:space', 'preserve');
            t.textContent = MATH_TOKEN(formulas.length);
            formulas.push(f);
            r.appendChild(t);
            el.parentNode.replaceChild(r, el);
        };
        Array.from(xml.getElementsByTagNameNS(OMML_NS, 'oMathPara')).forEach(swap);
        Array.from(xml.getElementsByTagNameNS(OMML_NS, 'oMath')).forEach(swap);
        // horizontal rules (mammoth drops both): Word's own (a VML shape, o:hr="t" — Kelk's
        // .docx, Word's Insert → Horizontal Line) and an empty paragraph with only a bottom
        // border (older Kelk files, other tools) → a run with HR_TOKEN; fromHtml makes it <hr>
        let rules = 0;
        const tokenRun = function () {
            const r = xml.createElementNS(WML_NS, 'w:r'), t = xml.createElementNS(WML_NS, 'w:t');
            t.textContent = HR_TOKEN;
            r.appendChild(t);
            rules++;
            return r;
        };
        Array.from(xml.getElementsByTagNameNS(WML_NS, 'pict')).forEach(function (pict) {
            const hr = Array.from(pict.getElementsByTagName('*')).some(function (e) { return e.getAttributeNS(VML_O_NS, 'hr') === 't' || e.getAttribute('o:hr') === 't'; });
            const run = pict.parentNode;
            if (hr && run && run.localName === 'r') run.parentNode.replaceChild(tokenRun(), run);
        });
        Array.from(xml.getElementsByTagNameNS(WML_NS, 'p')).forEach(function (p) {
            if (p.getElementsByTagNameNS(WML_NS, 't').length || p.getElementsByTagNameNS(WML_NS, 'drawing').length) return;
            const bdr = p.getElementsByTagNameNS(WML_NS, 'pBdr')[0];
            const side = function (n) { const e = bdr && bdr.getElementsByTagNameNS(WML_NS, n)[0]; return !!e && !/^(nil|none)$/.test(e.getAttributeNS(WML_NS, 'val') || e.getAttribute('w:val') || ''); };
            if (!side('bottom') || side('top') || side('left') || side('right')) return;
            p.appendChild(tokenRun());
        });
        if (!formulas.length && !rules) {
            if (!slim) return null;
            stored(text);
            return { buffer: await writeZip(entries), formulas: [] };
        }
        stored(new XMLSerializer().serializeToString(xml));
        return { buffer: await writeZip(entries), formulas: formulas };
    }

    /**
     * A .docx's horizontal rules (docxEquations put HR_TOKEN where each was) → <hr>: a paragraph that is only
     * the token becomes the rule; a list item that is only the token (a numbered empty bordered paragraph)
     * becomes a rule inside the item before it (or before the list); a token inside running text is dropped —
     * Markdown has no inline rule. A rule in a table cell is handled by flattenCells. No token is left.
     */
    function hrTokens(doc) {
        doc.querySelectorAll('p, li').forEach(function (el) {
            if (!el.isConnected || el.textContent.trim() !== HR_TOKEN || el.querySelector('img')) return;
            const hr = doc.createElement('hr');
            if (el.tagName === 'P') { el.replaceWith(hr); return; }
            const prev = el.previousElementSibling;
            if (prev && prev.tagName === 'LI') prev.appendChild(hr);
            else el.parentNode.parentNode.insertBefore(hr, el.parentNode);
            const list = el.parentNode;
            el.remove();
            if (!list.children.length) list.remove();
        });
        const w = doc.createTreeWalker(doc.body, 4), hit = [];
        for (let t = w.nextNode(); t; t = w.nextNode()) if (t.nodeValue.indexOf(HR_TOKEN) >= 0) hit.push(t);
        hit.forEach(function (t) { t.nodeValue = t.nodeValue.split(HR_TOKEN).join(''); });
    }

    /** The number of a list marker Word printed ("9.", "۱۲)", "٣."); 0 for letters or bullets. */
    function markerNumber(text) {
        const m = /([0-9\u06F0-\u06F9\u0660-\u0669]+)\s*[.)]\s*$/.exec(String(text || '').trim());
        if (!m) return 0;
        return parseInt(m[1].replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x06F0; })
                            .replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x0660; }), 10) || 0;
    }

    class MarkdownImporter {
        constructor(options) {
            this.options = Object.assign({}, DEFAULTS, options || {});
            this.options.labels = Object.assign({}, DEFAULTS.labels, (options || {}).labels);
            this._td = null;
        }

        static create(options) { return new MarkdownImporter(options); }

        // =====================================================================
        // Sources
        // =====================================================================

        /** HTML string (Word, web page, .html file) → { markdown, html, warnings } */
        fromHtml(html) {
            const warnings = [];
            const doc = this._parse(html);
            // the LRE / PDF / LRM marks Kelk puts into Word's inline code (BidiCore.codeForWord)
            doc.querySelectorAll('code, kbd, samp, tt').forEach(function (c) {
                const w = doc.createTreeWalker(c, 4);
                for (let t = w.nextNode(); t; t = w.nextNode()) t.nodeValue = t.nodeValue.replace(/[\u200E\u202A\u202C]/g, '');
            });
            hrTokens(doc);
            const formulas = this._mathTokens(doc, this._preMath);
            this._kelkBoxes(doc);
            if (this._isWord(html, doc)) this._wordLists(doc);
            this._sanitize(doc);
            this._structure(doc);
            const fallbacks = this._nestedTables(doc, warnings);
            let md = this._turndown().turndown(doc.body.innerHTML);
            fallbacks.forEach(function (f) { md = md.split(f.token).join(f.markdown); });
            md = restoreMath(md, formulas);
            return { markdown: writeOut(tidy(md), this.options), html: doc.body.innerHTML, warnings: warnings };
        }

        /**
         * Formulas → tokens, before anything else touches them: sanitizing
         * drops <math>/<svg> and turndown escapes backslashes, so the TeX is
         * kept aside and written back as $…$ / $$…$$ at the end. Sources:
         * Kelk (.kelk-math data-tex), KaTeX (ChatGPT, Claude … — the TeX in
         * its annotation), MathML with a TeX annotation or alttext
         * (Wikipedia), MathJax 4 (data-latex).
         * @returns {Array<{ tex, display }>} — token i is MATH_TOKEN(i)
         * @private
         */
        _mathTokens(doc, pre) {
            const found = (pre || []).slice();                   // .docx: Word's equations, already tokens
            const put = function (el, tex, display) {
                tex = String(tex || '').trim().replace(/^\{\\displaystyle\s*([\s\S]*)\}$/, '$1').trim();
                if (!tex) return;
                const t = doc.createTextNode(MATH_TOKEN(found.length));
                found.push({ tex: tex, display: !!display });
                el.parentNode.replaceChild(t, el);
            };
            const annotation = function (el) {
                const a = el.querySelector('annotation[encoding="application/x-tex"], annotation[encoding="TeX"]');
                return a ? a.textContent : '';
            };
            doc.querySelectorAll('.kelk-math[data-tex]').forEach(function (el) {
                put(el, el.getAttribute('data-tex'), el.getAttribute('data-display') === 'block');
            });
            doc.querySelectorAll('.katex-display, .katex').forEach(function (el) {
                if (!el.isConnected || (el.classList.contains('katex') && el.closest('.katex-display'))) return;
                put(el, annotation(el), el.classList.contains('katex-display'));
            });
            doc.querySelectorAll('.mwe-math-element').forEach(function (el) {       // Wikipedia
                const m = el.querySelector('math');
                put(el, annotation(el) || (m && m.getAttribute('alttext')), !!el.querySelector('.mwe-math-mathml-display, .mwe-math-fallback-image-display'));
            });
            doc.querySelectorAll('mjx-container').forEach(function (el) {           // MathJax 4
                const src = el.hasAttribute('data-latex') ? el : el.querySelector('[data-latex]');
                if (src) put(el, src.getAttribute('data-latex'), el.getAttribute('display') === 'true');
            });
            // a formula Kelk wrote as a picture (.docx image mode, mhchem): its alt is the TeX
            doc.querySelectorAll('img[alt]').forEach(function (el) {
                const alt = el.getAttribute('alt') || '';
                if (!/\\[a-zA-Z]{2,}|[_^]\{|\\[,;!]/.test(alt)) return;
                const p = el.parentElement;
                const alone = p && /^(P|DIV|LI)$/.test(p.tagName) && !/\S/.test(p.textContent) && p.querySelectorAll('img').length === 1;
                put(el, alt, alone && p.tagName !== 'LI' && !el.closest('td, th, li'));
            });
            doc.querySelectorAll('math').forEach(function (el) {
                if (!el.isConnected) return;
                const tex = annotation(el) || el.getAttribute('alttext');
                if (tex) put(el, tex, el.getAttribute('display') === 'block');
            });
            return found;
        }

        /** .docx (ArrayBuffer) → Promise<{ markdown, html, warnings, messages }> via mammoth */
        async fromDocx(arrayBuffer) {
            if (typeof mammoth === 'undefined') throw new Error('MarkdownImporter.fromDocx needs mammoth.js');
            // Word's numbering, paragraph by paragraph (mammoth turns every list run into a
            // fresh <ol> that would restart at 1 in Markdown — see _docxListNumbers)
            const seq = [];
            const last = [], count = [];
            const walk = function (node) {
                if (node && node.type === 'paragraph' && node.numbering) {
                    const num = node.numbering, L = parseInt(num.level, 10) || 0;
                    if (last[L] !== num) { last[L] = num; count[L] = 0; }       // another list at this level starts over
                    count[L]++;
                    for (let k = L + 1; k < last.length; k++) { last[k] = null; count[k] = 0; }   // a new parent: sub-levels restart
                    seq.push({ level: L, ordered: !!num.isOrdered, n: count[L] });
                }
                (node && node.children || []).forEach(walk);
            };
            // Word's equations → tokens first (mammoth drops them); back as $…$ in fromHtml
            let eq = null;
            try { eq = await docxEquations(arrayBuffer); } catch (e) { eq = null; }
            if (eq) arrayBuffer = eq.buffer;
            const r = await mammoth.convertToHtml({ arrayBuffer: arrayBuffer }, {
                transformDocument: function (doc) { walk(doc); return doc; },
                convertImage: this._docxImages(),
                // empty paragraphs are kept: a blank line of a code block is one (the
                // empty <p>s elsewhere are dropped in _structure)
                ignoreEmptyParagraphs: false,
                styleMap: [
                    // list items inside a quote (Quote style + numbering) stay list items,
                    // so every numbered paragraph is an <li> and Word's numbers line up
                    "p[style-name='Quote']:unordered-list(1) => blockquote > ul > li:fresh",
                    "p[style-name='Quote']:ordered-list(1) => blockquote > ol > li:fresh",
                    "p[style-name='Quote']:unordered-list(2) => blockquote > ul|ol > li > ul > li:fresh",
                    "p[style-name='Quote']:ordered-list(2) => blockquote > ul|ol > li > ol > li:fresh",
                    "p[style-name='Quote']:unordered-list(3) => blockquote > ul|ol > li > ul|ol > li > ul > li:fresh",
                    "p[style-name='Quote']:ordered-list(3) => blockquote > ul|ol > li > ul|ol > li > ol > li:fresh",
                    "p[style-name='Code Block Gap'] => !",          // spacing between nested code frames
                    "p[style-name='Box Spacer'] => !",              // the short line between two boxes
                    "p[style-name='Quote'] => blockquote > p:fresh",
                    "p[style-name='Intense Quote'] => blockquote > p:fresh",
                    "p[style-name='Title'] => h1:fresh",
                    "p[style-name='Subtitle'] => h2:fresh",
                    "r[style-name='Code'] => code",
                    "r[style-name='Inline Code'] => code",
                    "r[style-name='HTML Code'] => code",
                    "p[style-name='Code'] => pre:separator('\\n')",
                    "p[style-name='Code Block'] => pre:separator('\\n')"
                ]
            });
            this._preMath = eq ? eq.formulas : null;
            let out;
            try { out = this.fromHtml(this._docxListNumbers(r.value, seq)); } finally { this._preMath = null; }
            out.messages = (r.messages || []).map(function (m) { return m.message; });
            return out;
        }

        /**
         * The pictures of a .docx (3.9.1). mammoth's default writes each one into the HTML as a data URI: a Word file
         * with a few large pictures made a text of 10 MB that every later step (the cleanup, turndown, the editor, the
         * preview) went through — minutes, then the tab crashed. Now:
         *   - images: 'drop' — a picture is never read (mammoth reads it only when asked);
         *   - options.onImage — each picture is read once and handed over; its answer (a short name) is the src. The same
         *     bytes twice (Word keeps a picture in both parts of mc:AlternateContent, or the same picture twice) are handed
         *     over once. onImage failing or answering null: that picture is a data URI, as before;
         *   - neither: mammoth's data URI, as before (the library used on its own).
         */
        _docxImages() {
            const o = this.options, M = mammoth.images;
            if (o.images === 'drop') return M.imgElement(function () { return { src: '' }; });
            if (typeof o.onImage !== 'function') return undefined;
            const seen = new Map();
            let n = 0;
            const dataUri = function (bytes, type) {
                let bin = '';
                for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
                return 'data:' + type + ';base64,' + btoa(bin);
            };
            return M.imgElement(async function (image) {
                const bytes = new Uint8Array(await image.readAsArrayBuffer());
                let h = 0x811c9dc5;                                    // FNV-1a: the key with the type and size
                for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193); }
                const key = image.contentType + ':' + bytes.length + ':' + (h >>> 0);
                if (!seen.has(key)) {
                    seen.set(key, Promise.resolve()
                        .then(function () { return o.onImage({ bytes: bytes, contentType: image.contentType, alt: image.altText || '', index: ++n }); })
                        .catch(function () { return null; })
                        .then(function (src) { return src || dataUri(bytes, image.contentType); }));
                }
                return { src: await seen.get(key) };
            });
        }

        /**
         * The boxes Kelk draws as tables, back to Markdown blocks — before
         * sanitizing, while classes and Word's styles are still there:
         *   - code frames: a one-column table of an optional language bar and the
         *     code; fenced blocks written inside the code are nested frames, so a
         *     frame's code is all of its parts in order (.docx via mammoth: <pre>
         *     per run of "Code Block" paragraphs; .doc / Word HTML: MsoCodeTable,
         *     <pre> or p.CodeBlock lines, &nbsp; spacers between parts) →
         *     <pre><code class="language-…">;
         *   - complex quotes (a list, a nested quote, a table or code inside): a
         *     one-cell table whose blocks are all quote paragraphs (mammoth:
         *     <blockquote>, Word HTML: p.MsoQuote, MsoQuoteTable) → <blockquote>,
         *     its nested quotes as nested <blockquote>s;
         *   - the HTML export's page chrome: header / footer, the language bar
         *     and the copy button of a code box.
         * Tables are taken innermost first, so a frame inside a frame is already
         * a block when its parent is judged. Anything else stays a table.
         * @private
         */
        _kelkBoxes(doc) {
            const body = doc.body;
            if (!body) return;
            body.querySelectorAll('header.kelk-header, footer.kelk-footer, .code-lang, .code-copy-btn, #hrdftrtbl').forEach(function (e) { e.remove(); });
            const LABEL = /^[\w+#.-]{1,24}$/;
            const cls = function (el, re) { return re.test(el.getAttribute('class') || ''); };
            const blank = function (el) {
                return !el.querySelector('img, table, pre, .kelk-math') && !/\S/.test(el.textContent.replace(/\u00A0/g, ' '));
            };
            const ownCells = function (t) {
                const rows = Array.from(t.rows);
                if (!rows.length || rows.some(function (r) { return r.cells.length !== 1; })) return null;
                return rows.map(function (r) { return r.cells[0]; });
            };
            /** The code of a cell: its parts in order, or null when it holds anything else. */
            const codeOf = function (cell) {
                const parts = [];
                let lines = null;                                  // a run of p.CodeBlock lines (Word HTML)
                const flush = function () { if (lines) { parts.push(lines.join('\n')); lines = null; } };
                for (let n = cell.firstChild; n; n = n.nextSibling) {
                    if (n.nodeType === 3) { if (/\S/.test(n.nodeValue.replace(/\u00A0/g, ' '))) return null; continue; }
                    if (n.nodeType !== 1) continue;
                    if (n.tagName === 'PRE') { flush(); parts.push(n.textContent.replace(/\r\n?/g, '\n')); continue; }
                    if (/^(P|DIV)$/.test(n.tagName) && cls(n, /\bCode(Block)?\b/)) {
                        (lines = lines || []).push(n.textContent.replace(/\u00A0/g, ' ').replace(/\r\n?/g, '\n'));
                        continue;
                    }
                    if (/^(P|DIV)$/.test(n.tagName) && blank(n)) { flush(); continue; }   // spacer between parts
                    return null;
                }
                flush();
                return parts.length ? parts : null;
            };
            const codeFrame = function (t) {
                const cells = ownCells(t);
                if (!cells || cells.length > 2) return null;
                let lang = '';
                if (cells.length === 2) {
                    const bar = cells[0];
                    if (bar.querySelector('table, img')) return null;
                    lang = bar.textContent.replace(/\u00A0/g, ' ').trim();
                    if (!LABEL.test(lang)) return null;                       // not a language bar
                    if (lang === 'code') lang = '';                            // Kelk's label for a block without one
                }
                const parts = codeOf(cells[cells.length - 1]);
                if (!parts) return null;
                if (!lang) {
                    const c = cells[cells.length - 1].querySelector('code[class*="language-"]');
                    const m = c && /\blanguage-([\w+#.-]+)/.exec(c.getAttribute('class'));
                    if (m && m[1] !== 'code') lang = m[1];
                }
                const pre = doc.createElement('pre'), code = doc.createElement('code');
                if (lang) code.className = 'language-' + lang;
                code.textContent = parts.join('\n').replace(/\n+$/, '');
                pre.appendChild(code);
                return pre;
            };
            const QUOTE_BLOCK = /^(UL|OL|TABLE|PRE|DIV|H[1-6])$/;
            const quoteFrame = function (t) {
                const cells = ownCells(t);
                if (!cells || cells.length !== 1) return null;
                const cell = cells[0];
                let quoteish = cls(t, /\bMsoQuoteTable\b/);
                const kids = [];
                for (let n = cell.firstChild; n; n = n.nextSibling) {
                    if (n.nodeType === 3) { if (/\S/.test(n.nodeValue.replace(/\u00A0/g, ' '))) return null; continue; }
                    if (n.nodeType !== 1) continue;
                    if (n.tagName === 'BLOCKQUOTE' || (n.tagName === 'P' && cls(n, /\bMsoQuote\b/))) { quoteish = true; kids.push(n); continue; }
                    if (n.tagName === 'P' && blank(n)) continue;              // spacer / empty end paragraph
                    if (!QUOTE_BLOCK.test(n.tagName)) return null;
                    kids.push(n);
                }
                if (!quoteish || !kids.length) return null;
                const bq = doc.createElement('blockquote');
                bq.setAttribute('data-mdi-quote', '1');
                kids.forEach(function (k) {
                    if (k.tagName === 'BLOCKQUOTE' && !k.hasAttribute('data-mdi-quote')) {
                        while (k.firstChild) bq.appendChild(k.firstChild);        // mammoth's quote paragraphs
                    } else bq.appendChild(k);
                });
                return bq;
            };
            Array.from(body.querySelectorAll('table')).reverse().forEach(function (t) {
                if (!t.isConnected) return;
                const box = codeFrame(t) || quoteFrame(t);
                if (box) t.parentNode.replaceChild(box, t);
            });
            body.querySelectorAll('[data-mdi-quote]').forEach(function (q) { q.removeAttribute('data-mdi-quote'); });
            // simple quotes of Word HTML (.doc, a paste from Word): runs of p.MsoQuote → one <blockquote>
            Array.from(body.querySelectorAll('p')).forEach(function (p) {
                if (!p.isConnected || !cls(p, /\bMso(Intense)?Quote\b/) || p.closest('blockquote, td, th')) return;
                const prev = p.previousElementSibling;
                if (prev && prev.tagName === 'BLOCKQUOTE' && prev.hasAttribute('data-mdi-run')) { prev.appendChild(p); return; }
                const bq = doc.createElement('blockquote');
                bq.setAttribute('data-mdi-run', '1');
                p.parentNode.insertBefore(bq, p);
                bq.appendChild(p);
            });
            body.querySelectorAll('[data-mdi-run]').forEach(function (q) { q.removeAttribute('data-mdi-run'); });
        }

        /**
         * Word numbering → Markdown lists. Word numbers a list across the
         * paragraphs in between (…8, a paragraph, 9, 10…) and lets a list go on
         * at a deeper level after them (12.13, a paragraph, 12.14…). mammoth
         * writes each run as a new <ol> — restarting at 1 — and a run that
         * starts deeper as an empty <ul><li> holding it ("-   1." in Markdown).
         *   - a list that goes on where an earlier one stopped gets start="n"
         *     (Markdown and every builder honor it): "9." stays 9;
         *   - a run that starts deeper goes back into the item it belongs to,
         *     with the paragraphs in between (they were indented under it).
         * `seq`: Word's number of each list paragraph, in document order.
         * @private
         */
        _docxListNumbers(html, seq) {
            const doc = this._parse(html);
            const isWrapper = function (li) {           // an <li> mammoth made for a missing parent level
                if (!li || li.tagName !== 'LI') return false;
                for (let c = li.firstChild; c; c = c.nextSibling) {
                    if (c.nodeType === 3 && c.nodeValue.trim()) return false;
                    if (c.nodeType === 1 && !/^(OL|UL)$/.test(c.tagName)) return false;
                }
                return !!li.querySelector('ol, ul');
            };
            const isWrapperList = function (list) {
                return list && /^(OL|UL)$/.test(list.tagName) && list.children.length === 1 && isWrapper(list.firstElementChild);
            };
            // 1. Word's numbers on the real items
            const items = Array.from(doc.body.querySelectorAll('li')).filter(function (li) { return !isWrapper(li); });
            if (items.length === seq.length) {
                items.forEach(function (li, i) { li.setAttribute('data-mdi-n', String(seq[i].n)); });
            }
            // 2. runs that start deeper: back into the item they belong to
            const mergeInto = function (targetLi, list, between) {
                if (isWrapperList(list)) {
                    const nested = Array.from(targetLi.children).filter(function (c) { return /^(OL|UL)$/.test(c.tagName); }).pop();
                    if (nested && nested.lastElementChild && !between.length) {
                        Array.from(list.firstElementChild.children).forEach(function (il) { mergeInto(nested.lastElementChild, il, []); });
                        return;
                    }
                }
                between.forEach(function (b) { targetLi.appendChild(b); });
                const tail = targetLi.lastElementChild;
                if (!between.length && tail && tail.tagName === list.tagName) {
                    while (list.firstChild) tail.appendChild(list.firstChild);
                } else {
                    targetLi.appendChild(list);
                }
            };
            Array.from(doc.body.children).forEach(function (el) {
                if (!isWrapperList(el) || !el.parentNode) return;
                const between = [];
                let prev = el.previousElementSibling;
                while (prev && !/^(OL|UL)$/.test(prev.tagName)) { between.unshift(prev); prev = prev.previousElementSibling; }
                if (!prev || !prev.lastElementChild) {                  // nothing to belong to: drop the empty level
                    const inner = Array.from(el.firstElementChild.children);
                    inner.forEach(function (il) { el.parentNode.insertBefore(il, el); });
                    el.parentNode.removeChild(el);
                    return;
                }
                const inner = Array.from(el.firstElementChild.children);
                inner.forEach(function (il, i) { mergeInto(prev.lastElementChild, il, i === 0 ? between : []); });
                el.parentNode.removeChild(el);
            });
            // 3. a list that goes on: start at Word's number
            doc.body.querySelectorAll('ol').forEach(function (ol) {
                const first = ol.firstElementChild;
                const n = first ? parseInt(first.getAttribute('data-mdi-n'), 10) : NaN;
                if (n > 1) ol.setAttribute('start', String(n));
            });
            doc.body.querySelectorAll('[data-mdi-n]').forEach(function (e) { e.removeAttribute('data-mdi-n'); });
            return doc.body.innerHTML;
        }

        /**
         * A paste/drop DataTransfer → result of fromHtml, or null when it holds
         * no HTML (let the plain-text paste happen).
         */
        fromDataTransfer(dt) {
            const html = dt && dt.getData && dt.getData('text/html');
            if (!html || !/<[a-z][\s\S]*>/i.test(html)) return null;
            return this.fromHtml(html);
        }

        /** Does this HTML carry structure worth converting (not just a plain line)? */
        static isRich(html) {
            return /<(table|ul|ol|h[1-6]|blockquote|pre|img|b|strong|i|em|a)\b/i.test(html || '') ||
                   /urn:schemas-microsoft-com:office|class="?Mso/i.test(html || '');
        }

        // =====================================================================
        // 1. parse
        // =====================================================================

        _parse(html) {
            let src = String(html || '');
            // Word clipboard: StartFragment/EndFragment markers → keep the fragment
            const f = /<!--StartFragment-->([\s\S]*)<!--EndFragment-->/i.exec(src);
            if (f) src = f[1];
            // Word list markers sit in <![if !supportLists]> … <![endif]> — tag
            // them before comments/conditionals are dropped by the parser
            src = src.replace(/<!\[if !supportLists\]>([\s\S]*?)<!\[endif\]>/gi, '<span data-mdi-marker="1">$1</span>')
                     .replace(/<!--\[if !supportLists\]-->([\s\S]*?)<!--\[endif\]-->/gi, '<span data-mdi-marker="1">$1</span>')
                     .replace(/<!--\[if [^\]]*\]>[\s\S]*?<!\[endif\]-->/gi, '')    // other Word conditionals (VML …)
                     .replace(/<\/?o:p>/gi, '');
            return new DOMParser().parseFromString(src, 'text/html');
        }

        _isWord(html, doc) {
            return /urn:schemas-microsoft-com:office|mso-list|class="?Mso/i.test(html) ||
                   !!doc.querySelector('[class^="Mso"], [style*="mso-"]');
        }

        // =====================================================================
        // 2. Word lists
        // =====================================================================

        /**
         * Word HTML writes list items as paragraphs (class MsoListParagraph…,
         * style mso-list: l0 level2 lfo1) with the marker as text. Rebuild real
         * nested lists: the list id (l0) separates lists, the level nests, the
         * marker's shape (digit/letter vs bullet) decides <ol>/<ul>.
         */
        _wordLists(doc) {
            const paras = Array.from(doc.querySelectorAll('p, h1, h2, h3, h4, h5, h6')).filter(function (p) {
                return /mso-list\s*:\s*l\d+/i.test(p.getAttribute('style') || '') ||
                       /MsoListParagraph/i.test(p.getAttribute('class') || '');
            });
            let stack = [], lastPara = null, lastList = null;
            paras.forEach(function (p) {
                const st = p.getAttribute('style') || '';
                const m = /mso-list\s*:\s*(l\d+)\s+level(\d+)/i.exec(st);
                const listId = m ? m[1] : 'l?';
                const level = m ? parseInt(m[2], 10) : 1;
                const marker = p.querySelector('[data-mdi-marker]');
                const markerText = marker ? marker.textContent : '';
                const ordered = /[0-9a-zA-Z\u06F0-\u06F9\u0660-\u0669][.)]/.test(markerText);
                if (marker) marker.remove();
                else {                                  // no conditional part: strip a leading marker-like span
                    const first = p.querySelector('span');
                    if (first && LIST_MARKER_TEXT.test(first.textContent)) first.remove();
                }
                const li = doc.createElement('li');
                while (p.firstChild) li.appendChild(p.firstChild);
                const adjacent = lastPara && nextElement(lastPara) === p;
                if (!adjacent || !lastList || lastList.id !== listId) stack = [];
                // pop to this level, push new lists as needed
                while (stack.length && stack[stack.length - 1].level > level) stack.pop();
                let top = stack[stack.length - 1];
                if (!top || top.level < level) {
                    const list = doc.createElement(ordered ? 'ol' : 'ul');
                    // a list that goes on after paragraphs: Word printed its number ("9.") — keep it
                    const startN = ordered ? markerNumber(markerText) : 0;
                    if (startN > 1) list.setAttribute('start', String(startN));
                    if (top) {
                        const parentLi = top.el.lastElementChild || top.el.appendChild(doc.createElement('li'));
                        parentLi.appendChild(list);
                    } else {
                        p.parentNode.insertBefore(list, p);
                    }
                    top = { el: list, level: level };
                    stack.push(top);
                } else if ((top.el.tagName === 'OL') !== ordered && stack.length === 1) {
                    const list = doc.createElement(ordered ? 'ol' : 'ul');
                    top.el.parentNode.insertBefore(list, top.el.nextSibling);
                    top = stack[0] = { el: list, level: level };
                }
                top.el.appendChild(li);
                lastPara = p;
                lastList = { id: listId };
                p.dataset.mdiGone = '1';
            });
            paras.forEach(function (p) {
                // keep the adjacency test working until the end, then remove
                if (p.parentNode) p.parentNode.removeChild(p);
            });
            doc.querySelectorAll('[data-mdi-marker]').forEach(function (e) { e.remove(); });
        }

        // =====================================================================
        // 3. sanitize
        // =====================================================================

        _sanitize(doc) {
            if (typeof DOMPurify !== 'undefined') {
                const clean = DOMPurify.sanitize(doc.body.innerHTML, {
                    ALLOW_DATA_ATTR: false,
                    FORBID_TAGS: ['style', 'script', 'meta', 'link', 'title', 'xml', 'form', 'input', 'button', 'svg', 'math'],
                    // no data: branch — an <img src="data:image/…"> is kept by DOMPurify's own DATA_URI_TAGS
                    // rule; a data: URI anywhere else (a link's href) is dropped on purpose
                    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i
                });
                doc.body.innerHTML = clean;
            } else {
                doc.querySelectorAll('script, style, meta, link, title, xml').forEach(function (e) { e.remove(); });
            }
            // attributes Markdown can carry; the language of code blocks
            doc.body.querySelectorAll('*').forEach(function (el) {
                const lang = /\blanguage-([\w+#-]+)/.exec(el.getAttribute('class') || '');
                // a table cell's alignment (GFM: |---:|), from align="…" or style="text-align: …"
                let align = '';
                if (el.nodeName === 'TH' || el.nodeName === 'TD') {
                    // (left only as an attribute: a style's "left" is mostly the default restated)
                    const m = /text-align\s*:\s*(right|center)/i.exec(el.getAttribute('style') || '');
                    align = (el.getAttribute('align') || (m ? m[1] : '')).toLowerCase();
                    if (align !== 'right' && align !== 'center' && !(align === 'left' && el.getAttribute('align'))) align = '';
                }
                Array.from(el.attributes).forEach(function (a) {
                    if (!KEEP_ATTR[a.name]) el.removeAttribute(a.name);
                });
                if (lang) el.setAttribute('class', 'language-' + lang[1]);
                if (align) el.setAttribute('align', align);
            });
        }

        // =====================================================================
        // 4. structure
        // =====================================================================

        _structure(doc) {
            const body = doc.body;
            // presentational wrappers → their content
            body.querySelectorAll('span, font, o\\:p, ins').forEach(unwrap);
            // bold/italic synonyms (Word writes <b>, web pages <strong> …): leave to turndown
            // empty paragraphs (Word: <p>&nbsp;</p>)
            body.querySelectorAll('p, div').forEach(function (p) {
                if (!p.querySelector('img, table, br') && !/\S/.test(p.textContent.replace(/\u00A0/g, ' '))) p.remove();
            });
            // a <p> that is the only block of a list item → inline
            body.querySelectorAll('li > p:only-child').forEach(unwrap);
            // divs are only containers here
            body.querySelectorAll('div').forEach(function (d) { if (!d.closest('pre')) unwrap(d); });
            // a table without rows (an empty <table>): turndown's GFM rule fails on it
            body.querySelectorAll('table').forEach(function (t) { if (!t.querySelector('tr')) t.remove(); });
            const rowsMode = this.options.mergedRows;
            // tables: header row, flat cells
            body.querySelectorAll('table').forEach(function (t) {
                t.querySelectorAll('colgroup, col, caption').forEach(function (e) { e.remove(); });
                // a header cell that is bold as a whole: the table style's bold (Word writes it on
                // the runs) — a Markdown header row is bold already
                t.querySelectorAll('th').forEach(function (th) {
                    th.querySelectorAll('strong, b').forEach(function (s) {
                        if (s.closest('th') === th && s.textContent.trim() === th.textContent.trim()) unwrap(s);
                    });
                });
                expandSpans(t, rowsMode);
                flattenCells(t);
                ensureHeader(t, doc);
            });
        }

        // =====================================================================
        // 5. nested tables
        // =====================================================================

        _nestedTables(doc, warnings) {
            const self = this, o = this.options, out = [];
            const tag = Math.random().toString(36).slice(2, 8).toUpperCase();
            let root = 0;
            Array.from(doc.body.querySelectorAll('table')).forEach(function (t) {
                if (!t.parentNode || t.parentNode.closest('table')) return;
                if (!t.querySelector('table')) return;
                root++;
                const token = 'MDINESTED' + tag + root + 'END';
                let md;
                if (o.nestedTables === 'html') {
                    md = '\n\n' + cleanTableHtml(t) + '\n\n';
                } else {
                    md = '\n\n' + self._extract(t, String(root), 0, warnings) + '\n\n';
                }
                t.replaceWith(doc.createTextNode(token));
                out.push({ token: token, markdown: md });
            });
            return out;
        }

        /** A table with its nested tables pulled out below it (depth-first). */
        _extract(table, id, depth, warnings) {
            const self = this, o = this.options, doc = table.ownerDocument;
            const label = o.labels.table || 'Table';
            const children = [];
            const direct = Array.from(table.querySelectorAll('table')).filter(function (nt) {
                return nt.parentNode.closest('table') === table;
            });
            direct.forEach(function (nt, i) {
                const cid = id + '.' + (i + 1);
                const ref = doc.createElement('em');
                ref.textContent = '↳ ' + label + ' ' + cid;
                nt.replaceWith(ref);
                if (depth + 1 >= o.maxNestedDepth) {
                    warnings.push(label + ' ' + cid + ': deeper than ' + o.maxNestedDepth + ' levels, kept as HTML');
                    children.push('**' + label + ' ' + cid + '**\n\n' + cleanTableHtml(nt));
                } else {
                    children.push('**' + label + ' ' + cid + '**\n\n' + self._extract(nt, cid, depth + 1, warnings));
                }
            });
            expandSpans(table, o.mergedRows);
            flattenCells(table);
            ensureHeader(table, doc);
            const own = this._turndown().turndown(table.outerHTML).trim();
            return [own].concat(children).join('\n\n');
        }

        // =====================================================================
        // 6. turndown
        // =====================================================================

        _turndown() {
            if (this._td) return this._td;
            if (typeof TurndownService === 'undefined') throw new Error('MarkdownImporter needs TurndownService (turndown.js)');
            const o = this.options;
            const td = new TurndownService({
                headingStyle: 'atx', hr: '---', bulletListMarker: '-',
                codeBlockStyle: 'fenced', fence: '```', emDelimiter: '*', strongDelimiter: '**',
                // a line break as a backslash (CommonMark's hard break): Turndown's default, two spaces, did not
                // survive the tidy that strips trailing spaces — a letter's two address lines ran into one
                br: '\\'
            });
            if (global.turndownPluginGfm) td.use(global.turndownPluginGfm.gfm);
            td.addRule('strike', { filter: ['del', 's', 'strike'], replacement: function (c) { return c ? '~~' + c + '~~' : ''; } });
            // a "|" in a cell's own text ("□ yes | details …") is escaped (\|): left as it is, it splits
            // the cell in two and a row with more cells than the delimiter row is no GFM table at all.
            // Turndown has already doubled the text's backslashes, and GFM reads \| as | inside code spans too.
            td.addRule('tableCellPipe', {
                filter: ['th', 'td'],
                replacement: function (c, n) {
                    const first = Array.prototype.indexOf.call(n.parentNode.childNodes, n) === 0;
                    return (first ? '| ' : ' ') + c.replace(/\|/g, '\\|') + ' |';
                }
            });
            td.addRule('brInCell', {
                filter: function (n) { return n.nodeName === 'BR' && !!n.closest && !!n.closest('td, th'); },
                replacement: function () { return '<br>'; }
            });
            td.addRule('fencedLang', {
                filter: function (n) { return n.nodeName === 'PRE'; },
                replacement: function (c, n) {
                    const code = n.querySelector('code');
                    const lang = /language-([\w+#-]+)/.exec((code && code.getAttribute('class')) || n.getAttribute('class') || '');
                    const text = (code || n).textContent.replace(/\n$/, '');
                    let fence = '```';
                    while (text.indexOf(fence) >= 0) fence += '`';
                    return '\n\n' + fence + (lang ? lang[1] : '') + '\n' + text + '\n' + fence + '\n\n';
                }
            });
            td.addRule('images', {
                filter: 'img',
                replacement: function (c, n) {
                    if (o.images === 'drop') return '';
                    if (o.images === 'html') return n.outerHTML;
                    const src = n.getAttribute('src') || '';
                    if (!src) return '';
                    const alt = (n.getAttribute('alt') || '').replace(/[\[\]]/g, '');
                    const title = n.getAttribute('title');
                    return '![' + alt + '](' + src + (title ? ' "' + title.replace(/"/g, '\\"') + '"' : '') + ')';
                }
            });
            // raw HTML tables left by nestedTables:'html' pass through untouched
            td.keep(function (n) { return n.nodeName === 'TABLE' && n.hasAttribute('data-mdi-raw'); });
            this._td = td;
            return td;
        }
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    function unwrap(el) {
        const p = el.parentNode;
        if (!p) return;
        while (el.firstChild) p.insertBefore(el.firstChild, el);
        p.removeChild(el);
    }

    function nextElement(el) {
        let n = el.nextSibling;
        while (n && n.nodeType === 3 && !/\S/.test(n.nodeValue)) n = n.nextSibling;
        return n && n.nodeType === 1 ? n : null;
    }

    /**
     * Merged cells as a grid (GFM has no spans; a row under a rowspan came back a cell short): a cell over n columns
     * is followed by n − 1 empty cells; one over n rows is copied ('repeat') or left empty ('empty') in the rows under it.
     */
    function expandSpans(table, rows) {
        const doc = table.ownerDocument;
        const trs = Array.from(table.querySelectorAll('tr')).filter(function (tr) { return tr.closest('table') === table; });
        const span = function (c, a) { const n = parseInt(c.getAttribute(a), 10); return n > 1 ? Math.min(n, 1000) : 1; };
        if (!trs.some(function (tr) { return Array.from(tr.cells).some(function (c) { return span(c, 'rowspan') > 1 || span(c, 'colspan') > 1; }); })) return;
        const pending = [];            // per column: { cell, left } carried down from a row above
        trs.forEach(function (tr) {
            const cells = Array.from(tr.cells);
            const out = [];
            let col = 0, k = 0;
            const flushCarried = function () {
                while (pending[col] && pending[col].left > 0) {
                    const p = pending[col];
                    const c = doc.createElement(p.cell.nodeName === 'TH' && tr.querySelector('th') ? 'th' : 'td');
                    if (rows !== 'empty' && p.first) c.innerHTML = p.cell.innerHTML;
                    out.push(c); p.left--; col++;
                }
            };
            for (;;) {
                flushCarried();
                if (k >= cells.length) break;
                const c = cells[k++], cs = span(c, 'colspan'), rs = span(c, 'rowspan');
                c.removeAttribute('colspan'); c.removeAttribute('rowspan');
                out.push(c);
                for (let j = 1; j < cs; j++) out.push(doc.createElement(c.nodeName.toLowerCase()));
                for (let j = 0; j < cs; j++) pending[col + j] = rs > 1 ? { cell: c, left: rs - 1, first: j === 0 } : null;
                col += cs;
            }
            for (let j = col; j < pending.length; j++) { col = j; flushCarried(); }
            out.forEach(function (c) { tr.appendChild(c); });
        });
    }

    /**
     * GFM cells hold one line: blocks inside a cell become <br>-separated
     * lines, list items get a bullet, paragraphs lose their wrapper. Only the
     * cells of this table (not of tables nested in it).
     */
    function flattenCells(table) {
        const doc = table.ownerDocument;
        Array.from(table.querySelectorAll('td, th')).forEach(function (cell) {
            if (cell.closest('table') !== table) return;
            cell.querySelectorAll('li').forEach(function (li) {
                if (li.closest('table') !== table) return;
                li.insertBefore(doc.createTextNode('• '), li.firstChild);
            });
            // a rule cannot stand in a GFM cell (turndown's --- would break the row): a line break
            // between what comes before and after it, nothing at the cell's edges
            cell.querySelectorAll('hr').forEach(function (hr) {
                if (hr.closest('table') !== table) return;
                const br = doc.createElement('br');
                br.setAttribute('data-kelk-hr', '');
                hr.replaceWith(br);
            });
            Array.from(cell.querySelectorAll('p, div, li, h1, h2, h3, h4, h5, h6, blockquote, ul, ol')).forEach(function (b) {
                if (b.closest('table') !== table) return;
                if (/^(UL|OL|BLOCKQUOTE)$/.test(b.tagName)) { unwrap(b); return; }
                if (b.nextSibling || b.nextElementSibling) b.parentNode.insertBefore(doc.createElement('br'), b.nextSibling);
                unwrap(b);
            });
            // a rule's <br> only where it separates two pieces of content: not at the cell's start or end,
            // nor next to another <br> (a paragraph break). The cell's own <br>s stay as they are.
            const blank = function (n) { return !!n && n.nodeType === 3 && !/\S/.test(n.nodeValue); };
            const near = function (n, dir) { let x = n[dir]; while (blank(x)) x = x[dir]; return x; };
            Array.from(cell.querySelectorAll('br[data-kelk-hr]')).forEach(function (br) {
                const before = near(br, 'previousSibling'), after = near(br, 'nextSibling');
                if (!before || !after || before.nodeName === 'BR' || after.nodeName === 'BR') br.remove();
                else br.removeAttribute('data-kelk-hr');
            });
            // no trailing / doubled <br>
            let last = cell.lastChild;
            while (last && (last.nodeName === 'BR' || (last.nodeType === 3 && !/\S/.test(last.nodeValue)))) {
                const prev = last.previousSibling; cell.removeChild(last); last = prev;
            }
        });
    }

    /** First row as header (GFM needs one): <td> → <th>, moved into <thead>. */
    function ensureHeader(table, doc) {
        const rows = Array.from(table.rows).filter(function (r) { return r.closest('table') === table; });
        if (!rows.length) return;
        if (!table.tHead) {
            const first = rows[0];
            Array.from(first.cells).forEach(function (td) {
                if (td.tagName === 'TH') return;
                const th = doc.createElement('th');
                while (td.firstChild) th.appendChild(td.firstChild);
                Array.from(td.attributes).forEach(function (a) { th.setAttribute(a.name, a.value); });
                td.replaceWith(th);
            });
            const thead = doc.createElement('thead');
            thead.appendChild(first);
            table.insertBefore(thead, table.firstChild);
        }
    }

    /** A table kept as HTML: compact, marked so turndown keeps it. */
    function cleanTableHtml(t) {
        const c = t.cloneNode(true);
        c.setAttribute('data-mdi-raw', '1');
        return c.outerHTML.replace(/\sdata-mdi-raw="1"/g, '').replace(/>\s+</g, '><');
    }

    function tidy(md) {
        // fenced code is kept as it is (its blank lines and trailing spaces are content): a line scanner,
        // a fence closed by the same character, at least as long ("````" holds "```")
        const lines = md.split('\n'), parts = []; let buf = [], fence = null;
        const flush = function (code) { if (buf.length) parts.push({ code: code, text: buf.join('\n') }); buf = []; };
        lines.forEach(function (ln) {
            const m = /^ {0,3}(`{3,}|~{3,})/.exec(ln);
            if (!fence && m) { flush(false); fence = m[1]; buf.push(ln); return; }
            if (fence) {
                buf.push(ln);
                const c = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(ln);
                if (c && c[1][0] === fence[0] && c[1].length >= fence.length) { fence = null; flush(true); }
                return;
            }
            buf.push(ln);
        });
        flush(!!fence);
        return parts.map(function (p) {
            if (p.code) return p.text;
            return p.text.replace(/^(#{1,6} [^\n]*?\d)\\\./gm, '$1.')      // "## 1\\. Title" → "## 1. Title" (safe in a heading)
                    // a sign escaped at the start of a table cell ("| \-79% |") or after a line break in it ("<br>\- item",
                    // "<br>2\. item"): only a line start needs it
                    .replace(/^\|.*\|$/gm, function (row) { return row.replace(/(\|\s+|<br>)\\([-+])/g, '$1$2').replace(/(<br>\d{1,3})\\\./g, '$1.'); })
                    // a citation "[12]" is no link (none follows): turndown's escapes are not needed
                    .replace(/\\\[(\d{1,4}(?:[,–-]\s?\d{1,4})*)\\\](?![(\[:])/g, '[$1]')
                    .replace(/[ \t]+$/gm, '')
                    .replace(/\n{3,}/g, '\n\n')
                    .replace(/\n\n+$/, '\n');              // a blank line before a fence, not more
        }).join('\n').replace(/^\n+|\n+$/g, '') + '\n';
    }

    MarkdownImporter.DEFAULTS = DEFAULTS;
    MarkdownImporter.writeOut = writeOut;      // (markdown, options): numbers and letters written out, code untouched

    if (typeof module !== 'undefined' && module.exports) module.exports = MarkdownImporter;
    else if (typeof define === 'function' && define.amd) define([], function () { return MarkdownImporter; });
    else global.MarkdownImporter = MarkdownImporter;
})(typeof window !== 'undefined' ? window : this);

/**
 * Kelk.importer — the ONE way content enters the editor from outside:
 *   .md / .txt        as is (images it carries as data URIs go back to the image store)
 *   .zip              its documents, in the order chosen (Kelk.ui.order; name order by default),
 *                     and its images (JSZip, loaded on the first .zip)
 *   .html / .htm      MarkdownImporter.fromHtml
 *   .docx             MarkdownImporter.fromDocx (mammoth)
 *   .pdf              PdfImporter (it and PDF.js loaded on the first .pdf) → HTML → MarkdownImporter
 *   .csv, .xlsx       sheets: one heading and one table each (scripts/sheets.js, lib/xlsx/sheet-importer.js — loaded on
 *                     the first one); an .xlsx on its own only, never from a zip; a .pdf never from a zip
 *   rich paste        MarkdownImporter.fromHtml (Word, web pages)
 * Cleaning, sanitizing and nested-table handling happen once, inside
 * MarkdownImporter (lib/), with the options of Settings → Import.
 */
(function (K) {
    'use strict';

    function importer(extra) {
        const o = K.store.getUi('importer');
        return MarkdownImporter.create(Object.assign({
            nestedTables: o.nestedTables,
            mergedRows: o.mergedRows === 'repeat' ? 'repeat' : 'empty',
            images: o.images,
            // (numbers and letters written out in every import and rich paste — not in typed text or an opened .md)
            asciiNumbers: o.asciiNumbers !== false, persianLetters: o.persianLetters !== false,
            labels: labels()
        }, extra || {}));
    }

    /**
     * A Word file's pictures as stored images (3.9.1), as PDF import's figures: the text names each by a short name
     * («report-1»), not a data URI — a few large pictures made a text of megabytes that held the page for minutes and
     * crashed the tab. The same picture twice is stored once (MarkdownImporter). → MarkdownImporter's onImage
     */
    function docxImages(name) {
        const base = name.replace(/\.[^.]+$/, '');
        return async function (img) {
            const m = /^image\/(png|jpe?g|gif|webp|bmp|svg)/.exec(img.contentType || ''), ext = m ? m[1].replace('jpeg', 'jpg') : 'png';
            const file = new File([img.bytes], base + '-' + img.index + '.' + ext, { type: img.contentType || 'image/png' });
            return K.images.add(file, { anySize: true });
        };
    }

    /** The words the importer writes into the text (nested-table references), in the interface's language. */
    function labels() {
        return { table: K.i18n.t('tableLabel') };
    }

    function ext(name) { const m = /\.[^.]+$/.exec(name || ''); return m ? m[0].toLowerCase() : ''; }

    function readText(file) { return file.text ? file.text() : new Response(file).text(); }
    function readBuffer(file) { return file.arrayBuffer ? file.arrayBuffer() : new Response(file).arrayBuffer(); }

    /** Natural order of names: «a2» before «a10», letters by the locale. */
    function byName(a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }); }

    /** A file name as Markdown text (its marks escaped: «my_file.md» stays as written). */
    function mdText(name) { return String(name).replace(/([\\`*_\[\]<>#|~])/g, '\\$1'); }

    /**
     * Several documents → one text, each after the separator of Settings → App (ui.importer.separator):
     *   name  (default) a blank paragraph, the file's name, a rule, a blank paragraph — the first file
     *         without the blank paragraph above it
     *   rule  a rule between two files     none  a blank line
     */
    function join(parts) {
        const kind = K.store.getUi('importer.separator') || 'name';
        return parts.map(function (p, i) {
            const md = p.md.replace(/^\s+|\s+$/g, '');
            if (kind === 'none') return md;
            if (kind === 'rule') return i ? '---\n\n' + md : md;
            return (i ? '&nbsp;\n\n' : '') + mdText(p.name) + '\n\n---\n\n&nbsp;\n\n' + md;
        }).join('\n\n') + '\n';
    }

    /** A zip's documents (into docs), its images (into pics, by their path) and what cannot come in (into skipped). */
    async function unzip(file, docs, pics, skipped, t, maxMB, step) {
        t.label(K.i18n.t('taskZip', file.name));
        if (!K.libs.loaded('jszip')) { step('libs', 0, 1); await K.libs.need('jszip'); }   // loaded on the first .zip
        step('file', 0, 1);
        const zip = await JSZip.loadAsync(await readBuffer(file));
        // (a PDF comes in on its own or beside other files, never from a zip — like an XLSX: each PDF has its own report)
        const X = K.config.extensions, known = [].concat(X.markdown, X.html, X.docx, X.csv);
        const entries = Object.keys(zip.files).map(function (k) { return zip.files[k]; })
            .filter(function (e) { return !e.dir && !/(^|\/)(__MACOSX|\.)/.test(e.name); });
        for (let i = 0; i < entries.length; i++) {
            const e = entries[i];
            if (t.signal.aborted) return;
            step('zip', i, entries.length);
            const x = ext(e.name), base = e.name.split('/').pop();
            const size = e._data && e._data.uncompressedSize;
            const image = /^\.(png|jpe?g|gif|webp|svg|bmp)$/.test(x);
            if (!image && known.indexOf(x) < 0) { skipped.push({ name: base, path: e.name, size: size, reason: X.xlsx.indexOf(x) >= 0 ? 'xlsx' : X.pdf.indexOf(x) >= 0 ? 'pdf' : 'type' }); continue; }
            if (size > maxMB * 1024 * 1024) { skipped.push({ name: base, path: e.name, size: size, reason: 'size' }); continue; }
            if (image) {
                const type = x === '.svg' ? 'image/svg+xml' : 'image/' + x.slice(1).replace('jpg', 'jpeg');
                pics[e.name] = new File([await e.async('blob')], base, { type: type });
            } else {
                docs.push({ name: base, path: e.name, size: size, file: new File([await e.async('blob')], base) });
            }
        }
    }

    /**
     * Images a document names that a zip carries: registered under the name as the text writes it
     * (relative to the document's own folder), so the text stays as it is and the preview finds them.
     */
    async function placeImages(md, path, pics) {
        if (!Object.keys(pics).length) return md;
        const dir = path.indexOf('/') >= 0 ? path.slice(0, path.lastIndexOf('/') + 1) : '';
        const norm = function (p) {
            const out = [];
            p.split('/').forEach(function (seg) { if (seg === '..') out.pop(); else if (seg && seg !== '.') out.push(seg); });
            return out.join('/');
        };
        const re = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
        let m;
        while ((m = re.exec(md))) {
            let src = m[1];
            if (/^(data:|https?:|blob:)/i.test(src) || K.images.get(src)) continue;
            let dec = src; try { dec = decodeURIComponent(src); } catch (e) { /* keep */ }
            const hit = pics[norm(dir + dec)] || pics[norm(dec)];
            if (hit) { try { await K.images.addAs(dec, hit); } catch (e) { K.ui.toast(K.i18n.t('failed', e.message), 'warn'); } }
        }
        return md;
    }

    /**
     * Images a Markdown file carries in itself — reference definitions with data URIs at its end, as
     * Kelk's MD export writes them («[name]: data:image/png;base64,…») — go back to the image store and
     * the text names them by a short name again: ![alt][name] → ![alt](name).
     */
    async function takeDataImages(md) {
        const defs = {};
        md = md.replace(/^ {0,3}\[([^\]\n]+)\]:[ \t]*<?(data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=\s]+?)>?[ \t]*(?:"[^"\n]*")?[ \t]*$\n?/gim, function (all, label, uri) {
            defs[label.toLowerCase()] = { label: label, uri: uri.replace(/\s+/g, '') };
            return '';
        });
        const names = {};
        for (const k of Object.keys(defs)) {
            try { names[k] = await K.images.addUri(defs[k].label, defs[k].uri, true); } catch (e) { names[k] = null; }
        }
        return md.replace(/!\[([^\]]*)\]\[([^\]]*)\]/g, function (all, alt, ref) {
            const k = (ref || alt).toLowerCase();
            if (!names[k]) return all;
            return '![' + alt + '](' + names[k] + ')';
        }).replace(/\n{3,}$/, '\n');
    }

    /**
     * The steps of a document's import (Kelk.ui.steps: every one named), each kind its own: the library on first use
     * (named only when it loads), the file read, the conversion; a PDF's are in fromPdf. Rough shares, not measured.
     */
    const DOC_STEPS = { libs: 0.1, file: 0.1, info: 0.05, images: 0.2, convert: 0.55 };
    const DOC_KEYS = { libs: 'imp_docxLibs', file: 'imp_file', info: 'imp_info', images: 'imp_mdImages', convert: 'imp_html' };

    /**
     * The file's information for the import report (scripts/fileinfo.js, loaded on the first import that has some):
     * read(fi) → info, or null when the module cannot load (the import goes on without it).
     */
    async function fileInfo(step, read) {
        step('info', 0, 1);
        try { return await read(await K.libs.need('fileinfo')); } catch (e) { return null; }
    }

    /** One document → { md, converted } (a PDF: and report, bytes); null when its kind is not known. */
    async function convert(file, name, t, o) {
        const e = ext(name), X = K.config.extensions;
        const docx = X.docx.indexOf(e) >= 0;
        const step = K.ui.steps(t, DOC_STEPS, Object.assign({}, DOC_KEYS, docx ? { convert: 'imp_docx' } : {}));
        if (X.markdown.indexOf(e) >= 0) {
            step('file', 0, 1);
            const raw = await readText(file);
            let text = raw, fixes = [], counts = null;
            // escaped Markdown, or the whole text in one fence (3.9.0; scripts/incoming.js, loaded when the quick look asks)
            if (K.incoming.sniff(text, '')) {
                const r = (await K.libs.need('incoming')).repair(text);
                if (r.fixes.length) { text = r.text; fixes = r.fixes; counts = r.counts; }
            }
            if (/\]:[ \t]*<?data:image\//i.test(text)) step('images', 0, 1);          // pictures carried in the file (Kelk's MD export)
            return { md: await takeDataImages(text), converted: false, fixes: fixes, counts: counts, raw: fixes.length ? await takeDataImages(raw) : null };
        }
        if (X.html.indexOf(e) >= 0) {
            step('file', 0, 1);
            const text = await readText(file);
            const info = await fileInfo(step, function (fi) { return fi.fromHtml(text); });
            step('convert', 0, 1);
            await K.ui.paint();                      // the conversion holds the page: its name first
            return { md: importer().fromHtml(text).markdown, converted: true, info: info, kind: 'html' };
        }
        if (docx) {
            if (!K.libs.loaded('mammoth')) { step('libs', 0, 1); await K.libs.need('mammoth'); }   // loaded on the first .docx import
            step('file', 0, 1);
            const buf = await readBuffer(file);
            const info = await fileInfo(step, function (fi) { return fi.fromOffice(new Uint8Array(buf)); });   // docProps
            step('convert', 0, 1);
            await K.ui.paint();
            K.images.hold();                         // its pictures stored once, at the end
            let r;
            try { r = await importer({ onImage: docxImages(name) }).fromDocx(buf); } finally { K.images.flush(); }
            if (r.messages && r.messages.length) console.info('mammoth:', r.messages);
            return { md: r.markdown, converted: true, info: info, kind: 'docx' };
        }
        if (X.pdf.indexOf(e) >= 0) return Object.assign({ converted: true }, await fromPdf(file, name, t, o));
        K.ui.toast(K.i18n.t('unsupported', e || name), 'error');
        return null;
    }

    /** PdfImporter's errors with a message of their own (err.code); others show the error's text. */
    const PDF_ERRORS = { password: 'pdf_password', invalid: 'pdf_invalid' };
    const own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

    /**
     * A PDF → { md, report, bytes }, page by page on the task's bar; Cancel stops it at the next page. report: what
     * the import could not read in full (Kelk.importReport.fromResult — shown by Kelk.ui.report once the text is
     * in, not as toasts); bytes: a copy of the file for "Re-import in safe mode" (pdf.js may take the buffer it
     * reads), only with o.keepBytes (a PDF imported on its own: the one case with that button), else null.
     * o.mode: PdfImporter's mode ('safe': headings and paragraphs only; default its own, 'auto'). o.ocr: 'read' — the
     * pages that are one picture read with OCR (PdfImporter's options.ocr, 3.4), o.ocrPages the pages to read (the
     * report's range); without o.ocr, Settings → Import → Scanned pages decides ('read'; 'ask' and 'leave' keep them
     * pictures — 'ask' offers «Read with OCR» in the report).
     */
    async function fromPdf(file, name, t, o) {
        const set = K.store.getUi('importer'), base = name.replace(/\.[^.]+$/, '');
        const mode = o && o.mode, ocr = o && o.ocr === 'read' || !(o && o.ocr) && set.scannedPages === 'read';
        // the bar runs through every step (config.importProgress), not only the pages: after the last page
        // is read the font repairs, the layout and the Markdown still take most of the time; each step is named
        // (the page under way for the counted ones)
        // (OCR's steps only when it reads: their shares would leave a gap in the bar otherwise; ocr is named by its page
        // and line, the importer's [page, line, lines])
        const W = {};
        Object.keys(K.config.importProgress).forEach(function (k) { if (ocr || !/^ocr/.test(k)) W[k] = K.config.importProgress[k]; });
        const step = K.ui.steps(t, W, {
            libs: 'imp_pdfLibs', file: 'imp_file', open: 'imp_pdfOpen', read: 'taskPage', fonts: 'taskFonts', decipher: 'taskDecipher',
            lines: 'taskLines', layout: 'taskLayout', ocrLoad: 'imp_ocrStart', ocr: 'taskOcr', markdown: 'taskMarkdown'
        }, ['read', 'lines', 'layout']);
        if (!K.libs.loaded('pdfjs') || !K.libs.loaded('pdfimport')) {
            step('libs', 0, 1);
            await K.libs.need('pdfjs');              // loaded on the first .pdf import
            await K.libs.need('pdfimport');          // PdfImporter and its parts, after pdf.js (as its header says)
        }
        // the file's information for the report (scripts/fileinfo.js): with the libraries, on the first import
        let fi = null;
        if (!K.libs.loaded('fileinfo') || !K.libs.loaded('ocrreport')) step('libs', 0, 1);
        try { fi = await K.libs.need('fileinfo'); } catch (e) { fi = null; }
        // (OCR's words, its section of the report and its button: scripts/ocrreport.js, with the importer — before its steps)
        try { await K.libs.need('ocrreport'); } catch (e) { /* the report shows its other parts */ }
        step('file', 0, 1);
        const buf = await readBuffer(file), bytes = o && o.keepBytes ? new Uint8Array(buf.slice(0)) : null;
        // (the file's state for its report's actions, from its first import: pages read with OCR, scanned pages as read)
        const st = bytes ? fileState(o && o.ocrState) : null;
        // the import's messages come once, at its end (K.ui.batch), and its pictures are stored once
        return K.ui.batch(async function () {
            K.images.hold();
            try {
                const opts = {
                    images: set.images === 'drop' ? 'drop' : 'markdown',
                    asciiNumbers: set.asciiNumbers !== false, persianLetters: set.persianLetters !== false,
                    mergedRows: set.mergedRows === 'repeat' ? 'repeat' : 'empty',
                    hiddenText: set.hiddenText === 'inPlace' || set.hiddenText === 'drop' ? set.hiddenText : 'end',
                    unknownFonts: set.unknownFonts === 'report' ? 'report' : 'approx',
                    loadShapes: function () { return K.libs.need('pdfshapes'); },
                    loadDecipher: function () { return K.libs.need('pdfdecipher'); },
                    loadOcr: function () { return K.libs.need('pdfocr'); },
                    uiLang: K.i18n.lang,
                    markdownImporter: { nestedTables: set.nestedTables, mergedRows: set.mergedRows === 'repeat' ? 'repeat' : 'empty', images: set.images, labels: labels() },
                    wasmBase: 'vendor/pdfjs/wasm/',
                    loadScript: K.ui.loadScript,
                    signal: t.signal,
                    // a Kelk PDF with emoji: their PUA map lives in the emoji font file (loaded only then)
                    loadEmojiMap: async function () {
                        const src = K.config.pdfFonts && K.config.pdfFonts['Noto Emoji'];
                        if (!src) return null;
                        await K.ui.loadScript(src);
                        return window.PdfFonts && window.PdfFonts.notoemoji && window.PdfFonts.notoemoji.emoji;
                    },
                    // figures and formulas become registered images (short names, not data URIs in the text)
                    onImage: async function (uri, at) {
                        try {
                            const blob = await (await fetch(uri)).blob();
                            return await K.images.add(new File([blob], base + '-p' + at.page + '-' + at.index + '.png', { type: 'image/png' }));
                        } catch (err) { return uri; }
                    }
                };
                const hooks = { onStage: step };          // 'open', 'read', 'ocrLoad', 'ocr', 'fonts', 'lines', 'layout', 'markdown'
                if (mode) opts.mode = hooks.mode = mode;
                if (ocr) opts.ocr = 'read';
                if (ocr && o && Array.isArray(o.ocrPages)) opts.ocrPages = o.ocrPages.slice();
                // (the pages OCR read before in this file, kept for the session: taken again, not read again, 3.6; its
                // scanned pages as read, from the first import on: «Read with OCR» reads only its new pages, 3.7)
                if (ocr && st) opts.ocrCache = st.cache;
                if (st) opts.pageCache = st.pages;
                // (the pages OCR read in this file before, kept across sessions in IndexedDB, 3.7: scripts/idbstore.js)
                const idb = ocr && st && bytes ? await K.libs.need('idbstore').catch(function () { return null; }) : null;
                if (idb) await idb.ocrInto(st, bytes, PdfImporter.VERSION);
                const r = await PdfImporter.create(opts).fromArrayBuffer(buf, hooks);
                if (idb) idb.ocrSave(st);
                if (r.messages && r.messages.length) console.info('PdfImporter:', r.messages);
                return { md: r.markdown, report: K.importReport.fromResult(r), bytes: bytes, state: st, info: fi ? fi.fromPdf(r) : null, kind: 'pdf' };
            } finally { K.images.flush(); }
        });
    }

    let shown = 0;          // the imports whose report was shown: a late line joins only the latest (3.7)

    /** one file's state for the session: the pages OCR read (read, cache: 3.6) and its scanned pages as read (pages, 3.7) */
    function fileState(st) {
        st = st || {};
        if (!st.read) st.read = [];
        if (!st.cache) st.cache = new Map();
        if (!st.pages) st.pages = new Map();
        return st;
    }

    /**
     * A PDF imported on its own, read again from its report: "Re-import in safe mode" (safe) and "Read with OCR"
     * (ocr(pages): its mode kept) — the actions, the only holders of the file's bytes, used once by either
     */
    function again(bytes, name, mode, state) {
        // (state: the file's OCR so far — the pages read, each page's result in its cache —, carried from one «Read with
        // OCR» to the next, 3.6: a new range adds to the pages read before, which come from the cache, not read again)
        const st = fileState(state);
        const run = function (o) {
            const b = bytes; bytes = null;
            return b ? K.importer.fromFiles([new File([b], name, { type: 'application/pdf' })], o) : undefined;
        };
        return {
            safe: function () { return run({ mode: 'safe' }); },
            ocr: function (pages) {
                // (no scanned page — OCR for the fonts alone — reads every page, as before)
                const all = pages && pages.length ? Array.from(new Set(st.read.concat(pages))).sort(function (a, b) { return a - b; }) : pages;
                if (all && all.length) st.read = all;
                return run(Object.assign(mode ? { mode: mode } : {}, { ocr: 'read', ocrPages: all, ocrState: st }));
            }
        };
    }

    /**
     * Text coming in (3.9.0): a paste, the Paste button, an opened .md / .txt file — never typing. A quick look here;
     * the rest (scripts/incoming.js) loads only when it finds escapes, a fence at the very start, a few lines of words
     * before a deck, or Markdown in the plain text of a rich clipboard.
     */
    const SNIFF_ESC = /\\[#*+|<>`~_-]|&#x20;/, SNIFF_FENCE = /^\s*(?:`{3,}|~{3,})/, SNIFF_MD = /^ {0,3}(?:#{1,6}[ \t]|\|.*\|[ \t]*$|`{3,})/m;
    // a few lines of words, then a deck's front matter, a # title or a fence (3.14.0: a model's «Here is your deck:»)
    const SNIFF_LEAD = /^(?:[ \t]*\n)*[^\s#|>`~<*+-][^\n]*\n(?:[^\n]*\n){0,4}?(?:---[ \t]*\n[A-Za-z][\w-]*:|#[ \t]+\S|`{3,}|~{3,})/;
    K.incoming = {
        sniff: function (text, html) {
            return !!text && (SNIFF_ESC.test(text) || SNIFF_FENCE.test(text) || SNIFF_LEAD.test(text) || (!!html && SNIFF_MD.test(text)));
        },
        /** A paste's text read, repaired and put in at the cursor → { md, repaired, fixes, counts, at } (its report: Kelk.slides.checkIncoming). */
        paste: async function (text, html, rich) {
            return (await K.libs.need('incoming')).paste(text, html, rich, function (h) { return importer().fromHtml(h).markdown; });
        }
    };

    K.importer = {
        /** Paste event data → Markdown, or null to let a plain-text paste happen. */
        fromPaste: function (dt) {
            const html = dt && dt.getData('text/html');
            if (!html || !MarkdownImporter.isRich(html)) return null;
            try {
                return importer().fromHtml(html).markdown;
            } catch (e) {
                console.error(e);
                return null;                                 // fall back to the browser's plain paste
            }
        },

        /** A File from the file picker or a drop (one file: Kelk.importer.fromFiles). */
        fromFile: function (file) { return this.fromFiles(file ? [file] : []); },

        /**
         * Files from the picker or a drop — one or many, a .zip among them — into the editor as ONE document:
         * in name order (numbers in numeric order: «2» before «10») unless the order dialog (Kelk.ui.order —
         * shown for several documents, or when files were left out) changes it, each after the separator of Settings → App
         * (its name and a rule — the default —, a rule, or a blank line). A zip is opened (JSZip, loaded on the
         * first one) and its md, txt, html, docx and pdf files imported; its images are registered under the paths
         * the text gives them, relative to the file that names them. The page waits in a dialog with a progress
         * bar (Kelk.ui.task): Cancel stops the import, and the text stays as it was.
         * Once the text is in, the PDFs' reports (Kelk.ui.report): the panel opens when a PDF was not read in full,
         * and a clean import closes an older one. One PDF on its own can be re-imported in safe mode from there:
         * its bytes are copied for that import only, kept while its panel is open, and let go when the panel
         * closes, when nothing was worth a panel, and when the next import starts. o.mode: the PDF importer's mode
         * ('safe'); o.ocr: 'read' — its scanned pages read with OCR.
         */
        fromFiles: async function (files, o) {
            files = Array.from(files || []).filter(Boolean);
            if (!files.length) return;
            K.ui.report.release();                           // the last report's kept bytes go now
            const keepBytes = files.length === 1 && K.config.extensions.pdf.indexOf(ext(files[0].name)) >= 0;
            const co = Object.assign({}, o, { keepBytes: keepBytes });
            const maxMB = +K.store.getUi('importer.maxMB') || K.config.maxFileMB;
            const big = files.filter(function (f) { return f.size > maxMB * 1024 * 1024; });
            big.forEach(function (f) { K.ui.toast(K.i18n.t('tooLarge', maxMB) + ': ' + f.name, 'error'); });
            files = files.filter(function (f) { return big.indexOf(f) < 0; });
            if (!files.length) return;
            const X = K.config.extensions, known = [].concat(X.markdown, X.html, X.docx, X.pdf, X.csv);
            const first = files.length === 1 ? files[0].name : files.map(function (f) { return f.name; }).sort(byName)[0];
            const zipped = files.some(function (f) { return ext(f.name) === '.zip'; });
            const fail = function (err) {
                if (err && err.code === 'aborted') { K.ui.toast(K.i18n.t('cancelled')); return; }
                console.error(err);
                if (err && own(PDF_ERRORS, err.code)) K.ui.toast(K.i18n.t(PDF_ERRORS[err.code]), 'error');
                else K.ui.toast(K.i18n.t('failed', err && err.message || ''), 'error');
            };
            // 1. the documents, the images and what cannot come in — a zip opened in place
            let set;
            try {
                set = await K.ui.task(K.i18n.t(files.length === 1 && !zipped ? 'taskImport' : 'taskZip', first), async function (t) {
                    const docs = [], pics = {}, skipped = [];
                    const step = K.ui.steps(t, { list: 0.05, libs: 0.05, file: 0.1, zip: 0.8 },
                        { list: 'imp_list', libs: 'imp_zipLibs', file: 'imp_file', zip: 'imp_zipEntry' }, 'zip');
                    step('list', 0, 1);
                    for (const f of files) {
                        if (ext(f.name) === '.zip') await unzip(f, docs, pics, skipped, t, maxMB, step);
                        else if (K.images.isImage(f)) continue;
                        else if (files.length > 1 && X.xlsx.indexOf(ext(f.name)) >= 0) skipped.push({ name: f.name, path: f.name, size: f.size, reason: 'xlsx' });
                        else if (files.length > 1 && known.indexOf(ext(f.name)) < 0) skipped.push({ name: f.name, path: f.name, size: f.size, reason: 'type' });
                        else docs.push({ name: f.name, path: f.name, size: f.size, file: f });
                    }
                    docs.sort(function (x, y) { return byName(x.path, y.path); });
                    skipped.sort(function (x, y) { return byName(x.path, y.path); });
                    return { docs: docs, pics: pics, skipped: skipped };
                });
            } catch (err) { fail(err); return; }
            let docs = set.docs, ordered = false;
            if (!docs.length) { K.ui.toast(K.i18n.t('zipEmpty'), 'warn'); return; }
            // CSV and XLSX: sheets (scripts/sheets.js). With documents beside them, the user picks one kind: the sheets
            // come in there, or the documents chosen, in their order, go on below
            if (docs.some(function (d) { return [].concat(X.csv, X.xlsx).indexOf(ext(d.name)) >= 0; })) {
                let r = null;
                try {
                    r = await (await K.libs.need('sheets')).importSheets({ docs: docs, skipped: set.skipped, images: Object.keys(set.pics).length, files: files, first: first, maxMB: maxMB });
                } catch (err) { fail(err); return; }
                if (!r) return;
                docs = r.docs; ordered = true;
            }
            // 2. several documents, or files left out: their order and which of them (Kelk.ui.order)
            if (!ordered && (docs.length > 1 || set.skipped.length)) {
                docs = await K.ui.order({
                    title: K.i18n.t('orderTitle', files.length === 1 ? files[0].name : first),
                    docs: docs, skipped: set.skipped, images: Object.keys(set.pics).length, maxMB: maxMB
                });
                if (!docs) return;                           // Cancel: the text stays as it was
            }
            // 3. each document → Markdown, in that order
            let parts;
            try {
                parts = await K.ui.task(K.i18n.t('taskImport', docs[0].name), async function (t) {
                    const out = [];
                    for (let i = 0; i < docs.length; i++) {
                        const d = docs[i];
                        t.label(docs.length > 1 ? K.i18n.t('taskImportN', d.name, i + 1, docs.length) : K.i18n.t('taskImport', d.name));
                        const r = await convert(d.file, d.name, t, co);
                        if (r == null) continue;
                        if (Object.keys(set.pics).length) t.progress(1000, 1000, K.i18n.t('imp_pics'));   // the zip's pictures the text names
                        out.push({ name: d.name, md: await placeImages(r.md, d.path, set.pics), converted: r.converted, report: r.report, bytes: r.bytes, state: r.state,
                            info: r.info, kind: r.kind, fixes: r.fixes || [], counts: r.counts, raw: r.fixes && r.fixes.length ? await placeImages(r.raw, d.path, set.pics) : null });
                    }
                    return out;
                });
            } catch (err) { fail(err); return; }
            if (!parts || !parts.length) return;
            const md = parts.length === 1 ? parts[0].md : join(parts);
            // the name: the file's (one), the zip's (one zip), else the first file's in the order chosen
            const name = files.length === 1 ? files[0].name : parts[0].name;
            K.names.setSource(name);
            // a repaired text (3.9.0): the file as it came first, then the repair — Undo gives the file back as it was
            const fixes = [];
            parts.forEach(function (p) { p.fixes.forEach(function (f) { if (fixes.indexOf(f) < 0) fixes.push(f); }); });
            if (fixes.length) {
                K.editor.set(parts.length === 1 ? parts[0].raw : join(parts.map(function (p) { return Object.assign({}, p, { md: p.raw || p.md }); })), name);
                K.$('#editor').select();
                K.editor.insert(md);
            } else K.editor.set(md, name);
            K.editor.markConverted(parts.some(function (p) { return p.converted; }));
            // what came in (3.9.0): its repairs, counted, and the history step after them — the report says what was repaired
            const came = { fixes: fixes, counts: Object.assign.apply(null, [{}].concat(parts.map(function (p) { return p.counts || {}; }))), repaired: fixes.length > 0, at: K.editor.step() };
            setTimeout(function () { if (K.slides) K.slides.checkIncoming(null, true, came); }, 0);   // after the import's report: the view's check
            K.ui.toast(parts.length > 1 ? K.i18n.t('loadedN', parts.length) : K.i18n.t('loaded', name));
            // a PDF's report, and any file's information (an empty report beside it): nothing to show, no panel
            const reports = parts.filter(function (p) { return p.report || (p.info && K.fileInfo && K.fileInfo.any(p.info)); });
            const one = parts.length === 1 && reports.length === 1 ? parts[0] : null;
            // the bytes: held by the panel's actions only, not by parts, the task's promise or this function's scope
            // (again: a closure of its own — one here would share the scope with the task's); Read with OCR unless
            // Settings → Import → Scanned pages says to leave them
            // (the browser's storage refused the pictures: the document is gone when the page closes — said in the
            // report, where the reader looks after an import, as well as in its toast, 3.6. 3.7: the write to IndexedDB
            // answers later — the report shows at once, and the line joins it then, if this import's report is still
            // the one shown)
            const tooLarge = function () {
                let added = false;
                reports.forEach(function (p) {
                    if (p.report && p.report.notes && !p.report.notes.some(function (n) { return n.code === 'tooLargeToKeep'; })) { p.report.notes.push({ code: 'tooLargeToKeep' }); added = true; }
                });
                return added;
            };
            if (K.images.stored && !K.images.stored()) tooLarge();
            const act = one && one.bytes ? again(one.bytes, one.name, o && o.mode, one.state || (o && o.ocrState)) : null;
            parts.forEach(function (p) { p.bytes = null; p.state = null; });
            const seq = ++shown;
            const show = function () {
                K.ui.report(reports.map(function (p) { return { name: p.name, report: p.report || K.importReport.none(), info: p.info, kind: p.kind }; }), {
                    name: one ? one.name : '',
                    onSafe: act ? act.safe : null,
                    onOcr: act && K.store.getUi('importer.scannedPages') !== 'leave' ? act.ocr : null
                });
            };
            show();
            if (K.images.settled) K.images.settled().then(function (ok) { if (ok === false && seq === shown && tooLarge()) show(); });
            // in the Excel view, the tables that came in (no PDF report to show)
            if (!reports.length && K.slides.view() === 'excel') K.libs.need('sheets').then(function (sh) { sh.summary(); }, function () {});
        },

        /**
         * The Paste button (o.replace: the Clear & paste button — the clipboard
         * becomes the document). One clipboard call where it works: every read /
         * readText is a separate browser prompt (Firefox's "Paste" menu, Chrome's
         * paste bubble), so the HTML, the plain text and an image all come from
         * the same read(). Mobile browsers (Chrome and Opera on Android) often
         * refuse read() — or give items whose types cannot be read — while
         * readText() works: then the plain text. When neither works the editor
         * gets the focus and a hint: the system's own paste (long press, Ctrl+V)
         * always works and takes the rich-paste path.
         */
        fromClipboardButton: async function (o) {
            const replace = !!(o && o.replace);
            const clear = function () {
                if (replace) { K.names.reset(); K.editor.set('', ''); K.editor.markConverted(false); }
                else if (!K.editor.value().trim()) K.$('#editor').select();      // only blanks: the paste takes their place
            };
            const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
            const blocked = function () {
                K.$('#editor').focus();
                K.ui.toast(K.i18n.t('pasteBlocked'), 'warn');
            };
            const getText = async function (it, type) {
                try { return await (await it.getType(type)).text(); } catch (e) { return ''; }
            };
            let html = '', text = '', image = null, readFailed = null;
            if (navigator.clipboard && navigator.clipboard.read) {
                try {
                    const items = await navigator.clipboard.read();
                    for (const it of items) {
                        const types = Array.from(it.types || []);
                        if (!html && types.indexOf('text/html') >= 0) html = await getText(it, 'text/html');
                        if (!text && types.indexOf('text/plain') >= 0) text = await getText(it, 'text/plain');
                        if (!image) {
                            const t = types.find(function (x) { return /^image\//.test(x); });
                            if (t) { try { const blob = await it.getType(t); image = new File([blob], 'image.' + t.split('/')[1], { type: t }); } catch (e) { /* unreadable */ } }
                        }
                    }
                } catch (e) { readFailed = e; }
                // the user declined the prompt on a desktop browser: nothing more to ask
                if (readFailed && readFailed.name === 'NotAllowedError' && !coarse) return;
            }
            // no read(), read() refused, or nothing readable in it: the plain text
            if (!html && !text && !image && navigator.clipboard && navigator.clipboard.readText) {
                try { text = await navigator.clipboard.readText(); } catch (e) { if (!readFailed) readFailed = e; }
            }
            let pasted = text;
            // a whole text (3.9.0): Clear & paste, or a paste into an empty editor — only such a paste may switch the view
            const whole = replace || !K.editor.value().trim();
            let info = null;
            // the Excel view: CSV or tab-separated text becomes a heading and a table (scripts/sheets.js)
            const sh = K.slides && K.slides.view() === 'excel' && window.KelkSheets;
            if (sh && text && !/<table/i.test(html || '') && sh.looksLikeCsv(text)) { clear(); sh.pasteCsv(text); return; }
            const rich = !!html && !!K.store.getUi('importer.richPaste') && MarkdownImporter.isRich(html);
            try {
                if (text && K.incoming.sniff(text, rich ? html : '')) {
                    // text that may need repair (3.9.0; scripts/incoming.js): the text as it came one Undo away
                    await K.libs.need('incoming');
                    clear();
                    info = await K.incoming.paste(text, html, rich);
                    pasted = info.md;
                } else if (rich) {
                    const md = importer().fromHtml(html).markdown;
                    // the Excel view: a table without a heading (cells copied from Excel) gets one (scripts/sheets.js)
                    pasted = sh ? sh.headTables(md) : md;
                    clear();
                    K.editor.insert(pasted);
                    K.editor.markConverted(true);
                    K.ui.toast(K.i18n.t('imported'));
                } else if (text) {
                    clear();
                    K.editor.insert(text);
                } else if (image) {
                    clear();
                    const name = await K.images.add(image);
                    K.editor.insert('![' + name + '](' + name + ')');
                    K.ui.toast(K.i18n.t('imageAdded', name));
                } else if (readFailed || !navigator.clipboard || (!navigator.clipboard.read && !navigator.clipboard.readText)) {
                    blocked();
                }
            } catch (e) {
                K.ui.toast(K.i18n.t('failed', e.message), 'error');
            }
            if ((html || text) && K.slides) K.slides.checkIncoming(pasted, whole, info);   // a whole text: the view's check; the report; Excel: the summary
        }
    };
})(window.Kelk = window.Kelk || {});

/**
 * Kelk.exporter — the preview's HTML through the lib/ builders, configured
 * from the export profile: fonts (Settings → Fonts: Kelk.settings.fontsFor), sizes, page,
 * direction, code, header/footer, logo and images.
 *   docx → DocxBuilder     pdf → PdfBuilder (fonts loaded on demand)
 *   doc  → WordHtmlBuilder (MHTML)   html → HtmlBuilder (fonts and images embedded)
 *   pptx → PptxBuilder (Kelk.slides: the fonts of DOCX, Settings → Slides)
 *   xlsx, csv → XlsxBuilder (scripts/sheets.js: the XLSX fonts, Settings → Excel; the CSV files in a zip, «CSV-name.zip»)
 *   md   → the text
 */
(function (K) {
    'use strict';

    const esc = function (s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    };

    /** 'a@b.c' → mailto:, 'site.ir' → https:// */
    function linkHref(v) {
        const t = (v || '').trim();
        if (!t) return '';
        if (/^(https?:|mailto:)/i.test(t)) return t;
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return 'mailto:' + t;
        return 'https://' + t;
    }

    function labels(dir) {
        if (dir === 'ltr') return { page: 'Page', from: 'of' };
        const w = K.names.rtlWords();
        return { page: w.page, from: w.from };
    }

    /** {logo} {author} {edition} {pageLabel} {fromLabel} of the custom HTML (the rest: lib) */
    function fillCustom(html, s, logo, dir) {
        const L = labels(dir);
        // no logo uploaded: an <img src="logo"> of the custom HTML (the sample has one) goes
        if (!logo) html = String(html || '').replace(/<img\b[^>]*\bsrc\s*=\s*["']?logo["'\s>][^>]*>?/gi, '');
        return String(html || '')
            .split('{logo}').join(logo ? '<img src="logo" height="' + Math.round((BidiCore.cssPt(s.logoHeight) || 28) / 0.75) + '">' : '')
            .split('{author}').join(s.document.author ? (s.document.link
                ? '<a href="' + esc(linkHref(s.document.link)) + '">' + esc(s.document.author) + '</a>' : esc(s.document.author)) : '')
            .split('{edition}').join(esc(K.names.edition()))
            .split('{pageLabel}').join(L.page)
            .split('{fromLabel}').join(L.from);
    }

    /** Fonts for a builder: PDF and HTML use the shipped fonts, Word and PowerPoint the Word names (installed fonts). */
    /** The stored table style, only the keys setTableStyle knows (older stores may hold others). */
    function tableStyleOf(s) {
        const t = s.tableStyle || {}, d = K.config.defaults.tableStyle;
        return { lines: t.lines || d.lines, fill: t.fill || d.fill, total: !!t.total,
                 headerCenter: t.headerCenter == null ? d.headerCenter : !!t.headerCenter,
                 headerBold: t.headerBold == null ? d.headerBold : !!t.headerBold,
                 headerColor: t.headerColor || d.headerColor, stripeColor: t.stripeColor || d.stripeColor, borderColor: t.borderColor || d.borderColor };
    }

    /**
     * Code and quote colors as template options (every builder reads them):
     * the language bar's text turns light on a dark bar.
     */
    function colorTemplate(s) {
        const c = s.code || {}, q = s.quote || {}, D = K.config.defaults;
        const headerBg = c.headerBg || D.code.headerBg;
        const dark = typeof BuilderBase !== 'undefined' && BuilderBase.isDarkColor ? BuilderBase.isDarkColor(headerBg) : false;
        return Object.assign({
            codeBlockBg: c.bg || D.code.bg,
            codeHeaderBg: headerBg,
            codeHeaderColor: dark ? '#E8E8E8' : '#595959',
            codeBlockBorder: '0.75pt solid ' + (c.border || D.code.border),
            quoteBorderColor: q.border || D.quote.border,
            quoteBorderWidth: q.width || D.quote.width,
            quoteBg: q.bg == null ? D.quote.bg : q.bg,
            quoteTextColor: q.text || D.quote.text,
            // Settings → Text: paragraphs' alignment; a line spacing for everything (paragraphs,
            // lists, tables, code, quote boxes) — automatic: each keeps its own
            textAlign: (s.text && s.text.align) || D.text.align
        }, lineSpacing(s));
    }

    /** Settings → Text → Line spacing: '' (automatic) leaves the template's two values. */
    function lineSpacing(s) {
        const v = s.text && s.text.lineHeight;
        return /^\d+%$/.test(v || '') ? { lineHeight: v, lineHeightTight: v } : {};
    }

    /** Header and footer of the export profile, in BuilderBase terms. */
    function headerFooter(s, logo) {
        const d = s.document, hf = s.headerFooter;
        const title = K.names.title(), edition = K.names.edition();
        if (hf.mode === 'structured') {
            return {
                header: (logo || title || edition) ? { logo: logo ? 'logo' : '', logoHeight: s.logoHeight, title: title, edition: edition } : null,
                footer: { author: d.author, link: linkHref(d.link), pagingLabels: labels(K.names.hfDir()) }
            };
        }
        if (hf.mode === 'simple') return { header: title || null, footer: true };
        if (hf.mode === 'custom') {
            const sm = K.config.samples[K.i18n.lang] || K.config.samples.fa;
            const h = hf.header == null ? sm.header : hf.header;     // null → the sample of the interface language
            const f = hf.footer == null ? sm.footer : hf.footer;
            // the custom HTML through the preview's sanitiser (no script, handler, style, form or javascript: link)
            const custom = function (x) { return K.preview.sanitize(fillCustom(x, s, logo, K.names.hfDir())); };
            return {
                header: h.trim() ? { html: custom(h), title: title || undefined } : null,
                footer: f.trim() ? { html: custom(f), title: title || undefined } : null
            };
        }
        return {};
    }

    /** Export profile → builder, in one configure() call (the same for all four builders). */
    function configure(b, kind) {
        const s = K.store.settings(), logo = K.store.logo();
        K.images.register(b);
        if (kind === 'pdf') b.registerFonts(window.PdfFonts || {});
        if (kind === 'html') b.registerWebFonts(window.KelkWebFonts || {});
        const hf = headerFooter(s, logo);
        // {date} of a custom header/footer in the language of its page/of words (Arabic in the Arabic interface)
        [hf.header, hf.footer].forEach(function (o) {
            if (o && o.html != null) o.dateLocale = K.i18n.dateLocale(K.names.hfDir());
        });
        return b.configure({
            direction: s.direction,
            page: { size: s.page.size, orientation: s.page.orientation, margin: s.page.margin },
            tableWidth: s.page.tableWidth || '98%',
            tableMinWidth: s.page.tableMinWidth || '50%',     // with 'auto': Settings → Tables → Minimum width
            tableAlign: s.page.tableAlign || 'center',
            tableStyle: tableStyleOf(s),                     // Settings → Tables → Table style
            designedTables: K.store.getUi('markdown.designedTables') !== false,   // App → Markdown (3.8.0)
            coverSection: K.store.getUi('markdown.coverSection') !== false,
            template: colorTemplate(s),                      // Settings → Code / Quotes: colors
            codeBlock: { showLanguage: !!s.code.showLanguage, rtlFont: s.code.rtlFont },
            math: { mode: (s.math && s.math.html) || 'svg', word: (s.math && s.math.word) || 'native', textFont: s.fonts.bidi },   // HTML: svg | mathml; Word/PDF: images (RTL \text in the web font)
            headerFooterDirection: s.headerFooter.direction,
            meta: { title: K.names.title(), author: s.document.author || '' },   // the file's properties (creator: Kelk)
            fonts: K.settings.fontsFor(kind),          // Settings → Fonts
            fontSizes: { bidi: +s.fonts.bidiSize || 12, latin: +s.fonts.latinSize || 11.5, code: +s.code.size || 10 },
            header: hf.header,
            footer: hf.footer,
            toc: s.toc && s.toc.enabled ? {
                levels: +s.toc.levels || 2,
                // both: the builder takes the one of the document's direction (the preview's last
                // direction may be the previous document's — the about text of another language)
                title: { ltr: 'Contents', rtl: K.names.rtlWords().toc }
            } : null
        });
    }

    // an export's step names (Kelk.ui.steps, in exporter.run): the library each output loads on first use, its build
    const EXPORT_LIBS = { docx: 'exp_libsDocx', pdf: 'exp_libsPdf', xlsx: 'exp_libsXlsx', csv: 'exp_libsZip' };
    const EXPORT_BUILD = { docx: 'exp_docx', doc: 'exp_doc', pdf: 'exp_pdf', html: 'exp_html', xlsx: 'exp_xlsx', csv: 'exp_csv' };

    K.exporter = {
        /**
         * One export. The page waits in Kelk.ui.task's dialog while the file is made (fonts and the libraries
         * load, formulas are drawn, the builder runs); Cancel drops the file. MD: the text with its images
         * inside (Kelk.images.embed), so the file is whole on its own. o.force: PPTX without the slide check.
         */
        run: async function (kind, btn, o) {
            K.preview.flush();                             // a keystroke of the last 250 ms is in the preview, title and name
            const md = K.editor.value();
            if (!md.trim()) { K.ui.toast(K.i18n.t('emptyDoc'), 'warn'); return; }
            // PPTX: the text edited out of slide format → the slide check's report, which can export anyway (o.force)
            if (kind === 'pptx' && !(o && o.force) && !(await K.slides.exportOk(function () { K.exporter.run('pptx', btn, { force: true }); }))) return;
            // XLSX, CSV: a text without a table → the no-tables report (scripts/sheets.js)
            const sheet = kind === 'xlsx' || kind === 'csv';
            if (sheet) {
                let sh = null;
                try { sh = await K.libs.need('sheets'); } catch (e) { K.ui.toast(K.i18n.t('failed', e.message), 'error'); return; }
                if (!sh.hasTables(md)) { sh.showNoTables(null, 'export'); return; }
            }
            if (kind === 'md') {
                const blob = new Blob([K.images.embed(md)], { type: 'text/markdown;charset=utf-8' });
                K.ui.download(blob, blob.type, K.ui.fileName(kind));
                K.editor.markConverted(false);
                K.ui.toast(K.i18n.t('exported', 'MD'));
                return;
            }
            K.ui.busy(btn, true);
            let added = 0;
            try {
                const blob = await K.ui.task(K.i18n.t('taskExport', kind.toUpperCase()), async function (t) {
                    // every step named (config.exportProgress; Kelk.ui.steps): a library on its first use (named only
                    // then), fonts, the formulas' font, the build — the page repaints before each builder, which holds
                    // it until the file is made (the bar stands still meanwhile: docs/BACKLOG.md) —, the fonts embedded
                    const step = K.ui.steps(t, K.config.exportProgress, {
                        libs: EXPORT_LIBS[kind] || 'exp_libsDocx', fonts: kind === 'html' ? 'exp_fontsHtml' : 'exp_fontsPdf', math: 'exp_math',
                        build: EXPORT_BUILD[kind] || 'exp_docx', embed: 'exp_embed'
                    });
                    const paintStep = async function (name, args) { step(name, 0, 1, args); await K.ui.paint(); };
                    // the libraries of this output (its vendor library, its builder), on their first use: the step named only then
                    const libs = async function (names) {
                        if (names.every(function (n) { return K.libs.loaded(n); })) return;
                        step('libs', 0, 1);
                        for (const n of names) await K.libs.need(n);
                    };
                    // DOCX, PPTX: the fonts they use, embedded (Settings → Fonts)
                    const onEmbed = kind === 'pptx'
                        ? function (names) { t.progress(1000, 1000, K.i18n.t('exp_embed', names.join(K.i18n.t('listSep')))); return K.ui.paint(); }
                        : function (names) { return paintStep('embed', [names.join(K.i18n.t('listSep'))]); };
                    const embed = async function (b) { const r = await K.fonts.embed(kind, await b, md, onEmbed); added = r.added; return r.blob; };
                    if (sheet) return (await K.libs.need('sheets')).blob(kind, function (name) { return paintStep(name); });   // from the Markdown, not the preview
                    K.preview.flush();                         // typed while the dialog came up (nothing waiting: no-op)
                    if (kind === 'pptx') return embed(K.slides.blob(t));
                    const html = K.preview.html();
                    // Word / PDF: a formula with right-to-left \text embeds the web font in its image
                    if (kind !== 'html' && /data-tex="[^"]*[֐-ࣿ]/.test(html)) { step('math', 0, 1); await K.fonts.forHtml(md); }
                    if (kind === 'docx') {
                        await libs(['docx', 'docxBuilder']);
                        await paintStep('build');
                        return embed(configure(DocxBuilder.create(), 'docx').addFromHtml(html).toBlob());
                    }
                    if (kind === 'doc') {
                        await libs(['docBuilder']);
                        await paintStep('build');
                        return configure(WordHtmlBuilder.create(), 'doc').addFromHtml(html).toBlob();
                    }
                    if (kind === 'pdf') {
                        await libs(['jspdf', 'pdfBuilder']);
                        step('fonts', 0, 1);
                        await K.fonts.forPdf(md);
                        await paintStep('build');
                        return configure(PdfBuilder.create(), 'pdf').addFromHtml(html).toBlob();
                    }
                    if (kind === 'html') {
                        step('fonts', 0, 1);
                        await K.fonts.forHtml(md);
                        await paintStep('build');
                        return configure(HtmlBuilder.create(), 'html').addFromHtml(html).toBlob();
                    }
                    throw new Error('unknown output ' + kind);
                }, { delay: 120 });
                K.ui.download(blob, blob.type, kind === 'csv' ? 'CSV-' + K.ui.fileName('zip') : K.ui.fileName(kind));
                K.ui.toast(K.i18n.t('exported', kind.toUpperCase()) + (added ? ' · ' + K.i18n.t('fontsEmbedded', Math.round(added / 1024)) : ''));
            } catch (e) {
                if (e && e.code === 'aborted') { K.ui.toast(K.i18n.t('cancelled')); return; }
                console.error(e);
                K.ui.toast(K.i18n.t('failed', e.message), 'error');
            } finally {
                K.ui.busy(btn, false);
            }
        },

        // exposed for tests
        _configure: configure,
        _htmlPage: async function () {
            K.preview.flush();
            await K.fonts.forHtml(K.editor.value());
            return configure(HtmlBuilder.create(), 'html').addFromHtml(K.preview.html()).toHtml();
        }
    };
})(window.Kelk = window.Kelk || {});

/**
 * PdfBuilder - Fluent PDF Generation Library with Full RTL/BiDi Support
 * ======================================================================
 *
 * Dedicated to Persian speakers around the world
 * تقدیم به فارسی‌زبانان عزیز در سراسر جهان
 *
 * Made first for Persian, and for every right-to-left language (Arabic, Hebrew,
 * Urdu, Kurdish, Pashto …) and their mix with left-to-right text — and just as
 * usable for purely left-to-right documents (English, French, German, Spanish,
 * Greek, Russian …): the direction rules switch themselves off where there is
 * nothing to decide.
 *
 * Version: 3.12.0
 *
 * The PDF sibling of WordHtmlBuilder (.doc) and DocxBuilder (.docx): same
 * fluent API, same content rules, same styling options — rendered with
 * jsPDF, entirely client-side.
 *
 * ─────────────────────────────────────────────────────────────────────
 * PARITY WITH WordHtmlBuilder / DocxBuilder
 * ─────────────────────────────────────────────────────────────────────
 *
 * Decisions come from BidiCore (shared by all three builders):
 *   - Document direction auto-detected ('auto' | 'rtl' | 'ltr')
 *   - Per-element direction: English paragraphs in an RTL document, list
 *     root-tree rule, all-LTR tables, numbers-only cells, counter-direction
 *     quotes
 *   - BiDi runs: the same rules for "4k", brackets, quotes and the
 *     sentence-final period
 *
 * Styling comes from createMsoTemplate.DEFAULTS (word-html-template.js):
 * fonts and sizes (Latin and Complex Script kept apart, as in Word), heading
 * sizes/colors, spacing, quote/code/table colors, page size and margins.
 *
 * ─────────────────────────────────────────────────────────────────────
 * HOW TEXT IS LAID OUT
 * ─────────────────────────────────────────────────────────────────────
 *
 * jsPDF draws strings; it has no paragraph layout. PdfBuilder does it:
 *   1. inline content → pieces in LOGICAL order (style × direction; the
 *      direction of every piece comes from BidiCore)
 *   2. line breaking on logical words, measured with each piece's own font
 *      (Arabic-script shaping included)
 *   3. per line, visual order of the direction runs (RTL line: runs right
 *      to left; an LTR run inside keeps its own order)
 *   4. jsPDF only reorders characters INSIDE an RTL run (digits, mirrored
 *      brackets) and shapes the letters
 * So an English sentence that wraps inside a Persian paragraph continues
 * on the next line in its natural order, in table cells as well.
 *
 * Fonts: a run in RTL text uses the Complex Script font/size (bidiFont,
 * bidiFontSize), any other run the Latin one (latinFont, fontSize) — like
 * Word's w:rFonts cs/ascii split. Fonts must be registered (TTF, base64);
 * a template font that is not registered falls back to the first registered
 * family (e.g. Vazirmatn, which also covers Latin). Code falls back to the
 * built-in Courier for Latin-1 text.
 *
 * Per-glyph fallback: a character the run's font has no glyph for (✓ → ⚠ ☐
 * in Vazirmatn/Sahel) is drawn with the first font of the fallback chain
 * whose cmap has it — setFonts({ fallback: ['DejaVu Sans'] }); default 'auto'
 * = every other registered family, in registration order. Combining marks
 * stay with their base; invisible characters (ZWJ, variation selectors) are
 * dropped where no font draws them. Color emoji are not supported.
 *
 * Emoji: load pdf-font-noto-emoji.js (monochrome Noto Emoji, remapped by
 * build-pdf-fonts.py) and put it in the chain — setFonts({ fallback:
 * ['Noto Emoji', 'DejaVu Sans'] }) or 'auto'. jsPDF reads only the BMP cmap
 * and does no GSUB shaping, so emoji above U+FFFF and sequences (ZWJ, flags,
 * skin tones, keycaps) are drawn through Private Use Area code points; the
 * PDF's text layer (copy/search) therefore gives those PUA characters.
 * Presentation: Emoji_Presentation characters and anything + FE0F → emoji
 * font; text-default ones (⚠ ✏ ☑) and + FE0E → text chain (e.g. DejaVu).
 *
 * Images inside a line (formulas of MathCore, badges, icons) are atoms of the
 * line: the line grows around them and the text keeps its baseline; a formula
 * stands on the baseline lowered by its depth. Formulas are drawn as VECTORS
 * — MathJax's SVG through jsPDF's path operators (svgToPdf) — sharp at any
 * zoom; one with right-to-left \text (an SVG <text>) as its PNG.
 *
 * Four styles per family: the input is HTML converted from Markdown, whose
 * only style changes are <strong> and <em>. So every font file (Vazirmatn,
 * Sahel, DejaVu Sans, Noto Emoji) carries exactly normal, bold, italic and
 * bold italic in one pdf-font-*.js; other weights (Light, Medium …) are
 * never selected and not built. Emoji follow the run's style: bold text →
 * bold emoji, italic → slanted (Noto Emoji's italics are generated obliques,
 * DejaVu's are its own).
 *
 * Scripts: direction comes from BidiCore's strong-letter classes — every
 * RTL script of the BMP (Arabic script, Hebrew, Syriac, Thaana, N'Ko …) and
 * the common LTR ones (Latin incl. Vietnamese, Greek, Cyrillic, Armenian,
 * Georgian). Arabic script is shaped here; Hebrew needs no joining (its
 * points are placed by the font's own offsets, no GPOS). Scripts that need
 * GSUB/GPOS shaping (Devanagari, Thai, Khmer …) cannot be drawn correctly.
 * Glyphs the document font lacks come from the fallback chain: DejaVu Sans
 * covers Hebrew, Greek, Cyrillic, Armenian, Georgian, Vietnamese.
 * For documents mostly in a Latin language with many accented letters
 * (Vietnamese, Polish …) use setFonts({ latin: 'DejaVu Sans' }): per-glyph
 * fallback would otherwise mix two fonts inside one word.
 *
 * Code: setFonts({ code: 'DejaVu Sans Mono' }) — Latin, digits, symbols and
 * box drawing share one width, so columns line up. Its Arabic script keeps
 * Persian comments in the same font and grid (codeBlock.rtlFont 'code',
 * default); rtlFont 'document' draws RTL words with the bidi font instead.
 *
 * Why two fallback fonts — Noto Emoji AND DejaVu Sans:
 * They cover different ground and neither can stand in for the other.
 *   · Noto Emoji is the only way to reach anything above U+FFFF (jsPDF can
 *     draw no astral glyph from a normal font) and the only source of
 *     sequences (👍🏽 👨‍👩‍👧 🇮🇷 1️⃣) — but it holds emoji ONLY: no ✓ (U+2713),
 *     → ★ ☐ • …, ∑ ≠ α, box drawing, i.e. none of the text symbols common
 *     in technical and Persian documents, which Vazirmatn/Sahel lack too.
 *   · DejaVu Sans supplies those text symbols, and draws text-presentation
 *     characters (⚠ ✏ ☑ without FE0F, anything + FE0E) as text: line
 *     weight and size that sit with the letters instead of an emoji
 *     pictogram. It has no emoji and cannot reach astral code points.
 * So: emoji presentation → Noto Emoji; text presentation and plain symbols
 * → DejaVu Sans; the emoji font is always tried last for coverage, so a
 * symbol found in both prefers the text look. With only Noto Emoji, ✓ → ★
 * print as empty boxes; with only DejaVu, every modern emoji does.
 *
 * ─────────────────────────────────────────────────────────────────────
 * USAGE
 * ─────────────────────────────────────────────────────────────────────
 *
 * @example Basic usage
 * await PdfBuilder.create()
 *     .registerFonts(PdfFonts)                // pdf-font-*.js files loaded
 *     .setFonts({ bidi: 'Vazirmatn' })
 *     .setFontSizes({ latin: 11, bidi: 12 })
 *     .setPage({ size: 'A4', orientation: 'portrait', margin: '2cm' })
 *     .setHeader({ logo: 'Logo', title: 'Document Title', edition: 'v1' })
 *     .setFooter({ author: 'IT Center', link: 'https://example.com' })
 *     .addFromHtml(previewInnerHTML)          // string or element (read, never mutated;
 *                                             // preview code-block wrappers removed)
 *     .save('document.pdf');
 *
 * @example Header/Footer direction — independent of the content
 * // 'rtl' (default): logo/author on the right, «صفحه X از Y» — also for English documents
 * // 'ltr'          : mirrored, "Page X of Y"
 * // 'auto'         : follow the document direction
 * PdfBuilder.create({ headerFooterDirection: 'ltr' })   // at creation …
 *     .setHeaderFooterDirection('ltr');                 // … or with the setter
 *
 * @example Content direction
 * PdfBuilder.create().setDirection('rtl');   // 'auto' (default) | 'rtl' | 'ltr'
 *
 * @example Simple header/footer, paging labels
 * PdfBuilder.create()
 *     .setHeader('Document Title')
 *     .setFooter(true);                                          // labels by direction
 * PdfBuilder.create()
 *     .setFooter({ pagingLabels: { page: 'Page', from: 'of' } });   // explicit labels
 *
 * @example Code blocks — language bar
 * PdfBuilder.create()
 *     .setCodeBlockOptions({
 *         showLanguage: true,       // false → no bar
 *         fallbackLabel: 'code',    // no language class → 'code'; '' → no bar for those
 *         rtlFont: 'code',          // RTL text in code: 'code' font | 'document' bidi font
 *         nestedFrames: true        // frame fenced blocks written inside a code block
 *     });
 *
 * @example Any template option / builder-level styles
 * PdfBuilder.create()
 *     .setFonts({ latin: 'Vazirmatn', bidi: 'Vazirmatn', code: 'DejaVu Sans Mono' })
 *     .setPage({ headerMargin: '0.7cm', footerMargin: '0.7cm' })
 *     .setTemplateOptions({ quoteBorderColor: '#2F5496', codeHeaderBg: '#E7E6E6' })
 *     .setStyles({
 *         endPunctuation: ['.', ':'],
 *         borders: { headerBottom: 'solid black 0.5pt' },       // default: all 0.5pt black
 *         headerColumns: { logo: '15%', title: '70%', edition: '15%' },
 *         footerColumns: { author: '75%', paging: '25%' },
 *         pagingLabels: { page: 'صفحه', from: 'از' },          // for every footer
 *         list: { indent: { base: 24, increment: 18, hanging: 14 } },   // points (default: template listIndent …)
 *         pdf: { lineScale: 1.45, compress: true, outline: true }       // table lines: setTableStyle
 *     });
 *
 * @example Custom header/footer (callback, called for every page)
 * PdfBuilder.create().setHeaderFooterCallback((doc, ctx) => {
 *     // ctx: { pageNumber, pageCount, direction (header/footer), isRTL, docDirection,
 *     //        pagingLabels, page: { width, height, margin },
 *     //        drawText(text, { x0, x1, y, align, size, color }) }  — BiDi-aware
 *     ctx.drawText('سربرگ ISO 2000', { x0: ctx.page.margin.left,
 *         x1: ctx.page.width - ctx.page.margin.right, y: 30, align: 'center' });
 * });
 *
 * @example Page breaks and images
 * PdfBuilder.create()
 *     .addFromHtml(html)            // <div style="page-break-before:always"> is honored
 *     .addPageBreak()               // appends a page break to the content
 *     .addImage(dataUri, { width: 300 });   // appends a data-URI image (width in pt)
 *
 * @example Output
 * const doc  = builder.build();          // jsPDF instance
 * const blob = builder.toBlob();
 * const uri  = builder.toDataUri();
 * builder.preview('#pdfFrame');           // iframe element or selector
 * builder.save('document.pdf');
 *
 * ─────────────────────────────────────────────────────────────────────
 * REQUIREMENTS (load order)
 * ─────────────────────────────────────────────────────────────────────
 *
 * @requires jsPDF 4.x (UMD: global `jspdf.jsPDF`, or config.jsPDF)
 * @requires bidi-core.js — shared direction / BiDi engine
 * @requires word-html-template.js — createMsoTemplate.DEFAULTS
 * @requires pdf-font-vazirmatn.js / pdf-font-sahel.js (global PdfFonts) — or your
 *           own TTF fonts as base64 via registerFont() — for Persian text;
 *           optional pdf-font-dejavu-sans.js (symbols, Hebrew, Cyrillic,
 *           Greek … fallback), pdf-font-dejavu-sans-mono.js (code, with
 *           Arabic script) and pdf-font-noto-emoji.js (emoji)
 */

(function (global) {
    'use strict';

    // Shared configuration surface (setters, validation, images, content)
    const BuilderBase = (typeof module !== 'undefined' && module.exports && typeof require === 'function')
        ? require('../core/builder-base.js')
        : global.BuilderBase;
    if (!BuilderBase) {
        throw new Error('PdfBuilder requires builder-base.js — load it before pdf-builder.js');
    }


    const BidiCore = (typeof module !== 'undefined' && module.exports && typeof require === 'function')
        ? require('../core/bidi-core.js')
        : global.BidiCore;
    if (!BidiCore) {
        throw new Error('PdfBuilder requires bidi-core.js — load it before pdf-builder.js');
    }

    // =========================================================================
    // Default Configuration (builder-level; styling lives in the template)
    // =========================================================================
    const DEFAULTS = {
        direction: 'auto',              // 'auto' | 'rtl' | 'ltr'
        endPunctuation: ['.', ':'],

        pagingLabels: null,             // null → by header/footer direction
        header: { mode: 'none' },       // 'none' | 'simple' | 'structured' | 'callback'
        footer: { mode: 'none' },

        // rtlFont — RTL text inside code: 'code' → the code font draws it too
        // (one font, one column grid; DejaVu Sans Mono has Arabic script),
        // 'document' → the document's bidi font draws RTL words.
        // nestedFrames — fenced blocks written inside a code block (```` md
        // showing ``` examples) get a frame each; their text stays raw.
        codeBlock: { showLanguage: true, fallbackLabel: 'code', rtlFont: 'code', nestedFrames: true },

        // Per-glyph font fallback (PDF only). A character the run's font has
        // no glyph for is drawn with the first family in this chain that has
        // one. 'auto' → every other registered family, in registration order;
        // ['DejaVu Sans', …] → exactly these (registered names); [] → off.
        fallbackFonts: 'auto',

        // List geometry in points (DocxBuilder: 720/720/360 twips)
        horizontalRule: 'solid #A0A0A0 0.75pt',

        // PDF-only
        pdf: {
            lineScale: 1.45,            // single-line height / font size
            compress: true,
            outline: true               // PDF bookmarks for headings (table lines: setTableStyle)
        },

        // the fonts of Kelk's page — the ones it ships as pdf-font-*.js (register them first);
        // the Word fonts of the shared template (Calibri, Vazirmatn, Consolas) are not embedded
        template: { latinFont: 'Vazirmatn', bidiFont: 'Vazirmatn', codeFont: 'Vazir Code Hack' }
    };


    const DEFAULT_PAGING_LABELS = BuilderBase.DEFAULT_PAGING_LABELS;

    /**
     * Unicode Bidi_Mirrored pairs. jsPDF's BiDi engine reverses an RTL run
     * but does not mirror, so "(متن)" would come out as ")متن(".
     */
    const MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<',
                     '«': '»', '»': '«', '‹': '›', '›': '‹' };
    function mirror(text) { return text.replace(/[()[\]{}<>«»‹›]/g, function (c) { return MIRROR[c]; }); }

    // ── Arabic-script shaping ───────────────────────────────────────────
    // jsPDF shapes by itself, but treats EVERY U+0600–06FF character as a
    // joining letter — so a letter before «،» «؟» «؛», before a haraka (ِ)
    // or before hamza above (ٔ) takes its medial form («اینکه،» → ـهـ).
    // PdfBuilder shapes first, with the Unicode joining rules; jsPDF leaves
    // presentation forms untouched and still resolves lam-alef ligatures.

    /**
     * base letter → [isolated, final, initial, medial] presentation forms: every form Unicode
     * defines for a letter of U+0620–06FF (NFKC of each form is its letter, except FBDD → ۇٴ).
     * Letters with no presentation form at all (ؠ ػ-ؿ ٮ ٯ ە ۺ-ۼ ڵ …) are not listed: they keep
     * their nominal glyph, but still join their neighbours (JOINING below).
     */
    const ARABIC_FORMS = {};
    '0621:FE80;0622:FE81,FE82;0623:FE83,FE84;0624:FE85,FE86;0625:FE87,FE88;0626:FE89,FE8A,FE8B,FE8C;0627:FE8D,FE8E;0628:FE8F,FE90,FE91,FE92;0629:FE93,FE94;062A:FE95,FE96,FE97,FE98;062B:FE99,FE9A,FE9B,FE9C;062C:FE9D,FE9E,FE9F,FEA0;062D:FEA1,FEA2,FEA3,FEA4;062E:FEA5,FEA6,FEA7,FEA8;062F:FEA9,FEAA;0630:FEAB,FEAC;0631:FEAD,FEAE;0632:FEAF,FEB0;0633:FEB1,FEB2,FEB3,FEB4;0634:FEB5,FEB6,FEB7,FEB8;0635:FEB9,FEBA,FEBB,FEBC;0636:FEBD,FEBE,FEBF,FEC0;0637:FEC1,FEC2,FEC3,FEC4;0638:FEC5,FEC6,FEC7,FEC8;0639:FEC9,FECA,FECB,FECC;063A:FECD,FECE,FECF,FED0;0641:FED1,FED2,FED3,FED4;0642:FED5,FED6,FED7,FED8;0643:FED9,FEDA,FEDB,FEDC;0644:FEDD,FEDE,FEDF,FEE0;0645:FEE1,FEE2,FEE3,FEE4;0646:FEE5,FEE6,FEE7,FEE8;0647:FEE9,FEEA,FEEB,FEEC;0648:FEED,FEEE;0649:FEEF,FEF0,FBE8,FBE9;064A:FEF1,FEF2,FEF3,FEF4;0671:FB50,FB51;0677:FBDD;0679:FB66,FB67,FB68,FB69;067A:FB5E,FB5F,FB60,FB61;067B:FB52,FB53,FB54,FB55;067E:FB56,FB57,FB58,FB59;067F:FB62,FB63,FB64,FB65;0680:FB5A,FB5B,FB5C,FB5D;0683:FB76,FB77,FB78,FB79;0684:FB72,FB73,FB74,FB75;0686:FB7A,FB7B,FB7C,FB7D;0687:FB7E,FB7F,FB80,FB81;0688:FB88,FB89;068C:FB84,FB85;068D:FB82,FB83;068E:FB86,FB87;0691:FB8C,FB8D;0698:FB8A,FB8B;06A4:FB6A,FB6B,FB6C,FB6D;06A6:FB6E,FB6F,FB70,FB71;06A9:FB8E,FB8F,FB90,FB91;06AD:FBD3,FBD4,FBD5,FBD6;06AF:FB92,FB93,FB94,FB95;06B1:FB9A,FB9B,FB9C,FB9D;06B3:FB96,FB97,FB98,FB99;06BA:FB9E,FB9F;06BB:FBA0,FBA1,FBA2,FBA3;06BE:FBAA,FBAB,FBAC,FBAD;06C0:FBA4,FBA5;06C1:FBA6,FBA7,FBA8,FBA9;06C5:FBE0,FBE1;06C6:FBD9,FBDA;06C7:FBD7,FBD8;06C8:FBDB,FBDC;06C9:FBE2,FBE3;06CB:FBDE,FBDF;06CC:FBFC,FBFD,FBFE,FBFF;06D0:FBE4,FBE5,FBE6,FBE7;06D2:FBAE,FBAF;06D3:FBB0,FBB1'.split(';').forEach(function (e) {
        const kv = e.split(':');
        ARABIC_FORMS[parseInt(kv[0], 16)] = kv[1].split(',').map(function (h) { return parseInt(h, 16); });
    });
    /** Transparent (Joining_Type T): harakat, superscript alef, Quranic marks, hamza above/below. */
    const TRANSPARENT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;
    const JOIN_CAUSING = /[\u0640\u200D]/;                 // tatweel, ZWJ
    /**
     * Joining_Type D (dual) and R (right) of the Arabic and Arabic Supplement letters, from the
     * Unicode Character Database (ArabicShaping.txt); every other code point there is U. Kept
     * apart from ARABIC_FORMS, because a letter's joining does not depend on whether Unicode
     * gives it presentation forms: Kashmiri yeh (U+0620) has none, yet beh + U+0620 + beh joins on both sides.
     */
    const JOINING = {};
    ('D:0620,0626,0628,062A-062E,0633-063F,0641-0647,0649-064A,066E-066F,0678-0687,069A-06BF,06C1-06C2,' +
     '06CC,06CE,06D0-06D1,06FA-06FC,06FF,0750-0758,075C-076A,076D-0770,0772,0775-0777,077A-077F;' +
     'R:0622-0625,0627,0629,062F-0632,0648,0671-0673,0675-0677,0688-0699,06C0,06C3-06CB,06CD,06CF,' +
     '06D2-06D3,06D5,06EE-06EF,0759-075B,076B-076C,0771,0773-0774,0778-0779').split(';').forEach(function (group) {
        const kv = group.split(':');
        kv[1].split(',').forEach(function (r) {
            const ab = r.split('-'), a = parseInt(ab[0], 16), b = parseInt(ab[1] || ab[0], 16);
            for (let c = a; c <= b; c++) JOINING[c] = kv[0];
        });
    });

    function joiningType(ch) {
        if (ch === undefined) return 'U';
        if (TRANSPARENT.test(ch)) return 'T';
        if (JOIN_CAUSING.test(ch)) return 'C';
        return JOINING[ch.charCodeAt(0)] || 'U';          // hamza, punctuation, digits, ZWNJ, Latin …
    }

    /**
     * The joining a letter can show in a PDF. A letter with no presentation form at all keeps its
     * Unicode joining (it is drawn with its nominal glyph, its neighbours still join it). A letter
     * with only some forms joins only on the sides those forms draw: noon ghunna (U+06BA, dual-
     * joining) has isolated and final forms only, so it joins the letter before it and not the one
     * after (as R); U+0677 has an isolated form only, so it joins neither (as U). Otherwise the
     * neighbour would join into a glyph that cannot join back (beh + noon ghunna + beh drawn
     * FE91 FB9E FE90). jsPDF re-shapes a base letter it knows, so the nominal letter is no way out.
     */
    function shapingType(ch, t) {
        if (t !== 'D' && t !== 'R') return t;
        const f = ARABIC_FORMS[ch.charCodeAt(0)];
        if (!f || f.length >= 4) return t;
        return f.length >= 2 ? 'R' : 'U';
    }

    /**
     * Logical text → contextual presentation forms (still logical order). Joining types are
     * Unicode's, narrowed by shapingType to the forms a letter has.
     */
    function shapeArabic(text) {
        if (!/[\u0620-\u06FF\u0750-\u077F]/.test(text)) return text;
        const chars = Array.from(text);
        const types = chars.map(function (ch) { return shapingType(ch, joiningType(ch)); });
        let out = '';
        for (let i = 0; i < chars.length; i++) {
            const t = types[i];
            if (t !== 'D' && t !== 'R') { out += chars[i]; continue; }
            let p = i - 1; while (p >= 0 && types[p] === 'T') p--;
            let n = i + 1; while (n < chars.length && types[n] === 'T') n++;
            const tp = p >= 0 ? types[p] : 'U', tn = n < chars.length ? types[n] : 'U';
            const joinPrev = (tp === 'D' || tp === 'C');
            const joinNext = t === 'D' && (tn === 'D' || tn === 'R' || tn === 'C');
            const f = ARABIC_FORMS[chars[i].charCodeAt(0)];
            if (!f) { out += chars[i]; continue; }
            const form = joinPrev && joinNext ? 3 : joinPrev ? 1 : joinNext ? 2 : 0;
            out += String.fromCharCode(f[form]);                // shapingType: the form exists
        }
        return out;
    }

    /** presentation form → its base letter (for fonts that lack a form, e.g. Vazirmatn has no isolated «ۀ» FBA4) */
    const FORM_BASE = {};
    Object.keys(ARABIC_FORMS).forEach(function (k) { ARABIC_FORMS[k].forEach(function (cp) { FORM_BASE[cp] = +k; }); });
    /** A shaped form the font does not have → the base letter when the font has that (its glyph is the isolated form). */
    function unshapeUncovered(text, cover) {
        if (!cover || !/[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)) return text;
        return text.replace(/[\uFB50-\uFDFF\uFE70-\uFEFF]/g, function (c) {
            const cp = c.charCodeAt(0), base = FORM_BASE[cp];
            if (!base || cover.has(cp)) return c;
            // jsPDF re-shapes every U+06xx letter it is given, so a base letter would come back as the
            // missing form; a canonical decomposition it leaves alone is drawn instead (ۀ = ە + ٔ, NFC-equal)
            const dec = String.fromCharCode(base).normalize('NFD');
            if (dec.length > 1 && Array.from(dec).every(function (x) { return cover.has(x.charCodeAt(0)); })) return dec;
            return cover.has(base) ? String.fromCharCode(base) : c;
        });
    }

    // ── Per-glyph font fallback ─────────────────────────────────────────
    /** Default-ignorable code points: never drawn as a glyph of their own. */
    const IGNORABLE = /[\u00AD\u034F\u061C\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF]|\uDB40[\uDC00-\uDDEF]/;
    /** Combining marks: kept with the base character's font when it has them. */
    const MARK = /\p{M}/u;
    /** Emoji properties (null on engines without Unicode property escapes). */
    const unicodeRe = function (src) { try { return new RegExp(src, 'u'); } catch (e) { return null; } };
    const EMOJI = unicodeRe('^\\p{Emoji}$');
    const EMOJI_PRES = unicodeRe('^\\p{Emoji_Presentation}$');
    // plain shapes that are emoji by default (⚪ ⚫ ⬛ ⬜ ◽ ◾): Noto Emoji, monochrome, draws their black as a hatch —
    // a form's radio button «⚫» printed as a hatched ball. Drawn as text (DejaVu Sans: a solid shape) unless FE0F asks
    const TEXT_SHAPES = new Set([0x26AA, 0x26AB, 0x2B1B, 0x2B1C, 0x25FD, 0x25FE]);
    /** Quick test: may this word contain an emoji? (astral, BMP symbols, keycap bases) */
    const EMOJI_HINT = /[\uD800-\uDBFF\u00A9\u00AE\u203C-\u3299#*0-9]/;

    /** jsPDF options that make it reorder (and shape) one RTL run. */
    const RTL_TEXT = { isInputVisual: false, isOutputVisual: true, isInputRtl: true, isOutputRtl: false };

    const BLOCK_TAGS = /^(P|DIV|H[1-6]|BLOCKQUOTE|UL|OL|PRE|TABLE|HR|DL|DT|DD|FIGURE|FIGCAPTION|SECTION|ARTICLE|MAIN|HEADER|FOOTER|ASIDE|NAV|DETAILS|SUMMARY|ADDRESS)$/;

    // =========================================================================
    // Helpers
    // =========================================================================
    const toPt = BidiCore.lengthToPt;

    /** CSS color → [r, g, b] (BuilderBase.colorHex; unknown → black) */
    function rgb(c) {
        const hx = BuilderBase.colorHex(c);
        if (!hx) return [0, 0, 0];
        return [parseInt(hx.slice(0, 2), 16), parseInt(hx.slice(2, 4), 16), parseInt(hx.slice(4, 6), 16)];
    }
    /** A fill color → [r, g, b], or null for no fill (transparent, alpha 0, unknown): never a black box. */
    function fillRgb(c) { return BuilderBase.colorHex(c) ? rgb(c) : null; }

    /** 'solid #C07030 3.5pt' → { width (pt), color [r,g,b], none } */
    function parseBorder(css) {
        const out = { width: 0.75, color: [0, 0, 0], none: false };
        String(css || '').trim().split(/\s+/).forEach(function (t) {
            const low = t.toLowerCase();
            if (low === 'none' || low === 'hidden') out.none = true;
            else if (/^(solid|dotted|dashed|double)$/.test(low)) { /* drawn solid */ }
            else if (/^[\d.]+(pt|px|cm|mm|in)?$/i.test(t)) out.width = toPt(t);
            else out.color = rgb(t);
        });
        return out;
    }

    /** Margin shorthand (1–4 values) → { top, right, bottom, left } in pt. */
    function parseBox(value) {
        const v = String(value).trim().split(/\s+/).map(toPt);
        const t = v[0], r = v.length > 1 ? v[1] : t, b = v.length > 2 ? v[2] : t, l = v.length > 3 ? v[3] : r;
        return { top: t, right: r, bottom: b, left: l };
    }

    function cssSafe(value, what) {
        const v = String(value).replace(/["';{}<>\\]/g, '').trim();
        if (!v) throw new PdfBuilderError('Invalid ' + what + ': ' + value);
        return v;
    }

    function textNodes(root) {
        const walker = document.createTreeWalker(root, 4);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        return nodes;
    }
    function normalizeWhitespace(root) {
        textNodes(root).forEach(function (n) {
            if (n.parentElement && n.parentElement.closest('pre')) return;
            n.nodeValue = n.nodeValue.replace(/[ \t\n\r\f]+/g, ' ');
        });
    }
    function trimEdges(el) {
        const nodes = textNodes(el);
        // (an image or a box at an edge is content: the space between it and the text stays — «the variance $s^2$»
        // at a list item's end lost the space before its formula)
        const atoms = el.querySelectorAll ? Array.from(el.querySelectorAll('img, input')) : [];
        const after = function (a, b) { return !!(a.compareDocumentPosition(b) & 4); };   // b follows a
        for (let i = 0; i < nodes.length; i++) {
            if (atoms.some(function (a) { return after(a, nodes[i]); })) break;
            nodes[i].nodeValue = nodes[i].nodeValue.replace(/^\s+/, '');
            if (nodes[i].nodeValue) break;
        }
        for (let i = nodes.length - 1; i >= 0; i--) {
            if (atoms.some(function (a) { return after(nodes[i], a); })) break;
            nodes[i].nodeValue = nodes[i].nodeValue.replace(/\s+$/, '');
            if (nodes[i].nodeValue) break;
        }
    }
    function isInlineNode(node) {
        if (node.nodeType === 3) return true;
        return node.nodeType === 1 && !BLOCK_TAGS.test(node.tagName);
    }
    function hasContent(el) {
        return /\S/.test(el.textContent) || !!el.querySelector('input, br, img');
    }
    function splitOnBr(innerHtml) {
        return innerHtml.split('<br>')
            .map(function (p) { return p.trim(); })
            .filter(function (p) { return p.length > 0; })
            .map(function (p) { return '<p>' + p + '</p>'; })
            .join('');
    }
    function wrapInline(first) {
        const span = document.createElement('span');
        first.parentNode.insertBefore(span, first);
        return span;
    }
    // =========================================================================
    // Vector formulas: MathJax's SVG drawn with jsPDF's own path operators
    // =========================================================================
    //
    // A formula SVG of MathCore (fontCache 'none': glyphs are <path>s) holds
    // only <g transform>, <path d>, <rect>, <line> and nested <svg> viewports
    // (stretched delimiters and arrows, clipped to their box). Drawn as PDF
    // paths it stays sharp at any zoom. <text> (right-to-left \text) is not
    // drawn this way: svgToPdf() then returns false and the PNG is used.

    const IDENT = [1, 0, 0, 1, 0, 0];
    function mul(m, n) {          // m × n (apply n first, then m)
        return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
                m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
                m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    }
    function apply(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
    function parseTransform(t) {
        let m = IDENT;
        const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
        let r;
        while ((r = re.exec(t || ''))) {
            const v = r[2].trim().split(/[\s,]+/).map(Number);
            let n = IDENT;
            if (r[1] === 'matrix' && v.length === 6) n = v;
            else if (r[1] === 'translate') n = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
            else if (r[1] === 'scale') n = [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0];
            else if (r[1] === 'rotate') {
                const a = (v[0] || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
                n = [c, s, -s, c, 0, 0];
                if (v.length === 3) n = mul(mul([1, 0, 0, 1, v[1], v[2]], n), [1, 0, 0, 1, -v[1], -v[2]]);
            }
            else if (r[1] === 'skewX') n = [1, 0, Math.tan(v[0] * Math.PI / 180), 1, 0, 0];
            else if (r[1] === 'skewY') n = [1, Math.tan(v[0] * Math.PI / 180), 0, 1, 0, 0];
            m = mul(m, n);
        }
        return m;
    }

    /** SVG path data → absolute segments: M, L, C (Q, T, S, H, V converted), Z. Arcs → lines. */
    function pathSegments(d) {
        const tok = String(d || '').match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
        const out = [];
        let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0, qx = 0, qy = 0, prev = '';
        const num = function () { return parseFloat(tok[i++]); };
        while (i < tok.length) {
            if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
            const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
            const ox = rel ? x : 0, oy = rel ? y : 0;
            if (C === 'Z') { out.push(['Z']); x = sx; y = sy; prev = 'Z'; continue; }
            if (i >= tok.length || /[a-zA-Z]/.test(tok[i])) { if (C !== 'Z') break; continue; }
            if (C === 'M') {
                x = ox + num(); y = oy + num(); sx = x; sy = y; out.push(['M', x, y]);
                cmd = rel ? 'l' : 'L';                   // pairs after M are lines
            } else if (C === 'L') { x = ox + num(); y = oy + num(); out.push(['L', x, y]); }
            else if (C === 'H') { x = ox + num(); out.push(['L', x, y]); }
            else if (C === 'V') { y = oy + num(); out.push(['L', x, y]); }
            else if (C === 'C') {
                const x1 = ox + num(), y1 = oy + num(), x2 = ox + num(), y2 = oy + num();
                x = ox + num(); y = oy + num(); cx = x2; cy = y2;
                out.push(['C', x1, y1, x2, y2, x, y]);
            } else if (C === 'S') {
                const x1 = /[CS]/.test(prev) ? 2 * x - cx : x, y1 = /[CS]/.test(prev) ? 2 * y - cy : y;
                const x2 = ox + num(), y2 = oy + num();
                x = ox + num(); y = oy + num(); cx = x2; cy = y2;
                out.push(['C', x1, y1, x2, y2, x, y]);
            } else if (C === 'Q' || C === 'T') {
                let x1, y1;
                if (C === 'Q') { x1 = ox + num(); y1 = oy + num(); }
                else { x1 = /[QT]/.test(prev) ? 2 * x - qx : x; y1 = /[QT]/.test(prev) ? 2 * y - qy : y; }
                const ex = ox + num(), ey = oy + num();
                out.push(['C', x + 2 / 3 * (x1 - x), y + 2 / 3 * (y1 - y), ex + 2 / 3 * (x1 - ex), ey + 2 / 3 * (y1 - ey), ex, ey]);
                qx = x1; qy = y1; x = ex; y = ey;
            } else if (C === 'A') {                      // not in MathJax output: a straight line to its end
                num(); num(); num(); num(); num();
                x = ox + num(); y = oy + num(); out.push(['L', x, y]);
            } else { i++; }
            prev = C;
        }
        return out;
    }

    let colorCtx = null;
    /** CSS color → [r, g, b]; null for none/transparent. */
    function cssRgb(c, current) {
        c = String(c == null ? '' : c).trim();
        if (!c || c === 'none' || c === 'transparent') return null;
        if (c === 'currentColor') return cssRgb(current || '#000');
        const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);
        if (h) {
            const s = h[1].length === 3 ? h[1].replace(/./g, '$&$&') : h[1];
            return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
        }
        if (typeof document === 'undefined') return [0, 0, 0];
        if (!colorCtx) colorCtx = document.createElement('canvas').getContext('2d');
        colorCtx.fillStyle = '#000';
        colorCtx.fillStyle = c;
        return cssRgb(colorCtx.fillStyle);
    }

    /** viewBox + viewport + preserveAspectRatio → matrix (viewBox units → viewport). */
    function viewMatrix(vb, x, y, w, h, par) {
        if (!vb || !(vb[2] > 0) || !(vb[3] > 0)) return [1, 0, 0, 1, x, y];
        let sx = w / vb[2], sy = h / vb[3];
        const p = String(par || 'xMidYMid meet').trim().split(/\s+/);
        let tx = x - vb[0] * sx, ty = y - vb[1] * sy;
        if (p[0] !== 'none') {
            const s = p[1] === 'slice' ? Math.max(sx, sy) : Math.min(sx, sy);
            sx = sy = s;
            const al = p[0];
            const fx = /xMid/.test(al) ? 0.5 : /xMax/.test(al) ? 1 : 0;
            const fy = /YMid/.test(al) ? 0.5 : /YMax/.test(al) ? 1 : 0;
            tx = x - vb[0] * s + (w - vb[2] * s) * fx;
            ty = y - vb[1] * s + (h - vb[3] * s) * fy;
        }
        return [sx, 0, 0, sy, tx, ty];
    }

    /**
     * Draw a formula SVG (text) into jsPDF at (x, y) sized w × h (pt).
     * @returns {boolean} false — not drawable as vectors (the caller uses the PNG)
     */
    function svgToPdf(doc, text, x, y, w, h, color) {
        if (typeof DOMParser === 'undefined' || !doc.path || !doc.clip) return false;
        const xml = new DOMParser().parseFromString(text, 'image/svg+xml');
        const root = xml.documentElement;
        if (!root || root.localName !== 'svg' || xml.querySelector('parsererror') || root.querySelector('text')) return false;
        const vb = String(root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        const top = viewMatrix(vb.length === 4 ? vb : null, x, y, w, h, root.getAttribute('preserveAspectRatio'));
        const cur = root.getAttribute('color') || color || '#000';

        function paint(el, st, rgb, stroke) {
            if (stroke) doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
            else doc.setFillColor(rgb[0], rgb[1], rgb[2]);
        }
        function segsToOps(segs, m) {
            const ops = [];
            segs.forEach(function (s) {
                if (s[0] === 'M') ops.push({ op: 'm', c: apply(m, s[1], s[2]) });
                else if (s[0] === 'L') ops.push({ op: 'l', c: apply(m, s[1], s[2]) });
                else if (s[0] === 'C') ops.push({ op: 'c', c: apply(m, s[1], s[2]).concat(apply(m, s[3], s[4]), apply(m, s[5], s[6])) });
                else if (s[0] === 'Z') ops.push({ op: 'h', c: [] });
            });
            return ops;
        }
        function scaleOf(m) { return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; }
        function shape(segs, m, st) {
            const fill = cssRgb(st.fill, cur);
            const stroke = cssRgb(st.stroke, cur);
            const sw = parseFloat(st.strokeWidth || '1');
            const ops = segsToOps(segs, m);
            if (!ops.length) return;
            const doFill = fill && st.fill !== 'none';
            const doStroke = stroke && sw > 0 && st.strokeExplicit;
            if (!doFill && !doStroke) return;
            if (doFill) paint(null, st, fill, false);
            if (doStroke) {
                paint(null, st, stroke, true);
                doc.setLineWidth(sw * scaleOf(m));
                const dash = st.dash ? st.dash.split(/[\s,]+/).map(function (v) { return parseFloat(v) * scaleOf(m); }) : [];
                doc.setLineDashPattern(dash, 0);
                if (st.linecap === 'round') doc.setLineCap('round');
            }
            doc.path(ops);
            if (doFill && doStroke) doc.fillStroke(); else if (doFill) doc.fill(); else doc.stroke();
            if (doStroke) { doc.setLineDashPattern([], 0); doc.setLineCap('butt'); }
        }
        function rectSegs(rx, ry, rw, rh) { return [['M', rx, ry], ['L', rx + rw, ry], ['L', rx + rw, ry + rh], ['L', rx, ry + rh], ['Z']]; }

        (function walk(el, m, st) {
            for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
                const tag = c.localName;
                if (tag === 'title' || tag === 'desc' || tag === 'style' || tag === 'defs') continue;
                const s = Object.assign({}, st);
                if (c.hasAttribute('fill')) s.fill = c.getAttribute('fill');
                if (c.hasAttribute('stroke')) { s.stroke = c.getAttribute('stroke'); s.strokeExplicit = true; }
                if (c.hasAttribute('stroke-width')) s.strokeWidth = c.getAttribute('stroke-width');
                if (c.hasAttribute('stroke-dasharray')) s.dash = c.getAttribute('stroke-dasharray');
                if (c.hasAttribute('stroke-linecap')) s.linecap = c.getAttribute('stroke-linecap');
                if (c.hasAttribute('color')) s.color = c.getAttribute('color');
                const cm = c.hasAttribute('transform') ? mul(m, parseTransform(c.getAttribute('transform'))) : m;
                if (tag === 'g' || tag === 'a') { walk(c, cm, s); continue; }
                if (tag === 'path') { shape(pathSegments(c.getAttribute('d')), cm, s); continue; }
                if (tag === 'rect') {
                    if (c.hasAttribute('data-background')) continue;       // error highlight — errors are not drawn as formulas
                    const rw = parseFloat(c.getAttribute('width')) || 0, rh = parseFloat(c.getAttribute('height')) || 0;
                    if (rw <= 0 || rh <= 0) continue;
                    shape(rectSegs(parseFloat(c.getAttribute('x')) || 0, parseFloat(c.getAttribute('y')) || 0, rw, rh), cm, s);
                    continue;
                }
                if (tag === 'line') {
                    const ls = Object.assign({}, s, { fill: 'none', strokeExplicit: true, stroke: s.stroke || 'currentColor' });
                    shape([['M', +c.getAttribute('x1') || 0, +c.getAttribute('y1') || 0], ['L', +c.getAttribute('x2') || 0, +c.getAttribute('y2') || 0]], cm, ls);
                    continue;
                }
                if (tag === 'svg') {                         // a viewport: its own viewBox, clipped unless overflow visible
                    const vx = parseFloat(c.getAttribute('x')) || 0, vy = parseFloat(c.getAttribute('y')) || 0;
                    const vw = parseFloat(c.getAttribute('width')), vh = parseFloat(c.getAttribute('height'));
                    const nvb = String(c.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
                    const inner = mul(cm, viewMatrix(nvb.length === 4 ? nvb : null, vx, vy, vw || 0, vh || 0, c.getAttribute('preserveAspectRatio')));
                    const clip = c.getAttribute('overflow') !== 'visible' && vw > 0 && vh > 0;
                    if (clip) {
                        doc.saveGraphicsState();
                        doc.path(segsToOps(rectSegs(vx, vy, vw, vh), cm));
                        doc.clip();
                        doc.discardPath();
                    }
                    walk(c, inner, s);
                    if (clip) doc.restoreGraphicsState();
                    continue;
                }
                // <use>, <text>, <image> … are not in MathCore's SVG
            }
        })(root, top, { fill: root.getAttribute('fill') || 'currentColor', stroke: root.getAttribute('stroke') || 'none', strokeWidth: root.getAttribute('stroke-width') || '0', strokeExplicit: false });
        doc.setFillColor(0, 0, 0);
        doc.setDrawColor(0, 0, 0);
        return true;
    }

    /** The SVG text of a formula image (MathCore: data:image/svg+xml;base64), else null. */
    function formulaSvg(img) {
        if (!img.classList || !img.classList.contains('kelk-math-img')) return null;
        const m = /^data:image\/svg\+xml;base64,(.*)$/.exec(img.getAttribute('src') || '');
        if (!m || typeof atob !== 'function') return null;
        try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), function (c) { return c.charCodeAt(0); })); } catch (e) { return null; }
    }

    function isLatin1(text) { return /^[\u0009\u0020-\u007E\u00A0-\u00FF]*$/.test(text); }
    // a top-level block's page breaks (BidiCore.breakOf, the subset's one reading; designHtml leaves none elsewhere)
    function pageBreakBefore(el) { return el.nodeType === 1 && BidiCore.breakOf(el).before; }
    function pageBreakAfter(el) { return el.nodeType === 1 && BidiCore.breakOf(el).after; }

    function toRoman(n) {
        const map = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'],
            [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
        let s = '';
        map.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } });
        return s;
    }
    function toLetters(n) {
        let s = '';
        while (n > 0) { n--; s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26); }
        return s;
    }

    /**
     * Direction spans of a text: [[start, end, rtl], …] covering it.
     * Mixed LTR/RTL text → BidiCore isolate ranges; single-script text
     * entirely in the other script flips as a whole (an English title in an
     * RTL header, a Persian paragraph in an LTR document).
     */
    /** Code (LTR context): [start, end, rtl] spans by BidiCore.codeRtlRanges. */
    function codeSpans(text) {
        const spans = [];
        let pos = 0;
        BidiCore.codeRtlRanges(text).forEach(function (r) {
            if (r[0] > pos) spans.push([pos, r[0], false]);
            spans.push([r[0], r[1], true]);
            pos = r[1];
        });
        if (pos < text.length) spans.push([pos, text.length, false]);
        return spans;
    }

    function dirSpans(text, base, endPunctuation) {
        const baseRtl = base === 'rtl';
        if (!text) return [];
        if (!BidiCore.hasMix(text)) {
            let rtl = baseRtl;
            if (baseRtl && BidiCore.hasLatin(text) && !BidiCore.hasRtlLetter(text)) rtl = false;
            else if (!baseRtl && BidiCore.hasRtlLetter(text) && !BidiCore.hasLatin(text)) rtl = true;
            return [[0, text.length, rtl]];
        }
        const ranges = BidiCore.findIsolateRanges(text, base, { endPunctuation: endPunctuation || [] });
        const spans = [];
        let pos = 0;
        ranges.forEach(function (r) {
            if (r[0] > pos) spans.push([pos, r[0], baseRtl]);
            if (r[1] > r[0]) spans.push([r[0], r[1], !baseRtl]);
            pos = Math.max(pos, r[1]);
        });
        if (pos < text.length) spans.push([pos, text.length, baseRtl]);
        return spans;
    }


    // =========================================================================
    // PdfBuilderError
    // =========================================================================
    class PdfBuilderError extends Error {
        constructor(message, cause = null) {
            super(message);
            this.name = 'PdfBuilderError';
            this.cause = cause;
        }
    }


    // =========================================================================
    // PdfBuilder
    // =========================================================================
    class PdfBuilder extends BuilderBase {

        /**
         * @param {object} config - builder config overrides; may also carry
         *        `jsPDF` (the constructor) and `templateFactory`
         */
        constructor(config = {}) {
            super(config, { defaults: DEFAULTS, Error: PdfBuilderError, keep: ['jsPDF'] });
            this._jsPDF = config.jsPDF || null;
            this._fonts = {};                 // lower-case family → { family, styles }
            this._b = null;                   // per-build state
        }

        static create(config = {}) {
            return new PdfBuilder(config);
        }

        // =====================================================================
        // Fonts
        // =====================================================================

        /**
         * Register font families, in the pdf-font-*.js format (global PdfFonts):
         *   { key: { family, styles: { normal|bold|italic|bolditalic: { vfsName, data } } } }
         * Entries with empty data are skipped.
         */
        registerFonts(fontsObj) {
            Object.keys(fontsObj || {}).forEach(function (k) {
                const f = fontsObj[k];
                if (f && f.family && f.styles) this.registerFont(f.family, f.styles, { emoji: f.emoji, marks: f.marks });
            }, this);
            return this;
        }

        /**
         * Register one family: registerFont('Vazirmatn', { normal: { vfsName, data }, bold: … })
         * Registering a family again ADDS its styles (e.g. a bold style from
         * another source); a style given again replaces the earlier one.
         * options.marks: GPOS mark anchors from build-pdf-fonts.py (see _markData).
         * options.emoji: { pua, seq } of an emoji font built by build-pdf-fonts.py
         * (emoji / sequences above the BMP remapped to the Private Use Area);
         * every style of one family must come with the identical map.
         */
        registerFont(family, styles, options = {}) {
            const valid = {};
            Object.keys(styles || {}).forEach(function (st) {
                const s = styles[st];
                if (s && s.data) valid[st] = { vfsName: s.vfsName || (family + '-' + st + '.ttf'), data: s.data };
            });
            if (!Object.keys(valid).length) return this;
            const key = String(family).toLowerCase();
            const emoji = options.emoji && typeof options.emoji.seq === 'string' ? options.emoji : null;
            const entry = this._fonts[key] || (this._fonts[key] = { family: family, styles: {} });
            if (emoji) {
                if (entry.emoji && (entry.emoji.seq !== emoji.seq || (entry.emoji.pua || 0xE000) !== (emoji.pua || 0xE000))) {
                    throw new PdfBuilderError('registerFont: "' + family + '" styles come from different emoji builds '
                        + '(PUA maps differ) — rebuild the emoji font with build-pdf-fonts.py');
                }
                entry.emoji = emoji;
            }
            if (options.marks && options.marks.styles) {
                entry.marks = Object.assign({}, entry.marks || {}, options.marks,
                    { styles: Object.assign({}, entry.marks && entry.marks.styles, options.marks.styles) });
                entry.marksParsed = null;
            }
            Object.assign(entry.styles, valid);
            return this;
        }

        // =====================================================================
        // Configuration (fluent) — same surface as WordHtmlBuilder / DocxBuilder
        // =====================================================================

        /**
         * Font families by role — names of registered families.
         *   .setFonts({ latin: 'Vazirmatn', bidi: 'Vazirmatn', code: 'DejaVu Sans Mono' })
         *   .setFonts({ fallback: ['DejaVu Sans'] })   // per-glyph fallback chain
         *   .setFonts({ fallback: 'auto' })            // default: all other registered
         *   .setFonts({ fallback: [] })                // no fallback
         */
        setFonts(fonts = {}) {
            if (fonts.fallback !== undefined) {
                const fb = fonts.fallback;
                if (fb === 'auto') this._config.fallbackFonts = 'auto';
                else if (Array.isArray(fb)) {
                    if (fb.some(function (n) { return String(n).toLowerCase() === 'auto'; })) {
                        throw new PdfBuilderError("setFonts: use fallback: 'auto' (a string), not ['auto'] — "
                            + 'inside an array, auto would be read as a family name');
                    }
                    this._config.fallbackFonts = fb.map(function (n) { return cssSafe(n, 'fallback font'); });
                }
                else throw new PdfBuilderError("setFonts: fallback must be 'auto' or an array of family names");
            }
            return super.setFonts(fonts);           // latin, bidi, code (BuilderBase)
        }

        // =====================================================================
        // Header / Footer
        // =====================================================================

        // =====================================================================
        // Content
        // =====================================================================

        /** Append a page break to the content. */
        addPageBreak() {
            this._contentHtml += '<div data-kelk-break="api" style="page-break-before:always"></div>';   // kept whatever designedTables says
            return this;
        }

        /** Append a data-URI image (PNG/JPEG); options.width in pt (default: natural, max text width). */
        addImage(dataUri, options = {}) {
            const w = options.width ? ' width="' + (parseFloat(options.width) / 0.75) + '"' : '';
            this._contentHtml += '<p><img src="' + String(dataUri).replace(/"/g, '') + '"' + w + '></p>';
            return this;
        }

        // =====================================================================
        // Output
        // =====================================================================

        /** Build and return the jsPDF document. */
        /**
         * The jsPDF document. With a table of contents the layout runs twice:
         * the first pass finds the page of every listed heading, the second
         * prints the same layout with those page numbers.
         * @returns {object} jsPDF document
         */
        build() {
            if (!this._config.toc) return this._buildOnce();
            this._tocPages = null;
            this._tocCollect = {};
            this._coverPagesSeen = 0;
            try {
                this._buildOnce();                       // pass 1: where the headings land
                this._tocPages = this._tocCollect;
                this._tocCollect = null;
                this._tocCover = this._coverPagesSeen || 0;   // a cover's pages are not counted (3.8.0)
                return this._buildOnce();                // pass 2: the same layout, with the numbers
            } finally {
                this._tocPages = this._tocCollect = null;
                this._tocCover = 0;
            }
        }

        _buildOnce() {
            const JsPDF = this._getJsPDF();
            if (typeof document === 'undefined') throw new PdfBuilderError('PdfBuilder.build() needs a DOM');
            const T = this.getTemplateOptions();
            const factory = this._resolveTemplateFactory();
            const cfg = this._config;

            // ── Parse once into a private tree ──
            const root = BidiCore.inertRoot();          // parsed without loading images
            root.innerHTML = this._contentHtml;
            this._designRoot(root);               // the CSS subset, designed tables, page breaks (3.8.0)
            BidiCore.unwrapCodeBlocks(root);
            root.querySelectorAll('p').forEach(function (p) {
                if (p.innerHTML.includes('<br>')) p.outerHTML = splitOnBr(p.innerHTML);
            });

            // ── Direction: the same decisions as the Word builders ──
            const detected = BidiCore.detectDirection(root);
            const docDir = cfg.direction === 'auto' ? detected : cfg.direction;
            if (cfg.toc) BidiCore.insertToc(root, { levels: cfg.toc.levels, title: cfg.toc.title, dir: docDir });
            const plan = BidiCore.planToMaps(BidiCore.planDirections(root, docDir === 'rtl'));
            const hfPref = cfg.headerFooterDirection;
            const hfDir = (hfPref === 'rtl' || hfPref === 'ltr') ? hfPref : docDir;
            normalizeWhitespace(root);

            // ── Page ──
            const wh = String(T.pageSize).trim().split(/\s+/).map(toPt);
            const landscape = T.pageOrientation === 'landscape' || wh[0] > wh[1];
            const pageW = landscape ? Math.max(wh[0], wh[1]) : Math.min(wh[0], wh[1]);
            const pageH = landscape ? Math.min(wh[0], wh[1]) : Math.max(wh[0], wh[1]);
            const margin = parseBox(T.pageMargin);

            const doc = new JsPDF({
                unit: 'pt', format: [Math.min(pageW, pageH), Math.max(pageW, pageH)],
                orientation: landscape ? 'landscape' : 'portrait',
                compress: cfg.pdf.compress !== false, putOnlyUsedFonts: true
            });
            if (doc.setR2L) doc.setR2L(false);
            this._registerFontsIn(doc);

            const pct = function (v) {
                return /%$/.test(String(v)) ? parseFloat(v) / 100 : null;
            };

            // Body starts below a header that is taller than the top margin (and
            // ends above such a footer), as in Word.
            const hfRow = toPt(T.bidiFontSize) * (cfg.pdf.lineScale || 1.45) + 4;
            const hasHeader = cfg.header.mode === 'simple' || cfg.header.mode === 'structured';
            const hasFooter = cfg.footer.mode === 'simple' || cfg.footer.mode === 'structured';
            // a header logo image may make the header row taller than one text line
            const hLogo = this._headerLogo();
            const headerRow = hLogo ? Math.max(hfRow, toPt(cfg.header.logoHeight || '1cm') + 4) : hfRow;
            const bodyTop = hasHeader ? Math.max(margin.top, toPt(T.headerMargin) + headerRow + 8) : margin.top;
            const bodyBottom = hasFooter ? Math.min(pageH - margin.bottom, pageH - toPt(T.footerMargin) - hfRow - 8) : pageH - margin.bottom;

            this._b = {
                doc: doc, T: T, root: root, plan: plan, cfg: cfg,
                docDir: docDir, docIsRTL: docDir === 'rtl', hfDir: hfDir,
                pageW: pageW, pageH: pageH, margin: margin,
                top: bodyTop, bottom: bodyBottom, headerRow: headerRow, headerLogo: hLogo,
                y: bodyTop, decos: [], widthCache: new Map(),
                lineScale: cfg.pdf.lineScale || 1.45,
                lh: pct(T.lineHeight) || 1.1, lhTight: pct(T.lineHeightTight) || 1.0,
                exactLine: String(T.lineHeightRule || '').toLowerCase() === 'exactly' ? toPt(T.lineHeight) : 0,
                spacing: { before: toPt(T.paraMarginTop), after: toPt(T.paraMarginBottom) },
                sizes: { latin: toPt(T.fontSize), bidi: toPt(T.bidiFontSize), code: toPt(T.codeFontSize) },
                fams: this._resolveFamilies(T),
                fallback: this._resolveFallback(),
                emoji: this._resolveEmoji(),
                cover: new Map(), splitCache: new Map(),
                hljs: this._hljsPalette(factory),
                listCounter: 0,
                math: []                                 // each formula drawn: its TeX and where (the XMP map, _mathXmp)
            };

            // custom HTML header/footer: measured with 3-digit page numbers; the
            // body starts below / ends above it, as Word does with a tall header
            if (cfg.header.mode === 'html') {
                const hh = this._hfLayout('header', margin.left, pageW - margin.right, 999, 999).h;
                this._b.top = this._b.y = Math.max(margin.top, toPt(T.headerMargin) + hh + 6);
            }
            if (cfg.footer.mode === 'html') {
                const fh = this._hfLayout('footer', margin.left, pageW - margin.right, 999, 999).h;
                this._b.bottom = Math.min(pageH - margin.bottom, pageH - toPt(T.footerMargin) - fh - 6);
            }

            try {
                const frame = { left: margin.left, right: pageW - margin.right, body: true };
                this._renderBlocks(root, frame, {});
                this._closeDecos(this._b.y);
                this._drawHeadersFooters();
                if (doc.setLanguage) doc.setLanguage(docDir === 'rtl' ? 'fa-IR' : 'en-US');
                // Info: title, author, subject, keywords and the creator (Kelk); jsPDF names itself the producer
                const h1 = root.querySelector('h1'), meta = this._metaFor(h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '');
                if (doc.setDocumentProperties) doc.setDocumentProperties({ title: meta.title, author: meta.author, subject: meta.subject, keywords: meta.keywords, creator: meta.creator });
                this._mathXmp();
                return doc;
            } finally {
                this._b = null;
            }
        }

        // Outputs turn formulas into images and resolve the images first (async);
        // build() itself stays sync and uses whatever is resolved (plus data URIs as given).

        /** @returns {Promise<Blob>} */
        async toBlob() { await this._mathToImages(); await this._resolveImages(); return this.build().output('blob'); }

        /** @returns {Promise<string>} */
        async toDataUri() { await this._mathToImages(); await this._resolveImages(); return this.build().output('datauristring'); }

        async save(filename = 'document.pdf') {
            await this._mathToImages();
            await this._resolveImages();
            this.build().save(filename);
            return this;
        }

        /** Show in an iframe (element or selector). */
        async preview(target) {
            const el = typeof target === 'string' ? document.querySelector(target) : target;
            if (!el) throw new PdfBuilderError('Preview target not found: ' + target);
            const url = URL.createObjectURL(await this.toBlob());
            if (el._pdfBuilderUrl) URL.revokeObjectURL(el._pdfBuilderUrl);
            el._pdfBuilderUrl = url;
            el.src = url;
            return this;
        }

        // =====================================================================
        // Resolution helpers
        // =====================================================================

        _getJsPDF() {
            if (this._jsPDF) return this._jsPDF;
            if (global.jspdf && global.jspdf.jsPDF) return (this._jsPDF = global.jspdf.jsPDF);
            if (global.jsPDF) return (this._jsPDF = global.jsPDF);
            throw new PdfBuilderError('jsPDF not found. Load jspdf.umd.js or pass config.jsPDF');
        }

        _registerFontsIn(doc) {
            const fonts = this._fonts;
            Object.keys(fonts).forEach(function (k) {
                const f = fonts[k];
                Object.keys(f.styles).forEach(function (st) {
                    doc.addFileToVFS(f.styles[st].vfsName, f.styles[st].data);
                    doc.addFont(f.styles[st].vfsName, f.family, st);
                });
            });
        }

        /** Template font names → registered families (fallbacks: first registered, built-ins). */
        _resolveFamilies(T) {
            const fonts = this._fonts;
            const first = Object.keys(fonts)[0];
            const reg = function (name) { const f = fonts[String(name || '').toLowerCase()]; return f || null; };
            const firstFam = first ? fonts[first] : null;
            return {
                latin: reg(T.latinFont) || firstFam,           // null → helvetica
                bidi: reg(T.bidiFont) || firstFam,
                code: reg(T.codeFont)                           // null → courier / bidi fallback
            };
        }

        /** Fallback chain → registered families ('auto': all, in registration order). */
        _resolveFallback() {
            const fonts = this._fonts, fb = this._config.fallbackFonts;
            const names = fb === 'auto' || fb === undefined ? Object.keys(fonts)
                : (Array.isArray(fb) ? fb : []).map(function (n) { return String(n).toLowerCase(); });
            const out = [], missing = [];
            names.forEach(function (n) {
                if (!fonts[n]) missing.push(n);
                else if (out.indexOf(fonts[n]) < 0) out.push(fonts[n]);
            });
            if (missing.length && !this._warnedFallback && typeof console !== 'undefined' && console.warn) {
                this._warnedFallback = true;          // _resolveFallback runs twice per build
                console.warn('PdfBuilder: fallback font(s) not registered, skipped: ' + missing.join(', ')
                    + ' — load the pdf-font-*.js file and call registerFonts(PdfFonts) first');
            }
            return out;
        }

        /**
         * The emoji font: the first family of the fallback chain that carries an
         * emoji map. Its sequence trie (code points, FE0F removed → PUA char)
         * is built once per registered font.
         */
        _resolveEmoji() {
            const fam = this._resolveFallback().filter(function (f) { return f.emoji; })[0];
            if (!fam) return null;
            if (!fam.trie) {
                const root = new Map(), base = fam.emoji.pua || 0xE000;
                fam.emoji.seq.split(';').forEach(function (entry, i) {
                    let node = root;
                    entry.split(' ').forEach(function (h) {
                        const cp = parseInt(h, 16);
                        if (!node.has(cp)) node.set(cp, new Map());
                        node = node.get(cp);
                    });
                    node.pua = String.fromCharCode(base + i);
                });
                fam.trie = root;
            }
            return fam;
        }

        _hljsPalette(factory) {
            const palette = {};
            let css;
            try { css = factory(Object.assign({}, this._config.template, { direction: 'ltr' })); } catch (e) { return palette; }
            const re = /\.(hljs-[\w-]+)\s*\{([^}]*)\}/g;
            let m;
            while ((m = re.exec(css))) {
                const decl = m[2], st = {};
                const color = /(?:^|;|\s)color\s*:\s*([^;]+)/.exec(decl);
                if (color) st.color = color[1].trim();
                if (/font-weight\s*:\s*bold/.test(decl)) st.bold = true;
                if (/font-style\s*:\s*italic/.test(decl)) st.italic = true;
                palette[m[1]] = st;
            }
            return palette;
        }

        _dirOf(el) {
            const b = this._b;
            for (let n = el; n && n !== b.root; n = n.parentElement) {
                if (b.plan.dir.has(n)) return { dir: b.plan.dir.get(n), planned: true };
                if (n.tagName === 'TABLE' && b.plan.ltrTables.has(n)) return { dir: 'ltr', planned: true };
            }
            return { dir: b.docDir, planned: false };
        }

        // =====================================================================
        // Fonts & measuring
        // =====================================================================

        /** Font for a piece: role by direction (Latin vs Complex Script) or code. */
        _fontFor(fmt, rtl, text) {
            const b = this._b;
            let fam, size;
            if (fmt.code) {
                const rtlDoc = (b.cfg.codeBlock || {}).rtlFont === 'document' && BidiCore.hasRtlLetter(text);
                fam = rtlDoc ? b.fams.bidi : (b.fams.code || (isLatin1(text) ? null : b.fams.bidi));
                size = fmt.size || b.sizes.code;
                if (!fam) return { name: 'courier', style: this._styleName(null, fmt), size: this._scriptSize(size, fmt) };
            } else if (rtl) {
                fam = b.fams.bidi; size = fmt.size || b.sizes.bidi;
            } else {
                fam = b.fams.latin; size = fmt.size || b.sizes.latin;
            }
            if (!fam) return { name: 'helvetica', style: this._styleName(null, fmt), size: this._scriptSize(size, fmt) };
            return { name: fam.family, style: this._styleName(fam, fmt), size: this._scriptSize(size, fmt) };
        }

        _scriptSize(size, fmt) { return (fmt.sup || fmt.sub) ? size * 0.7 : size; }

        _styleName(fam, fmt) {
            const want = fmt.bold && fmt.italic ? 'bolditalic' : fmt.bold ? 'bold' : fmt.italic ? 'italic' : 'normal';
            if (!fam) return want;                           // built-in fonts have all four
            if (fam.styles[want]) return want;
            if (want === 'bolditalic' && fam.styles.bold) return 'bold';
            if (want === 'bolditalic' && fam.styles.italic) return 'italic';
            return fam.styles.normal ? 'normal' : Object.keys(fam.styles)[0];
        }

        _setFont(f) {
            const doc = this._b.doc;
            doc.setFont(f.name, f.style);
            doc.setFontSize(f.size);
        }

        _width(text, f) {
            const key = f.name + '|' + f.style + '|' + f.size + '|' + text;
            const c = this._b.widthCache;
            if (c.has(key)) return c.get(key);
            this._setFont(f);
            const w = this._b.doc.getTextWidth(text);
            c.set(key, w);
            return w;
        }

        /**
         * Code points a font can draw: the TTF cmap for registered fonts,
         * WinAnsiEncoding for jsPDF's built-in fonts. Cached per build.
         */
        _coverage(f) {
            const b = this._b, key = f.name + '|' + f.style;
            if (b.cover.has(key)) return b.cover.get(key);
            let set = null;
            try {
                const font = b.doc.internal.getFont(f.name, f.style);
                const md = font && font.metadata;
                if (md && md.cmap && md.cmap.unicode && md.cmap.unicode.codeMap) {
                    set = new Set(Object.keys(md.cmap.unicode.codeMap).map(Number));
                } else if (font && font.isStandardFont) {
                    // built-in fonts: WinAnsiEncoding = Latin-1 + the 0x80–0x9F extras
                    set = new Set();
                    for (let c = 0x20; c <= 0x7E; c++) set.add(c);
                    for (let c = 0xA0; c <= 0xFF; c++) set.add(c);
                    const enc = md && md.Unicode && md.Unicode.encoding && md.Unicode.encoding.WinAnsiEncoding;
                    Object.keys(enc || {}).forEach(function (k) { set.add(Number(k)); });
                }
            } catch (e) { set = null; }
            b.cover.set(key, set);                          // null → unknown: assume full coverage
            return set;
        }

        /**
         * Split a word at characters its font cannot draw; each part gets the
         * first font of the fallback chain that has the glyph (the run's own
         * font when none has it). Combining marks and default-ignorables
         * (ZWJ, ZWNJ, variation selectors …) stay with the preceding part and
         * are dropped when that part's font has no glyph for them, so e.g.
         * «⚠️» (U+26A0 U+FE0F) prints as the plain sign instead of a box.
         * @returns {Array<{ text, f }>}
         */
        _splitByCoverage(text, f, fmt) {
            const b = this._b;
            text = unshapeUncovered(text, this._coverage(f));
            if (!b.fallback.length || !text) return [{ text: text, f: f }];
            const ck = f.name + '|' + f.style + '|' + f.size + '|' + (fmt && fmt.bold ? 1 : 0) + (fmt && fmt.italic ? 1 : 0) + '|' + text;
            if (b.splitCache.has(ck)) return b.splitCache.get(ck);
            const own = this._coverage(f);
            let result;
            if (!own) result = [{ text: text, f: f }];
            else {
                const self = this, chain = [f];
                // text fallbacks in chain order; the emoji font always last, so a
                // text-default symbol (⚠ without FE0F) prefers a text font
                b.fallback.filter(function (fam) { return !fam.emoji; })
                    .concat(b.fallback.filter(function (fam) { return fam.emoji; })).forEach(function (fam) {
                    if (String(fam.family).toLowerCase() === String(f.name).toLowerCase()) return;
                    chain.push({ name: fam.family, style: self._styleName(fam, fmt || {}), size: f.size, emoji: !!fam.emoji });
                });
                const covers = function (font, cp) {
                    // an emoji font's PUA slots are reached only through _emojiSplit,
                    // never by coverage: user PUA text must not turn into emoji
                    if (font.emoji && cp >= 0xE000 && cp <= 0xF8FF) return false;
                    const c = self._coverage(font); return !c || c.has(cp);
                };
                const parts = [];
                Array.from(text).forEach(function (ch) {
                    const cp = ch.codePointAt(0);
                    const last = parts[parts.length - 1];
                    if (IGNORABLE.test(ch) || MARK.test(ch)) {
                        if (last && covers(last.f, cp)) { last.text += ch; return; }
                        if (IGNORABLE.test(ch)) return;         // invisible: drop rather than draw a box
                    }
                    let font = f;
                    if (!own.has(cp)) {
                        for (let i = 1; i < chain.length; i++) if (covers(chain[i], cp)) { font = chain[i]; break; }
                    }
                    if (last && last.f === font) last.text += ch;
                    else parts.push({ text: ch, f: font });
                });
                result = parts.length ? parts : [{ text: '', f: f }];
            }
            b.splitCache.set(ck, result);
            return result;
        }

        /**
         * One logical word → drawable parts. With an emoji font: emoji (and
         * emoji sequences) become separate parts in that font — one part per
         * emoji, so the line's BiDi reordering places them — and the text
         * between them is shaped and split by coverage as usual.
         * @returns {Array<{ text, f }>}
         */
        _wordParts(word, f, fmt) {
            const b = this._b, self = this;
            if (!b.emoji || !EMOJI_HINT.test(word)) return this._splitByCoverage(shapeArabic(word), f, fmt);
            const ef = { name: b.emoji.family, style: this._styleName(b.emoji, fmt || {}), size: f.size };
            const out = [];
            this._emojiSplit(word, ef).forEach(function (tok) {
                if (tok.emoji) out.push({ text: tok.text, f: ef });
                else self._splitByCoverage(shapeArabic(tok.text), f, fmt).forEach(function (p) { out.push(p); });
            });
            return out;
        }

        /**
         * Emoji segmentation, on the ORIGINAL text (after BidiCore's direction
         * decisions — PUA code points are strong LTR, emoji are neutral):
         *   1. sequences first (ZWJ, flags, skin tones, keycaps, tag flags),
         *      longest match, FE0F anywhere inside ignored (1 FE0F 20E3 = 1 20E3);
         *   2. code points above U+FFFF → the emoji font whatever their
         *      presentation (jsPDF can draw them from no other font);
         *   3. BMP emoji → the emoji font when Emoji_Presentation (⌚ ⚡ ✅)
         *      or followed by FE0F; FE0E, or text presentation (⚠ ✏ © 1),
         *      keeps them in the text chain (emoji font as last resort).
         * The selector after an emoji is consumed. Unknown sequences fall
         * apart into their components (ZWJ is then dropped as invisible).
         * @returns {Array<{ text, emoji?: true }>}
         */
        _emojiSplit(word, ef) {
            const b = this._b, trie = b.emoji.trie, cover = this._coverage(ef);
            const cps = Array.from(word, function (ch) { return ch.codePointAt(0); });
            const out = [];
            let text = '';
            const flush = function () { if (text) { out.push({ text: text }); text = ''; } };
            const emit = function (pua) { flush(); out.push({ text: pua, emoji: true }); };
            let i = 0;
            while (i < cps.length) {
                const cp = cps[i];
                // 1–2. sequence or astral emoji: longest match in the trie
                let node = trie.get(cp), best = -1, pua = null, j = i + 1;
                while (node) {
                    if (node.pua !== undefined) { best = j; pua = node.pua; }
                    let k = j;
                    while (k < cps.length && cps[k] === 0xFE0F) k++;
                    if (k >= cps.length || !node.has(cps[k])) break;
                    node = node.get(cps[k]); j = k + 1;
                }
                if (best > 0) {
                    i = best;
                    if (cps[i] === 0xFE0F || cps[i] === 0xFE0E) i++;
                    emit(pua); continue;
                }
                // 3. BMP emoji by presentation
                const next = cps[i + 1];
                if (cp <= 0xFFFF && !(cp >= 0xE000 && cp <= 0xF8FF) && cover && cover.has(cp) && EMOJI && EMOJI.test(String.fromCodePoint(cp))) {
                    if (next === 0xFE0F || (next !== 0xFE0E && !TEXT_SHAPES.has(cp) && EMOJI_PRES && EMOJI_PRES.test(String.fromCodePoint(cp)))) {
                        emit(String.fromCodePoint(cp)); i += next === 0xFE0F ? 2 : 1; continue;
                    }
                    if (next === 0xFE0E) { text += String.fromCodePoint(cp); i += 2; continue; }
                }
                text += String.fromCodePoint(cp); i++;
            }
            flush();
            return out;
        }

        // =====================================================================
        // Inline content → pieces → atoms
        // =====================================================================

        /**
         * Pieces of an inline container, in logical order, each with its
         * direction. Inline code keeps LTR (its Persian parts flip by script).
         * @returns {Array<{text, fmt, rtl} | {br:true} | {box, checked, fmt}>}
         */
        _pieces(container, baseDir, baseFmt) {
            const self = this, b = this._b;
            const raw = [];
            let flat = '';

            (function walk(node, fmt) {
                if (node.nodeType === 3) {
                    const v = node.nodeValue;
                    if (!v) return;
                    if (fmt.code) raw.push({ text: v, fmt: fmt, code: true });
                    else { raw.push({ text: v, fmt: fmt, off: flat.length }); flat += v; }
                    return;
                }
                if (node.nodeType !== 1) return;
                const nf = Object.assign({}, fmt);
                switch (node.tagName) {
                    case 'STRONG': case 'B': nf.bold = true; break;
                    case 'EM': case 'I': case 'CITE': case 'DFN': case 'VAR': nf.italic = true; break;
                    case 'U': case 'INS': nf.underline = true; break;
                    case 'S': case 'DEL': case 'STRIKE': nf.strike = true; break;
                    case 'CODE': case 'KBD': case 'SAMP': case 'TT': nf.code = true; break;
                    case 'MARK': nf.mark = true; break;
                    case 'SPAN':
                        // inline style (header/footer HTML): color, size, weight, style
                        if (node.getAttribute && node.getAttribute('style')) {
                            const st = BidiCore.hfStyleOf(node);
                            const hx = st.color && BuilderBase.colorHex(st.color);
                            if (hx) nf.color = '#' + hx;
                            if (st.size > 0) nf.size = st.size;
                            if (st.bold) nf.bold = true;
                            if (st.italic) nf.italic = true;
                        }
                        break;
                    case 'SUB': nf.sub = true; break;
                    case 'SUP': nf.sup = true; break;
                    case 'BR': raw.push({ br: true }); return;
                    case 'IMG': raw.push({ img: node, fmt: fmt }); return;     // inline image / formula: an atom in the line
                    case 'INPUT':
                        if ((node.getAttribute('type') || '').toLowerCase() === 'checkbox') {
                            raw.push({ box: true, checked: node.hasAttribute('checked'), fmt: fmt });
                        }
                        return;
                    case 'A': {
                        const href = node.getAttribute('href') || '';
                        if (href && href.charAt(0) !== '#') { nf.link = href; nf.color = b.T.linkColor; nf.underline = true; }
                        break;
                    }
                }
                if (BLOCK_TAGS.test(node.tagName) && raw.length) raw.push({ br: true });
                for (let c = node.firstChild; c; c = c.nextSibling) walk(c, nf);
            })(container, baseFmt || {});

            // Embedding levels (UBA): paragraph P (0 LTR / 1 RTL); counter-
            // direction text P+1; inline code is an LTR isolate (level C, even)
            // whose own RTL parts sit one level higher. _drawLine reorders by
            // these levels (rule L2), so e.g. `f({ a: 'متن' })` inside a
            // Persian sentence stays in one piece.
            const P = baseDir === 'rtl' ? 1 : 0;
            const C = P % 2 ? P + 1 : P;
            const spans = dirSpans(flat, baseDir, this._config.endPunctuation);
            const out = [];
            raw.forEach(function (p) {
                if (p.br) { out.push(p); return; }
                if (p.box) { out.push(Object.assign({ lvl: P }, p)); return; }
                if (p.img) { out.push(Object.assign({ lvl: C }, p)); return; }      // an image is an LTR isolate
                if (p.code) {
                    codeSpans(p.text).forEach(function (s) {
                        out.push({ text: p.text.slice(s[0], s[1]), fmt: p.fmt, rtl: s[2], lvl: s[2] ? C + 1 : C });
                    });
                    return;
                }
                const s0 = p.off, s1 = p.off + p.text.length;
                spans.forEach(function (s) {
                    const a = Math.max(s[0], s0), e = Math.min(s[1], s1);
                    if (e > a) out.push({ text: p.text.slice(a - s0, e - s0), fmt: p.fmt, rtl: s[2],
                                          lvl: s[2] === (P === 1) ? P : P + 1 });
                });
            });
            return out;
        }

        /**
         * Pieces → atoms: words ('w'), spaces ('s'), breaks ('br'), checkboxes.
         * @param {boolean} [pre] - keep all whitespace (code)
         */
        _atoms(pieces, pre) {
            const self = this, atoms = [];
            pieces.forEach(function (p) {
                if (p.br) { atoms.push({ t: 'br' }); return; }
                if (p.box) {
                    const f = self._fontFor(p.fmt || {}, false, 'x');
                    const bl = p.lvl || 0;
                    atoms.push({ t: 'w', box: true, checked: p.checked, fmt: p.fmt || {}, rtl: bl % 2 === 1, lvl: bl, f: f, w: f.size * 0.85, text: '' });
                    atoms.push({ t: 's', text: ' ', rtl: bl % 2 === 1, lvl: bl, fmt: {}, f: f, w: self._width(' ', f) });
                    return;
                }
                if (p.img) { const at = self._imgAtom(p.img, p.fmt || {}, p.lvl || 0); if (at) atoms.push(at); return; }
                const text = pre ? p.text.replace(/\t/g, '    ') : p.text;
                const lvl = p.lvl !== undefined ? p.lvl : (p.rtl ? 1 : 0);
                text.split(/( +)/).forEach(function (part) {
                    if (!part) return;
                    const f = self._fontFor(p.fmt, p.rtl, part);
                    if (/^ +$/.test(part)) {
                        atoms.push({ t: 's', text: part, rtl: p.rtl, lvl: lvl, fmt: p.fmt, f: f, w: self._width(part, f) });
                    } else {
                        // consecutive 'w' atoms form one word for line breaking,
                        // so a fallback part never opens a break opportunity
                        self._wordParts(part, f, p.fmt).forEach(function (s) {
                            atoms.push({ t: 'w', text: s.text, rtl: p.rtl, lvl: lvl, fmt: p.fmt, f: s.f, w: self._width(s.text, s.f) });
                        });
                    }
                });
            });
            return atoms;
        }

        /**
         * Greedy line breaking on logical words (a word may span several
         * atoms, e.g. a bold part inside a word). Over-long words are cut.
         * @returns {Array<{ atoms, w, size, br }>}
         */
        _breakLines(atoms, width, pre) {
            const self = this, lines = [];
            let cur = [], curW = 0;

            function push(br) {
                // trailing spaces never count (except code, where leading ones matter)
                while (cur.length && cur[cur.length - 1].t === 's') cur.pop();
                lines.push({ atoms: cur, w: cur.reduce(function (s, a) { return s + a.w; }, 0), br: br });
                cur = []; curW = 0;
            }
            function cutWord(word) {
                // split an over-long word into pieces that fit
                const out = [];
                word.forEach(function (a) {
                    if (a.w <= width) { out.push(a); return; }
                    let chunk = '';
                    Array.from(a.text).forEach(function (ch) {
                        const w = self._width(chunk + ch, a.f);
                        if (w > width && chunk) { out.push(Object.assign({}, a, { text: chunk, w: self._width(chunk, a.f), cut: true })); chunk = ch; }
                        else chunk += ch;
                    });
                    if (chunk) out.push(Object.assign({}, a, { text: chunk, w: self._width(chunk, a.f) }));
                });
                return out;
            }

            let i = 0;
            while (i < atoms.length) {
                const a = atoms[i];
                if (a.t === 'br') { push(true); i++; continue; }
                if (a.t === 's') {
                    if (cur.length || pre) { cur.push(a); curW += a.w; }
                    i++; continue;
                }
                let j = i, word = [], ww = 0;
                while (j < atoms.length && atoms[j].t === 'w') { word.push(atoms[j]); ww += atoms[j].w; j++; }
                const trailing = cur.length && cur[cur.length - 1].t === 's' ? 0 : 0;
                if (curW + ww > width + 0.01 && cur.some(function (x) { return x.t === 'w'; })) {
                    push(false);
                    if (pre) { /* keep indentation of wrapped code minimal */ }
                }
                if (ww > width + 0.01) {
                    cutWord(word).forEach(function (x) {
                        if (curW + x.w > width + 0.01 && cur.length) push(false);
                        cur.push(x); curW += x.w;
                    });
                } else {
                    word.forEach(function (x) { cur.push(x); });
                    curW += ww + trailing;
                }
                i = j;
            }
            if (cur.length || !lines.length) push(true);
            return lines;
        }

        /**
         * An image inside a line (a formula of MathCore, or any inline image):
         * an atom of its own size (pt) standing on the baseline, a formula
         * lowered by its depth (data-depth, px). Not embeddable → its alt text.
         */
        _imgAtom(img, fmt, lvl) {
            const b = this._b, doc = b.doc;
            const src = img.getAttribute('src') || '';
            let data = null, kind = null, rec = this._images ? this._images.get(src) : null;
            if (rec) { data = rec.bytes; kind = rec.ext === 'jpg' ? 'JPEG' : 'PNG'; }
            else {
                const m = /^data:image\/(png|jpe?g);base64,/i.exec(src);
                if (m) {
                    try { const pr = doc.getImageProperties(src); rec = { width: pr.width, height: pr.height }; } catch (e) { rec = null; }
                    if (rec) { data = src; kind = m[1].toUpperCase().replace('JPG', 'JPEG'); }
                }
            }
            const f = this._fontFor(fmt, false, 'x');
            if (!data) {
                const alt = img.getAttribute('alt') || '';
                return alt ? { t: 'w', text: alt, rtl: false, lvl: lvl, fmt: fmt, f: f, w: this._width(alt, f) } : null;
            }
            const sz = ImageCore.displaySize(img, rec);
            let w = sz.width * 0.75, h = sz.height * 0.75;
            const maxW = b.pageW - b.margin.left - b.margin.right;
            if (w > maxW) { h = h * maxW / w; w = maxW; }
            const depth = Math.min(h, parseFloat(img.getAttribute('data-depth') || '0') * 0.75);
            const a = img.closest('a[href]');
            const tex = img.classList && img.classList.contains('kelk-math-img') ? img.getAttribute('alt') : null;
            return { t: 'w', img: { data: data, kind: kind, h: h, d: depth, key: src, svg: formulaSvg(img), tex: tex, display: img.getAttribute('data-display') === 'block' }, text: '', rtl: false, lvl: lvl, fmt: a ? Object.assign({}, fmt, { link: a.getAttribute('href') }) : fmt, f: f, w: w };
        }

        _lineHeight(line, tight, minSize) {
            const b = this._b;
            let size = minSize || 0;
            line.atoms.forEach(function (a) { if (a.f && a.f.size > size) size = a.f.size; });
            if (!size) size = b.sizes.bidi;
            const text = (b.exactLine && !tight) ? b.exactLine : size * b.lineScale * (tight ? b.lhTight : b.lh);
            // images in the line: the line grows to hold them, the text baseline stays put
            let up = 0, down = 0;
            line.atoms.forEach(function (a) { if (a.img) { up = Math.max(up, a.img.h - a.img.d); down = Math.max(down, a.img.d); } });
            line.baseOff = null;
            if (!up && !down) return text;
            const maxSize = line.atoms.reduce(function (m, a) { return a.f && !a.img && a.f.size > m ? a.f.size : m; }, 0) || size;
            const tUp = text / 2 + maxSize * 0.24, tDown = text - tUp;       // as _drawLine places the baseline
            const pad = size * 0.12;
            const asc = Math.max(tUp, up + pad), desc = Math.max(tDown, down + pad);
            line.baseOff = asc;
            return asc + desc;
        }

        /**
         * Draw one line inside [x0, x1] with its top at `top`.
         * Visual order: runs of equal direction; an RTL line lists them right
         * to left; atoms of an RTL run are reversed and each drawn through
         * jsPDF's own reordering (digits, brackets, shaping).
         */
        _drawLine(line, x0, x1, top, h, dir, align, isLast, color) {
            const b = this._b, doc = b.doc;
            const atoms = line.atoms.slice();
            while (atoms.length && atoms[0].t === 's' && !line.pre) atoms.shift();
            if (!atoms.length) return;

            // visual order — UBA rule L2: from the highest level down to the
            // lowest odd level, reverse every run of atoms at that level or above
            const visual = atoms.slice();
            const base = dir === 'rtl' ? 1 : 0;
            visual.forEach(function (a) { if (a.lvl === undefined) a.lvl = a.rtl ? 1 : 0; if (a.lvl < base) a.lvl = base; });
            let maxL = 0, minOdd = 99;
            visual.forEach(function (a) {
                maxL = Math.max(maxL, a.lvl);
                if (a.lvl % 2 === 1) minOdd = Math.min(minOdd, a.lvl);
            });
            for (let L = maxL; L >= minOdd && L >= 1; L--) {
                for (let i = 0; i < visual.length;) {
                    if (visual[i].lvl < L) { i++; continue; }
                    let j = i;
                    while (j < visual.length && visual[j].lvl >= L) j++;
                    const seg = visual.slice(i, j).reverse();
                    for (let k = 0; k < seg.length; k++) visual[i + k] = seg[k];
                    i = j;
                }
            }

            const avail = x1 - x0;
            const w = atoms.reduce(function (s, a) { return s + a.w; }, 0);
            let mode = align;
            if (mode === 'justify' && (isLast || line.br)) mode = 'start';
            let x, extra = 0;
            if (mode === 'center') x = x0 + (avail - w) / 2;
            else if (mode === 'end') x = dir === 'rtl' ? x0 : x1 - w;
            else if (mode === 'justify') {
                const gaps = visual.filter(function (a) { return a.t === 's'; }).length;
                extra = gaps ? Math.max(0, avail - w) / gaps : 0;
                x = x0;
                if (!gaps) x = dir === 'rtl' ? x1 - w : x0;
            } else x = dir === 'rtl' ? x1 - w : x0;
            // physical alignment keywords
            if (align === 'left') x = x0;
            if (align === 'right') x = x1 - w;

            let maxSize = 0;
            visual.forEach(function (a) { if (a.f && !a.img && a.f.size > maxSize) maxSize = a.f.size; });
            const baseline = line.baseOff != null ? top + line.baseOff : top + h / 2 + maxSize * 0.24;

            // pass 1: backgrounds; pass 2: text & decorations
            let cx = x;
            const placed = visual.map(function (a) {
                const p = { a: a, x: cx };
                cx += a.w + (a.t === 's' ? extra : 0);
                return p;
            });
            placed.forEach(function (p) {
                if (p.a.fmt && p.a.fmt.mark && p.a.t === 'w') {
                    doc.setFillColor(255, 242, 0);
                    doc.rect(p.x, top + 1, p.a.w, h - 2, 'F');
                }
            });
            const self = this;
            placed.forEach(function (p) {
                const a = p.a;
                if (a.t !== 'w') return;
                if (a.box) { self._drawCheckbox(p.x, baseline, a.f.size, a.checked); return; }
                if (a.img) {
                    const iy = baseline - (a.img.h - a.img.d);
                    const mk = self._mathBegin(a.img.tex, a.img.display);
                    // a formula: vector paths (sharp at any zoom); otherwise (RTL \text) the image
                    const drawn = a.img.svg && self._vector !== false && svgToPdf(doc, a.img.svg, p.x, iy, a.w, a.img.h);
                    if (!drawn) { try { doc.addImage(a.img.data, a.img.kind, p.x, iy, a.w, a.img.h, a.img.key.length < 200 ? a.img.key : undefined); } catch (e) { /* not embeddable */ } }
                    if (mk) self._mathEnd(a.img.tex, a.img.display, p.x, iy, a.w, a.img.h, baseline);
                    if (a.fmt && a.fmt.link && a.fmt.link.charAt(0) !== '#') doc.link(p.x, iy, a.w, a.img.h, { url: a.fmt.link });
                    return;
                }
                const fmt = a.fmt || {};
                self._setFont(a.f);
                const c = rgb(fmt.color || color || '#000000');
                doc.setTextColor(c[0], c[1], c[2]);
                let by = baseline;
                if (fmt.sup) by -= a.f.size * 0.45;
                if (fmt.sub) by += a.f.size * 0.2;
                const pm = self._placeMarks(a, p.x, by);
                if (a.lvl % 2 === 1) doc.text(mirror(pm.text), p.x, by, RTL_TEXT);
                else doc.text(pm.text, p.x, by);
                pm.marks.forEach(function (m) { doc.text(m.ch, m.x, m.y); });
                if (fmt.underline || fmt.strike) {
                    doc.setDrawColor(c[0], c[1], c[2]);
                    doc.setLineWidth(Math.max(0.4, a.f.size / 20));
                    if (fmt.underline) doc.line(p.x, by + a.f.size * 0.15, p.x + a.w, by + a.f.size * 0.15);
                    if (fmt.strike) doc.line(p.x, by - a.f.size * 0.28, p.x + a.w, by - a.f.size * 0.28);
                }
                if (fmt.link) doc.link(p.x, top, a.w, h, { url: fmt.link });
            });
            doc.setTextColor(0, 0, 0);
        }

        _drawCheckbox(x, baseline, size, checked) {
            const doc = this._b.doc, s = size * 0.65, y = baseline - s;
            doc.setDrawColor(60, 60, 60);
            doc.setLineWidth(0.6);
            doc.rect(x + size * 0.1, y, s, s, 'S');
            if (checked) {
                doc.setLineWidth(1);
                doc.line(x + size * 0.1 + s * 0.2, y + s * 0.55, x + size * 0.1 + s * 0.42, y + s * 0.8);
                doc.line(x + size * 0.1 + s * 0.42, y + s * 0.8, x + size * 0.1 + s * 0.85, y + s * 0.2);
            }
        }

        // =====================================================================
        // Pagination & decorations
        // =====================================================================

        _newPage() {
            const b = this._b;
            // a border piece shorter than a line holds no text (only space before it): not drawn
            this._closeDecos(b.y, b.sizes.bidi * b.lineScale * 0.8);
            b.doc.addPage();
            b.y = b.top;
            const self = this;
            b.decos.forEach(function (d) { d.startY = b.top; if (d.fill) self._markUnderlay(d); });
        }

        /** Make room for `h`; returns true when a new page was started. */
        _ensure(h) {
            const b = this._b;
            if (b.y + h <= b.bottom + 0.01) return false;
            if (b.y <= b.top + 0.01) return false;       // already at top: let it overflow
            this._newPage();
            return true;
        }

        /** Draw the open vertical borders (quotes) from their start to y. */
        _closeDecos(y, minH) {
            const doc = this._b.doc;
            const self = this;
            this._b.decos.forEach(function (d) {
                if (y - d.startY < (minH || 0.5)) return;
                self._underlay(d, y);
                doc.setDrawColor(d.color[0], d.color[1], d.color[2]);
                doc.setLineWidth(d.width);
                doc.line(d.x, d.startY, d.x, y);
            });
        }

        _space(pt) {
            const b = this._b;
            if (b.y > b.top + 0.01) b.y = Math.min(b.y + pt, b.bottom);
        }

        // =====================================================================
        // Paragraphs
        // =====================================================================

        /**
         * Lay out and draw one paragraph from an inline container.
         * @param {object} o - { fmt, color, tight, align, before, after, keepWith (pt),
         *                       marker(firstLineTop, h, dir), minSize }
         */
        _para(container, frame, o) {
            const b = this._b;
            o = o || {};
            const info = this._dirOf(container);
            const dir = o.dir || info.dir;
            trimEdges(container);

            // images on their own
            const imgs = container.querySelectorAll('img');
            if (imgs.length && !/\S/.test(container.textContent)) {
                imgs.forEach(function (img) { this._image(img, frame); }, this);
                return;
            }

            const pieces = this._pieces(container, dir, o.fmt);
            const atoms = this._atoms(pieces);
            const x0 = frame.left, x1 = frame.right;
            const lines = this._breakLines(atoms, x1 - x0);
            const hs = lines.map(function (l) { return this._lineHeight(l, o.tight, o.minSize); }, this);

            let align = o.align;
            // one body alignment for every language; a long URL/path keeps its paragraph at start
            if (!align) align = BidiCore.noJustify(container.textContent) ? 'start' : this._bodyAlign(o.listItem);

            this._space(o.before !== undefined ? o.before : (o.tight ? 0 : b.spacing.before));
            // keep a heading with what follows / avoid a lone first line (orphan)
            const need = o.keepWith !== undefined
                ? hs.reduce(function (s, h) { return s + h; }, 0) + (o.after !== undefined ? o.after : 0) + o.keepWith
                : (lines.length > 1 ? hs[0] + hs[1] : hs[0]);
            this._ensure(Math.min(need, b.bottom - b.top));

            lines.forEach(function (line, i) {
                this._ensure(hs[i]);
                if (i === 0 && this._tocCollect && container.id) this._tocCollect[container.id] = b.doc.getNumberOfPages();
                if (i === 0 && o.marker) o.marker(b.y, hs[0], dir);
                this._drawLine(line, x0, x1, b.y, hs[i], dir, align, i === lines.length - 1, o.color);
                b.y += hs[i];
            }, this);
            b.y += (o.after !== undefined ? o.after : (o.tight ? 0 : b.spacing.after));
            if (o.outline && b.cfg.pdf.outline && b.doc.outline) {
                try { b.doc.outline.add(null, container.textContent.trim(), { pageNumber: b.doc.getNumberOfPages() }); } catch (e) { /* optional */ }
            }
        }

        /**
         * Table of contents (BidiCore.insertToc): the title, then one line per
         * heading — its text at the start side (indented by level), a dotted
         * leader, the page number at the end side, the line a link to the page.
         * Pass 1 (page numbers unknown) draws "00" of the same width.
         */
        _toc(box, frame, ctx) {
            const b = this._b, T = b.T, doc = b.doc, self = this;
            const title = box.querySelector('.kelk-toc-title');
            if (title) {
                // the Word "TOC Heading" look (template tocHeadingColor / tocHeadingFontSize)
                this._para(title, frame, this._paraOpts(ctx, {
                    fmt: { bold: true, size: toPt(T.tocHeadingFontSize || '14pt') }, color: T.tocHeadingColor || '#2F5496', align: 'start',
                    before: 0, after: toPt(T.headingMarginBottom)
                }));
            }
            const step = toPt(T.listIndentStep || '18pt');
            box.querySelectorAll('.kelk-toc-entry').forEach(function (e) {
                const level = parseInt(e.getAttribute('data-level'), 10) || 1;
                const dir = self._dirOf(e).dir;
                const at = self._tocPages ? self._tocPages[e.getAttribute('data-target')] : null;
                const page = at ? Math.max(1, at - (self._tocCover || 0)) : null;   // numbered from after the cover
                const num = page ? String(page) : '00';
                const numAtoms = self._atoms(self._pieces(self._textSpan(num), dir, {})).filter(function (a) { return a.t !== 'br'; });
                const numW = numAtoms.reduce(function (s, a) { return s + a.w; }, 0) + 2;
                const indent = (level - 1) * step, gap = 6;
                const textAvail = frame.right - frame.left - indent - numW - gap * 2;
                const atoms = self._atoms(self._pieces(e, dir, {})).filter(function (a) { return a.t !== 'br'; });
                const tw = Math.min(textAvail, atoms.reduce(function (s, a) { return s + a.w; }, 0));
                const lineH = self._lineHeight({ atoms: atoms, br: true }, true) + 2;
                self._ensure(lineH);
                const top = b.y, mid = top + lineH / 2;
                const rtl = dir === 'rtl';
                const tx1 = rtl ? frame.right - indent : frame.left + indent + tw;
                const tx0 = rtl ? frame.right - indent - tw : frame.left + indent;
                const nx0 = rtl ? frame.left : frame.right - numW, nx1 = rtl ? frame.left + numW : frame.right;
                self._drawString(e, { x0: tx0, x1: tx1, y: mid, h: lineH, dir: dir, align: 'start' });
                self._drawString(num, { x0: nx0, x1: nx1, y: mid, h: lineH, dir: dir, align: rtl ? 'left' : 'right' });
                // dotted leader between the text and the number
                const d0 = rtl ? nx1 + gap : tx1 + gap, d1 = rtl ? tx0 - gap : nx0 - gap;
                if (d1 - d0 > 4) {
                    const baseY = top + lineH * 0.68;
                    doc.setFillColor(90, 90, 90);
                    for (let x = d1 - 1.5; x > d0; x -= 3.2) doc.circle(x, baseY, 0.45, 'F');
                }
                if (page && doc.link) { try { doc.link(frame.left, top, frame.right - frame.left, lineH, { pageNumber: page }); } catch (err) { /* optional */ } }
                b.y += lineH;
            });
            this._space(b.spacing.after);
        }

        _bodyAlign(listItem) {
            const a = String((listItem ? this._b.T.listTextAlign : this._b.T.textAlign) || 'justify').toLowerCase();
            return a === 'justify' ? 'justify' : a === 'center' ? 'center' : a === 'right' ? 'right' : a === 'left' ? 'left' : 'start';
        }

        // =====================================================================
        // Blocks
        // =====================================================================

        _renderBlocks(parent, frame, ctx) {
            const self = this;
            let group = null;
            function flush() {
                if (!group) return;
                const g = group; group = null;
                if (hasContent(g)) self._para(g, frame, self._paraOpts(ctx));
            }
            Array.from(parent.childNodes).forEach(function (child) {
                if (isInlineNode(child)) {
                    if (!group) {
                        if (child.nodeType === 3 && !/\S/.test(child.nodeValue)) return;
                        group = wrapInline(child);
                    }
                    group.appendChild(child);
                    return;
                }
                flush();
                if (child.nodeType === 1) {
                    if (pageBreakBefore(child)) self._newPageIfUsed();
                    self._renderBlock(child, frame, ctx);
                    if (pageBreakAfter(child)) self._newPageIfUsed();
                    // the cover's last block (3.8.0): the pages so far are the cover's; the body starts on a new one
                    if (parent === self._b.root && child.getAttribute('data-kelk-cover') === 'end') {
                        self._b.coverPages = self._coverPagesSeen = self._b.doc.getNumberOfPages();
                        self._newPageIfUsed();
                    }
                }
            });
            flush();
        }

        _newPageIfUsed() {
            if (this._b.y > this._b.top + 0.01) this._newPage();
        }

        /** Paragraph options inside the current context (quote colors, tight lists). */
        _paraOpts(ctx, extra) {
            const o = Object.assign({}, extra || {});
            if (ctx.quote) {
                o.fmt = Object.assign({ italic: true }, o.fmt || {});
                o.color = this._b.T.quoteTextColor;
            }
            if (ctx.tight) o.tight = true;
            return o;
        }

        /** Next sibling node that renders something (skips whitespace). */
        _nextBlock(el) {
            let n = el.nextSibling;
            while (n && ((n.nodeType === 3 && !/\S/.test(n.nodeValue)) || (n.nodeType !== 1 && n.nodeType !== 3))) n = n.nextSibling;
            return n;
        }

        /** Height of an inline container laid out in `frame` (first `maxLines` lines). */
        _linesHeight(container, frame, fmt, tight, maxLines) {
            const dir = this._dirOf(container.nodeType === 1 ? container : container.parentElement).dir;
            const el = container.nodeType === 1 ? container : this._textSpan(container.nodeValue);
            const lines = this._breakLines(this._atoms(this._pieces(el, dir, fmt || {})), frame.right - frame.left);
            let h = 0;
            lines.slice(0, maxLines || lines.length).forEach(function (l) { h += this._lineHeight(l, tight); }, this);
            return h;
        }

        /**
         * Height of the first unit of a block — what must share the page
         * with a heading before it: two lines of a paragraph, a list item's
         * first line, a table's header + first row, a code block's bar + two
         * lines, two lines of a quote, an image, or (for a heading) the
         * heading plus the first unit after it.
         */
        _firstUnitHeight(node, frame, ctx, depth) {
            const b = this._b, T = b.T;
            if (!node || depth > 3) return 0;
            const line = b.sizes.bidi * b.lineScale;
            if (node.nodeType === 3 || !BLOCK_TAGS.test(node.tagName)) {
                return b.spacing.before + this._linesHeight(node, frame, {}, false, 2);
            }
            const tag = node.tagName;
            if (/^H[1-6]$/.test(tag)) {
                const lvl = +tag.charAt(1), hd = T.headings[lvl - 1] || {};
                return (T.headingMarginTopBase - lvl * 2) +
                    this._linesHeight(node, frame, { bold: true, size: toPt(hd.size || T.fontSize) }, false) +
                    toPt(T.headingMarginBottom) + this._firstUnitHeight(this._nextBlock(node), frame, ctx, depth + 1);
            }
            switch (tag) {
                case 'P': return b.spacing.before + this._linesHeight(node, frame, {}, !!ctx.tight, 2);
                case 'UL': case 'OL': return line * b.lhTight;
                case 'BLOCKQUOTE': return b.spacing.before + line * b.lh * 2;
                case 'PRE': return 6 + toPt(T.codeHeaderFontSize || '8pt') * b.lineScale + 2 + 8 + b.sizes.code * b.lineScale * b.lhTight * 2;
                case 'TABLE': { const L = this._tableLayout(node, frame); return L ? 6 + L.keep : 0; }
                case 'HR': return 12;
                default: {
                    const first = node.firstElementChild || node.firstChild;
                    return first ? this._firstUnitHeight(first, frame, ctx, depth + 1) : 0;
                }
            }
        }

        _renderBlock(el, frame, ctx) {
            const b = this._b, T = b.T, tag = el.tagName;
            if (/^H[1-6]$/.test(tag)) {
                const lvl = +tag.charAt(1), h = T.headings[lvl - 1] || {};
                const size = toPt(h.size || T.fontSize);
                const opts = this._paraOpts(ctx, {
                    fmt: { bold: true, italic: !!h.italic || !!ctx.quote, size: size },
                    color: ctx.quote ? T.quoteTextColor : h.color,
                    before: T.headingMarginTopBase - lvl * 2,
                    after: toPt(T.headingMarginBottom),
                    outline: !ctx.quote && !ctx.cell
                });
                // widow/orphan: the heading never ends a page alone — it keeps
                // with the first unit of whatever follows (text, list, table, code …)
                opts.keepWith = this._firstUnitHeight(this._nextBlock(el), frame, ctx, 0);
                this._para(el, frame, opts);
                return;
            }
            if (tag === 'DIV' && el.classList.contains('kelk-toc')) { this._toc(el, frame, ctx); return; }
            if (tag === 'P' && el.classList.contains('kelk-spacer')) { this._space(b.sizes.bidi * b.lineScale * b.lh); return; }
            switch (tag) {
                case 'P': this._para(el, frame, this._paraOpts(ctx)); return;
                case 'UL': case 'OL': this._list(el, frame, ctx, 0, null); return;
                case 'BLOCKQUOTE': this._quote(el, frame, ctx); return;
                case 'PRE': this._code(el, frame, ctx); return;
                case 'TABLE': this._table(el, frame, ctx); return;
                case 'HR': this._hr(frame); return;
                default: this._renderBlocks(el, frame, ctx);
            }
        }

        _hr(frame) {
            const b = this._b, br = parseBorder(b.cfg.horizontalRule);
            this._space(6);
            this._ensure(br.width + 6);
            b.doc.setDrawColor(br.color[0], br.color[1], br.color[2]);
            b.doc.setLineWidth(br.width);
            b.doc.line(frame.left, b.y, frame.right, b.y);
            b.y += 6 + br.width;
        }

        /**
         * An image on its own line (a paragraph holding only images). Source:
         * the resolved image (ImageCore — any URL, path, registered name, SVG
         * rasterized), else a data URI as given; neither → its alt text.
         * Size: width/height attributes or its own size (px → pt at 96 dpi),
         * capped at the frame width and the page height. Inside <a href>:
         * the image is a link.
         */
        _image(img, frame) {
            const b = this._b, doc = b.doc;
            const src = img.getAttribute('src') || '';
            let data = null, fmt = null, rec = this._images ? this._images.get(src) : null;
            if (rec) { data = rec.bytes; fmt = rec.ext === 'jpg' ? 'JPEG' : 'PNG'; }
            else {
                const m = /^data:image\/(png|jpe?g);base64,/i.exec(src);
                if (m) {
                    try { const pr = doc.getImageProperties(src); rec = { width: pr.width, height: pr.height }; } catch (e) { rec = null; }
                    if (rec) { data = src; fmt = m[1].toUpperCase().replace('JPG', 'JPEG'); }
                }
            }
            if (!data) {                                      // not embeddable: the alt text instead
                const alt = img.getAttribute('alt');
                if (alt) this._para(this._textSpan(alt), frame, { fmt: { italic: true } });
                return;
            }
            const sz = ImageCore.displaySize(img, rec);
            let w = sz.width * 0.75, h = sz.height * 0.75;
            const fitted = ImageCore.fit(w, h, frame.right - frame.left, b.bottom - b.top);
            w = fitted.width; h = fitted.height;
            this._space(b.spacing.before);
            this._ensure(h);
            const dir = this._dirOf(img).dir;
            const x = img.closest('.kelk-math-block') ? (frame.left + frame.right - w) / 2     // a display formula: centered
                : (dir === 'rtl' ? frame.right - w : frame.left);
            const svg = this._vector !== false && formulaSvg(img);
            const tex = img.classList.contains('kelk-math-img') ? img.getAttribute('alt') : null, disp = img.getAttribute('data-display') === 'block';
            const mk = this._mathBegin(tex, disp);
            if (!(svg && svgToPdf(doc, svg, x, b.y, w, h))) {
                try { doc.addImage(data, fmt, x, b.y, w, h); } catch (e) { if (mk) doc.internal.write('EMC'); return; }
            }
            if (mk) this._mathEnd(tex, disp, x, b.y, w, h, b.y + h - parseFloat(img.getAttribute('data-depth') || '0') * 0.75 * h / Math.max(1e-6, sz.height * 0.75));
            const a = img.closest('a[href]');
            const href = a ? a.getAttribute('href') : '';
            if (href && href.charAt(0) !== '#' && doc.link) doc.link(x, b.y, w, h, { url: href });
            b.y += h + b.spacing.after;
        }

        // ── Formulas' TeX in the file (lib/docs/PDFIMPORT.md §3) ─────────────────
        // Each formula is drawn inside a marked-content span whose /ActualText is its TeX between $ or $$ (what a
        // reader copies), and the document keeps a map of them in its XMP — page, box, baseline, display, TeX — so
        // PdfImporter gives `$…$` / `$$…$$` back exactly instead of reading vectors. Off with { math: { source: false } }.

        /** Open a formula's span; false when there is no TeX to keep (a plain image) or the setting is off. */
        _mathBegin(tex, display) {
            if (!tex || (this._config.math && this._config.math.source === false)) return false;
            const d = display ? '$$' : '$', s = d + tex + d;
            let h = 'FEFF';
            for (let i = 0; i < s.length; i++) h += ('000' + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4);
            this._b.doc.internal.write('/Span << /ActualText <' + h + '> >> BDC');
            return true;
        }

        /** Close it and note it: box (x, y top, w, h) and baseline in jsPDF's points, kept in PDF space (y up). */
        _mathEnd(tex, display, x, y, w, h, base) {
            const b = this._b, doc = b.doc;
            doc.internal.write('EMC');
            const pg = doc.internal.getCurrentPageInfo().pageNumber, H = b.pageH, r = function (v) { return Math.round(v * 100) / 100; };
            b.math.push({ p: pg, x0: r(x), x1: r(x + w), y0: r(H - (y + h)), y1: r(H - y), b: r(H - base), d: display ? 1 : 0, t: tex });
        }

        /** The map of every formula, as XMP (kelk:math: base64 of its JSON, UTF-8). */
        _mathXmp() {
            const b = this._b;
            if (!b.math.length || !b.doc.addMetadata) return;
            const bytes = unescape(encodeURIComponent(JSON.stringify({ v: 1, math: b.math })));
            const xmp = '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
                '<rdf:Description rdf:about="" xmlns:kelk="https://github.com/mohsen-1984/kelk/ns/1.0/"><kelk:math>' + btoa(bytes) + '</kelk:math></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
            b.doc.addMetadata(xmp, true);
        }

        /** Header logo record (resolved image) or null → text logo. */
        _headerLogo() {
            const h = this._config.header;
            if (!h || h.mode !== 'structured' || typeof ImageCore === 'undefined') return null;
            return ImageCore.looksLikeImage(h.logo, this._images) && this._images ? this._images.get(h.logo) : null;
        }

        // =====================================================================
        // Images
        // =====================================================================

        // ── Lists ──────────────────────────────────────────────────────────

        _marker(listEl, index, level) {
            const isOl = listEl.tagName === 'OL';
            if (!isOl) return { bullet: level % 3 };
            const type = listEl.getAttribute('type');
            // decimal at every level (as .doc/.docx); an explicit type="a|A|i|I" is kept
            const fmt = type || '1';
            const text = fmt === 'a' ? toLetters(index) : fmt === 'A' ? toLetters(index).toUpperCase()
                : fmt === 'i' ? toRoman(index) : fmt === 'I' ? toRoman(index).toUpperCase() : String(index);
            return { text: text + '.' };
        }

        /**
         * Lists: marker in the hanging area at the item's start side, text at
         * base + level × increment; nested lists and block children of an item
         * align with the item's text.
         */
        _list(listEl, frame, ctx, level) {
            const b = this._b, self = this;
            // the template's list metrics (shared with DOCX and HTML), or config.list.indent
            const ind = (b.cfg.list && b.cfg.list.indent) || {
                base: toPt(b.T.listIndent || '24pt'), increment: toPt(b.T.listIndentStep || '18pt'), hanging: toPt(b.T.listHanging || '14pt')
            };
            const isOl = listEl.tagName === 'OL';
            let index = isOl ? (parseInt(listEl.getAttribute('start'), 10) || 1) : 1;
            const listCtx = Object.assign({}, ctx, { tight: true });

            Array.from(listEl.children).forEach(function (li) {
                if (li.tagName !== 'LI') return;
                const dir = self._dirOf(li).dir;
                const offset = ind.base + level * ind.increment;
                const textFrame = dir === 'rtl'
                    ? { left: frame.left, right: frame.right - offset }
                    : { left: frame.left + offset, right: frame.right };
                const mk = self._marker(listEl, index++, level);
                let marked = false;
                const markerFn = function (top, h, pdir) {
                    marked = true;
                    self._drawMarker(mk, dir, textFrame, top, h, ind.hanging, ctx);
                };

                let group = null;
                const flush = function () {
                    if (!group) return;
                    const g = group; group = null;
                    if (!hasContent(g)) return;
                    self._para(g, textFrame, self._paraOpts(listCtx, { marker: marked ? null : markerFn, dir: dir, listItem: true }));
                };
                Array.from(li.childNodes).forEach(function (ch) {
                    if (isInlineNode(ch)) {
                        if (!group) {
                            if (ch.nodeType === 3 && !/\S/.test(ch.nodeValue)) return;
                            group = wrapInline(ch);
                        }
                        group.appendChild(ch);
                        return;
                    }
                    flush();
                    if (ch.nodeType !== 1) return;
                    if (/^(P|H[1-6])$/.test(ch.tagName)) {
                        // the numbered paragraph follows the item; later ones indent on their own start side
                        const pdir = self._dirOf(ch).dir;
                        const f = (marked && pdir !== dir)
                            ? (pdir === 'rtl' ? { left: frame.left, right: frame.right - offset } : { left: frame.left + offset, right: frame.right })
                            : textFrame;
                        self._para(ch, f, self._paraOpts(listCtx, { marker: marked ? null : markerFn, listItem: true }));
                        return;
                    }
                    if (!marked) { self._ensure(b.sizes.bidi * 1.6); markerFn(b.y, b.sizes.bidi * b.lineScale, dir); b.y += b.sizes.bidi * b.lineScale; }
                    if (ch.tagName === 'UL' || ch.tagName === 'OL') self._list(ch, frame, ctx, level + 1);
                    else self._renderBlock(ch, textFrame, Object.assign({}, ctx, { inList: true }));
                });
                flush();
                if (!marked) { self._ensure(b.sizes.bidi * 1.6); markerFn(b.y, b.sizes.bidi * b.lineScale, dir); b.y += b.sizes.bidi * b.lineScale * b.lhTight; }
                b.y += toPt(b.T.listItemSpaceAfter || '1.5pt');       // a little air between items (all outputs)
            });
            if (level === 0 && !ctx.tight) b.y += b.spacing.after;
        }

        _drawMarker(mk, dir, textFrame, top, h, hanging, ctx) {
            const b = this._b, doc = b.doc;
            const size = b.sizes[dir === 'rtl' ? 'bidi' : 'latin'];
            const color = rgb(ctx.quote ? b.T.quoteTextColor : '#000000');
            // hanging area: [text start − hanging, text start] on the start side
            const x0 = dir === 'rtl' ? textFrame.right : textFrame.left - hanging;
            const x1 = dir === 'rtl' ? textFrame.right + hanging : textFrame.left;
            const cy = top + h / 2;
            if (mk.bullet !== undefined) {
                const r = size * 0.16, cx = dir === 'rtl' ? x1 - hanging / 2 : x0 + hanging / 2;
                doc.setDrawColor(color[0], color[1], color[2]);
                doc.setFillColor(color[0], color[1], color[2]);
                doc.setLineWidth(0.6);
                if (mk.bullet === 0) doc.circle(cx, cy, r, 'F');
                else if (mk.bullet === 1) doc.circle(cx, cy, r, 'S');
                else doc.rect(cx - r, cy - r, r * 2, r * 2, 'F');
                return;
            }
            const line = { atoms: this._atoms(this._pieces(this._textSpan(mk.text), dir, {})), br: true };
            // a number wider than the hanging area ("10.", "12.3.") takes more room outward,
            // never over the text: at least 3pt between the number and the item's text
            const w = line.atoms.reduce(function (s, a) { return s + (a.w || 0); }, 0);
            const room = Math.max(hanging, w + 3);
            const n0 = dir === 'rtl' ? textFrame.right : textFrame.left - room;
            const n1 = dir === 'rtl' ? textFrame.right + room : textFrame.left;
            this._drawLine(line, n0, n1, top, h, dir, 'start', true, ctx.quote ? b.T.quoteTextColor : null);
        }

        // ── Mark attachment (GPOS anchors) ─────────────────────────────────

        /**
         * Anchor data of the font `f` ({ name, style }), parsed once:
         * { upem, slant, mark: Map(cp → [[key, x, y]]), base: Map(cp → {key: [x, y]}),
         *   mark2: Map(cp → {key: [x, y]}) } — or null. A generated oblique
         * refers to its upright style's anchors, slanted like its outlines.
         */
        _markData(f) {
            const fam = this._fonts[String(f.name).toLowerCase()];
            if (!fam || !fam.marks || !fam.marks.styles) return null;
            fam.marksParsed = fam.marksParsed || {};
            if (fam.marksParsed[f.style] !== undefined) return fam.marksParsed[f.style];
            let v = fam.marks.styles[f.style], slant = 0;
            if (typeof v === 'string') { v = fam.marks.styles[v]; slant = fam.marks.slant || 0; }
            let out = null;
            if (v && typeof v === 'object') {
                const toMap = function (o) {
                    const m = new Map();
                    Object.keys(o || {}).forEach(function (k) { m.set(parseInt(k, 16), o[k]); });
                    return m;
                };
                out = { upem: v.upem || 1000, slant: slant, mark: toMap(v.mark), base: toMap(v.base), mark2: toMap(v.mark2) };
            }
            fam.marksParsed[f.style] = out;
            return out;
        }

        /**
         * Place combining marks by the font's GPOS anchors (jsPDF ignores
         * GPOS: a kasra would otherwise sit wherever the mark glyph's own
         * offsets put it — in Sahel, inside the bowl of «ن»). A mark with an
         * anchor on its base (or on the mark before it: shadda + fatha) is
         * taken out of the atom's text and drawn on its own; the rest stay
         * inline. Base positions follow the drawing order: an RTL atom is
         * drawn reversed by jsPDF, so its first logical base is rightmost.
         * @returns {{ text: string, marks: Array<{ ch, x, y }> }}
         */
        _placeMarks(a, x, y) {
            const md = a.f && this._markData(a.f);
            if (!md || !a.text || !MARK.test(a.text)) return { text: a.text, marks: [] };
            const chars = Array.from(a.text);
            const kept = [], placed = [];
            const k = md.slant;
            const tx = function (p) { return p[0] + k * p[1]; };      // slant an anchor like the outlines
            let lastBase = -1, lastMark = null;                        // lastBase: index in kept
            chars.forEach(function (ch) {
                const cp = ch.codePointAt(0);
                const recs = md.mark.get(cp);
                if (recs) {
                    // mark → mark (stacked on the previous placed mark), else mark → base
                    let done = false;
                    if (lastMark) {
                        const m2 = md.mark2.get(lastMark.cp);
                        for (let i = 0; m2 && i < recs.length; i++) {
                            const an = m2[recs[i][0]];
                            if (an) {
                                placed.push({ ch: ch, cp: cp, ref: lastMark, dx: tx(an) - tx([recs[i][1], recs[i][2]]), dy: an[1] - recs[i][2] });
                                lastMark = placed[placed.length - 1]; done = true; break;
                            }
                        }
                    }
                    if (!done && lastBase >= 0) {
                        const bs = md.base.get(kept[lastBase].cp);
                        for (let i = 0; bs && i < recs.length; i++) {
                            const an = bs[recs[i][0]];
                            if (an) {
                                placed.push({ ch: ch, cp: cp, base: lastBase, dx: tx(an) - tx([recs[i][1], recs[i][2]]), dy: an[1] - recs[i][2] });
                                lastMark = placed[placed.length - 1]; done = true; break;
                            }
                        }
                    }
                    if (done) return;
                    kept.push({ ch: ch, cp: cp });                     // no anchor: stays inline
                    lastMark = null;
                    return;
                }
                kept.push({ ch: ch, cp: cp });
                lastBase = kept.length - 1; lastMark = null;
            });
            if (!placed.length) return { text: a.text, marks: [] };
            // origins of the kept characters in drawing order
            const self = this, rtl = a.lvl % 2 === 1;
            const w = kept.map(function (c) { return self._width(rtl ? mirror(c.ch) : c.ch, a.f); });
            const origin = new Array(kept.length);
            let acc = 0;
            if (rtl) for (let i = kept.length - 1; i >= 0; i--) { origin[i] = x + acc; acc += w[i]; }
            else for (let i = 0; i < kept.length; i++) { origin[i] = x + acc; acc += w[i]; }
            const s = a.f.size / md.upem;
            placed.forEach(function (m) {
                const ox = m.ref ? m.ref.x : origin[m.base], oy = m.ref ? m.ref.y : y;
                m.x = ox + m.dx * s;
                m.y = oy - m.dy * s;
            });
            return { text: kept.map(function (c) { return c.ch; }).join(''), marks: placed };
        }

        _textSpan(text) {
            const s = document.createElement('span');
            s.textContent = text;
            return s;
        }

        // ── Quotes ─────────────────────────────────────────────────────────

        /**
         * One continuous border on the quote's start side (across pages too),
         * whatever the quote contains; paragraphs of either direction inside.
         */
        _quote(bq, frame, ctx) {
            const b = this._b, T = b.T;
            const dir = this._dirOf(bq).dir;
            const depth = (ctx.quoteDepth || 0) + 1;
            const indent = depth === 1 ? toPt(T.quoteIndent) : 0;
            const pad = toPt(T.quotePadding);
            const bw = toPt(T.quoteBorderWidth);
            const inner = dir === 'rtl'
                ? { left: frame.left, right: frame.right - indent - bw - pad }
                : { left: frame.left + indent + bw + pad, right: frame.right };
            const x = dir === 'rtl' ? frame.right - indent - bw / 2 : frame.left + indent + bw / 2;

            this._space(b.spacing.before);
            // Widow/orphan control, as for headings and tables: the border starts only
            // where the quote's first TWO lines fit too — its first block's space
            // before them included (that space used to push the text alone onto the
            // next page, leaving an empty border behind).
            const line = b.sizes.bidi * b.lineScale;
            this._ensure(2 + b.spacing.before + line * b.lh * 2);
            const deco = { x: x, width: bw, color: rgb(T.quoteBorderColor), startY: b.y };
            // a filled quote: from its bar to the end of the frame, laid under the text (_underlay)
            if (fillRgb(T.quoteBg)) {
                deco.fill = fillRgb(T.quoteBg);
                deco.fillX = dir === 'rtl' ? [frame.left, x - bw / 2] : [x + bw / 2, frame.right];
                this._markUnderlay(deco);
            }
            b.decos.push(deco);
            b.y += 2;
            this._renderBlocks(bq, inner, Object.assign({}, ctx, { quote: true, quoteDepth: depth, tight: false }));
            // last paragraph's space-after stays inside the border only partly
            b.y = Math.max(deco.startY, b.y - b.spacing.after + 2);
            b.decos.splice(b.decos.indexOf(deco), 1);
            this._closeDecoOne(deco, b.y);
            b.y += b.spacing.after;
        }

        /** Where a filled box's fill will go: the current end of this page's content stream. */
        _markUnderlay(d) {
            const doc = this._b.doc, pg = doc.internal.getCurrentPageInfo().pageNumber;
            d.mark = { page: pg, at: doc.internal.pages[pg].length };
        }

        /**
         * A fill drawn now but placed UNDER what was drawn since _markUnderlay: its
         * operators move to the marked place in the page stream, inside q … Q so
         * the color they set does not leak into the content after them.
         */
        _underlay(d, y) {
            if (!d.fill || !d.mark || y - d.startY < 0.5) return;
            const doc = this._b.doc, pages = doc.internal.pages;
            const cur = doc.internal.getCurrentPageInfo().pageNumber;
            if (cur !== d.mark.page) return;
            const from = pages[cur].length;
            doc.setFillColor(d.fill[0], d.fill[1], d.fill[2]);
            doc.rect(d.fillX[0], d.startY, d.fillX[1] - d.fillX[0], y - d.startY, 'F');
            const ops = pages[cur].splice(from);
            pages[cur].splice.apply(pages[cur], [d.mark.at, 0, 'q'].concat(ops, ['Q']));
        }

        _closeDecoOne(d, y) {
            const doc = this._b.doc;
            this._underlay(d, y);
            if (y - d.startY < 0.5) return;
            doc.setDrawColor(d.color[0], d.color[1], d.color[2]);
            doc.setLineWidth(d.width);
            doc.line(d.x, d.startY, d.x, y);
        }

        // ── Code blocks ────────────────────────────────────────────────────

        /** Box width: 98% centered in the body, full frame elsewhere. */
        _boxFrame(frame) {
            if (!frame.body) return { left: frame.left, right: frame.right };
            const inset = (frame.right - frame.left) * 0.01;
            return { left: frame.left + inset, right: frame.right - inset };
        }

        _code(pre, frame, ctx) {
            const b = this._b, T = b.T, doc = b.doc, self = this;
            const box = this._boxFrame(frame);
            const padX = 4.5, padY = 4;
            const border = parseBorder(T.codeBlockBorder);
            const bg = fillRgb(T.codeBlockBg);

            // hljs-colored pieces, split into lines
            const codeEl = pre.querySelector('code') || pre;
            const lines = [[]];
            (function walk(n, st) {
                if (n.nodeType === 3) {
                    n.nodeValue.split('\n').forEach(function (part, i) {
                        if (i > 0) lines.push([]);
                        if (part) lines[lines.length - 1].push({ text: part, st: st });
                    });
                    return;
                }
                if (n.nodeType !== 1) return;
                if (n.tagName === 'BR') { lines.push([]); return; }
                let ns = st;
                String(n.getAttribute('class') || '').split(/\s+/).forEach(function (c) {
                    if (b.hljs[c]) ns = Object.assign({}, ns, b.hljs[c]);
                });
                for (let c = n.firstChild; c; c = c.nextSibling) walk(c, ns);
            })(codeEl, {});
            while (lines.length > 1 && !lines[lines.length - 1].length) lines.pop();

            // fenced blocks written inside the code: a frame each (text stays raw)
            const inset = 6;                                   // per nesting level
            const depth = new Array(lines.length).fill(0), frames = [];
            if ((b.cfg.codeBlock || {}).nestedFrames !== false) {
                (function walkSeg(items, d) {
                    items.forEach(function (sg) {
                        if (!sg.nested) return;
                        frames.push({ from: sg.from, to: sg.to, depth: d + 1 });
                        for (let k = sg.from; k <= sg.to; k++) depth[k] = Math.max(depth[k], d + 1);
                        walkSeg(sg.items, d + 1);
                    });
                })(BidiCore.codeSegments(lines.map(function (sg) {
                    return sg.map(function (x) { return x.text; }).join('');
                }).join('\n')), 0);
            }

            // lay out: each source line may wrap
            const width = box.right - box.left - 2 * padX;
            const laid = [];
            lines.forEach(function (segs, src) {
                // direction over the WHOLE line (hljs splits it into segments):
                // base LTR, RTL runs by the UBA rule for code
                const spans = codeSpans(segs.map(function (s) { return s.text; }).join(''));
                const pieces = [];
                let off = 0;
                segs.forEach(function (s) {
                    const fmt = { code: true, color: s.st.color, bold: s.st.bold, italic: s.st.italic };
                    const s0 = off, s1 = off + s.text.length;
                    spans.forEach(function (sp) {
                        const a = Math.max(sp[0], s0), e = Math.min(sp[1], s1);
                        if (e > a) pieces.push({ text: s.text.slice(a - s0, e - s0), fmt: fmt, rtl: sp[2], lvl: sp[2] ? 1 : 0 });
                    });
                    off = s1;
                });
                const atoms = self._atoms(pieces, true);
                const wd = width - 2 * depth[src] * inset;
                const ls = atoms.length ? self._breakLines(atoms, wd, true) : [{ atoms: [], w: 0, br: true }];
                ls.forEach(function (l) { l.pre = true; l.src = src; l.depth = depth[src]; laid.push(l); });
            });
            const lineH = b.sizes.code * b.lineScale * b.lhTight;

            const opt = b.cfg.codeBlock || {};
            const lang = BidiCore.codeLanguage(pre);
            const label = opt.showLanguage === false ? '' : BidiCore.codeLabel(pre, opt.fallbackLabel);
            const labelSize = toPt(T.codeHeaderFontSize || '8pt');
            const labelH = label ? labelSize * b.lineScale + 2 : 0;

            // room around nested frames: a gap above a frame's first line and
            // below its last (per frame), so the frame clears the glyphs
            const FG = 2.5;
            laid.forEach(function (l, k) {
                const firstOfSrc = k === 0 || laid[k - 1].src !== l.src;
                const lastOfSrc = k === laid.length - 1 || laid[k + 1].src !== l.src;
                l.padTop = 0; l.padBot = 0;
                frames.forEach(function (fr) {
                    if (firstOfSrc && fr.from === l.src) l.padTop += FG;
                    if (lastOfSrc && fr.to === l.src) l.padBot += FG;
                });
                l.h = lineH + l.padTop + l.padBot;
            });

            this._space(6);
            // keep the language bar with at least two code lines
            this._ensure(Math.min(labelH + padY * 2 + laid.slice(0, 2).reduce(function (s2, l) { return s2 + l.h; }, 0), b.bottom - b.top));
            let i = 0, first = true;
            while (i < laid.length) {
                const head = first ? labelH : 0;
                this._ensure(head + padY * 2 + laid[i].h);
                const room = b.bottom - b.y - head - padY * 2;
                let n = 0, used = 0;
                while (i + n < laid.length && (n === 0 || used + laid[i + n].h <= room + 0.01)) { used += laid[i + n].h; n++; }
                const hBox = head + padY * 2 + used;
                // background + border
                if (bg) {
                    doc.setFillColor(bg[0], bg[1], bg[2]);
                    doc.rect(box.left, b.y, box.right - box.left, hBox, 'F');
                }
                const hb = head && fillRgb(T.codeHeaderBg || '#EDEDED');
                if (hb) {
                    doc.setFillColor(hb[0], hb[1], hb[2]);
                    doc.rect(box.left, b.y, box.right - box.left, head, 'F');
                }
                doc.setDrawColor(border.color[0], border.color[1], border.color[2]);
                doc.setLineWidth(border.width);
                doc.rect(box.left, b.y, box.right - box.left, hBox, 'S');
                if (head) {
                    doc.line(box.left, b.y + head, box.right, b.y + head);
                    const lf = { name: 'courier', style: 'normal', size: labelSize };
                    const fam = b.fams.code || (isLatin1(label) ? null : b.fams.bidi);
                    if (fam) { lf.name = fam.family; lf.style = this._styleName(fam, {}); }
                    this._setFont(lf);
                    const hc = rgb(T.codeHeaderColor || '#595959');
                    doc.setTextColor(hc[0], hc[1], hc[2]);
                    doc.text(label, box.left + padX, b.y + head / 2 + labelSize * 0.35);
                    doc.setTextColor(0, 0, 0);
                }
                let y = b.y + head + padY;
                const i0 = i;
                for (let k = 0; k < n; k++, i++) {
                    const l = laid[i];
                    const dx = l.depth * inset;
                    y += l.padTop;
                    l.top = y;
                    this._drawLine(l, box.left + padX + dx, box.right - padX - dx, y, lineH, 'ltr', 'left', true, null);
                    y += lineH + l.padBot;
                }
                // nested-fence frames on this page's part of the block
                frames.forEach(function (fr) {
                    let top = -1, bot = -1;
                    for (let k = i0; k < i; k++) {
                        if (laid[k].src < fr.from || laid[k].src > fr.to) continue;
                        if (top < 0) top = laid[k].top - (laid[k].src === fr.from ? FG * 0.7 : 0);
                        bot = laid[k].top + lineH + (laid[k].src === fr.to ? FG * 0.7 : 0);
                    }
                    if (top < 0) return;
                    const off = fr.depth * inset - inset * 0.55;
                    doc.setDrawColor(border.color[0], border.color[1], border.color[2]);
                    doc.setLineWidth(Math.max(0.4, border.width * 0.75));
                    doc.rect(box.left + padX + off, top, box.right - box.left - 2 * (padX + off), bot - top, 'S');
                });
                b.y += hBox;
                first = false;
                if (i < laid.length) this._newPage();
            }
            b.y += 6;
        }

        // ── Tables ─────────────────────────────────────────────────────────

        /**
         * Tables: automatic column widths (min/max content), header rows
         * repeated on every page, per-cell direction and alignment, RTL column
         * order for RTL tables. colspan and rowspan are honored: cells take the
         * columns of BuilderBase._tableStyleGrid (the grid the lines come from),
         * and rows joined by a rowspan stay on one page when they fit (rowspan="0":
         * to the end of its section, BidiCore.rowSpanOf). A row (or rowspan group)
         * taller than a page is split across pages, each cell at its own last line
         * that fits; only a single line taller than a page (a huge image) overflows,
         * with a console warning.
         */
        _table(table, frame, ctx) {
            const L = this._tableLayout(table, frame);
            if (L) this._drawTable(L);
        }

        /**
         * A designed cell's lines, a block at a time (3.8.0): each block (a p, a heading, …) with its own planned
         * direction (the planner plans a cell's lines one by one), its own alignment over the cell's, and its text style
         * (color, size, weight, style) over the cell's; inline content between blocks in the cell's direction.
         * @returns {Array<{ atoms, dir, align }>}
         */
        _designedGroups(td, dir, css) {
            const self = this, doc = td.ownerDocument;
            const base = {};
            if (css.bold) base.bold = true;
            if (css.italic) base.italic = true;
            if (css.size) base.size = css.size;
            if (css.color && BuilderBase.colorHex(css.color)) base.color = '#' + BuilderBase.colorHex(css.color);
            const groups = [];
            let loose = null;
            const add = function (el, d, align, fmt) {
                const atoms = self._atoms(self._pieces(el, d, fmt));
                if (atoms.some(function (a) { return a.t !== 'br' && a.t !== 's'; })) groups.push({ atoms: atoms, dir: d, align: align });
            };
            const flush = function () { if (loose) add(loose, dir, css.align || null, base); loose = null; };
            Array.from(td.childNodes).forEach(function (n) {
                if (n.nodeType === 1 && BLOCK_TAGS.test(n.tagName)) {
                    flush();
                    const own = n.getAttribute('style') ? BidiCore.cssStyleOf(n) : {};
                    const fmt = Object.assign({}, base);
                    if (/^H[1-6]$/.test(n.tagName)) fmt.bold = true;
                    if (own.bold !== undefined) { if (own.bold) fmt.bold = true; else delete fmt.bold; }
                    if (own.italic) fmt.italic = true;
                    if (own.size > 0) fmt.size = own.size;
                    if (own.color && BuilderBase.colorHex(own.color)) fmt.color = '#' + BuilderBase.colorHex(own.color);
                    add(n, self._dirOf(n).dir, own.align || css.align || null, fmt);
                    return;
                }
                if (n.nodeType === 3 && !/\S/.test(n.nodeValue) && !loose) return;
                if (!loose) loose = doc.createElement('span');
                loose.appendChild(n.cloneNode(true));
            });
            flush();
            return groups;
        }

        /** Measure a table: cells, column widths, row heights (no drawing). */
        _tableLayout(table, frame) {
            const b = this._b, T = b.T, self = this;
            if (table._pdfLayout) return table._pdfLayout;           // measured once per build
            const rows = Array.from(table.rows);
            if (!rows.length) return null;
            const full = frame.right - frame.left;
            const padX = 5.4, padY = 2;
            // the table style (BuilderBase._tableStyleGrid): lines per cell, fill / weight / color per row
            const style = this._tableStyleGrid(table);
            const border = { width: style.width, color: rgb(style.color) };
            const rtlTable = b.docIsRTL && !b.plan.ltrTables.has(table);

            // prepare cells
            const grid = rows.map(function (tr, ri) {
                const rs = style.rows[ri];
                const cells = Array.from(tr.cells);
                const head = rs.kind === 'header';              // table style: a header-only table has none
                let col = 0;
                return {
                    i: ri,
                    head: head, headerLike: head,
                    fill: fillRgb(rs.background), color: rs.color,
                    cells: cells.map(function (td) {
                        const span = td.colSpan || 1;
                        const dir = self._dirOf(td).dir;
                        trimEdges(td);
                        const isHead = head && style.headerCenter;      // centered unless its column says otherwise
                        // a designed cell (3.8.0): its own styles, its lines laid out one block at a time
                        const css = style.designed ? style.css.get(td) : null;
                        const groups = css ? self._designedGroups(td, dir, css) : null;
                        const atoms = groups ? [].concat.apply([], groups.map(function (gr, k) { return k ? [{ t: 'br' }].concat(gr.atoms) : gr.atoms; }))
                            : self._atoms(self._pieces(td, dir, rs.bold ? { bold: true } : {}));
                        const pad = css && css.padding ? {
                            t: css.padding.top !== null ? css.padding.top : padY, b: css.padding.bottom !== null ? css.padding.bottom : padY,
                            l: css.padding.left !== null ? css.padding.left : padX, r: css.padding.right !== null ? css.padding.right : padX
                        } : { t: padY, b: padY, l: padX, r: padX };
                        let maxW = 0, cur = 0, minW = 0;
                        atoms.forEach(function (a) {
                            if (a.t === 'br') { maxW = Math.max(maxW, cur); cur = 0; return; }
                            cur += a.w;
                            if (a.t === 'w') minW = Math.max(minW, a.w);
                        });
                        maxW = Math.max(maxW, cur);
                        const align = css ? (css.align || '') : (td.getAttribute('align') ||
                            (/text-align\s*:\s*(\w+)/i.exec(td.getAttribute('style') || '') || [])[1] || '').toLowerCase();
                        const sides = style.cells.get(td);
                        // its column from the style grid (rowspans above push it along), so text sits
                        // between the lines drawn for it; its rows: rowspan, cut at the table's end
                        if (style.cols && style.cols.has(td)) col = style.cols.get(td);
                        const rspan = Math.max(1, Math.min(BidiCore.rowSpanOf(td), rows.length - ri));
                        const c = { el: td, col: col, span: span, row: ri, rspan: rspan, dir: dir, head: isHead, atoms: atoms,
                                    // physical lines: a right-to-left table starts at the right
                                    lines4: css ? self._designedSides(style, td, rtlTable) : { top: sides.top, bottom: sides.bottom,
                                              left: rtlTable ? sides.end : sides.start, right: rtlTable ? sides.start : sides.end },
                                    minW: minW + pad.l + pad.r, maxW: maxW + pad.l + pad.r, align: align,
                                    pad: pad, groups: groups, valign: css ? (css.valign || 'top') : 'middle', css: css };
                        col += span;
                        return c;
                    })
                };
            });
            const nCols = Math.max(1, grid.reduce(function (m, r) {
                return r.cells.reduce(function (s, c) { return Math.max(s, c.col + c.span); }, m);
            }, 0));

            // column widths: min/max content, scaled to the table width
            const minC = Array(nCols).fill(2 * padX + 6), maxC = Array(nCols).fill(2 * padX + 6);
            grid.forEach(function (r) {
                r.cells.forEach(function (c) {
                    for (let k = 0; k < c.span; k++) {
                        minC[c.col + k] = Math.max(minC[c.col + k], c.minW / c.span);
                        maxC[c.col + k] = Math.max(maxC[c.col + k], c.maxW / c.span);
                    }
                });
            });
            // table width: the setting ('98%' default / 'auto': the content's, up to 100%)
            const natural = maxC.reduce(function (s, x) { return s + x; }, 0);
            const tableW = BidiCore.resolveTableWidth(b.cfg.tableWidth, full, natural, b.cfg.tableMinWidth);
            // its side: the setting, or the start of its list item / quote (BuilderBase._tableSide)
            const side = this._tableSide(table, !!b.docIsRTL);
            const mid = (frame.left + frame.right) / 2;
            const box = side === 'left' ? { left: frame.left, right: frame.left + tableW }
                : side === 'right' ? { left: frame.right - tableW, right: frame.right }
                : { left: mid - tableW / 2, right: mid + tableW / 2 };
            let colW = BidiCore.distributeColumns(minC, maxC, tableW);   // shared with the other builders
            if (style.designed) {                                // its own widths (3.8.0): the table's and its cells'
                const dfit = this._designedFit(table, style, { fraction: tableW / full, shares: colW.map(function (w) { return w / tableW; }) }, full);
                const dW = full * dfit.fraction;
                colW = dfit.shares.map(function (x) { return x * dW; });
                if (side === 'left') box.right = box.left + dW;
                else if (side === 'right') box.left = box.right - dW;
                else { box.left = mid - dW / 2; box.right = mid + dW / 2; }
            }
            // physical x of each column (RTL tables: first column on the right)
            const colX = [];
            let acc = 0;
            for (let k = 0; k < nCols; k++) {
                colX.push(rtlTable ? box.right - acc - colW[k] : box.left + acc);
                acc += colW[k];
            }

            // lay out cells
            const lineTight = true;
            grid.forEach(function (r) {
                r.h = 0;
                r.cells.forEach(function (c) {
                    let w = 0;
                    for (let k = 0; k < c.span; k++) w += colW[c.col + k];
                    c.w = w;
                    c.x = rtlTable ? colX[c.col + c.span - 1] : colX[c.col];
                    if (c.groups) {                               // a designed cell: each block's lines with its own direction / side
                        c.lines = []; c.lineDir = []; c.lineAlign = [];
                        c.groups.forEach(function (gr) {
                            self._breakLines(gr.atoms, w - c.pad.l - c.pad.r).forEach(function (l) {
                                c.lines.push(l); c.lineDir.push(gr.dir); c.lineAlign.push(gr.align);
                            });
                        });
                    } else c.lines = self._breakLines(c.atoms, w - c.pad.l - c.pad.r);
                    c.hs = c.lines.map(function (l) { return self._lineHeight(l, lineTight); });
                    c.h = c.hs.reduce(function (s, h) { return s + h; }, 0) + c.pad.t + c.pad.b;
                    if (c.rspan === 1) r.h = Math.max(r.h, c.h);
                });
            });
            // a cell spanning rows: what its rows lack goes to the last of them (shorter spans first)
            const spanning = [];
            grid.forEach(function (r) { r.cells.forEach(function (c) { if (c.rspan > 1) spanning.push(c); }); });
            spanning.sort(function (a, z) { return a.rspan - z.rspan; }).forEach(function (c) {
                let sum = 0;
                for (let k = c.row; k < c.row + c.rspan; k++) sum += grid[k].h;
                if (c.h > sum) grid[c.row + c.rspan - 1].h += c.h - sum;
            });
            // rows' tops from the table's top; every cell's top / bottom on that scale
            let y = 0;
            grid.forEach(function (r) { r.top = y; y += r.h; });
            const height = y;
            grid.forEach(function (r) {
                r.cells.forEach(function (c) {
                    c.top = r.top;
                    c.bottom = c.row + c.rspan < grid.length ? grid[c.row + c.rspan].top : height;
                    c.boxH = 0;                                  // its rows' heights added (one row: exactly its height)
                    for (let k = c.row; k < c.row + c.rspan; k++) c.boxH += grid[k].h;
                    c.fill = c.css ? fillRgb(c.css.fill) : r.fill;
                    c.color = c.css ? (c.css.color && BuilderBase.colorHex(c.css.color) ? '#' + BuilderBase.colorHex(c.css.color) : null) : r.color;
                });
            });
            // units: rows joined by a rowspan (kept on one page when they fit; one row without rowspans)
            const units = [];
            for (let i = 0; i < grid.length;) {
                let end = i;
                for (let k = i; k <= end; k++) grid[k].cells.forEach(function (c) { end = Math.max(end, c.row + c.rspan - 1); });
                units.push({ from: i, to: end, top: grid[i].top, bottom: end + 1 < grid.length ? grid[end + 1].top : height,
                             h: grid.slice(i, end + 1).reduce(function (s, r) { return s + r.h; }, 0),
                             head: grid.slice(i, end + 1).every(function (r) { return r.head; }) });
                i = end + 1;
            }

            const headRows = grid.filter(function (r) { return r.head; });
            // first unit: header rows + first body row (or the first two rows), with the rows a rowspan joins to it
            const firstBody = grid.findIndex(function (r) { return !r.head; });
            const upTo = headRows.length ? (firstBody < 0 ? grid.length - 1 : firstBody) : Math.min(grid.length - 1, 1);
            const unitEnd = units.find(function (u) { return u.to >= upTo; }).to;
            const keep = grid.slice(0, unitEnd + 1).reduce(function (s, r) { return s + r.h; }, 0);
            table._pdfLayout = { grid: grid, units: units, headRows: headRows, keep: keep, border: border, padY: padY, padX: padX };
            return table._pdfLayout;
        }

        _drawTable(L) {
            const b = this._b, doc = b.doc, self = this;
            const grid = L.grid, border = L.border, padY = L.padY, eps = 0.01;
            // where a cell's lines start in its box: centered (the table style), or its own vertical-align (designed)
            const vOff = function (c, boxH) { return c.valign === 'top' ? 0 : c.valign === 'bottom' ? boxH - c.h : (boxH - c.h) / 2; };
            const cells = [];
            grid.forEach(function (r) { r.cells.forEach(function (c) { cells.push(c); }); });
            // a cell's text lines on the table's scale: centered in its box, or from its top in a split unit
            const linesOf = function (c, atTop) {
                let y = c.top + c.pad.t + (atTop ? 0 : vOff(c, c.bottom - c.top));
                return c.lines.map(function (l, i) { const o = { i: i, y0: y, y1: y + c.hs[i] }; y += c.hs[i]; return o; });
            };
            /**
             * Draw the part [s, e) of the table (its scale) at b.y and move b.y below it: fills first, then
             * text, then every line on top (a neighbor's fill never covers a line). padTop / padBot: room
             * where the part cuts through a row, so a split cell's text never touches the line closing it.
             */
            const drawPart = function (s, e, atTop, padTop, padBot, h, geo) {
                // h: the part's height when it is a whole unit (its rows' heights added, as they were measured);
                // geo: a split unit's geometry (split below) — its cells, their boxes and lines on the table's scale
                const y0 = b.y, map = function (y) { return y0 + padTop + (y - s); };
                const yEnd = h !== undefined ? y0 + h : map(e) + padBot;
                const top = function (c) { return geo ? geo.top.get(c) : c.top; };
                const bottom = function (c) { return geo ? geo.bottom.get(c) : c.bottom; };
                const parts = (geo ? geo.cells : cells).filter(function (c) { return bottom(c) > s + eps && top(c) < e - eps; }).map(function (c) {
                    const ct = top(c), cb = bottom(c), cutTop = ct < s - eps, cutBot = cb > e + eps;
                    if (geo) {
                        const ga = cutTop ? y0 : map(ct), gb = cutBot ? yEnd : map(cb);
                        return { c: c, cutTop: true, py0: ga, py1: gb, ph: gb - ga };
                    }
                    const py0 = cutTop ? y0 : ct === s ? y0 : map(ct);
                    const py1 = cutBot ? yEnd : cutTop ? map(cb) : py0 + c.boxH;
                    return { c: c, cutTop: cutTop, py0: py0, py1: py1, ph: cutTop || cutBot ? py1 - py0 : c.boxH };
                });
                parts.forEach(function (p) {
                    const f = p.c.fill;
                    if (!f) return;
                    doc.setFillColor(f[0], f[1], f[2]);
                    doc.rect(p.c.x, p.py0, p.c.w, p.ph, 'F');
                });
                parts.forEach(function (p) {
                    const c = p.c;
                    const align = c.align === 'left' || c.align === 'right' || c.align === 'center' ? c.align
                        : c.align === 'justify' ? 'justify' : (c.head ? 'center' : 'start');
                    // a whole cell: its lines from its top, as measured; a cut one: each line at its place in the table
                    let y = p.py0 + c.pad.t + (atTop ? 0 : vOff(c, c.boxH));
                    (geo ? geo.lines.get(c) : linesOf(c, atTop)).forEach(function (o) {
                        const at = p.cutTop ? map(o.y0) : y;
                        y += c.hs[o.i];
                        if (o.y0 < s - eps || (o.y1 > e + eps && !o.forced)) return;   // drawn with another part
                        const ld = c.lineDir ? c.lineDir[o.i] : c.dir, la = c.lineAlign ? c.lineAlign[o.i] || align : align;
                        const last = c.groups ? o.i === c.lines.length - 1 || c.lineAlign[o.i + 1] !== c.lineAlign[o.i] || c.lineDir[o.i + 1] !== ld : o.i === c.lines.length - 1;
                        self._drawLine(c.lines[o.i], c.x + c.pad.l, c.x + c.w - c.pad.r, at, c.hs[o.i], ld, la, last, c.color);
                    });
                });
                doc.setDrawColor(border.color[0], border.color[1], border.color[2]);
                doc.setLineWidth(border.width);
                doc.setLineCap('square');                        // lines meet at the corners without a notch
                parts.forEach(function (p) {
                    // a cut cell is closed at the page's end and opened again on the next page
                    const s4 = p.c.lines4, x0 = p.c.x, x1 = p.c.x + p.c.w, ya = p.py0, yb = p.py1;
                    // a designed cell's line: its own width, color and dash (3.8.0); the table style's: one for all
                    const pen = function (sd) {
                        const o = s4[sd];
                        if (o === true || !o || !p.c.css) return;
                        const c3 = rgb(o.color);
                        doc.setDrawColor(c3[0], c3[1], c3[2]);
                        doc.setLineWidth(o.width);
                        doc.setLineDashPattern(o.style === 'dashed' ? [3 * o.width + 1.5, 2 * o.width + 1] : o.style === 'dotted' ? [0.01, 2 * o.width + 0.8] : [], 0);
                        if (o.style === 'dotted') doc.setLineCap('round');
                    };
                    const reset = function () {
                        if (!p.c.css) return;
                        doc.setLineDashPattern([], 0);
                        doc.setLineCap('square');
                        doc.setDrawColor(border.color[0], border.color[1], border.color[2]);
                        doc.setLineWidth(border.width);
                    };
                    if (s4.top) { pen('top'); doc.line(x0, ya, x1, ya); reset(); }
                    if (s4.bottom) { pen('bottom'); doc.line(x0, yb, x1, yb); reset(); }
                    if (s4.left) { pen('left'); doc.line(x0, ya, x0, yb); reset(); }
                    if (s4.right) { pen('right'); doc.line(x1, ya, x1, yb); reset(); }
                });
                doc.setLineCap('butt');
                b.y = yEnd;
            };

            const page = b.bottom - b.top;
            const heads = L.units.filter(function (u) { return u.head; });
            const headH = heads.reduce(function (s, u) { return s + u.h; }, 0);
            const repeat = headH <= page / 2;                    // header rows taller than half a page are not repeated
            const drawHeads = function () { if (repeat) heads.forEach(function (u) { drawPart(u.top, u.bottom, false, 0, 0, u.h); }); };

            /**
             * A unit taller than a page's room, split across pages. Each page takes what fits; the break is a
             * row edge when one lies close above the page's end, else the page's end itself, and every cell
             * breaks at its own last line that fits: a line the break would cut moves to the next page (the
             * rest of its cell after it), and its row grows by as much. Cells are top-aligned. Only a line
             * taller than a whole page cannot move on: it is drawn where it starts and runs past the bottom.
             */
            const split = function (u) {
                const ucells = [];
                for (let k = u.from; k <= u.to; k++) grid[k].cells.forEach(function (c) { ucells.push(c); });
                const push = new Map(), forced = new Set();          // space added before a line; lines drawn though cut
                ucells.forEach(function (c) { push.set(c, c.lines.map(function () { return 0; })); });
                // the unit's geometry with the pushes so far (as _tableLayout measures it, the lines from the cells' tops)
                const measure = function () {
                    const rowH = {}, rowTop = {}, g = { cells: ucells, top: new Map(), bottom: new Map(), lines: new Map(), edges: [] };
                    const need = function (c) { return c.h + push.get(c).reduce(function (s, x) { return s + x; }, 0); };
                    for (let k = u.from; k <= u.to; k++) {
                        rowH[k] = grid[k].cells.reduce(function (m, c) { return c.rspan === 1 ? Math.max(m, need(c)) : m; }, 0);
                    }
                    ucells.filter(function (c) { return c.rspan > 1; }).sort(function (a, z) { return a.rspan - z.rspan; }).forEach(function (c) {
                        let sum = 0;
                        for (let k = c.row; k < c.row + c.rspan; k++) sum += rowH[k];
                        if (need(c) > sum) rowH[c.row + c.rspan - 1] += need(c) - sum;
                    });
                    let y = u.top;
                    for (let k = u.from; k <= u.to; k++) { rowTop[k] = y; g.edges.push(y); y += rowH[k]; }
                    g.end = y; g.edges.push(y);
                    ucells.forEach(function (c) {
                        const t = rowTop[c.row], last = c.row + c.rspan - 1, p = push.get(c);
                        g.top.set(c, t); g.bottom.set(c, rowTop[last] + rowH[last]);
                        let ly = t + padY;
                        g.lines.set(c, c.lines.map(function (l, i) {
                            ly += p[i];
                            const o = { c: c, i: i, y0: ly, y1: ly + c.hs[i], forced: forced.has(c.lines[i]) };
                            ly += c.hs[i];
                            return o;
                        }));
                    });
                    return g;
                };
                let s = u.top, fresh = b.y <= b.top + eps, g = measure();
                const isEdge = function (y) { return g.edges.some(function (x) { return Math.abs(x - y) <= eps; }); };
                while (s < g.end - eps) {
                    const padTop = isEdge(s) ? 0 : padY, room = b.bottom - b.y - padTop;
                    let e = g.end;
                    if (s + room < g.end - eps) {
                        e = s + room - padY;                         // the page's end (room for the closing padding)
                        // a row edge close above it (within three lines) is the neater break
                        const edge = g.edges.filter(function (x) { return x > s + eps && x <= s + room + eps; }).pop();
                        if (edge !== undefined && edge >= e - 48) e = edge;
                    }
                    const all = [];
                    g.lines.forEach(function (ls) { ls.forEach(function (o) { all.push(o); }); });
                    const fits = all.some(function (o) { return o.y0 >= s - eps && o.y1 <= e + eps; });
                    const cut = all.filter(function (o) { return o.y0 < e - eps && o.y1 > e + eps && !o.forced; });
                    if (!fresh && !fits && !isEdge(e)) { self._newPage(); drawHeads(); fresh = true; continue; }
                    // on a fresh page a line cut at its own start can go nowhere: drawn past the bottom (a huge image)
                    const tooTall = cut.filter(function (o) { return fresh && o.y0 <= s + padY + eps; });
                    if (tooTall.length) {
                        tooTall.forEach(function (o) { forced.add(o.c.lines[o.i]); o.forced = true; });
                        console.warn('PdfBuilder: a table cell holds a line taller than the page; it runs past the page bottom.');
                    }
                    drawPart(s, e, true, padTop, isEdge(e) ? 0 : padY, undefined, g);
                    // every other cut line starts the next page: its cell's rest moves down with it
                    cut.forEach(function (o) { if (!o.forced) push.get(o.c)[o.i] += e - o.y0; });
                    g = measure();
                    s = e;
                    if (s < g.end - eps) { self._newPage(); drawHeads(); fresh = true; }
                }
            };

            this._space(6);
            // never leave header rows (or a lone first row, with the rows a rowspan joins to them) at the bottom of
            // a page; when those are taller than a page they are split anyway: the header and a few lines suffice
            this._ensure(L.keep > page ? Math.min(page, headH + 60) : L.keep);
            L.units.forEach(function (u) {
                if (u.h > page - (u.head || !repeat ? 0 : headH) + eps) { split(u); return; }
                if (self._ensure(u.h) && !u.head) drawHeads();
                drawPart(u.top, u.bottom, false, 0, 0, u.h);
            });
            b.y += 6;
        }

        // =====================================================================
        // Header / Footer
        // =====================================================================

        _pagingLabels(labels) {
            return labels || this._config.pagingLabels || DEFAULT_PAGING_LABELS[this._b.hfDir];
        }

        /** One BiDi-aware line of text between x0 and x1 (no wrapping). */
        _drawString(textOrEl, o) {
            const b = this._b;
            const el = typeof textOrEl === 'string' ? this._textSpan(textOrEl) : textOrEl;
            const dir = o.dir || b.hfDir;
            let fmt = o.size ? { size: o.size } : {};
            let atoms = this._atoms(this._pieces(el, dir, fmt)).filter(function (a) { return a.t !== 'br'; });
            // shrink to fit: a header/footer cell never overflows into its neighbor
            const w = atoms.reduce(function (s, a) { return s + a.w; }, 0), avail = o.x1 - o.x0;
            if (w > avail && w > 0) {
                const base = o.size || b.sizes.bidi;
                fmt = { size: Math.max(5, base * avail / w * 0.98) };
                atoms = this._atoms(this._pieces(el, dir, fmt)).filter(function (a) { return a.t !== 'br'; });
            }
            const line = { atoms: atoms, br: true };
            const h = o.h || this._lineHeight(line, true);
            this._drawLine(line, o.x0, o.x1, o.y - h / 2, h, dir, o.align || 'center', true, o.color || null);
        }

        _drawHeadersFooters() {
            const b = this._b, doc = b.doc, self = this;
            const n = doc.getNumberOfPages();
            const T = b.T, cfg = this._config;
            const x0 = b.margin.left, x1 = b.pageW - b.margin.right;
            const headerY = toPt(T.headerMargin);
            const footerY = b.pageH - toPt(T.footerMargin);
            const rtl = b.hfDir === 'rtl';

            // the cover's pages (3.8.0): no header/footer; the body's pages numbered from 1, {pages} counting only them
            const cover = Math.min(b.coverPages || 0, n);
            for (let physical = cover + 1; physical <= n; physical++) {
                doc.setPage(physical);
                const p = physical - cover, pageCount = n - cover;
                if (this._headerFooterCallback) {
                    this._headerFooterCallback(doc, {
                        pageNumber: p, pageCount: pageCount,
                        direction: b.hfDir, isRTL: rtl, docDirection: b.docDir,
                        pagingLabels: this._pagingLabels(cfg.footer.pagingLabels),
                        page: { width: b.pageW, height: b.pageH, margin: b.margin },
                        drawText: function (text, o) { self._drawString(text, Object.assign({ x0: x0, x1: x1 }, o || {})); }
                    });
                    continue;
                }
                const h = cfg.header, f = cfg.footer;
                const rowH = b.sizes.bidi * b.lineScale + 4;
                if (h.mode === 'html') this._hfLayout('header', x0, x1, p, pageCount).draw(headerY);
                if (f.mode === 'html') { const lf = this._hfLayout('footer', x0, x1, p, pageCount); lf.draw(footerY - lf.h); }

                // ── header ──
                if (h.mode === 'simple' || h.mode === 'structured') {
                    const hRow = b.headerRow || rowH;
                    const midY = headerY + hRow / 2;
                    const bottom = parseBorder(cfg.borders.headerBottom);
                    if (h.mode === 'simple') {
                        this._drawString(h.text, { x0: x0, x1: x1, y: midY, align: 'center' });
                    } else {
                        const cols = this._hfColumns([['logo', h.logo], ['title', h.title], ['edition', h.edition]], cfg.headerColumns, x0, x1, rtl);
                        const div = parseBorder(cfg.borders.headerCellDivider);
                        cols.forEach(function (c) {
                            if (c.key === 'logo' && b.headerLogo) {
                                // logo image: its height, centered in the cell (narrowed if the cell is narrower)
                                const rec = b.headerLogo, lh = toPt(h.logoHeight || '1cm');
                                const sz = ImageCore.fit(lh * rec.width / rec.height, lh, c.x1 - c.x0 - 4, hRow - 2);
                                doc.addImage(rec.bytes, rec.ext === 'jpg' ? 'JPEG' : 'PNG', (c.x0 + c.x1 - sz.width) / 2, midY - sz.height / 2, sz.width, sz.height);
                                return;
                            }
                            self._drawString(c.text, { x0: c.x0 + 3, x1: c.x1 - 3, y: midY, align: 'center' });
                        });
                        this._vline(div, cols[1].x0, headerY, headerY + hRow);
                        this._vline(div, cols[1].x1, headerY, headerY + hRow);
                    }
                    this._hline(bottom, x0, x1, headerY + hRow);
                }

                // ── footer ──
                if (f.mode === 'simple' || f.mode === 'structured') {
                    const labels = this._pagingLabels(f.pagingLabels);
                    const paging = labels.page + ' ' + p + ' ' + labels.from + ' ' + pageCount;
                    const topY = footerY - rowH;
                    const midY = footerY - rowH / 2;
                    const topB = parseBorder(cfg.borders.footerTop);
                    this._hline(topB, x0, x1, topY);
                    if (f.mode === 'simple') {
                        this._drawString(paging, { x0: x0, x1: x1, y: midY, align: 'center' });
                    } else {
                        const cols = this._hfColumns([['author', ''], ['paging', paging]], cfg.footerColumns, x0, x1, rtl);
                        const author = document.createElement('span');
                        author.textContent = f.author;
                        if (f.link) {
                            author.appendChild(document.createTextNode(' | '));
                            const a = document.createElement('a');
                            a.setAttribute('href', f.link);
                            a.textContent = f.link.replace(/^https?:\/\//, '');
                            author.appendChild(a);
                        }
                        this._drawString(author, { x0: cols[0].x0 + 10, x1: cols[0].x1 - 10, y: midY, align: 'start' });
                        this._drawString(paging, { x0: cols[1].x0, x1: cols[1].x1, y: midY, align: 'center' });
                        // one divider, on the author cell's inner (end) side
                        this._vline(topB, rtl ? cols[0].x0 : cols[0].x1, topY, footerY);
                    }
                }
            }
        }

        /** Columns in header/footer order; RTL puts the first on the right. */
        /**
         * Custom header/footer from HTML (BidiCore.parseHeaderFooter model),
         * laid out for page p of n between x0 and x1:
         *   → { h, draw(top) }
         * Tables: column widths (%), colspan, per-side borders, background,
         * padding, vertical alignment; RTL tables run right to left. Each
         * paragraph is one line (shrunk to fit its cell, as the built-in
         * header); a paragraph holding only images draws them.
         */
        _hfLayout(which, x0, x1, p, n) {
            const self = this, b = this._b, doc = b.doc, cfg = this._config[which];
            b.hfModels = b.hfModels || {};
            const model = b.hfModels[which] || (b.hfModels[which] = BidiCore.parseHeaderFooter(cfg.html));
            const dir = b.hfDir, rtl = dir === 'rtl';
            const values = { page: p, pages: n, date: BidiCore.hfDate(dir, cfg.dateLocale),
                             title: cfg.title != null ? cfg.title : this._docTitle() };
            const color = function (c) { const hx = c && BuilderBase.colorHex(c); return hx ? rgb('#' + hx) : null; };
            const bline = function (bd) { return bd ? { width: bd.width, color: color(bd.color) || [0, 0, 0], none: false } : { none: true }; };

            // one paragraph → { h, draw(xa, xb, top) }; its direction (the planner's; no strong letter: its container's)
            // and its physical side (its own or its cell's alignment, else the header/footer's start side) —
            // BidiCore.hfLine, 3.8.0. cellText: the cell's whole text (null outside a cell)
            const para = function (pp, width, cellText) {
                const st = pp.style || {};
                let el = BidiCore.hfFields(pp.el, values);
                const line = BidiCore.hfLine(el.textContent, cellText === undefined ? null : cellText, st.align, dir);
                const imgs = el.querySelectorAll('img');
                if (imgs.length && !/\S/.test(el.textContent)) {
                    const list = [];
                    imgs.forEach(function (img) {
                        const rec = self._images ? self._images.get(img.getAttribute('src') || '') : null;
                        if (!rec) return;
                        const sz = ImageCore.displaySize(img, rec);
                        const f = ImageCore.fit(sz.width * 0.75, sz.height * 0.75, width, 0);
                        list.push({ rec: rec, w: f.width, h: f.height });
                    });
                    const h = list.reduce(function (m, x) { return Math.max(m, x.h); }, 0);
                    const tw = list.reduce(function (sm, x) { return sm + x.w; }, 0) + Math.max(0, list.length - 1) * 3;
                    return { h: h, draw: function (xa, xb, top) {
                        const a = st.align || (rtl ? 'right' : 'left');
                        let x = a === 'center' ? (xa + xb - tw) / 2 : a === 'right' ? xb - tw : xa;
                        (rtl && a !== 'center' ? list.slice().reverse() : list).forEach(function (im) {
                            doc.addImage(im.rec.bytes, im.rec.ext === 'jpg' ? 'JPEG' : 'PNG', x, top + (h - im.h) / 2, im.w, im.h);
                            x += im.w + 3;
                        });
                    } };
                }
                if (st.bold || st.italic) {                     // paragraph-level weight/style
                    const wrap = el.ownerDocument.createElement(st.bold ? 'b' : 'i');
                    while (el.firstChild) wrap.appendChild(el.firstChild);
                    if (st.bold && st.italic) { const i2 = el.ownerDocument.createElement('i'); i2.appendChild(wrap); el.appendChild(i2); }
                    else el.appendChild(wrap);
                }
                const size = st.size > 0 ? st.size : b.sizes.bidi;
                const h = size * b.lineScale;
                return { h: h, draw: function (xa, xb, top) {
                    self._drawString(el, { x0: xa, x1: xb, y: top + h / 2, h: h, size: st.size > 0 ? st.size : undefined, dir: line.dir,
                                           align: line.side === 'justify' ? (rtl ? 'right' : 'left') : line.side,
                                           color: st.color && BuilderBase.colorHex(st.color) ? '#' + BuilderBase.colorHex(st.color) : null });
                } };
            };

            const items = [];
            model.blocks.forEach(function (bl) {
                if (bl.type === 'para') {
                    const pr = para({ style: bl.style, el: bl.el }, x1 - x0);
                    items.push({ h: pr.h, draw: function (top) { pr.draw(x0, x1, top); } });
                    return;
                }
                const pct = BidiCore.hfColumnWidths(bl);
                const edges = [];                               // column x ranges, in reading order
                let acc = 0;
                pct.forEach(function (pc) {
                    const w = (x1 - x0) * pc / 100;
                    edges.push(rtl ? { a: x1 - acc - w, b: x1 - acc } : { a: x0 + acc, b: x0 + acc + w });
                    acc += w;
                });
                bl.rows.forEach(function (row) {
                    let col = 0;
                    const cells = row.cells.map(function (c) {
                        const span = edges.slice(col, col + c.colspan);
                        col += c.colspan;
                        const ca = Math.min.apply(null, span.map(function (e) { return e.a; }));
                        const cb = Math.max.apply(null, span.map(function (e) { return e.b; }));
                        const st = c.style, pd = st.padding || {};
                        const pv = function (v, dflt) { return isNaN(v) || v === undefined ? dflt : v; };
                        const pad = { top: pv(pd.top, 2), bottom: pv(pd.bottom, 2), left: pv(pd.left, 3), right: pv(pd.right, 3) };
                        const paras = c.paras.map(function (pp) {
                            return para({ style: Object.assign({}, { align: st.align }, pp.style), el: pp.el }, cb - ca - pad.left - pad.right,
                                c.paras.map(function (q) { return BidiCore.hfFields(q.el, values).textContent; }).join(' '));
                        });
                        const ch = paras.reduce(function (sm, x) { return sm + x.h; }, 0) + pad.top + pad.bottom;
                        return { a: ca, b: cb, st: st, pad: pad, paras: paras, h: ch };
                    });
                    const rh = cells.reduce(function (m, c) { return Math.max(m, c.h); }, 0);
                    items.push({ h: rh, draw: function (top) {
                        cells.forEach(function (c) {
                            const bg = color(c.st.bg);
                            if (bg) { doc.setFillColor(bg[0], bg[1], bg[2]); doc.rect(c.a, top, c.b - c.a, rh, 'F'); }
                        });
                        cells.forEach(function (c) {
                            const inner = c.h - c.pad.top - c.pad.bottom;
                            const va = c.st.valign;
                            let y = top + c.pad.top + (va === 'top' ? 0 : va === 'bottom' ? rh - c.h : (rh - c.h) / 2);
                            c.paras.forEach(function (pr) { pr.draw(c.a + c.pad.left, c.b - c.pad.right, y); y += pr.h; });
                            const bd = c.st.border;
                            self._hline(bline(bd.top), c.a, c.b, top);
                            self._hline(bline(bd.bottom), c.a, c.b, top + rh);
                            self._vline(bline(bd.left), c.a, top, top + rh);
                            self._vline(bline(bd.right), c.b, top, top + rh);
                            return inner;
                        });
                    } });
                });
            });
            const total = items.reduce(function (sm, it) { return sm + it.h; }, 0);
            return { h: total, draw: function (top) {
                let y = top;
                items.forEach(function (it) { it.draw(y); y += it.h; });
            } };
        }

        /** {title}: the option, else the content's first heading. */
        _docTitle() {
            const m = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(this._contentHtml || '');
            return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
        }

        _hfColumns(items, widths, x0, x1, rtl) {
            const total = x1 - x0;
            let acc = 0;
            return items.map(function (it) {
                const w = total * parseFloat(widths[it[0]]) / 100;
                const c = rtl ? { x0: x1 - acc - w, x1: x1 - acc } : { x0: x0 + acc, x1: x0 + acc + w };
                acc += w;
                c.text = it[1];
                c.key = it[0];
                return c;
            });
        }

        _hline(br, x0, x1, y) {
            if (br.none) return;
            const doc = this._b.doc;
            doc.setDrawColor(br.color[0], br.color[1], br.color[2]);
            doc.setLineWidth(br.width);
            doc.line(x0, y, x1, y);
        }

        _vline(br, x, y0, y1) {
            if (br.none) return;
            const doc = this._b.doc;
            doc.setDrawColor(br.color[0], br.color[1], br.color[2]);
            doc.setLineWidth(br.width);
            doc.line(x, y0, x, y1);
        }
    }


    /** Arabic-script shaping, exposed for tests/unit/shaping.test.js (not part of the builder API). */
    PdfBuilder._shaping = { shapeArabic: shapeArabic, joiningType: joiningType, forms: ARABIC_FORMS };

    // =========================================================================
    // Export (UMD)
    // =========================================================================
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { PdfBuilder, PdfBuilderError };
    } else if (typeof define === 'function' && define.amd) {
        define([], function () { return { PdfBuilder, PdfBuilderError }; });
    } else {
        global.PdfBuilder = PdfBuilder;
        global.PdfBuilderError = PdfBuilderError;
    }

})(typeof window !== 'undefined' ? window : this);

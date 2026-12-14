# Kelk library (`lib/`)

Markdown-rendered HTML to **.docx, .doc, .pdf, .html and .pptx slides**, and Word, HTML and PDF back to Markdown —
entirely in the browser, with correct direction for right-to-left languages (Persian, Arabic,
Hebrew, Urdu, Kurdish …), for their mix with left-to-right text, and for purely left-to-right
documents. No server, no build step; plain scripts that also load from `file://`.

This file is for developers. The Kelk page (`../index.html`) is one client of this library;
nothing here depends on it.

## Files and load order

```text
vendor           docx (for .docx) · jsPDF (for .pdf) · JSZip + PptxGenJS (for .pptx) · JSZip + SheetJS (for .xlsx) · PapaParse (for .csv import)
                 · mammoth + turndown (+ gfm) (for import) · pdf.js (for .pdf import)
pdf/fonts/       pdf-font-*.js            PDF fonts (window.PdfFonts)
core/            image-core.js            images: registered names, data URIs, URLs, SVG → PNG
                 math-core.js             LaTeX formulas: marked extension, MathJax 4 (local) → SVG / MathML, OMML ↔ TeX (see docs/LATEX.md)
                 bidi-core.js             every direction decision (document, blocks, runs), ToC, table widths
                 bidi-view.js             BidiCore's decisions applied to HTML in a browser (classes)
word/            word-html-template.js    styling defaults (createMsoTemplate.DEFAULTS)
core/            builder-base.js          the configuration surface shared by the builders
word/            word-html-builder.js     .doc  (MHTML, Microsoft Word only)
                 docx-builder.js          .docx (Office Open XML, docx.js)
pdf/             pdf-builder.js           .pdf  (own layout engine on jsPDF)
html/            html-builder.js          .html (standalone page, fonts and images embedded)
                 preview-builder.js       a live preview on HtmlBuilder's logic and stylesheet (after HtmlBuilder)
pptx/            pptx-builder.js          .pptx slides (PptxGenJS): a slide convention on GFM, its own layout model and preview (see docs/SLIDES.md)
                 smart-art.js             diagrams as PowerPoint's SmartArt; smart-art-parts.js, smart-art-defs.js: Office's definitions, smart-art-layouts.js: Kelk's, smart-art-tree.js: the presentation tree (optional)
xlsx/            xlsx-builder.js          .xlsx and CSV: each GFM table a sheet (SheetJS + its own styling step), and a preview
                 sheet-importer.js        .csv / .xlsx → Markdown: a heading and a table per sheet (PapaParse, SheetJS)
core/            markdown-importer.js     .docx / HTML / pasted rich text → Markdown
pdf-import/      pdf-importer.js          .pdf → Markdown (needs vendor/pdfjs/, after MarkdownImporter; see docs/PDFIMPORT.md)
                 *.js                     its parts, after it: thresholds, calibration, extract, lines, regions, ladder, letterstats, fontprint, fontprints, trust, order, blocks (PdfImporter.PARTS); pdf-import/README.md maps their functions
core/            font-embed.js            fonts embedded into a .docx or .pptx (on demand)
docs/            the conventions and how each part works: SLIDES.md, PDFIMPORT.md, DESIGNED.md, LATEX.md
```

Load them in that order with plain `<script>` tags. In Node the files `require` each other
(`module.exports`), but building a document needs a DOM.

## Quick start

```js
// the body: HTML from any Markdown renderer (marked, markdown-it …)
const html = marked.parse(markdown);

// .docx
const docx = await DocxBuilder.create()
    .configure({
        direction: 'auto',                                  // 'auto' | 'rtl' | 'ltr'
        page: { size: 'A4', orientation: 'portrait', margin: '20mm 15mm' },
        fonts: { bidi: 'Vazirmatn', latin: 'Calibri', code: 'Consolas' },  // the defaults (installed fonts)
        fontSizes: { bidi: 12, latin: 11.5, code: 10 },    // points
        header: { title: 'Report', edition: 'Draft' },
        footer: { author: 'Kelk', link: 'https://example.com' },
        toc: { levels: 2 },
        tableWidth: 'auto'
    })
    .addFromHtml(html)
    .toBlob();

// .pdf: the fonts are embedded, so they must be registered first
const pdf = await PdfBuilder.create()
    .registerFonts(window.PdfFonts)                         // pdf-font-*.js already loaded
    .configure({ fonts: { bidi: 'Vazirmatn', latin: 'Vazirmatn', code: 'Vazir Code Hack' } })
    .addFromHtml(html)
    .toBlob();

// .html: web fonts embedded as base64
const page = await HtmlBuilder.create()
    .registerWebFonts(window.KelkWebFonts)                  // { family: [{ weight, style, format, data }] }
    .configure({ fonts: { bidi: 'Vazirmatn', latin: 'Vazirmatn' } })
    .addFromHtml(html)
    .toHtml();                                              // or toBlob() / save('file.html')

// .doc
const doc = await WordHtmlBuilder.create().configure({ /* same keys */ }).addFromHtml(html).toBlob();
```

## One API for four builders (`BuilderBase`)

Every builder extends `BuilderBase`, so a call means the same thing — with the same validation —
in every output. `configure(options)` takes them all at once; an unknown key throws.

| `configure` key | setter | value |
|---|---|---|
| `direction` | `setDirection` | `'auto'` (first text block) · `'rtl'` · `'ltr'` |
| `page` | `setPage` | `{ size: 'A4'\|'A5'\|'A3'\|'Letter'\|'Legal'\|'17cm 24cm', orientation, margin, headerMargin, footerMargin }` |
| `fonts` | `setFonts` | `{ bidi, latin, code, latinFallback, codeFallback, bidiLanguage }` |
| `fontSizes` | `setFontSizes` | `{ bidi, latin, code }` — numbers are points |
| `header` | `setHeader` | `'text'` · `{ logo, logoHeight, title, edition }` · `{ html, title, dateLocale }` |
| `footer` | `setFooter` | `true` · `{ author, link, pagingLabels }` · `{ html, title, dateLocale }` |
| `headerFooterDirection` | `setHeaderFooterDirection` | `'auto'` (default) · `'rtl'` · `'ltr'` |
| `codeBlock` | `setCodeBlockOptions` | `{ showLanguage, fallbackLabel, nestedFrames, rtlFont: 'code'\|'document' }` |
| `toc` | `setToc` | `{ levels: 1–6, title }` · `null` |
| `tableWidth` | `setTableWidth` | `'auto'` (default: the content's width, up to 100%) · `'98%'` … |
| `tableMinWidth` | `setTableMinWidth` | with `'auto'`: the least width, `'50%'` (default) · `'20%'` … |
| `images` | `registerImage` | `{ name: File \| Blob \| ArrayBuffer \| dataURI \| URL }` |
| `imageOptions` | `setImageOptions` | `{ baseUrl, svgScale, timeout }` |
| `template` | `setTemplateOptions` | any `createMsoTemplate.DEFAULTS` key (colors, spacing, list indents …) — e.g. code `codeBlockBg`, `codeHeaderBg`, `codeHeaderColor`, `codeBlockBorder`; quotes `quoteBorderColor`, `quoteBorderWidth`, `quoteBg` (`''`: no fill), `quoteTextColor`; Word `boxGap` (`'6pt'`: the least air between a table, code or quote box and the list item or paragraph beside it) |
| `designedTables` | `setDesignedTables` | `true` (default): designed tables and page breaks ([`DESIGNED.md`](docs/DESIGNED.md)) · `false`: tables drawn like GFM tables, page breaks ignored |
| `coverSection` | `setCoverSection` | `true` (default): a cover has a section of its own, no header/footer, the body's pages numbered from 1 · `false`: a plain page break |
| `styles` | `setStyles` | builder-level overrides |
| `content` | `addFromHtml` | HTML string or element (copied, never modified) |

Custom header/footer HTML supports the fields `{page}`, `{pages}`, `{date}` and `{title}`, and
images by registered name (`<img src="logo">`). `setHeaderFooterCallback(fn)` gives full control
(each builder documents the callback's form).

Shared by all four: header/footer borders and columns (`BuilderBase.SHARED_DEFAULTS`), list
indents and spacing (template `listIndent`, `listIndentStep`, `listHanging`, `listItemSpaceAfter`),
column widths from the content (`BidiCore.tableColumnShares`), one body alignment for every
language (justify; a paragraph holding a long URL or path starts instead), and the table of
contents layout (after the opening H1: `<hr>`, contents, `<hr>`, an empty line).

GitHub's alerts (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`): `addFromHtml` gives the quote a bold
label in its own language, fa / ar / en, and marks it (`class="alert alert-warning"`, the label `alert-title`) —
`BuilderBase.alertLabels(html)`, the same for every builder and the preview; HtmlBuilder's stylesheet draws the kind's
colour and icon. HTML without an alert is untouched. `PptxBuilder` reads the marker itself (`OWN_ALERTS`: callouts).
A code block whose fence says `text` (or `txt`, `plaintext`) is labelled so (`BidiCore.codeLabel`), not with the
fallback label.

File properties: `configure({ meta: { title, author, subject, keywords, creator } })` (or `setMeta`) — PDF Info,
the .docx core properties, HTML `<meta name="author">`; the creator is `BuilderBase.creator`, or "Kelk " + `BuilderBase.version` (4.0.0 now, the library's version) unless set, the title the
header's or the first H1 when left out.

## The builders

- **`DocxBuilder`** — `toBlob()`, `build()` (the docx.js `Document`). Real Word styles (Heading,
  Quote, List Paragraph, TOC Heading, toc 1–6); RTL documents get an RTL section.
- **`WordHtmlBuilder`** — `toBlob()` (.doc as MHTML: HTML, images and the header/footer part in
  one multipart file), `toMhtml()`, `toHtml()`. Free-form header/footer HTML. Microsoft Word only.
- **`PdfBuilder`** — `toBlob()`, `toDataUri()`, `save()`, `build()` (the jsPDF document).
  Arabic-script shaping, diacritic placement, BiDi reordering, per-glyph font fallback, page
  numbers, a table of contents with page numbers and links (two layout passes), bookmarks.
- **`HtmlBuilder`** — `toHtml()`, `toBlob()`, `save()`. Directions by `BidiView`, template
  styling, embedded fonts and images, `@page` print setup with page numbers where supported.
- **`PptxBuilder`** (1.0) — `model()` (the laid-out deck), `toBlob()`, `toArrayBuffer()`, `toPptx()`
  (the PptxGenJS presentation); static `previewHtml(model)`, `markOverflow(el)`, `markdownToHtml(md)`.
  Each `#` / `##` is a slide; layouts (cards, steps, stats, timelines horizontal and vertical, agenda,
  columns), native diagrams (process, cycle, pyramid, funnel, hierarchy, matrix, venn) and native charts
  from tables; speaker notes from comments; icons; callouts. `configure({ slides: {…} })` adds the slide
  options to the shared ones. The convention and the API: **[`SLIDES.md`](docs/SLIDES.md)**.
- **`XlsxBuilder`** (1.0) — tables, not documents: it stands apart from `BuilderBase` (see [Excel](#excel-xlsxbuilder-and-sheetimporter)).

## Fonts

- **Word** and **PowerPoint** files only *name* their fonts: they must be installed on the reader's computer.
- **PDF** fonts are embedded. Each `pdf/fonts/pdf-font-*.js` adds one family to
  `window.PdfFonts` (Vazirmatn, Sahel, DejaVu Sans, DejaVu Sans Mono, Vazir Code Hack, Noto Emoji);
  `registerFonts(PdfFonts)` registers the loaded ones, and only the styles actually drawn are
  written into the PDF. You are not limited to these: any font — for text, emoji, code or any
  other role — can be prepared with `../tools/build/build-pdf-fonts.py` (subsetting,
  dehinting, oblique styles, mark anchors), **within the font owner's license**.
- **HTML** fonts are embedded as base64 `@font-face` rules from `registerWebFonts({ family: [...] })`;
  Kelk's page keeps them in `../assets/fonts/embed/*.js`. Any web font can be added the same way.

## Formulas: `MathCore`

> The whole story — every output, the importer, Word's undocumented HTML form of equations and
> the findings behind each decision — is in **[`LATEX.md`](docs/LATEX.md)**.

LaTeX math as AI models and scientists write it — `$…$`, `\(…\)` inline; `$$…$$`, and
`\[…\]` on its own lines, for display. `marked.use(MathCore.markedExtension())` turns each
formula into an empty placeholder carrying its TeX (`<span class="kelk-math" data-tex="…">`);
BidiCore treats it as one left-to-right atom (`isMathAtom`). The engine is a local copy of
MathJax 4 (`vendor/mathjax_4.1.3/`, loaded on the first formula, no CDN, works from `file://`):

```js
marked.use(MathCore.markedExtension());
const rec = await MathCore.render('\\frac{a}{b}', true);   // { svg, mathml, width, height, depth, error }
await MathCore.typeset(element, { mode: 'svg' });          // or 'mathml'
```

`HtmlBuilder` writes formulas as SVG or MathML (`setMath({ mode })`). MathML is written for what
browsers draw (MathML Core: letter styles as Unicode math letters, primes, column alignment);
a formula they cannot draw (`\cancel`, `\boxed`, tags, table rules, wide accents and braces,
extensible arrows, mhchem) is written as SVG. `tests/math-modes.html` shows both, side by side.

The Word and PDF builders draw each formula as an image (`BuilderBase._mathToImages` →
`MathCore.toImages`: SVG at the size it has on a page, next to the body text), inline formulas
on the baseline and display formulas centered; tagged equations span the text column. `.docx`
and `.doc` write each formula as **Word's own equation** (in `.doc` inside Word's conditional
comments, with the picture for other readers, as Word's "Save as Web Page" writes it) (OMML from `MathCore.toOmml` — editable in Word,
drawn in Cambria Math); with `setMath({ word: 'image' })`, and always for mhchem (`\ce`), it
stores the SVG itself (sharp at any zoom in Word 2016+) with a PNG fallback; `.pdf` draws the
SVG's paths with jsPDF's own path operators (vector, sharp at any zoom — `svgToPdf` in
PdfBuilder) and keeps each formula's TeX in the file — an `/ActualText` span and an XMP map
(`kelk:math`) that `PdfImporter` reads back as `$…$` / `$$…$$`, exactly (`setMath({ source: false })`
writes neither; `PDFIMPORT.md` §3); `.doc` uses the PNG ImageCore rasterizes (about 576 dpi). A formula with right-to-left `\text` carries
its font inside the image (`window.KelkWebFonts`, or `MathCore.configure({ fonts })`) and stays
PNG in `.docx` and `.pdf`. Inline, TeX sets nested fractions in script sizes (`\frac{\frac{a}{b}}{…}`
is small by design); `\dfrac` or `\displaystyle` gives full-size parts. Word lowers an inline picture twice as far as its run position says:
`BuilderBase.WORD_PICTURE_LOWER` (0.5) compensates. A TeX error is written as code.

`MarkdownImporter` keeps formulas: KaTeX (pasted from ChatGPT, Claude …), MathML with a TeX
annotation (Wikipedia), MathJax 4, Kelk's own HTML and formula pictures, and **Word's equations in
a .docx** (read from the zip before mammoth, `MathCore.ommlToTex`) come back as `$…$` / `$$…$$`.

## The preview: `PreviewBuilder`

`PreviewBuilder` is `HtmlBuilder` drawing into an element of an app page instead of a file: the
same directions, code frames, table widths and sides, formulas and document styles. `css(dir)` is
only the document's rules (no embedded fonts, page box or print rules); `decorate(root, { width,
fontSize, onCopy })` works in place and synchronously (code frames get copy buttons);
`typeset(root)` draws the formulas afterwards, in the export's mode (SVG or MathML). Take the HTML for the exports before `decorate`.

## Tables

Every builder sizes columns from the content (`BidiCore.tableColumnShares` — formulas and images
count as unbreakable words) and places tables the same way: `setTableWidth('auto' | 'NN%')` and
`setTableAlign('center' | 'text' | 'right' | 'left')`, where `text` is the document's own side. A
table in a list item or a quote stands at the start of that item or quote. In `.doc` the side is a
`<div align>` around the table (an `align` on the table is Word's "text wrapping: around").

`setTableStyle({ lines, fill, total, headerCenter, headerBold, headerColor, stripeColor, borderColor, borderWidth })` gives
every content table its lines, fills and bold — the same in all outputs. Two independent choices
and one switch:

| Option | Values |
|---|---|
| `lines` | `none`, `underline` (under the header), `horizontal`, `vertical`, `frame` (outer box), `grid` (default) |
| `fill` | `none`, `header`, `stripes` (even body rows), `header-stripes` (default) |
| `total` | `true`: the last row is bold, with a line above it |
| `headerCenter`, `headerBold` | the header row centered (a column's own alignment wins) and bold — both `true` by default |

Colors: `headerColor` (default: the template's `tableHeaderBg`, `#E4E9EF`), `stripeColor` (`#F5F7FA`),
`borderColor` (`#A9B5C4`); `borderWidth` in points (0.5). Every key is optional
(`BuilderBase.TABLE_STYLE_DEFAULTS`); an unknown key is an error. Text on a dark fill turns white.
A table whose only row is its header has no header: that row is styled as a body row.
`BuilderBase._tableStyleGrid(table)` resolves the style once per table — four kinds of row (header,
odd, even, last), a line between two rows drawn when either asks for it, start and end on the
table's own sides — and each builder only paints the result: inline cell styles in HTML and `.doc`,
cell borders and shading in `.docx` (direct formatting, no Word table style), lines and fills in
the PDF. A designed table (3.8.0) has no table style: the same grid carries each cell's own styles instead
(`_designGrid`, `_designedSides`, `_designedFit`).

### Designed tables, page breaks and the cover (3.8.0)

HTML in the content: a table with a `style` on itself or its cells keeps its own styles; a top-level block's
`break-before` / `break-after` starts a new page; a document that opens with a designed table and a page break has a
cover, with a section of its own in DOCX and DOC and no header/footer on its pages in the PDF. Every `style` keeps only
Kelk's CSS subset (`BidiCore.cssSubset`). Each builder runs `BidiCore.designHtml(root, { designedTables, coverSection })`
on its own input — HTML handed to a builder directly gets what the app gets. The convention, the subset, each output's
behavior and the cover prompt: **[`DESIGNED.md`](docs/DESIGNED.md)**.

A custom header/footer's lines (3.8.0, every output): each line's direction is the planner's, a line with no strong
letter keeps its cell's or the header/footer's; its side is its own alignment, else its cell's, else the
header/footer's start side (`BidiCore.hfLine`). The HTML export draws the custom header/footer as a table, like the
others, and leaves out the lines with `{page}` / `{pages}`.

```js
builder.setTableStyle({ lines: 'horizontal', fill: 'none', total: true });          // a report table
builder.setTableStyle({ lines: 'grid', fill: 'header-stripes', headerColor: '#1F3864' });
```

## Direction: `BidiCore` and `BidiView`

`BidiCore` makes every direction decision for all outputs: the document direction (the first
text block), the direction of each block (paragraph, heading, list item, quote, table cell) and
the counter-direction runs inside a block (greedy run, bracket and quote guard, glued digits
"4k", formulas "∑ (i=1 → n)", a number joining the Persian phrase after it in LTR text, end
punctuation). `BidiView` applies the same decisions to HTML in a browser as `bd-*` classes
(`apply`, `clear`, `css`, `toAttributes`). `../tools/labs/bidi-lab.html` shows every rule with test cases.

Tables: a table with any right-to-left letter keeps the document's direction (columns from the
right in a right-to-left document); a table without one is left-to-right as a whole. A cell
decides by its own letters, and a cell with no letter at all — digits of any script (`0-9`,
`٠-٩`, `۰-۹`), signs, symbols, an empty cell — takes its table's direction, so a column of
numbers lines up with its table in every case.

## Excel: `XlsxBuilder` and `SheetImporter`

```js
const b = XlsxBuilder.create()
    .configure({ fonts: { bidi: 'B Nazanin', latin: 'Calibri' }, fontSizes: { bidi: 12, latin: 11 },
                 excel: { sheets: 'each', zeros: true, stripes: true },     // XlsxBuilder.DEFAULTS: every option
                 meta: { title: 'Sales', author: 'Ann', creator: 'Kelk 2.6' } })   // the file's properties
    .addFromMarkdown(markdown);                  // marked (global, or { marked }) reads the tables: no DOM needed
b.sheets();                                      // [{ name, header, rows, cols }]
const xlsx = await b.toBlob();                   // SheetJS (global XLSX) + JSZip
const csvZip = await b.toCsvZip();               // one CSV per sheet; toCsvFiles() → [{ name, text }]
box.innerHTML = XlsxBuilder.previewHtml(b.plans(), { rows: 20 });   // + XlsxBuilder.previewCss(), once

const csv = SheetImporter.readCsv(bytes);        // { rows, encoding, separator } — PapaParse
const book = SheetImporter.readXlsx(bytes, { mergedRows: 'empty' });   // [{ name, rows, hidden }] — SheetJS
const md = SheetImporter.toMarkdown([{ name: 'Sales', rows: csv.rows }]);  // «## Sales» and a GFM table
```

Each table of the text is a sheet, named by the heading or the bold line above it (unique, at most 31 characters, as
Excel wants), or every table in one sheet (`excel.sheets: 'one'`, with title rows and gaps). SheetJS writes the
cells; then the polish step rewrites the workbook's XML, since SheetJS Community Edition writes no styles: fonts by
content (the `bidi` font for Persian, Arabic and Hebrew text, the `latin` font for the rest), alignment by content
(right, left, numbers centered), the header row's fill, borders and height, stripes as conditional formatting (sorting
keeps them), column widths from the content, a right-to-left view when any cell holds an RTL letter (`BidiCore.hasRtlLetter`, as a table's column order), a frozen header row, an
AutoFilter, a spacer column after the last one (its text cannot overflow), paper, margins, orientation, fit to width,
print titles. Values: digits become numbers, except leading zeros (`0012`, text), more than 15 digits (Excel keeps
15) and a leading `+`; `<br>` is a line break in the cell; a cell that is one link keeps its target.

**Fonts are named, never embedded: Excel cannot embed fonts.** Kelk's page gives XLSX its own pair for that reason
(B Nazanin, Calibri: on most Persian-language computers).

The way back reads CSV in UTF-8, UTF-16 or Windows-1256 (Persian Excel's «CSV (Comma delimited)»: no byte order
mark; a short file that is valid UTF-8 by chance is caught), the separator guessed among `,` `;` Tab `|`. A workbook
comes in with the values Excel shows (dates and formats as text), its merged cells by the rule below (`mergedRows`),
and Kelk's own spacer column dropped; formulas (their values come), styles and link targets do not. `toMarkdown`
escapes what would change a cell's meaning (`|` `*` `` ` `` `$` `~` `<` `&`, `_` at a word's edge), so the cells read
back the same.

## Import: `MarkdownImporter`

```js
const imp = MarkdownImporter.create({ nestedTables: 'extract', images: 'markdown' });
const { markdown } = imp.fromHtml(html);                 // HTML or Word HTML
const r = await imp.fromDocx(arrayBuffer);               // r.markdown, r.messages (mammoth)
const md = imp.fromDataTransfer(event.clipboardData);    // null when there is no HTML
```

A `.docx` read here and built again with `DocxBuilder` is a simple **clean-up of a Word document**: mammoth keeps
the meaning (headings by style, lists, tables, bold, italic, links, images; `fromDocx` turns Word's equations into
LaTeX first) and drops direct formatting, and the builder decides every block's direction and alignment itself and
writes one set of real Word styles. What Markdown does not hold — page layout, text boxes, the file's own header and
footer, comments, tracked changes — does not come back.

Pictures (3.9.1): by default `fromDocx` writes each picture as a data URI, as mammoth does. Give `onImage` to name
them instead — `async ({ bytes, contentType, alt, index }) → src`, called once a picture (the same bytes twice are
handed over once); a null answer or an error leaves that picture a data URI. Kelk's app stores each one and writes
its short name, as PDF import does for figures: a Word file with a few large pictures no longer makes a text of
megabytes. With `images: 'drop'` the pictures are never read. Word's `o:gfxdata` (a shape's copy for older Word, in
VML) is taken out of `document.xml` before mammoth reads it.

```js
const imp = MarkdownImporter.create({ images: 'markdown', onImage: async (img) => store(img.bytes, img.contentType) });
```

Merged cells: Markdown has no spans, so a table's grid is filled out — a cell merged over columns is written once,
the cells after it empty; a cell merged over rows is left to its first row (`mergedRows: 'empty'`, the default since
3.1) or repeated in each of its rows (`'repeat'`). Settings → Import → *Cells merged over rows*; the PDF importer reads
the same setting (`PdfImporter.create({ mergedRows })`).

## Import: `PdfImporter`

Any PDF with a text layer (Word, LibreOffice, browsers, LaTeX, Kelk …) → semantic HTML →
`MarkdownImporter`. Fully client-side and from `file://`: PDF.js comes as classic scripts
(`vendor/pdfjs/`, made by `tools/vendor/build-pdfjs.js`) and runs on the main thread, giving the thread back every 30 ms (the interface stays responsive); its image decoders
(JPEG 2000, JBIG2) are local scripts too, loaded when an image needs one.

The importer is a core and its parts, each a plain script that adds its stage's methods (or its data) to the class —
load them in this order (no build step; `PdfImporter.missingParts()` names any that did not load):

```html
<script src="lib/pdf-import/pdf-importer.js"></script>
<script src="lib/pdf-import/thresholds.js"></script> <!-- threshold registry, rule telemetry -->
<script src="lib/pdf-import/calibration.js"></script> <!-- the document's own measures -->
<script src="lib/pdf-import/extract.js"></script>   <!-- 1. glyphs, repairs, 2. fonts -->
<script src="lib/pdf-import/lines.js"></script>     <!-- 3. lines, 3.5 page furniture -->
<script src="lib/pdf-import/regions.js"></script>   <!-- 4. regions: tables, code boxes, figures -->
<script src="lib/pdf-import/ladder.js"></script>    <!-- 4.9 confidence, the fallback ladder -->
<script src="lib/pdf-import/letterstats.js"></script> <!-- data: letter pairs of our own text, by language -->
<script src="lib/pdf-import/cff.js"></script> <!-- the outlines of a CFF font program -->
<script src="lib/pdf-import/fontprint.js"></script> <!-- a glyph known by its outline's hash -->
<script src="lib/pdf-import/fontprints.js"></script> <!-- data: the fontprints of the fonts Kelk knows (478 KB) -->
<script src="lib/pdf-import/trust.js"></script>     <!-- the font arbiter, the judge, hidden text -->
<script src="lib/pdf-import/order.js"></script>     <!-- 4. reading order (XY-cut) -->
<script src="lib/pdf-import/blocks.js"></script>    <!-- 5. blocks, 6. HTML -->
```

```js
const r = await PdfImporter.create({ images: 'markdown' }).fromArrayBuffer(buffer);
r.markdown; r.notes;            // notes: 'noText' (a scan?), 'pageLimit', 'figureFailed', 'printNoLinks', 'ocrLayer', 'pageFailed',
                                //   'lostGlyphs', 'suspectSpaces', 'textInPictures' (pages in r.quality.flags),
                                //   'garbledText' (a font whose text is no language: its fonts and pages), 'hiddenText'
                                //   (text no reader sees), 'fontprintRead' (a font's characters read from its outlines),
                                //   'fontApprox' (a font Kelk does not know, read from its glyphs' shapes: approximate),
                                //   'doubtfulTable' (a table cell holding several amounts: its pages; the Markdown unchanged)
// (PdfImporter 1.8, 3.11.0: the note 'doubtfulTable'; r.report.notes' garbledText entry carries digits: true when only the
//  fonts' digits are in doubt — the report has words of their own for it)
r.failedPages;                  // pages that could not be read or laid out (the others were)
// options.signal: an AbortSignal — the import stops at the next page (or the next line OCR reads) with err.code 'aborted'
// options.asciiNumbers (true): ۰–۹ / ٠–٩ → 0–9, and inside a number ٬ ، → ',' · ٫ → '.' · ٪ → '%' (code untouched)
// options.persianLetters (true): in a Persian document, ي ك ى → ی ک ی (an Arabic document keeps its letters)
// options.hiddenText ('end'): text no reader sees — off the page, white on white, too small, invisible — in one quote
//   at the document's end; 'inPlace' between the blocks where it stood; 'drop' left out (reported in all three)
// options.unknownFonts ('approx'): a font Kelk does not know, which the file does not name, read approximately when the
//   reading reads as language ('fontApprox'): an Arabic-script font as a cipher first (3.5), else by the shapes of its
//   glyphs; 'report' leaves it as the file names it ('garbledText'). With options.ocr 'read', OCR's votes help a short
//   font, one read with doubt, or digits nothing counts; else the note 'fontOcr' names such fonts. 'toUnicodeDoubt': a
//   file names a glyph as two letters where its shape reads one of them (reported, never rewritten)
// options.loadShapes (null): async () that loads lib/pdf-import/shape.js and shapes.js (300 KB); by default script tags
//   beside trust.js (file:// too) or require under Node — only when a PDF has such a font
// options.loadDecipher (null): async () that loads lib/pdf-import/glyphfeat.js, featmodel.js, decipher.js and lm-fa.js
//   (about 640 KB, 560 KB of it lm-fa.js, shared with OCR); by default as loadShapes — only when a PDF has such a font
// options.ocr ('picture'): a page that is only a picture (a scan) — 'picture' keeps it, noted 'ocrNeeded'; 'read' reads
//   its Persian text with OCR (Tesseract, line by line: PDFIMPORT.md, OCR); options.ocrPages (null): the pages to read;
//   options.ocrCache (null): a Map kept for one file, page number → its OCR result — taken, not read again (3.6);
//   options.pageCache (null): a Map kept for one file, page number → a scanned page as read (its record and picture) —
//   not read again unless OCR reads it for the first time (3.7)
// options.loadOcr (null): async () that loads lib/pdf-import/ocr.js, lm-fa.js and vendor/tesseract/ (9 MB); by default
//   script tags beside ladder.js or require under Node — only when a page is read with OCR
// hooks.onStage(stage, done, total, args): also 'ocrLoad' and 'ocr' (args [page, line, lines]) when pages are read
r.report.ocr;                   // the pages read with OCR: [{ page, conf (the share of known words), lines, notes }] —
                                //   notes: 'noLines', 'lowConf', 'columns', 'turned', 'failed'
// (PdfImporter 1.6, 3.6: r.report.pages' mode 'scan' — a scanned page OCR has not read, its picture kept, conf null and
//  out of r.report.summary.conf's mean; summary.scan counts them. 'ocr' is a page OCR read, or tried)
// options.uiLang (''): the interface's language, for a note Kelk writes when the document's own cannot be told
r.info;                         // the file's own words, as written: { title, author, subject, keywords, creator, producer,
                                //   creatorTool, xmpProducer, history, created, modified, pdfVersion, pages, pageSize,
                                //   lang, tagged, outline, pageLabels, encrypted, fonts } (PDFIMPORT.md §2a)
r.profile;                      // who made it: { engine, app, version, os: { value, confidence, evidence, stated }, path,
                                //   postprocessors, tagged, outline, pageLabels, text: { invisible, type3 } } (PDFIMPORT.md §2a)
PdfImporter.provenance({ producer, creator, xmp, fonts });   // the same, as a pure function
r.profile.tagged;               // { marked, structTree, cover, sem, trust, roles, headings } — the structure tree, measured
r.structure;                    // its named elements: [{ role, level, page, list, row, col, text }] (null: untagged)
r.quality;                      // self-diagnosis per page: { pages: [{ page, lost, glued, covered, flags }], flags: { lostGlyphs | suspectSpaces | textInPictures: [pages] } }
r.features;                     // how it is drawn: { text, fonts, graphics, structure, pages, cells: ['spaces=gaps', …] } (PDFIMPORT.md §2c)
// a PDF that cannot be opened rejects with err.code 'password' (pass { password }), 'invalid' or 'open'
```

It reads glyph positions (not PDF.js's text content), rebuilds lines in visual order and turns
them into logical order with its own bidi pass (bracket pairs, numbers, code spans as LTR isolates);
shaped Arabic letters go back to plain letters, lost ZWNJs come back where the shapes, the glyph order or the
outlines show them; a ToUnicode is checked against the font's own cmap glyph by glyph, and — for a font Kelk knows
(`fontprints.js`: the common Persian fonts) — against the font's own outlines: a file that names a font's letters
wrong (a wrong ToUnicode, a print driver's renumbered codes) is read from the shapes. A font Kelk does not know, which
the file does not name, is read approximately from its glyphs' shapes against the fonts Kelk ships, when the reading
reads as language (`fontApprox`). Each font's text is then judged: a font whose text is no language is reported
(`garbledText`), not rewritten. Text no reader sees comes back in a
marked block (`hiddenText`).
Then: running headers/footers dropped, headings by size, paragraphs by spacing, lists by markers
(bullets drawn or typed, numbers — also set off by a tab — task boxes; line breaks kept where a line ends short), tables from ruled grids and from borderless rows
(common gutters; header rules and zebra shading count as the table's), code from monospace frames,
quotes from shaded boxes, links from annotations, footnotes, forms and letter heads, formulas and drawings
cropped as images (`onImage` can register them) — but a formula PdfBuilder drew comes back as its LaTeX
(`$…$` / `$$…$$`) from the map it writes (`PDFIMPORT.md` §3). Columns are read by recursive XY-cut, including a short last column
and a paragraph that runs on into the next column. Glyphs with no Unicode (OpenType ligatures,
small capitals, Adobe PUA codes, Zapf Dingbats / Wingdings symbols) are repaired from their widths and the document's own letter
pairs; glyphs a producer covers with `/ActualText` (Chrome: list numbers, minus and dash signs of
variable fonts) take that text, read from the page's own content stream. Type3 fonts (Chrome writes
variable fonts such as Inter or Segoe UI Variable this way) are measured by their own FontMatrix, and their bold
read from each instance's wider letters.
Browser output in particular: bullets drawn as discs, checkboxes as rounded squares, quotes as a bare
side bar or a both-sides indent, `<hr>` as a band, strikethrough as a rule through the letters, a
`<thead>` repeated on each page, bare tables whose cells are only a few points apart (a gap with no
drawn space is a cell boundary), cell borders drawn cell by cell (they give the column boundaries).
Tables go on over pages (down: same columns or the header row repeated; over: the remaining columns
of a wide sheet, same rows), column alignment comes back as `|---:|`, and a hyphen at a line end is
kept or dropped by the document's own words, then by the producer (browsers and office suites do not
hyphenate by themselves). Producers that draw things their own way are handled by what they draw, not by
name: wkhtmltopdf's checkboxes (white squares with a stroked tick), LibreOffice's quote borders and shading
paragraph by paragraph, table rows set far apart and cells centred in their row, pandoc's header rules and
headings told by font family, Calc's touching cells, Quartz's spaces set back into a comma, jsPDF's accents
drawn after the next letter. A table cut by a page break comes back whole even when one part is too small
to show its columns (it is cut at the other part's gutters).

> The whole story — every stage, what each producer does, what a PDF itself has lost, and how to test a
> change — is in **[`PDFIMPORT.md`](docs/PDFIMPORT.md)**. Tests: `tests/pdf-lab/` (227 PDFs from our own
> generators and real producers, scored against their source, headless in seconds; style fuzzing, a
> metamorphic net and a gate — [`tests/pdf-lab/README.md`](../tests/pdf-lab/README.md)), `tests/builder-suite.html`
> (every Kelk test case: PDF from `PdfBuilder`, read back) and `tests/pdf-import-suite.html` (PDFs you pick,
> scored in the browser, offline).

## Known limitations

- **Table of contents in Word** (.doc, .docx): Word computes the page numbers — right-click the
  table → Update Field → Update entire table (a .docx offers the update when it opens).
- **.docx bullets** are Word's own library bullets (Symbol U+F0B7, Courier New o, Wingdings
  U+F0A7) and look exactly like them — not docx.js's default Unicode bullets • (U+2022),
  ○ (U+25CB) and ▪ (U+25AA) — but Word's Bullets menu still lists them under "Document Bullets",
  as for any list defined in the file itself.
- **.doc** (MHTML) opens in Microsoft Word only.
- **PDF:** no kerning (GPOS) and no marks on ligatures (MarkLigPos); internal `#anchor` links
  and `rowspan` are not drawn yet; images inside a line of text are left out.
- **PDF import:** a scan needs an OCR layer; turned text, borderless two-column tables and formulas from other
  programs are not read well yet; Persian PDFs whose fonts carry broken ToUnicode maps (wkhtmltopdf) lose letters
  (`PDFIMPORT.md` §9, `docs/BACKLOG.md`).
- **Excel:** fonts are named, not embedded (Excel cannot embed fonts); formulas, merged cells and styles are not
  written; an XLSX import brings values, not formulas, styles or link targets.
- **Slides:** no animations or transitions; equations are drawn by PowerPoint (their width may differ a little from the preview); fonts are named, not
  embedded (`SLIDES.md` §7).
- A DOM is required to build documents (browser, or a DOM implementation in Node).

## License

Code: see `../LICENSE`. Libraries and fonts keep their own licenses — see
`../THIRD-PARTY-NOTICES.md` and the license file next to each font.

# Designed tables, page breaks and the cover

Kelk 3.8.0. HTML written inside the Markdown — a table with a `style` on itself or its cells, a page break, a cover —
comes out the same in the preview and in every export. This file is the convention; the cover prompt
(Settings → Document → Markdown → «Copy the cover prompt», or «Download the cover prompt» as a .md file, `scripts/coverprompt.js`) says the same in a few lines, and its
text is the last section here, word for word. The API (`designedTables`, `coverSection`, `BidiCore.designHtml`) is in
[`README.md`](../README.md); what is left to do is in [`docs/BACKLOG.md`](../../docs/BACKLOG.md).

## The CSS subset

Every `style=""` in the document keeps only these properties, in the preview and in every output
(`BidiCore.cssSubset`; the custom header/footer uses the same list, the page breaks aside):

- `text-align`, `vertical-align`
- `color`, `background`, `background-color` (a color; a picture is never loaded)
- `font-size`, `font-weight`, `font-style`
- `padding`, `padding-top|right|bottom|left`
- `border`, `border-top|right|bottom|left` (width, `solid` / `dashed` / `dotted` / `double`, color)
- `width` (`%` or a length)
- `break-before`, `break-after`, `page-break-before`, `page-break-after` (`always`, `page`, `left`, `right`)

Everything else is dropped: `font-family` (fonts come only from Kelk's settings: Vazirmatn by default, the Latin font
Kelk's), `direction` (Kelk decides the direction of every line, as everywhere), `position`, `display`, and any value
with `url()`, `var()`, `expression()` and the like. Colors are best given as hex (`#1F3864`).

## Designed tables

A table with a `style` on itself or on one of its own cells is designed (`BidiCore.designHtml` gives it the class
`kelk-designed`). GFM tables never carry a style, so they are drawn as before.

- Its own styles win; the table style of Settings → Tables does not apply (no row fill, line or centered header).
- Widths: the table's own `width`, else the content's; each column from the first cell that gives it a width
  (a `colspan` split evenly), the rest shared alike.
- Each cell: its fill, its four lines, its padding, its text color, size, weight and style, its alignment and its
  vertical alignment (top unless it says otherwise). A `th` is bold unless it says otherwise. The table's own `border`
  draws the outer edges a cell says nothing about.
- `colspan` and `rowspan` are allowed.
- Lines: one `<p>` per line. A `<div>` inside a designed cell becomes a `<p>`. Each line's direction is decided on its
  own (an English line in a Persian cell is left to right); a line follows its cell's alignment unless it has its own.
  Persian and English go on separate lines; an English run inside a Persian line stays in order.
- Not supported in 3.8.0: styles on `<tr>` (and `thead` / `tbody`); a table nested in a designed table keeps its
  content and loses its styles.
- PPTX (3.9.0) draws a designed table as a native table: its spans, fills, four lines per cell, padding, widths, text
  color, size, weight and style, alignment and vertical alignment, one paragraph per line; never split across slides.
  The cover is left out of a deck, with a warning: the title slide is the deck's cover. XLSX reads only Markdown tables, so an
  HTML table stays out of a workbook.

## Page breaks

A page break is a `break-before` / `break-after` (or `page-break-*`) on a block at the top level of the document,
most simply:

```html
<div style="page-break-after:always"></div>
```

Inside a list, a quote or a table it is ignored. Two breaks in a row make one; none at the start or the end.

| Output | Page break |
|---|---|
| DOCX | a paragraph holding Word's page break (`w:br w:type="page"`) |
| DOC | Word's own `<br clear=all style='mso-special-character:line-break;page-break-before:always'>` |
| PDF | a new page |
| HTML | the style stays: printing breaks there |
| PPTX, XLSX | ignored |

## The cover

The cover (cover page) is the start of a document: one or more designed tables, then a page break before the rest.
Everything up to that first break is the cover (designed tables, and an empty block holding the break); it may run to
two pages. There is no marker of its own (`BidiCore.coverOf`). The rest of the document is GitHub Flavored Markdown
(GFM): the cover prompt asks for no styled HTML after the cover, while plain GFM uses such as `<br>` in a table cell
are fine (Kelk itself accepts a designed table anywhere). A slides deck has no cover page: its title slide is the
cover.

| Output | The cover |
|---|---|
| DOCX | a section of its own, with no header/footer; a next-page section break; the body's section has its own header/footer and numbers its pages from 1 (`w:pgNumType w:start="1"`); there `{page}` is PAGE and `{pages}` SECTIONPAGES |
| DOC | `WordSection1` (the cover, no header/footer), Word's section break, `WordSection2` (the header/footer, `mso-page-numbers:1`) |
| PDF | no header/footer on the cover's pages; the body's pages numbered from 1, `{pages}` counting only them |
| HTML | the cover in a `div.kelk-cover` before the header (3.15.0), `margin-bottom: 4rem` on screen and `break-after: page` in print |
| XLSX | the page break only |
| PPTX | left out, with a warning (the title slide is the deck's cover); page breaks mean nothing on slides |

A table of contents opens the body, after the cover, and its page numbers follow the restarted numbering.

The section break sits in a paragraph after the cover's last table, as small as Word allows (no spacing, an exact 1pt
line, a 1pt mark). A cover that fills its page completely may still push it to a new page: keep the cover within its
page, with a little room to spare.

## Settings and the library

| Settings → Document → Markdown | Library option | Default | Off |
|---|---|---|---|
| Accept HTML styling: designed tables and page breaks | `designedTables` (`setDesignedTables`) | on | tables are drawn like GFM tables and page breaks are ignored, in the preview and every export |
| Cover: a section of its own, no header/footer, page numbers from after the cover | `coverSection` (`setCoverSection`) | on | the cover's break is a plain page break; the header/footer and the numbering run through the whole document |

The page's defaults are the library's. Each builder runs `BidiCore.designHtml` on its own input, so HTML handed to a
builder directly gets the same subset and options as the app's.

## The prompt

The text «Copy the cover prompt» copies (`scripts/coverprompt.js`), word for word:

```text
Kelk (https://github.com/mohsen-1984/kelk) is a free tool that runs in the browser, on the user's device, turning Markdown into Word, PDF and PowerPoint; no need to visit it.
Add a cover page to this document, in Markdown for Kelk (it converts Markdown to Word, PDF and HTML).

Put the cover at the very start: one or more HTML tables with inline style="" on the table and its cells.
Right after the cover, this line on its own:
<div style="page-break-after:always"></div>
Then the rest of the document in GitHub Flavored Markdown (GFM). After the cover, no styled HTML; plain GFM uses such as <br> in a table cell are fine.

Allowed CSS: text-align, vertical-align, color, background-color, font-size, font-weight, font-style,
padding, border, border-top, border-right, border-bottom, border-left, width.
Ignored: font-family (fonts come from Kelk's settings), direction (Kelk decides it), position, url(),
styles on <tr>, and styles of a table nested in another table.

Rules:
- One <p> per line in a cell. Persian and English go on separate lines.
- colspan and rowspan are allowed.
- Widths in %, colors as hex (#1F3864).
- Pictures as <img src="..." width="96"> with a width.
- Keep the cover within one page (two at most).
```

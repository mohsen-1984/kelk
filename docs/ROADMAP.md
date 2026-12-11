# Roadmap

The releases planned, in order: what each holds and the decisions already taken for it. A release's number is set
when its session starts (`docs/RELEASING.md`, *Versions*). What is not placed yet is in [`BACKLOG.md`](BACKLOG.md);
the decisions taken are in [`decisions/`](decisions/). References such as «Left from 3.11.0» or «High» name sections
of the backlog.

## 3.14.0 — PowerPoint (next)

Decks a person can edit by hand: PowerPoint's own SmartArt wherever the content allows, chosen from the content. The
owner's decisions (2026-12-11) follow; the SmartArt architecture is record [0015](decisions/0015-smartart-definitions.md),
and each pull request adds its rules to [`product-rules.md`](decisions/product-rules.md) (3.14.0) and to
`lib/docs/SLIDES.md`.

**Text**

- **Line spacing never below 1.0** in a .pptx. The multiple is taken against the single line of the paragraph's tallest
  font (a generated table of the fonts Kelk ships: `USE_TYPO_METRICS` → the typo line, else the Windows line; Vazirmatn
  1.563 em, Vazir Code Hack 1.2, DejaVu Sans Mono 1.164; a font not in the table: 1.6 for complex scripts, 1.35 for
  Latin and code), never below 1.0, and the boxes are measured with the line actually drawn, so nothing overflows
  (long code slides shrink or split). Test: no `a:lnSpc` below 100%.
- **The default bullet** is the hollow square, Wingdings «q» (Office's own, on Windows and macOS), and the second level
  the small filled square, Wingdings «§», in the library's and the page's defaults together. Whether LibreOffice shows
  «q» is checked; a viewer that shows a plain letter is named as a known limit in the release notes.
- **Plain bullets stay text, in real body placeholders** (outline view, Reset Slide, a change of layout); autofit off.

**SmartArt**

- **At most 30 layouts** in all, today's included, chosen from `tools/smartart/CATALOG.md`; a layout in several
  categories counts once; no definition over 50 KB. A build script copies each definition unchanged from those decks
  into `lib/pptx/smart-art-parts.js`; Kelk's look-alikes and `smart-art-layouts.js` go. Text that would grow past the
  title's size is capped in the data (`custT`), not in the definition; a capped graphic keeps its size when items are
  added in PowerPoint (said in `lib/docs/SLIDES.md`).
- **The 30** (approved; the list stays open in PR 3 if a layout fails in PowerPoint or right to left): Basic Block List,
  Basic Chevron Process, Basic Cycle, Basic Pyramid, Pyramid List, Organization Chart, Name and Title Organization
  Chart, Small Dots Horizontal, Small Dots Vertical, Numbered Dots Horizontal, Numbered Dots Vertical, Basic Timeline,
  Vertical Bullet List, Vertical Block List, Horizontal Bullet List, Vertical Chevron List, Numbered Title List,
  Grouped List, Icon Circle Label List, Horizontal Picture List, Vertical Picture List, Inverted Pyramid, Horizontal
  Hierarchy, Hierarchy List, Basic Radial, Radial Venn, Basic Matrix, Titled Matrix, Basic Venn, Opposing Ideas.
- **One content pattern per layout**: L1 (items only), L2 (a label and one detail), L2+ (a label with sub-items), P (an
  icon or picture per item; Lucide icons as PNG pictures), T (a tree), C (a center and items), N (a fixed count: matrix 4,
  Venn 2 or 3, Opposing Ideas 2). Orientation belongs to the layout. The catalog gets the columns pattern, items
  allowed, orientation, form (the fallback), prompt line and status.
- **The presentation tree** (the points PowerPoint lays the shapes out by) is generated from each layout's definition,
  checked against PowerPoint's own in the reference decks.
- **Layout names**: the model may name a layout by its gallery name, `<!-- layout: Vertical Block List -->` (any case).
  The 13 form names stay, and a form name wins over a gallery name of the same name (the colliding names are marked in
  the catalog). With no name Kelk picks from the content, as today. An unknown name, or content that does not fit,
  falls back to the form with a slide-check note — never a broken deck. Kelk still decides SmartArt or shapes;
  Settings → Slides «Diagrams as SmartArt» (on by default) stays.
- **Timeline**: the four Dots layouts, Basic Timeline for many items. Process keeps Basic Chevron (no Closed Chevron).
  Stats stay shapes. Balance is Opposing Ideas (`balance1` is 128 KB); pros and cons stay a table in the prompt.
- **A SmartArt style** combo box in Settings → Slides: 4 or 5 curated presets, each one SmartArt Style and one color
  set, proposed from the owner's reference deck (Basic Block List with the five Best Match styles and the Primary
  Theme, Colorful and Accent 1 color sets); the owner picks the default; the library's default is the page's.
- **The preview** draws each pattern, reusing today's drawings.
- **Checked in PowerPoint**: the owner opens every changed package before the release (`lib/docs/SLIDES.md` §9). Each
  pull request's test decks, left to right and right to left, are a CI artifact (`slides-files`).

**Logo and charts**

- **The logo's backdrop**: the polarity plate below 3:1 contrast; a subtle scrim (about 20% gray, semi-transparent) that
  follows polarity too and is placed only where it measurably raises the contrast, between 3 and 4.5:1; never both on
  one logo. A green such as #2F8F34 on white (4.1:1) stays as it is: no backdrop raises it. A test deck of synthetic
  logos (thin, two-tone, light, dark) on light and dark themes.
- **The content slides' logo on each background's slide layout**; a slide keeps its own logo only with a custom color.
- **PptxGenJS's chart XML in the schema's order**, opened in PowerPoint on both PCs (3.9.1's lesson); an Accessibility
  Checker pass (the package's checks here, PowerPoint's Checker by the owner), reported in the release pull request.

**The PowerPoint prompt and the samples**

- **The prompt** (`kelk-powerpoint-prompt.md`) rebuilt as a whole for models from weak to strong; one file of at most
  10,000 characters, its skill front matter included (the count is the text the user copies): (a) the output contract —
  a .md file if the model can create files, otherwise only the Markdown, nothing around it; (b) the content patterns
  with their Markdown; (c) one line per layout, from the catalog's prompt line; (d) the mix and variety rules; (e) one
  short complete example deck from the slides sample; (f) a short self-check at the end. No rule cut or weakened.
  Copy and Download give the same text, with a short skill front matter (name, description) on top; the prompt says
  the deck's own front matter is separate. Kelk drops text before the deck and reports it (the report panel of text
  coming in). `lib/docs/SLIDES.md` says the same and links the catalog; the unit test checks both.
- **The slides samples** rewritten to follow the prompt, in fa, en and ar: the showcase of everything the slides can
  do, the new SmartArt included, with no slide-check warnings.

**Pull requests** (in this order; PR 4 may follow PR 1 at any point):

1. `feat/pptx-text` — these decisions; line spacing; the Wingdings bullets; body placeholders.
2. `feat/smartart-engine` — the build script, content patterns, the generated presentation tree, `custT`, picture
   fills, gallery names, the fallback and its note, the preview per pattern; today's decks unchanged.
3. `feat/smartart-layouts` — the 30 layouts, look-alikes replaced, the style setting, the test decks.
4. `feat/pptx-logo-charts` — the scrim, the logo on the layouts, the chart XML's order, the accessibility pass.
5. `feat/pptx-prompt-samples` — the prompt and the samples.
6. `chore/release-3.14.0` — the release: app 3.14.0, library 4.1.0.

## Then — tables, and what 3.12.0 left

**Next: tables, and what 3.12.0 left** (the owner, 2026-12-09: 3.12.0's tables pull request moved here; its number is the
owner's to set). The lab files marked «made» were made in the 3.12.0 session from the owner's samples, which a later session
does not have: work from them and from the facts written here.

- **Tables** (3.12.0's PR 7): «Left from 3.11.0» above, its three lab files first (an invoice's totals box after the
  signatures, text round two pictures, a decree's signature block: from the 3.11.0 session's files — ask the owner for them);
  the second reading's empty column; a negative number in a right-to-left table in the preview and each export. And, made,
  failing on purpose (`make-tables312-rtl.py`):
  - `word-table--grouped-head-fa` (48.6): Word 2016, the last header cell a group of two columns over a second header row,
    cells filled blue, the frame 2.2-pt pieces at each row line and corner, inner rules 0.5–1-pt pieces cell by cell. Kelk
    keeps one header line of the group («(سال)» of a two-line cell), and loses both outer columns. The real file lost its
    leftmost column and its last row (that row between a 0.5-pt rule and the 2.2-pt foot); the lab file keeps its last row:
    the row's loss is not reproduced yet;
  - `distiller-table--row-labels-fa` (52.0): Distiller, no column rules, a double rule under the header in pieces, white
    header cells; two-line row labels (bold name, unit under it, a raised footnote number) beside six columns of Persian
    numbers; numbered group headings across. Kelk loses the labels and runs the numbers together as quotes (the real
    report: `lostText` on 333 pages of 500).
- **Fonts left from 3.12.0:**
  1. a lam-alef drawn as two glyphs (made: `word-lamalef--lam-alef-split-fa`, 65.4). The real file: Word 2016, B Nazanin as
     a CID TrueType subset, the line written left to right; the lam form, then the final alef beside it (its origin the lam's
     origin plus the lam's advance), so ordered by x the alef comes first («پالک»). The forms agree with the wrong order:
     only the glyphs can tell — first find whether they are the font's lam-alef parts;
  2. a Symbol bullet still read «∑» in a real file, though `pdffactory--symbol-bullets-fa` reads right. The real font:
     `AIUXEM+Symbol`, TrueType, flags 6, no `/Encoding`, FirstChar 32, LastChar 255, no ToUnicode; tables `cmap` (only a
     (1,0) format-0 subtable: 183 → `bullet`), `post` 2.0, `name`, `glyf`, no OS/2; glyph order `.notdef`, `.notdef.1`,
     `bullet`. A variant of the lab file that keeps a name table (DejaVu's, or named «Symbol») reads right too: the cause
     is elsewhere — make the lab file match the real font first (the second `.notdef`, the widths from 32 to 255);
  3. wkhtmltopdf's ZWNJs and a blank glyph of no advance read as a ZWNJ («Left from 3.1»; `wk-rtl--*`);
  4. a drawn ZWNJ before ی after a letter that never joins forward, with no ZWNJ of the shapes after it («پا‌یه»): the rule
     that drops it would also drop Foxit's own «نوآور‌ی»; the source's habit has to be told apart first;
  5. glyphs no reading names are reported (`unreadGlyphs`) but not read: their shapes could read them
     (`distiller-cidcff--unread-glyphs-fa`, 95.2; the real file: a tanwin, «ؤ», a final kaf and two small raised letters);
  6. a chart whose labels are drawn one letter at a time makes its font be judged garbled («letters»), though the letters
     are right (no lab file: a chart's axis labels, each letter placed on its own, in a font read by the shared layout).

Not in 3.12.0 (seen in none of its seven files; they stay below, unplaced): CFF inside OpenType, a plain CFF font remapped by
`/Differences`, seac accents, Persian digits sharing a glyph with Arabic-Indic ones, Type 3 fonts with no ToUnicode, the
offset solver, hollow faces, very short fonts, the closest reference family first and the serif readings, IranNastaliq,
FreeSerif's alef, wkhtmltopdf's interleaved lines.

- «Left from 3.2»: short fonts alone (`word-cover--glyph-index-fa` stays reported garbled unless the owner decides
  otherwise); FreeSerif's alef read «أ».
- «Left from 3.3»: the serif shapes and the sans Latin readings; IranNastaliq still reported garbled; CFF not read yet (a
  CFF table inside OpenType, a plain CFF font remapped by `/Differences`, seac accents). (Done in 3.12.0: the Persian letters
  folding checked on real files, Word's ت in a short font, a long file of CID-keyed CFF fonts measured.)
- «Open from 3.5»: the unknown-font step's speed; very short fonts that barely join; hollow (outline) faces; rough
  prints on few glyphs; a font in many subsets with very little text each; the closest reference family first; the
  offset solver for a ToUnicode that holds glyph ids.
- «Left from 3.1»: wkhtmltopdf's ZWNJs and its lines run together (`wk-rtl--fa-article`, `--fa-brackets`; the owner,
  2026-11-24); a blank glyph of no advance read as a ZWNJ (a lab file first).
- «Digits and form boxes» and «Medium»: Persian digits that share a glyph with Arabic-Indic ones come back
  Arabic-Indic; fonts with no ToUnicode at all in Type 3 programs.

## Then — OCR

**OCR** (the owner, 2026-11-24; numbered 3.13.0 before the structure and PowerPoint releases took its place, 2026-12-10): the layout quality of scanned pages, then Arabic and English OCR. The items that
belong to it:

- «Open from 3.6» above: a bold title in the body's size (its stroke width would tell bold from regular); running heads
  by their place (the top line, over a rule), on the lab's pages and on real scanned books; a list's number whose period
  Tesseract dropped; the index without borders and numbers with a Persian comma; a framed or shaded box whose rows run
  together; a part printed sideways read turned; a drawing's label on the drawing's own pixel rows; a paragraph's line
  read a size smaller; a dash at a line's start inside a paragraph.
- «Open from 3.4»: the whole real scan crashing the headless browser's tab now and then.
- A page read with OCR as it is read (3.7, item 2 above): its pixels serve OCR and the picture and are freed at once — no
  second decode, no pixels waiting for the OCR pass.
- OCR's confidence for the same file on a phone and on a desktop («Left from 3.7» above).
- «Optional, later»: Arabic and English OCR (each model about 10 MB with `best`), once Persian OCR is stable and its
  quality checked.

## A session of its own — real Arabic PDFs and Arabic fonts

**A session of its own: real Arabic PDFs and Arabic fonts** (the owner's request, 2026-11-18) — «Left from 3.1» below.

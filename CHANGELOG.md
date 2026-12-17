# Changelog

All notable changes to Kelk. Dates are those of the release tags. Versions are three-part semver from 3.8.0
(a fix after a release is a patch, 3.8.1); the releases before it (1.0 … 3.7) are two-part and read as x.y.0.

## [Unreleased]

## [3.15.0] — 2026-12-17

Kelk 3.15.0 reads the tables and fonts of digitally born PDFs better — payslips, invoices, decrees, reports from Word,
OpenOffice and print drivers — and adds a formula prompt to Settings → Formulas.

Checked: the PDF import lab, 344 PDFs, against 3.14.1: the corpus mean 93.8 → 94.9 (21 files better, 0 worse), the
golden set 93.4 → 93.5, the held-out set 93.0 (unchanged), the fuzz sets 90.4 (dev, unchanged) and 89.2 → 89.3
(held-out); the transform checks unchanged.

### Added

- **The PDF lab's 3.15.0 files**: sixteen PDFs of our own — payslips, an invoice, a decree, a policy's cards, a picture
  page, turned table heads, OpenOffice's numbered headings and footnotes, Word's drawn diagram, Symbol and Wingdings
  bullets, a Type 3 font of outlines, text drawn as outlines — all but two failing on purpose until this release's fixes.
  The lab now also counts the words an import gives twice (`dup`), and its gate fails a file whose count rises: one lab
  form already gave its header fields twice.
- **Settings → Formulas: Copy prompt and Download prompt**, as in the Cover and Slides panes: a short prompt that has an
  AI model write formulas in LaTeX the way Kelk renders them. It is the one version: About Kelk's prompt is now the same
  text, word for word, in all three languages.

### Changed

- **HTML export: the cover comes before the header.** With a header and footer on, the header came above the cover; it
  now starts the document after it. The cover keeps a 4rem gap below it on screen, and starts a page of its own in print.
- **The file name box selects its text when it gets focus**, so a new name replaces the old one; a later click places
  the cursor as usual.

### Fixed

- **DOCX and DOC export: links in a striped table row keep the link color.** A striped row's text color painted its
  links black; they now look like every other link, as in the PDF and HTML exports.
- **PDF import: «Read with OCR» offered again for a font no reading takes.** A font Kelk cannot read was named not readable,
  and since 3.12.0 the import report no longer offered to read it with OCR. It does again: the old title fonts of a cover
  read right with it.
- **PDF import: a Type 3 font that names nothing is reported.** A PostScript driver's Type 3 fonts, their glyphs named
  by numbers and no ToUnicode, came in as ASCII signs with no warning (a payslip printed through Distiller). They are
  now reported not readable, and the page's confidence falls.
- **PDF import: text drawn as shapes, and pictures of text under a title, go to OCR.** A print driver that draws every
  letter as an outline, with no font, gave an empty page with no word. Such a page is now read with OCR, or kept as one
  picture with «Read with OCR» offered; so is a page of pictures of text under a title of its own, its title kept.
- **PDF import: a Type 3 font with no names is read from the shapes of its glyphs.** The payslip that came in as ASCII
  signs now gives its text, read approximately as a font Kelk does not know (the report says so), and it is no longer laid
  out as code. On the lab's payslip in a face Kelk has never seen, 82 % of the words come right.
- **PDF import: a glyph the file does not name is read from its shape when it is near one.** A «ؤ» that was left out is now
  read; a glyph whose shape is not near enough is still left out and counted in the report.
- **PDF import: bullets of Symbol and Wingdings read as list bullets.** A Symbol bullet named «bullet» came «∑» and its
  list's second level ran into one item; Wingdings bullets came «�» and their list a table. Both are lists again.
- **PDF import: a lam-alef drawn as two glyphs reads in the right order** («کلاس», not «کالس»), as Word 2016 draws it
  in B Nazanin.
- **PDF import: word spaces no longer turn into ZWNJs** where the letters and the spaces are in two fonts (Jaws PDF
  Creator: hundreds of words ran together before «و»), nor in a Type 3 font that gives every glyph one width.
- **PDF import: column heads turned a quarter read as words.** A report's narrow heads, read bottom to top, came one
  letter at a time and made the font look garbled (a confidence under 0.5); a landscape table's first and last columns,
  the same on every page, were dropped as a side panel.
- **PDF import: numbered headings, footnotes and lists as OpenOffice draws them.** «4.2.1.» no longer reads «.4.2.1»; a
  footnote mark inside a word goes to its end («مجوزها⁶»); marks in Persian digits become superscripts; two notes under
  the rule stay two; a paragraph set out past a list no longer runs on in its last item.
- **PDF import: a decree's form reads whole.** The line before a last word wrapped alone is one line, not cut into
  cells; check boxes drawn as squares come as «☐» beside their labels.
- **PDF import: a payslip's table whose row wraps on one side reads row by row.** Earnings beside deductions, one
  deduction over two lines and the other cells centred on it: the table came as one row of every line.
- **PDF import: a payslip's header of fields reads as a list** when one value wraps over three lines (it came as pieces
  of two tables), and a form's row of pairs no longer comes twice, as a paragraph and as a list.
- **PDF import and exports: numbers in right-to-left text.** «<15 mg/l» no longer reads «<mg/l 15»; «3-» in text no
  longer reads «-3»; a cell's «Summer: …», «Winter: …» lines stay apart; a signed number «-14.5» shows as written in
  the preview, Word, .docx and PDF exports.
- **PDF import: an invoice's boxes under its items.** The payment box and the totals box, side by side under the
  table, no longer give the table a last row; a box with a title bar is no quote.
- **PDF import: Word's drawn diagram and a bar chart come as one picture**, their labels in its alt text. The diagram
  had come as quotes of its labels, the chart as its numbers line by line and its grid rules as «---».
- **PDF import: a Word table framed in thick rules keeps its first and last columns** (a 2.2-pt frame drawn as pieces
  of fill had no column edges).


## [3.15.0] — 2026-12-15

Kelk 3.14.1 fixes PowerPoint decks drawn with Kelk's own shapes and two findings of the Accessibility Checker.

Checked: in PowerPoint's Accessibility Checker the English and Persian samples, with SmartArt on and off, pass color
contrast, alternative text, table headers, slide titles and sections. Left: «Check reading order» (37 slides with
SmartArt, 34 without) and 1 merged cell (a designed table's colspan). Every list text of the SmartArt test decks and
the samples is in the .pptx, with SmartArt on and off.

### Fixed

- **PowerPoint: Basic Radial, Radial Venn and Titled Matrix drawn as shapes kept only their center** (SmartArt off,
  or a graphic that does not fit): a list of one item with its items under it now draws the center and every item
  round it, or the four cells under their title.
- **PowerPoint: text over a see-through shape** (a Venn diagram's circles) is colored for the shape and the slide
  under it together; 3.14.0 read only the slide, and the Venn's labels came out faint.
- **PowerPoint: charts have alternative text** (their title, series and categories); PptxGenJS wrote an empty one,
  which the Accessibility Checker reported.

## [3.14.0] — 2026-12-15

Kelk 3.14.0 makes decks a person can edit by hand in PowerPoint, with PowerPoint's own SmartArt wherever the content
allows.

Checked: in PowerPoint's Accessibility Checker the English and Persian samples pass color contrast, table headers,
slide titles and sections. Left: «Check reading order» on 36 slides, 2 missing alt texts and 1 merged cell (a designed
table's colspan). Before this release the samples had 120 missing alt texts and 8 low-contrast texts.

### Added

- **The PowerPoint prompt, rebuilt** (Settings → Slides → «Copy the PowerPoint prompt» or «Download …»: the same text):
  for weak and strong models alike, at most 10,000 characters, with a skill's front matter so the file can be added as a
  skill. It says what to output (a .md file, or only the Markdown), the content patterns, one line per SmartArt layout
  Kelk writes, the mix and variety rules, a short example deck and a self-check. It and the cover prompt open with one
  line saying what Kelk is, with its link, as Kelk is not well known. One count per form (its SmartArt layout's),
  `<br>` allowed in table cells, Opposing Ideas told apart from a table, and the mix in the self-check.
- **The slides samples** (fa, en, ar) show SmartArt layouts named by their gallery name — Vertical Block List, Basic
  Radial, Hierarchy List — and pass the slide check with no note: a designed table's tags no longer count as words.
- **A model's words before its deck are dropped** when the text comes in (a paste, an opened .md): a few lines such as
  «Here is your presentation:» before the deck's front matter, its # title or a fence around it. The report of the text
  coming in quotes what was taken away; Undo brings it back.
- **Settings → Slides → SmartArt style**: five presets — Simple (today's look, the default), Outline, Subtle, Gradient,
  Colorful — each one of PowerPoint's SmartArt Styles and one color set; a deck may set its own with `smartart-style:`.
- **PowerPoint: a SmartArt layout by its gallery name.** The layout comment may name any of the 30 layouts Kelk writes as
  PowerPoint's gallery does (`<!-- layout: Vertical Block List -->`, any case): Office's definition, copied unchanged,
  over the slide's content box, when the slide is one list of the layout's pattern; otherwise the slide keeps its form
  with a note in the slide check. A picture layout's icons become pictures in it. The graphic's presentation tree is
  generated from its definition — the same as PowerPoint's own for all 30.
- `tools/smartart/`: one reference deck made in PowerPoint for each category of its SmartArt gallery, with
  `CATALOG.md` listing every layout (description, id, definition size, the categories it shares, what Kelk writes).
  The source of the Office SmartArt definitions Kelk copies; not in the app's zip.

### Changed

- **Settings: the Markdown settings are in the Document group** (designed tables, the cover's section, the cover
  prompt), no longer in App, as they shape the outputs; the Document group is marked in the Document view, as Slides
  and Excel are in theirs.
- **PowerPoint: line spacing is never below single.** Titles and table cells were written at 0.91 and code at 0.81 of
  the font's own line; the spacing is now taken against the line of the paragraph's tallest font, never below 1.0, and
  every box is measured with the line actually drawn, so nothing overflows (the preview follows).
- **PowerPoint: the default bullet is the hollow square** ❑, with the small filled square ▪ on the second level,
  written as Wingdings «q» and «§», Office's own pair (Windows and macOS; LibreOffice 24.2 shows them too). The page's
  default and the library's change together; a bullet chosen in Settings or in a deck's front matter stays.
- **PowerPoint: SmartArt's bulleted lines take the deck's second-level bullet** — ▪ under the default ❑ — instead of
  Office's •, in Basic Block List, Basic Chevron Process, Pyramid List and Basic Cycle.
- **PowerPoint: Office's own SmartArt for every graphic Kelk picks.** Timelines (Small Dots), numbered steps (Numbered
  Dots), the pyramid (Basic Pyramid) and names with titles (Name and Title Organization Chart) are Office's layouts now,
  as the others were; Kelk's look-alikes are gone. A horizontal timeline of 9 to 12 items is Basic Timeline. The text
  takes the graphic's style colors, so it stays legible when the style is changed in PowerPoint; its items stay at most 24 pt and
  its details 18 pt, at a size that keeps every word whole in the boxes PowerPoint draws for the layout. The Colorful
  style preset is PowerPoint's Colorful - Accent Colors. A list longer than its layout takes stays shapes
  (a cycle of more than eight items lost the rest).
- **PowerPoint: a plain list is in its layout's body placeholder**, not in a text box, so the outline view, Reset Slide
  and a change of layout work with it. The layout's placeholder carries the deck's list style; autofit stays off.
- **PowerPoint: the logo's backdrop by how far it stands out.** Under 3:1 the soft plate, as before; from 3 to 4.5:1 a
  subtle scrim (white or black at 20%) where it raises the contrast; above that, nothing. A slide with a background
  color of its own keeps its logo on the slide; the others' logo stays on their slide layout.
- **PowerPoint: icon cards, Venn diagrams and matrices as SmartArt.** Cards with a Lucide icon on every item become
  Icon Circle Label List (Horizontal Picture List when their details are long, the icon never stretched); a Venn
  diagram becomes Basic Venn, or Radial Venn with the shared text in the center; a matrix becomes Basic Matrix. An
  item's label and detail share one point, the label bold. Where the text would read under 12 pt, the slide keeps
  Kelk's shapes. Pictures that SmartArt took over no longer stay in the file.
- **PowerPoint: what the Accessibility Checker asks for.** Shapes with no text of their own (a card's background, a
  bar, a connector) are marked decorative; a diagram's group and a table get alternative text; text whose theme color
  stood out too little from what is under it (an accent on white, a tip's green) is darkened or lightened just enough
  to read (WCAG 4.5:1, large text 3:1). A designed table keeps its author's colors.
- **PowerPoint: charts are written in the schema's order** (two axis ids per chart, a line chart's grouping, no
  invertIfNegative outside bar charts), as PowerPoint writes them; tables mark their first row as the header, for screen
  readers and the Accessibility Checker.

## [3.13.0] — 2026-12-10

The structure release: the repository in folders, the library with a version of its own (4.0.0), the working
process written down. Nothing changes in what Kelk reads or writes.

### Changed

- The library's files are in folders by format, with lower-case hyphenated names: `lib/core/`, `lib/html/`,
  `lib/word/`, `lib/pdf/`, `lib/pdf-import/` (`pdf-importer.js` with its parts), `lib/pptx/`, `lib/xlsx/`, and the
  library's documents in `lib/docs/`. Code that loads the files by path needs the new paths (`lib/README.md`, *Files
  and load order*); the globals and their API are unchanged.
- The PDF fonts are in one folder per publisher: `lib/pdf/fonts/rastikerdar/` (Vazirmatn, Sahel, Vazir Code),
  `dejavu/`, `noto-emoji/` and `borna-rayaneh/`, each licence beside its font.
- The library has a version of its own, 4.0.0 (`lib/package.json`, its changes in `lib/CHANGELOG.md`), apart from
  the app's; exported files still name the app («Kelk 3.13.0») as their creator. `docs/RELEASING.md` says when each
  part of either version changes. The OCR pages kept per file are read again once (their key holds the importer's
  version).
- `tools/` is in folders by purpose (`build/`, `check/`, `release/`, `vendor/`, `labs/`); the samples are in one
  folder per view (`docs/samples/document/`, `slides/`, `excel/`); every folder has a README.
- The working process is written down: `CONTRIBUTING.md` (the rules, Conventional Commits titles, a pull request
  template), and `docs/ROADMAP.md`, `docs/BACKLOG.md` and the decision records in `docs/decisions/` in place of
  `TODO.md`.
- The footer's GitHub link is a pill like the version beside the name: soft by default, the accent color on hover.
- The README's first lines and the page's title name each direction as it is: Markdown ⇆ Word, PDF, HTML, Excel and
  CSV; Markdown → PowerPoint.

## [3.12.0] — 2026-12-09

PDF import: fonts in digitally born PDFs — read right where Kelk can, reported honestly where it cannot.

### Added

- **A note for characters no reading names** in the import report: how many, in which fonts and on which pages, to compare
  with the PDF (they had been dropped with no word).
- **The PDF lab's 3.12.0 files**: eleven PDFs — nine of font habits of Word, InDesign, OpenOffice, pdfFactory, Jaws and
  Distiller, two of tables. Seven of them read 100 now, where 3.11.0 read 37 to 88; four are kept failing on purpose until the
  next release (a lam-alef drawn as two glyphs, a table with a grouped header, a table of two-line row labels; one reports
  its unread characters). No lab file reads worse than in 3.11.0; the corpus mean is 95.3 (94.5 in 3.11.0), the golden
  files, the held-out files and the random-style sets unchanged.

### Fixed

- **PDF import: fonts read by their glyph names.** A font with no ToUnicode whose glyphs are named («wawfinal»,
  «lamwithaleffinal», «extendedarabicindicdigitone») was read approximately by its shapes, and some letters and digits came
  in wrong. It is read by those names now, and the import report says so.
- **PDF import: a Symbol bullet read «∑».** A second-level list's bullets, drawn with a Symbol subset that has no name
  table, came in as «∑» and their items ran onto one line. They are bullets again, each item on a line of its own. A subset
  with a name table still reads «∑» (TODO).
- **PDF import: brackets in Word's B Nazanin.** Word's regular B Nazanin names one bracket a space: it was lost, and the
  brackets of a bold label beside it («الف)») came in turned round. Both are right now.
- **PDF import: OpenOffice's names of a glyph's first text.** OpenOffice 3.3 names some glyphs by the text they were first drawn
  in (a ZWNJ with the next letter, a kashida by a letter, a lam-alef by its lam): letters came in added or lost («باه»,
  «اصطلحات») and nothing was reported. Where Kelk knows the font, the glyphs are read right now.
- **PDF import: Word's ت in a title.** Word's «Save as PDF» names every form of ت «"»; a font with only a title in it was too
  short for the fix of 3.3 and kept «"اریخچه». It reads «تاریخچه» now.
- **PDF import: old fonts of one family read together.** A long report set in an old family's fonts, with no ToUnicode,
  had digits as letters («ÎÐÒ»), a final «و» lost and some fonts reported unreadable. What Kelk reads of one font of the
  family now names the same glyphs in the others, a few digits and forms by their place among their neighbours; a font
  decided on a later page is read on the pages before it too, and one font in many alike subsets is no longer left unread.
- **PDF import: Word 2016's renumbered CIDs.** Word 2016 numbers a font's CIDs anew and maps them to glyphs by a
  CIDToGIDMap stream. Kelk read the font's joining forms and outlines at the wrong glyphs, so a ZWNJ drawn one letter off
  stayed inside the word. The stream is read now.
- **PDF import: a ZWNJ drawn one letter off.** Word 2016 draws a ZWNJ before the letter it follows («خانواد‌ه‌ها»,
  «پ‌لاک»). The misplaced ZWNJ is dropped now, and the one the letters call for is kept.
- **PDF import: InDesign's tracked spaces.** InDesign's tracked Persian draws each word space a little back over the letter
  before it. Kelk dropped those spaces as hidden under ink, and the words ran together. They are kept now.
- **PDF import: a font read right judged garbled for «انرژی».** The judge measured a font's Persian against the letter pairs
  of Kelk's own text, which had never written «انرژی»: a report's titles were said to be unreadable. It now knows the frequent
  pairs of Persian too, and the approximate reading of an unknown font reads «انرژی», no longer «انرزی».
- **PDF import: characters no reading names.** A glyph that neither the file nor any reading of Kelk's names was dropped with
  no word: a long report lost tanwins, «ؤ» and a final kaf, and a mark whose CID is past 0xFF came in as «İ». Such glyphs are
  now counted and reported (how many, in which fonts, on which pages) for you to compare with the PDF.
- **PDF import: one verdict per font in the report.** A font name can stand for several subsets, and the import report had named
  one font read, approximate and not readable at once. Each font is now named once, under its most cautious verdict, with
  the pages of the fonts each note keeps; a list of more than six fonts says how many more.

## [3.11.0] — 2026-12-09

PDF import: tables in digitally born PDFs — tables with few or no rules, striped, side by side, forms and cards — and numbers
that stay numbers.

### Added

- **The table sets**: 300 PDFs of ten kinds of table (payslips, invoices, receipts, lab orders and results, policies, bank
  statements, marks, reports, pages with no table), drawn in many styles; CI reads them with the importer before and after each
  change. Where 3.10.0 read 72.0 of their cells right on the unseen half, 3.11.0 reads 98.8; every kind is above 93.
- **Two warnings in the import report**: a table one of whose cells holds several amounts, as if its rows had run into one (the
  Markdown unchanged); and numbers a file names wrong, in words of their own.

### Changed

- **Numbers keep their nature.** In right-to-left tables «-14.5» and «48%» are written as numbers, where they came in as «14.5-»
  and «%48»; a sign stays before its number with its sense («<15», «≤5», «±3»), a range rises («60 - 120»), and a label's «10%»
  is a number outside tables too. In the preview the minus of such a cell may still stand at the number's right.
- **Excel: amounts and percents are numbers.** «31,000,000», «-1,234.50», «48%» and «+14.5» were written as text, so they could not
  be summed; they are numbers now, each shown as it was written. Codes with leading zeros, phone numbers, dates and «+98» stay text.

### Fixed

- **PDF import: tables with few or no rules.** Tables ruled between their rows only, their columns only, under their header only,
  or not at all under a bold header, and tables with a box around each row, came in as text, quotes or code, or with their
  columns run together. They are tables now. A table with no grid is read a second way and kept only where that reading has
  fewer faults than the first.
- **PDF import: striped tables.** Every other row came in as a quote; a one-column striped table is now a heading and a list, one
  with columns a table with its wrapped rows and its header.
- **PDF import: tables over pages.** A row the page break cuts is read whole; a table's last row alone at the top of the next
  page joins it; a table's first row is no longer dropped as a running head.
- **PDF import: tables' parts.** Two title rows are both titles; a cell beside all of a table's rows is a note before it; empty
  columns under a header stay; a total's label over several columns stands in the first.
- **PDF import: forms and cards.** Boxes of labels and values (a policy, a booking, a receipt, a test request, a decree) came in
  as quotes, mixed line by line, or after the table under them. Each is its title and a table, or a list of its fields in order,
  each field with its number and the whole of its value — centred beside it, wrapped, or with a colon inside it.
- **PDF import: payslips** with far fewer items on one side, and **contents pages** with dotted leaders (no longer tables).
- **PDF import: fields far apart on one line** («شماره صفحه :» and its number, two fields at a line's ends) came in reversed or as
  a table of one row; and **contact lines** with no colon keep their label first.
- **PDF import: numbers turned into letters.** A file that writes one font twice, embedded for the letters and not for the
  digits, had every number read as letters; and a ToUnicode that gives one digit to several digits turned years and amounts into
  other numbers with no warning. Both are read right now, or reported.
- **PDF import: no false warning** for a word written apart from its mark («کم يّ» for «کمّی»).
- **PDF import: text beside a picture** no longer comes in as a quote when the picture stands at the far end of its lines.

The lab: no file worse; 316 PDFs in the corpus (44 new), table sets dev 71.3 → 99.4 and held-out 72.0 → 98.8 from 3.10.0; fuzz
dev 90.3, held-out 89.2; golden 93.4, golden held-out 93.0; real held-out 92.8.

## [3.10.0] — 2026-12-08

Slides: diagrams as real SmartArt, a fuller prompt for AI models, and steadier reading of the decks they write.

### Added

- **Diagrams as SmartArt in the .pptx**: timelines, numbered steps, process, cycle, pyramid and hierarchy. An item added
  in PowerPoint is laid out by itself, and the graphic can be changed from PowerPoint's gallery. Right-to-left decks run
  from the right. New in the layout comment: `timeline numbered`, `pyramid list`, `blocks` (Basic Block List) and
  `hierarchy titles`; a hierarchy whose items all read «**Name** — title» gets title boxes by itself. On by default, in
  Settings → Slides; `smartart` or `shapes` in a slide's layout comment chooses for that slide. The preview keeps
  showing Kelk's shapes, and so do slides SmartArt could not hold in full (icons, formulas, links, a vertical process).
  LibreOffice draws SmartArt only roughly: turn it off for decks opened there.

### Changed

- **The PowerPoint prompt** (at most 6,000 characters, was 5,500) names the new layout words and gives a guide to the
  mix of forms in a deck: cards, plain bullets, diagrams, tables and charts. It also says how front matter is written,
  how long a bullet may be, what never to invent, and to ask when there is no topic.
- **A diagram drawn as shapes is one group in the .pptx**, moved and sized together, and a hierarchy's lines are
  connectors that follow their boxes. Shapes have names in the Selection Pane («Cards 1»).
- **The slides samples** show every SmartArt diagram: five new slides, 39 in all.

### Fixed

- **Front matter written without its `---` lines** is read as front matter; it made an extra first slide.
- **An arrow typed as `-->` in a speaker note** no longer ends the note there and puts the rest on the slide.
- **Straight lines in a small slides preview** (a hierarchy's) no longer vanish.
- **A shape id is used once on each slide.** The slide number shared its id with a shape on slides with many shapes.

## [3.9.1] — 2026-12-02

A patch: decks that some PowerPoint versions could not open, Word files with large pictures that held the page, and
the slides samples' designed table as the PowerPoint prompt writes it.

### Fixed

- **Word files with large pictures no longer hold or crash the page.** A .docx came in with every picture written
  into the text as a data URI: a file with a few large pictures made a text of 10 MB that every step went through —
  minutes, then the tab crashed. Each picture is now stored once (the same picture twice, once) and named by a short
  name in the text, as PDF import does for figures, in both Settings → Import → Images modes «Markdown» and «HTML»;
  with «Drop» the pictures are not even read. Word's `o:gfxdata` (a shape's base64 copy for older Word versions) is
  taken out before the conversion. A 24 MB Word file with four large pictures: «Markdown» and «HTML» about 175 s →
  3 s, «Drop» 5.6 s → 0.6 s, the same text. `MarkdownImporter`'s new `onImage` option; without it the library writes
  data URIs, as before.

- **Decks that some PowerPoint versions could not open** (3.9.0). On Office Professional Plus 2024, every .pptx from
  3.9.0 asked for a repair or could not be read at all. The cause was 3.9.0's change to `presentation.xml`: its lists
  put in the schema's order (`notesMasterIdLst` before `sldIdLst`). PptxGenJS's own order is back; the schema check
  allows it, and the slides suite fails if the schema's order returns. Nothing else of 3.9.0 changes.

### Changed

- **The slides samples' designed table is written the way the PowerPoint prompt asks** (fa / en / ar): one short
  sentence before it; styles only on the table and its cells (`background-color`, colors, bold, padding, widths in
  percent); a title row over the three columns and the high-risk row over two examples (`colspan`, `rowspan`). The
  slide before keeps a plain Markdown table: not every table is a designed one.

## [3.9.0] — 2026-12-02

PowerPoint: text from AI chats repaired as it comes in, decks that open in Slides by themselves, designed tables on
slides, a real slide master with the logo kept as SVG, and the slides prompt.

### Added

- **Text coming in is repaired** (a paste, the Paste button, an opened .md or .txt file; never typing or a Shift paste).
  Markdown that arrives escaped — `\#`, `\-`, `\*\*`, `\|`, a backslash ending every line, `&#x20;` indents, as some
  programs' copy buttons write it — is turned back when several signs agree, never inside code; a whole text wrapped in
  one ```` ```markdown ```` fence is taken out of it; and when the clipboard holds both a rendered page and its Markdown,
  the Markdown is pasted. The report panel says what was repaired, the escaped signs counted, and offers «Text as it
  came» (the repair only); Undo gives it too.
- **A deck coming in opens in Slides.** In the document or Excel view, a whole text with a deck's signs (a front-matter
  key only slides read, such as theme or presenter, or a layout or chart comment), at least three short `##` slides
  and the slide check passing switches to Slides. The report panel says why (the key, the comments, the slides) and
  offers «Back to the document view» (or Excel: the view only); Ctrl+Z alone undoes the text and leaves the view. A
  text switched to the document view keeps «Not in slide format», with any repair among its findings.
- **The title slide's subtitle** from the front matter's `subtitle:` (first, unless a line already says it) and from a
  `###` right under the title, as models often write them.
- **Designed tables in PowerPoint** (3.8.0's HTML tables with styles): native tables with their spans, fills, four lines
  per cell, padding, widths, text color, size and style, alignment and vertical alignment, in the preview and the .pptx
  alike; never split across slides. They were drawn as plain tables.
- **A document's cover in a deck** is left out, with a warning: the title slide is the deck's cover.
- **Which logo a deck shows** (Settings → Slides): the deck's own, else the one in Settings (the default); always the
  one in Settings; the deck's own only; or none. `logo: logo` in the front matter names the logo in Settings; a deck
  logo that cannot be read (a file name such as logo.svg) falls back to the one in Settings, with a warning. «No logo»
  moved here from «Where the logo goes».
- **A soft plate behind the logo** where its outer edge stands out less than 4.5:1 from what is under it on that slide;
  never for a logo on an opaque tile of its own. The plate is light on a dark area and dark on a light one (the theme's
  colors, 88% opaque, rounded), placed when it stands out from the slide and keeps at least 85% of the logo's contrast.
  The logo is never recolored.
- **A real slide master.** The logo (with its plate) and the classification badge are the layouts' graphics, not
  copies on every slide: change one, every slide follows. Footer and slide number are real placeholders, so Insert →
  Header & Footer turns them on and off; `slide: footer=off` and `number=off` still leave a slide without them. The
  layouts share one SVG of the logo, and the shapes are named for the Selection Pane (Logo, Logo plate,
  Classification, Title, Footer, Slide Number).
- **The logo's alternative text** is the deck's title: «AI Literacy logo», «لوگوی …», «شعار …» (it was «Logo»).

### Changed

- **Only a whole text coming in switches the view**, in either direction: an import, an opened file, Clear & paste, or
  a paste into an empty editor or over all of the text. A paste of a fragment no longer moves a deck to the document
  view.
- **The slides suite runs in CI** (the *builders* check): the PowerPoint output had no automatic check.
- **Every .pptx is checked against the OOXML schemas in CI** (`tests/pptx-validate.js`, the *builders* check): each slides
  case and sample, every XML part with xmllint, as the .docx files are. PresentationML's schema is fetched in CI with its
  SHA-256 checked and never ships. `presentation.xml`'s lists are now in the schema's order.
- **Timeline labels**: the large part is the label's first token holding a digit («decade 1980»: 1980), else its first
  word; it was always the first word.
- **Each picture is written once in a .pptx**, and **the logo and the icons stay SVG**, with a small PNG for programs
  that cannot draw SVG. 3.8.0 wrote a picture once per slide that shows it, as a large PNG (a logo: 2427×3144
  pixels). A 25-slide deck with a large SVG logo, as Kelk writes it with its fonts embedded: 15,632,300 bytes in
  3.8.0, 334,346 bytes in 3.9.0.
- **«Download the PowerPoint prompt» and «Download the cover prompt»** beside the copy buttons: the same text saved as
  a .md file (`kelk-powerpoint-prompt.md`, `kelk-cover-prompt.md`), from file:// too; each prompt loads on first use.
- **The PowerPoint prompt** (Settings → Slides → «Copy the PowerPoint prompt», was «Copy the prompt») shows the logo
  forms (`logo: logo`, an https address, a data URI the user gives; never an invented one), says a table may be a
  designed HTML table and that a deck has no cover page, and names `subtitle`. At most 5,500 characters (a test checks
  it, and that it names the same themes, layouts, charts and logo forms as `lib/SLIDES.md`); it loads on the first
  click, so the page starts 5.5 KB lighter.
- **The samples**: the about documents open with a designed cover; the slides samples show `subtitle:`, a designed
  table and the logo given as a data URI (34 slides).
- **The startup budget**: 1,114,000 → 1,119,500 bytes — 1,121,000 (text coming in: startup 1,120,253), 1,122,000 (the
  report's buttons, the cover warning: 1,121,851), 1,124,000 (which logo: 1,123,752), 1,119,000 with the PowerPoint
  prompt loaded on its first click (1,118,608), then 1,119,500 (the two download buttons: 1,119,110).
- **The cover's words** (Settings → App → Markdown): the hint says what a cover is and that PowerPoint leaves it out
  (the title slide is the cover); in Persian «page break» and «مارک‌داون (GFM)». The cover prompt asks for the rest in
  GFM, with no styled HTML after the cover (`<br>` in a table cell is fine); `lib/DESIGNED.md` says the same.

### Fixed

- **No «DEFAULT» layout in a deck.** PptxGenJS added one that no slide used; it showed in PowerPoint's Layout menu with
  a slide number of its own. The content types it listed for slide masters it never wrote go too.
- **Ctrl+Z and Ctrl+Y work wherever the focus is**, not only inside the editor (older than 3.9.0): after a click on a
  message, a button or the preview, they did nothing when Kelk itself had put the text in (a rich paste, an import).
  A field of its own, such as a setting, keeps the browser's undo.
- **A paste into an editor holding only blank lines** takes their place, so a deck's front matter stays first.
- **Persian and English in a PowerPoint table cell** stay one paragraph. PptxGenJS started a new paragraph at each run
  whose alignment differed from the one before, so a cell's English part («… — Data Silo», «(Decision) …») became a
  left-to-right paragraph of its own: a line break before the English and brackets on the wrong side. Every run of a
  cell now carries its paragraph's alignment. The preview was already right.
- **A slide list mixing labeled and plain items** keeps its « — »: «**Label** — detail» lost the separator and read
  «Labeldetail», in the preview and the .pptx (slides only; the other outputs never used this code).

## [3.8.0] — 2026-12-01

Designed tables, page breaks and a cover — HTML inside the Markdown, the same in the preview and every export. The
first release with three-part versions.

### Added

- **Designed tables.** A table with a `style` on itself or its cells keeps its own fills, lines, padding, widths, text
  color, size and weight, alignment and vertical alignment, in the preview, HTML, DOCX, DOC and PDF; the table style of
  Settings → Tables does not apply to it. colspan and rowspan work; each line of a cell has its own direction (an
  English line in a Persian cell is left to right). PPTX draws it as a plain table; XLSX keeps reading only Markdown
  tables. GFM tables are drawn exactly as before.
- **Page breaks** on a top-level block (`<div style="page-break-after:always"></div>`, break-* / page-break-*): new in
  DOCX and DOC, as before in PDF, on print for HTML.
- **One CSS subset** for every `style` in the document and the custom header/footer: text-align, vertical-align, color,
  background, font size / weight / style, padding, border, width and the page breaks. font-family, direction,
  position, url() and the rest are dropped.
- **The cover.** A document that opens with a designed table followed by a page break has a cover: DOCX and DOC give it
  a section of its own with no header/footer, the body's section has its own header/footer and numbers its pages from
  1 ({pages}: SECTIONPAGES); the PDF draws no header/footer on the cover's pages and numbers the rest from 1, its table
  of contents too. The table of contents opens the body, after the cover.
- **Settings → App → Markdown**: «Accept HTML styling: designed tables and page breaks» and «Cover: a section of its own,
  no header/footer, page numbers from after the cover», both ticked by default; and «Copy the cover prompt», a short
  English prompt for an AI model. The convention is in `lib/DESIGNED.md`; the library's options `designedTables` and
  `coverSection` (default true).
- **The PDF lab**: 272 PDFs (`kelk--fa-end-punct`: Persian lines ending in a whole English sentence, two of them read
  back English first on purpose until the import is fixed — TODO).

### Changed

- **Page breaks in the PDF follow the setting.** The PDF honored a page break always; with «Accept HTML styling» off,
  it is now ignored there too, as in every output. PdfBuilder's own `addPageBreak()` stays.
- **Header/footer lines: direction and side apart** (DOCX, DOC, PDF, HTML). A line's direction is the planner's, so
  «ISO 2000 Report گزارش» in a right-to-left header reads in order; a line with no letter (page numbers, dates) keeps
  its cell's or the header/footer's direction. Its side is its own alignment, else its cell's, else the header/footer's
  start: English lines stay at the right of a right-to-left header, and page numbers never move.
- **Title and Subtitle are the same in DOCX and DOC**: 28pt bold and 15pt regular gray, in Kelk's own fonts (the DOCX
  showed Word's theme fonts, «Arial (Body CS)» for Persian).
- **Versions are three-part** (`v3.8.0`, `kelk_3.8.0.zip`); the tags before (v1.0 … v3.7) read as x.y.0, and a fix
  after a release is a patch (3.8.1).
- **The startup budget**: 1,082,000 → 1,114,000 bytes in five steps — 1,096,000 (designed tables, page breaks and the
  setting: startup 1,095,292), 1,102,000 (designed cells: 1,101,095), 1,109,000 (the cover and its prompt: 1,108,160),
  1,112,000 (the header/footer rule: 1,111,894), 1,114,000 (the HTML header/footer table: 1,113,588).

### Fixed

- **The HTML export's custom header/footer** (older than 3.8.0): its table was written without a width, so two cells
  read as one line; it is now drawn as a real table, as in the other outputs. Its {page} / {pages} lines — empty in a
  web page, where the browser's print dialog decides the pages — go with their words, and a header/footer left empty
  writes no box.
- **DOCX**: every section of a right-to-left document is right to left (only the first was).

## [3.7] — 2026-11-30

### Changed

- **The import report's actions** each sit in a frame of their own, the button with its description: «Read with OCR»
  with its page range, then «Re-import in safe mode». «Copy report» stands apart. While the panel holds an action it
  no longer collapses by itself.
- **The report panel collapses as before unless it offers «Read with OCR»** (the safe re-import alone no longer keeps it
  open), and stays as the user left it once they have reached into it: the pointer over it, a touch on a phone, the
  focus or a key inside it.
- **Long scans decoded once, and their memory given back.** A scanned page's picture is cut, as the page is read, from
  the image pdf.js decoded for it — no page is rendered a second time for its picture — and the decoded image is closed
  at once. A 291-page scanned book now peaks at about 0.9 GB during its import, not 3–5 GB, and takes 35 s instead of
  41 s.
- **«Read with OCR» reads only its new pages.** The file's scanned pages, as read in its first import, are kept for the
  session; a range decodes only the pages OCR reads for the first time and puts them in place — the same text as a
  whole import. Three pages of a 291-page book: about 15 s instead of 44 s.
- **Large documents are kept.** The pictures of the text live in the browser's IndexedDB (one file each) instead of
  localStorage's ~5 MB, so a long scan's pictures come back after the page is closed and opened again. Pictures kept
  by an earlier version move there the first time, and their old copy is removed only once every picture is stored and
  read back. The pages OCR read in a file are kept too: the same file opened again is not read again. Where the browser
  offers no IndexedDB, or refuses it before the pictures have moved (a private window, a full disk), Kelk keeps them as
  before.
- **A page read with OCR keeps OCR's confidence.** The check for garbled fonts also judged OCR's own words: a scanned
  slip of short codes and initials, read right, was reported as a garbled font and its confidence cut to a tenth.
  OCR's words are no font's; their measure is OCR's own.
- **A long document's Markdown step breathes**: writing its HTML pauses between blocks, so the page no longer freezes
  for about a second at the end of a long import.
- **«Copy report»** never carries the invisible direction marks the panel puts around its numbers.
- **PdfImporter 1.7** (the library): `options.pageCache`, a Map the caller keeps for one file — page number → a scanned
  page as it was read (its record and its picture) — so a page is not read again unless OCR reads it for the first
  time. OCR's words are left out of the garbled-font check.
- **The PDF lab**: 271 PDFs (a new scan of our own text: a slip of labels and values whose values are single letters
  and initials). No file's score changed and none got worse; the corpus mean is 94.9 → 94.8 only through the new file;
  golden and held-out means unchanged. New checks: a second «Read with OCR» range gives the same text as one import and
  reads only its new pages (CI), the pictures kept in IndexedDB — an open refused, a write aborted, a read-back that
  differs — (CI), and a long scan of our own text measured in the app (`make-longscan.js`, `run-longscan.js`).

### Not yet

- **A page read with OCR is still decoded twice** (once read, once for OCR): OCR runs as one pass after every page is
  read, so its pixels cannot be freed as the page is read.
- **The text itself** is still kept in localStorage (about 5 MB); only the pictures and OCR pages moved.
- **The longest hold of a very large import** on a slow computer is now the approximate reading of unknown fonts
  (about 1 s).

## [3.6] — 2026-11-24

### Changed

- **Scanned pages are laid out like any page.** OCR now runs before the layout: each word Tesseract reads becomes
  text placed where it was seen, so a scanned Persian page gets the same rules as a page with text. On our lab scans,
  against 3.5 measured the same way:
  - **Columns and reading order**: two columns 83.9 → 91.2; a title over two columns 63.7 → 92.3.
  - **Tables**: a ruled table 67.0 → 76.0. On a real scanned book, its table pages come out as tables (3.5: none).
  - **Pictures**: a drawing inside a page is cropped as a picture, no longer lines of stray characters (73.8 → 98.8).
    A drawing's short labels go into its description. A lone rule or a page's frame no longer comes out as `---`.
  - **The index**: on a real scanned book, an index set without borders comes out as table rows, with far fewer
    paragraphs broken in the middle of a sentence. On our lab index the score is unchanged (40.6): its numbers with a
    Persian comma are still misread (below).
  - **A scanned cover** keeps its title and text, as 3.5 did (71.2).
  - Cleaner text: dust no longer becomes a bullet or a «0», and fewer stray zero-width non-joiners.
  - The time a page is about the same (1.6 s on our lab scans, about 2.2 s on a real scanned book).
- **Scanned books in the app.** Importing a long scan no longer keeps every page's scan once the import is done (about
  0.8 GB after a 291-page book). During the import the browser could still reach 3–5 GB before it freed the pages
  already read (corrected in 3.7, which fixes it: the earlier «5.3 GB to about 0.7 GB» compared the peak with the memory
  after the import). The preview loads its pictures as they scroll into view (every export still carries them all).
- **The import report is honest about scanned pages.** A page OCR has not read yet says so («scanned, not read yet»),
  has no confidence and stays out of the mean; consecutive pages alike are one row («1–291»).
- **«Read with OCR» and its page range**: the range is empty by default — every scanned page —, with an example in the
  interface's language; Persian digits and every dash are accepted. A second range adds to the pages read before,
  which are kept for the session and not read again (before, a second range lost the first one's text). The button
  sits level with the range.
- **A document too large to keep**: when the browser's storage refuses its pictures, one line in the report says it
  will be gone once the page is closed.
- **PdfImporter 1.6** (the library): `report.pages` has the mode `scan` — a scanned page OCR has not read, its picture
  kept, `conf` null and out of `summary.conf`; `summary.scan` counts them; `ocr` is a page OCR read, or tried.
  `options.ocrCache`: a Map the caller keeps for one file, page number → its OCR result, taken and not read again.
- **PDF import, unknown fonts:** a digit read as a letter inside a number is read as a digit when the font uses that
  glyph nowhere else (a year whose 8 came out as a letter now reads 1385).
- **The PDF lab**: 270 PDFs (twelve new scans of our own text: columns, a list, a table, an index, running heads, a
  picture, a page frame, dust, a cover, labels, a part printed sideways). It now reads with Kelk's defaults, as the
  page does: numbers in ASCII digits and signs, ی/ک in a Persian document; its answer keys are written out the same
  way. Against 3.5 so measured, one file reads worse (below) and none other; corpus mean 94.5 → 94.9; golden and
  held-out means unchanged.

### Not yet

- **Running heads on real scanned books** stay in the text. OCR reads a head a little differently on each page, so
  its text does not repeat, and repetition is how running heads are found.
- **A dash printed at a line's start inside a paragraph** starts a list item. Tesseract reads it glued to the next
  word, and nothing yet compares it with the lines around it.
- **A part printed sideways** is kept as a picture, noted in the report: it is not read turned yet.
- **Numbers with a Persian comma** («۱۲، ۴۵») come back as one run of digits. Tesseract drops the comma and gives the
  digit groups in visual order.
- **A title set at about the body's size** comes out as a paragraph. On our lab page with dust this makes 3.6 score
  lower than 3.5 (79.6 → 72.9), though its text is cleaner.

## [3.5] — 2026-11-22

### Added

- **PDF import reads Arabic-script fonts it has never seen, as a cipher.** This completes 3.2's reading of fonts Kelk
  does not know. A Persian font that neither the file nor Kelk can name, and that is not close to a font Kelk ships (an
  old font with no names and no usable ToUnicode, for one), is solved as a substitution cipher: from the outlines of its
  glyphs, which glyphs join, and how Persian words are written. The reading is kept only when it reads as language. The
  report says «recovered, approximate», with the fonts and pages (Settings → Import → *Fonts Kelk does not know*, as in
  3.2): check that text against the PDF.
- **How well, on our lab files** (letters right, 3.4 → 3.5): body text in an unknown font 96.8 → 100 %, a CID-keyed CFF
  page 87.2 → 100 %, 3.3's CID-keyed page 85.2 → 100 %. Against fontprints, on fonts both can read: 99.6 % of 1,239
  letters on four faces the model never saw (digits and marks are less sure there: 57 % of 28 digits, 73 % of 37 marks).
- **The order**: fontprints (and rough prints) first, then the decipherment for Arabic-script fonts, then 3.2's shapes.
  Where the shapes and the decipherment both read a font, Kelk keeps the reading whose words fit Persian better.
- **Subsets**: many subsets of one font in one file are read together, as one font, with all their text.
- **Digits** come from the document itself: page numbers, numbered lists and years. On the lab's digits file, 47 of 47
  digits right (3.4: 66 %).
- **OCR's help for very short texts**, through 3.4's engine (the same progress steps, Cancel and report): a title and a
  year alone in an unknown font, a font read with doubt, or digits nothing counts. They follow Settings → *Scanned
  pages*: with «Read with OCR» they are read in the import; with «Ask» the report names the font (a new note) and offers
  «Read with OCR». Our lab case of a title and a year alone in an old Titr font: wrong without OCR, right with it.
- **The ToUnicode cross-check**: a file that names one glyph as two letters («ها» for a glyph drawn «ه»), where the
  text reads better with the glyph's shape, is now reported (a new note). The text stays as the file names it: never
  rewritten. A real ligature («لم») is not reported.

### Limits

- **Slower**: the step takes several seconds. On 15 pages of the lab's hardest files, about 8 s, and about twice that
  with OCR's help; on real files with such fonts, about 1.5–3 s, and up to about 15 s with OCR. The 3 s target was not
  met.
- **Not read yet**: a font with too few joining letters to tell it is Arabic script (our lab's title of 11 glyphs stays
  reported garbled); hollow (outline) faces are reported, not read; a digit with nothing to count it can still be read
  as a letter (one year in a lab file).
- **Persian only.** Arabic text needs a language model of its own.

### Changed

- **The PDF lab**: 258 PDFs (fourteen new: the decipherment's cases in typefaces Kelk neither ships nor fingerprints,
  and three in an old Titr face, with our own text). On 3.4's 244 files none scores worse and three read better:
  `distiller-cff--cff-cid-fa` 51.9 → 100, `distiller-cff--cff-type1c-fa` 68.9 → 100, `driver-print--unknown-serif-fa`
  71.1 → 100. Corpus mean 93.6 → 94.9; golden, random-style, metamorphic and held-out means unchanged. The feature model
  was set on the fonts Kelk ships only, never on the lab files.
- **Size**: the decipherment's parts (about 85 KB) and the Persian model 3.4's OCR already uses (about 560 KB) load
  only when a PDF needs them, never at startup, from file:// too. The app zip stays about 22 MB.
- **PdfImporter is 1.5** (its own version; Kelk's libraries are 3.5). The startup size budget rose by 1 KB (1,069,500 →
  1,070,500 bytes), for the new step's loader, its progress step and the report's two notes.

## [3.4] — 2026-11-22

### Added

- **OCR of scanned Persian pages**: a PDF page that is only a picture can now be read as text. Settings → Import →
  *Scanned pages*: «Ask» (the default), «Read with OCR», «Leave as pictures». With «Ask», the page stays a picture
  and the import report offers «Read with OCR» with a page range (the pages that need it, which you can narrow:
  `1-3, 7`). The import's progress names the page and line being read, and Cancel works as in any import; it stops
  within a line.
- **The engine**: Tesseract, through tesseract.js-core 7.0.0 and its Persian `fas` model from tessdata_best
  (Apache-2.0). Kelk finds the lines itself and Tesseract reads each one. The engine loads only on the first page
  read with OCR, never at startup. It adds about 9 MB to the app once unzipped; the app zip grows by about 5 MB
  (17.0 → 22.0 MB).
- **The report's own OCR section**: the pages read with OCR, each with a confidence (the share of its words Kelk
  knows) and notes: no line found, low confidence (under 70 %), may have columns, could not be read.
- **The figures**: on the lab's five one-column scanned pages of our own text, 0.21 % of the letters and 1.0 % of
  the words are wrong. On a real scan of about 300 pages from 1994, about 0.83 of the words are known words, about 2.6 s a page,
  and about a tenth of the pages are marked low-confidence.

### Limits

- **OCR pages are read as one column.** Columns, tables, lists, running heads and footers, and pictures inside the
  page are not handled yet. A page that seems to have two columns is noted «may have columns: the reading order may be
  wrong».
- **Persian text only.**
- **For a very large scanned file, read a page range at a time.** The import runs in the browser's memory, and a scan
  of hundreds of pages can be more than a browser tab holds.

### Changed

- **The PDF lab**: 244 PDFs (five new: scanned pages of our own text, read with OCR, and a page in two columns that
  must be noted). On 3.3's 239 files none scores worse. The scans read 100, 100, 99.4, 99.2 and 83.9 (the two-column
  page: its words are right, their order is not); without OCR they read 25–33. The headings scan's answer key was
  corrected to level 1 like the lab's other 46 one-level files, so its 74.2 → 99.2 comes from our key, not the
  importer. Golden, random-style and held-out means unchanged.
- **PdfImporter is 1.4** (its own version; Kelk's libraries are 3.4). The startup size budget rose by 7 KB
  (1,062,500 → 1,069,500 bytes), for the setting, the report's OCR data and the import's OCR steps; the report's OCR section, its button and their
  words load with the PDF importer.

## [3.3] — 2026-11-21

### Added

- **PDF import reads CFF fonts**: the compact Adobe fonts that Acrobat Distiller, InDesign and the Adobe PDF Library
  embed (FontFile3 Type 1C and CID-keyed). Kelk now reads their outlines, so a CFF font Kelk does not know is read by
  its letters' shapes, a known face by its rough prints, and a ZWNJ from the outlines — as TrueType fonts already were.
  On our lab files: a CID-keyed Persian page 27.6 → 51.9 (its body is still reported garbled: the shape reading takes
  that font's alef for «أ»), a renumbered one 20.0 → 68.9, Vazirmatn as CFF 25.0 → 61.9,
  the ZWNJ case 93.9 → 100. On a real report embedded that way, the Persian words read went from about 1,400 to about
  64,000. A CFF font no reading recovers is reported garbled, never passed off as text: where 3.2 let such text through
  unreported, the report now names it — so such a file's confidence can come out lower than before. Such files also
  import more slowly (about twice as long), since their fonts are read by their shapes.
- **Serif Latin**: the shapes of DejaVu Serif's letters (a build input only; the app ships no new font) let Kelk read
  an English page in a serif font it does not know — our Liberation Serif lab page 25.0 → 100. The reading's limits
  stayed as they were, set on the fonts Kelk ships: wrong readings are still accepted 0 % of the time. The cost,
  measured the same way: an English page in a font like Vazirmatn's Latin is now accepted less often (at 150 and 600
  letters, 12 → 3 of 12 test pages) — such a page is reported garbled, never read wrong.

### Fixed

- **Word's ت**: Word's «Save as PDF» names every ت «"» (U+0022) in its fonts' ToUnicode: the font's own cmap now wins
  in body text (our lab page's words 71 → 98 %). A real quotation mark keeps its name. Not yet: a short title in such a
  font, and real quotation marks around a Latin word in a Persian line.
- **Stretched letters**: a Nastaliq font that names its stretched forms as tatweels and the letter («ـــی») now gives
  the letter, without the tatweels. The font itself can still be reported garbled; that is being looked into.
- **Persian letters**: in a Persian text, ە and ھ now become ه too (as ي ك ى already became ی ک ی), in every import
  — PDF, Word/HTML, paste and sheets. Arabic keeps ى; a text with Urdu or Kurdish letters keeps its ە and ھ.
- **The PDF lab**: 239 PDFs (seven new: four CFF cases, a CFF font no reading recovers, Word's ت, the tatweel
  ToUnicode). On 3.2's 232 files none scores worse and one reads better (`driver-print--unknown-serif-en` 25.0 →
  100.0); `word-save--teh-fa` 60.5 → 74.1, `word-save--tatweel-fa` 92.2 → 100. Corpus mean 94.8 (the new files are
  hard on purpose); golden, random-style and held-out means unchanged.

### Changed

- **PdfImporter is 1.3** (its own version; Kelk's libraries are 3.3). The startup size budget rose by 0.5 KB, for
  the Persian letters rule.

## [3.2] — 2026-11-21

### Added

- **PDF import reads fonts Kelk does not know** — approximately. When a file does not name a font's letters (a print
  driver's renumbered font, for one) and Kelk has no fontprints of it, Kelk reads each letter from its shape, against
  the glyphs of the fonts it ships, and lets the letter pairs of Persian, Arabic and English choose between near
  shapes. The text is taken only when it reads as language; the report then says «recovered, approximate», with the
  fonts and pages, and those pages' confidence is lowered. Check such text against the PDF.
- **How well, honestly**: on our lab files, a Persian page in a typeface Kelk does not ship came back with **97.9 %**
  of its letters right; an English page in DejaVu Sans, 100 %. **Not read yet**: serif Latin (a Liberation Serif page
  stays reported, since Kelk ships no serif Latin face to compare with) and very short texts (a title of a few letters
  in such a font, alone on its page). A font no reading can recover is still reported, never passed off as text.
- **Settings → Import → *Fonts Kelk does not know***: «Read approximately» (default) or «Leave and report».

### Changed

- **The shapes load only when needed**: the glyph shapes of the fonts Kelk ships (300 KB) load the first time a PDF
  has such a font — never at startup, and from `file://` too.
- **PdfImporter is 1.2** (its own version; Kelk's libraries are 3.2).

### Fixed

- **The PDF lab**: 232 PDFs (three new: a Persian and an English page in fonts Kelk does not ship, and a page no
  reading can recover). No file scores worse than in 3.1; two read better (`driver-print--renumbered-en` 51.0 → 100.0,
  `driver-print--unknown-serif-fa` 25.0 → 71.1). Corpus mean 94.9 → 95.3; golden, random-style and held-out means
  unchanged. The limits of the reading were set on the fonts Kelk ships only, never on the lab files.

## [3.1] — 2026-11-18

### Added

- **PDF import says when text was lost**: the layout counts each page's letters in and out; text it drops on
  purpose (page furniture, pictures, a table's header row repeated on the next page) is not lost. Text gone with no
  known reason gets a new report note, «Compare it with the PDF». It found one fault already: a table row cut by the
  page break is dropped (to fix later).
- **The Guide names Excel and CSV** (import of .xlsx and .csv, the Excel view and its XLSX and CSV exports), and
  it and the about-and-samples document carry a copyright note: Kelk converts a file, it does not change who owns
  its content.

### Changed

- **Cells merged over rows come in their first row only** by default (Settings → Import → *Cells merged over rows*;
  «Repeat in each row» is still there): the same for Word, HTML, PDF and XLSX import.
- **ASCII numbers and Persian letters in every import**: the two import settings (digits as ASCII; Arabic ي and ك
  as Persian ی and ک in a Persian text) now change the Markdown of every import and rich paste — Word, HTML, CSV and
  XLSX as well as PDF — so the preview and every export get the same text. Typed text and an opened .md file are
  left as they are, and so is code.
- **A PDF does not come in from a zip**, like an XLSX: import it on its own (each PDF has its own report). The import
  window lists it apart, with the reason.
- **The app's zip is smaller**: `kelk_3.1.zip` holds the app, its sample documents, the README, the license and the
  notices — no tests, tools or other docs; `kelk-with-pdf-lab_3.1.zip` is the whole repository.
- **PdfImporter is 1.1** (its own version; Kelk's libraries are 3.1).

### Fixed

- **PDF import reads wkhtmltopdf's Persian and Arabic fonts**: wkhtmltopdf rebuilds a font's outlines and names some
  of its letters as Latin letters, digits and signs. Kelk now knows such a font by its glyphs' advances and contours
  (rough prints, beside the fontprints) and takes those letters from the font itself: the lab's five wkhtmltopdf
  files read 52.6–71.8 → 58.1–77.9.
- **PDF import reads every stream whose length is a reference** («/Length 12 0 R», as LibreOffice writes them): it
  was taken for a length of 1 and the stream lost — a page's /ActualText went unread (a ligature's letters lost), and
  the repairs that read a font's program skipped such files.
- **The PDF lab**: 229 PDFs; no file scores worse than in 3.0, and nine read better — the five wkhtmltopdf files
  among them. Corpus mean 95.7 → 95.8, golden 93.0 → 93.4, random-style sets 89.2 → 89.6 and 88.3 → 88.5, held-out
  means unchanged.

## [3.0] — 2026-11-17

### Added

- **PDF import reads designed pages from browsers** — a booklet's chapters, a printed mail: a contents page of number
  badges comes back as a numbered list, a chapter's badge and title as one heading, a drop cap as its word's first
  letter, a callout box as a quote with its bold label, cards side by side one after the other, terms drawn in boxes
  with «+» and «=» as one line, a drawing with short labels as one picture (its labels in the picture's description),
  a link drawn as a button as a plain link.
- **PDF import reads a printed mail's head**: the subject as bold text, then the sender, the addressee and the date;
  the mail's own headings keep their levels.
- **PDF import reads report tables better**: a header ruled column by column over a borderless body, a table beside a
  page's tiled border (its first column was lost), header cells of several centred lines (they came back a row per
  line), a band over some columns kept in the header as a column group.

### Changed

- **«label: value» lines are paragraphs of their own** in PDF import, everywhere (a footer's fields, contact lines,
  a workshop's «مدرس: …» and «زمان: …»).
- **The PDF lab**: 227 PDFs; no file scores worse than in 2.9, and 14 read better — among them
  `chrome-booklet--booklet-cards-fa` 45.4 → 88.9, `chrome-mail--mail-fa` 70.4 → 100, `word-hidden--hidden-fa`
  86.7 → 100, the report tables `word-report--ruled-header-fa`, `--span-header-fa`, `--tall-header-fa` and
  `--group-header-fa` 75–80 → 100; the corpus mean 94.6 → 95.7. Kelk's own golden snapshots `emoji` and
  `symbol-fallback` keep their source's paragraphs apart.

### Fixed

- **PDF import**: bold in a variable font at small sizes (Chromium's Vazirmatn) came back plain; a «label: value»
  line with a Persian label and a Latin value read value first; numbered headings of the body's size came back half
  headings, half list items; a white title on a dark band read as a quote; dash-marked bold labels read as headings
  with a «\-»; a dash ending a line lost the space after it; a lone kashida stayed on a page whose other lines lost
  theirs.

## [2.9] — 2026-11-17

### Added

- **PDF import reads a font it knows by its shapes.** When a file names a font's letters wrong — a wrong ToUnicode,
  or codes renumbered by a print driver — and the font is one Kelk knows (Vazirmatn, Sahel, the B fonts and nine
  «2 …» faces), each glyph is named by its outline instead. In a font the file names right but for a few glyphs,
  only those are corrected: brackets read as «م», a thousands comma read as a stop in the B fonts. The report says
  when it was done.
- **PDF import knows more Persian fonts by their shapes**: IRANSans, IRANYekan, IranNastaliq (both versions), the
  «2 …» fonts and the other B fonts — 156 faces in all —, so a file that names their letters wrong is read right. The table of shapes
  writes a font shared under two names once.
- **PDF import says when a font's text cannot be read.** Some files do not name their letters right (a wrong or
  missing ToUnicode): the text came out scrambled, and the report still showed a high confidence. Kelk now reads each
  font's text and checks that it is language; when it is not, the report says so (the fonts and the pages) and those
  pages' confidence falls. (A font Kelk does not know stays as the file names it.)
- **Hidden text in a PDF is shown, not dropped or mixed into the text**: text off the page, white on white, too small
  to read, or invisible with no picture under it comes in a marked block — at the end of the document, in place, or
  left out (Settings → Hidden text in a PDF) — and the report names it. Such text can carry hidden instructions for AI
  tools: check it, and in most cases delete it. The block is one quote, its pieces code blocks inside it, so it is
  seen and deleted as one and nothing in it is rendered. Its note is in the document's language; when the document's
  text cannot be read (garbled fonts), in the language the file declares or the interface's.
- **GitHub alerts in every export**: `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` and `[!CAUTION]` come out as a
  quote with a bold label in the quote's language (Persian, Arabic or English) in HTML, Word and PDF — no raw
  «[!WARNING]» text. The preview and the HTML export draw them as GitHub does: the kind's colour and icon, a title.
  The slides keep their callouts.
- **A code block the fence calls text** (` ```text `) is labelled «text», not «code», in the preview and the exports.

### Changed

- **The PDF lab** (`tests/pdf-lab/`): 227 PDFs (22 new, made by our own scripts from the habits of real files, with
  no personal metadata): Word's B fonts with a wrong ToUnicode, print drivers' renumbered fonts, hidden text, lists
  typed every way, a cover page in an unknown font — and, ahead of 3.0, report tables, designed pages and lines,
  failing on purpose until that work. No file scores worse than in 2.8; read better: `driver-print--renumbered-fa`
  0.6 → 97.7, `word-bfonts--tounicode-fa` 69.2 → 100, `word-hidden--hidden-fa` 37.5 → 86.7,
  `driver-print--renumbered-en` 1.3 → 51.0 (reported garbled: a font Kelk does not know). `expect.json` says what each
  file's report must say.
- **The stress check** counts opening a file apart from the import's own steps: pdf.js reads a large file's structure
  in one piece, which no step of Kelk can break.

### Fixed

- **PDF import**: a number with its period or closing bracket typed right against the item's word — «1)…», «۳)…»,
  «2.Item» — and a bullet so typed («•Item») start a list item, the same as with a space, in either direction. Right
  to left only some had (those whose first letter has no joining forms): a list came out half items, half paragraphs.
  Every ordered item is written «1.» in Markdown, whatever its delimiter in the PDF.
- **PDF import**: a file of two pages whose text could not be read crashed the import.
- **PDF import**: blank lines of a cover page set in a bold font no longer come out as rows of «�» (a space the file
  names by its glyph number); a short title or a year in a font Kelk does not know, whose letters come out as
  accented Latin, is now reported as unreadable.

## [2.8] — 2026-11-12

### Changed

- **One Copy report per report panel**, the same in every panel (PDF, DOCX, HTML and XLSX imports, the Excel summary,
  the slide-format check): the whole report as Markdown — the findings as a list; the pages not read in full and the
  file's information as GFM tables. File information's own *Copy as a table* button is gone.
- **The import report reads more easily**: more room between findings, the file information's rows ruled, and the
  panel a little taller on small screens.
- **A lighter startup**: 1.05 MB instead of 1.65 MB. The Word and PDF builders load on their first export, the
  PowerPoint builder and the slides on the first use of the Slides view; the first export names the step («… (first
  time only)»). The exported files are the same, byte for byte.
- **The PDF lab's baseline**: its fuzz means come from the current fuzz generator, written on the CI runner.

### Fixed

- **PDF import, right to left: borderless tables at the text's own line height** come back as tables, not paragraphs
  (a «left»-aligned first column against right-aligned numbers left the cells only their padding apart). Lab: a new
  Persian file, tables 0 → 100; two fuzz files +14 each; no file worse.
- **The Excel import's summary** shows its whole table (it had shrunk to one row with a scroll bar of its own) and has
  *Copy report*.
- **Scroll sync only side by side**: in one column (a narrow window, a phone, or the Single column layout) the editor
  and the preview no longer scroll together; the setting is kept and applies again side by side. Its label says so.

## [2.7] — 2026-11-11

PDF import, right to left, and the imported file's information; every progress step named.

### Added

- **The imported file's information** in the import report, closed under it: what the file says, as written — for a
  PDF its title, author, application and producer, dates, PDF version, pages, page size, language, tags, bookmarks
  and fonts; for a DOCX or an XLSX its document properties; for an HTML page its title and generator. What Kelk infers
  (the application, the drawing engine, the production path) is a group of its own, labelled a guess, with its
  evidence; the operating system only when the file itself names it, never from the fonts. DOCX and HTML imports
  get the same report panel when they have something to show.
- **Copy the file information as a table**: a button under it copies it as Markdown (GFM) tables — the file's own
  words, then Kelk's guesses with their evidence.

### Changed

- **Every progress state names its step** (the rule since 2.7: no generic progress anywhere in Kelk): one step helper for
  every task, in fa / en / ar; a state without its step is refused. The slides preview's window shows the step named
  before it opened (it opened with an empty line).
- **Imports name every step**: the PDF reader and importer loading on first use, reading the file, opening the PDF,
  then each page; a Word file's reader and its conversion; a zip's files one by one; CSV and XLSX reading, the
  Markdown, the editor and the Excel view.
- **Exports name every step**: the library on first use, the fonts, the formulas' font, the build, the fonts
  embedded (by name); the page repaints before a builder holds it, so its step shows. The bar stands still while a
  builder works (a moving bar: TODO.md).
- **The import report stays open 5 seconds** after an import (was 3), then collapses to its head line.
- **The Excel samples show an LTR sheet next to RTL ones**: the Persian and Arabic samples' *Products* sheet is all
  English, so it opens left to right; the English sample has no Persian sheet, only a small *Other scripts* sheet with
  a few Persian and Arabic cells (it opens right to left, by the rule of any RTL cell).
- **Excel: wrapping split in two** (Settings → Excel): *Wrap text in header rows* (default: all cells) and *Wrap text in
  other rows* (default: none, as before), in the page and in `XlsxBuilder` (`excel.wrapHead`, `excel.wrap`). Columns
  keep their widths; a header wraps when its column is narrower than its text or it holds a `<br>`, and only then
  loses its fixed height.
- **The PDF lab** (`tests/pdf-lab/`): 204 PDFs (8 new, made by our own scripts, with no personal metadata), a fifth
  wkhtmltopdf fuzz generator; the gate passed with no file worse.

### Fixed

- **PDF import, right to left: brackets from LibreOffice** the right way round: its files name a bracket by the logical
  character, not the shape drawn, and came out «)NAS(» (every bracket of the LibreOffice-path lab files: 0 → 100).
- **PDF import, right to left: LibreOffice's lists** — a bullet or a number set right against the item's first word
  («•نسخهٔ روزانه», «1.نسخهٔ اصلی») is the item's mark; the lists had come out as paragraphs.
- **PDF import, right to left: lists set flush left** are one level: every shorter item had been read a level deeper.
- **PDF import of a long document** holds the page less: a pause between the steps that read every page (the lab's
  joined PDF: its longest stretch about a third shorter).
- **PDF import: italic from a slanted font** — most Persian and Arabic fonts have no italic face, and a browser
  slants them: that text is italic now (it came back plain).
- **PDF import: a quote in italic** (a stylesheet's `blockquote { font-style: italic }`) is a quote again where it
  stood right after a list, or was two short lines: it had become the last item's text or a plain paragraph.
- **PDF import, right to left: borderless tables** — a Persian or Arabic document is known to draw its word spaces
  again, so a gap with no space in it can be a cell boundary (some tables had come out as one line per row).

## [2.6] — 2026-11-10

Excel and CSV: the standalone CSV / Markdown ⇆ XLSX page joins Kelk.

### Added

- **The Excel view** (Preview → Document | Slides | Excel): each Markdown table is a sheet, named by the heading or
  bold line above it. The preview shows a block per sheet — name, rows, columns, its first 20 rows — scrolling
  sideways inside the block with the header row fixed, on a phone too, in the light and dark theme. A text without
  a table keeps its view, with a report. The view loads on first use.
- **XLSX and CSV export**: a formatted workbook — a right-to-left sheet when the text is, fonts and alignment by
  content, a colored, frozen header row with a filter, stripes, borders, column widths, print setup; leading zeros
  and numbers of more than 15 digits stay text, links stay links, `<br>` is a line break in the cell — and a zip with
  one CSV per sheet. The workbook's properties name Kelk 2.6 and the document's title, as the other files do.
  **Settings → Excel** holds the options (one sheet per table or all in one, wrapping, borders,
  colors, paper, margins, the CSV separator …). **Settings → Fonts → «Other fonts for XLSX»**, on by default
  (B Nazanin, Calibri): Excel cannot embed fonts, and the view says so.
- **CSV and XLSX import**: each sheet becomes a `##` heading and a table in the editor. A CSV's encoding — UTF-8,
  UTF-16 or Windows-1256 (Persian Excel's «CSV (Comma delimited)») — and separator are found by themselves; in a
  Persian CSV, ي and ك become ی and ک. Several CSVs or a zip of them open the order dialog, with each file's rows,
  columns, encoding and separator; a zip with CSVs and documents asks which kind to import. An XLSX comes in on its
  own, with the values Excel shows; merged cells follow Settings → Import. The import report shows a summary table of
  the sheets. More than 100,000 cells is refused (the editor would slow down).
- **Paste in the Excel view**: CSV or tab-separated text becomes a heading and a table (Shift pastes it as it is);
  cells copied from Excel or a web page get a «Table N» heading; a paste with tables shows the summary.
- **An Excel sample** in three languages (Persian and English text, leading zeros, long numbers, dates, links, a
  wide table); each view now opens its own sample.
- **Library**: `lib/XlsxBuilder.js` (Markdown tables → .xlsx and CSV; SheetJS 0.20.3, loaded on demand) and
  `lib/SheetImporter.js` (CSV and .xlsx → Markdown; PapaParse 5.7.0), documented in lib/README.

### Changed

- **Wide tables in the preview** behave like fenced code: when a table's columns cannot fit the pane without breaking
  words, its cells keep their lines and the table scrolls sideways in its own block. Narrower tables still fit.
- **Words and pictures**: the tagline, the editor's placeholder, the README (fa, en, ar), About Kelk and samples
  (new section 3.2, «Excel and CSV», with its three flows), the link preview and the screenshots name Excel and CSV.

## [2.5] — 2026-11-09

### Added

- **Fonts embedded in DOCX and PPTX** (Settings → Fonts → «Embed fonts in DOCX and PPTX», on by default): the
  text, Latin and code fonts a file uses that Kelk ships (Vazirmatn, Sahel, Vazir Code Hack …), regular and bold,
  go into the file, so it shows them on a computer without them; Word's and PowerPoint's «Embed fonts in the
  file» is on. The DOCX holds them obfuscated (ECMA-376 §17.8.1), the PPTX in the Embedded OpenType format
  PowerPoint uses. The export's message says how much they added. A font typed under «Other fonts for DOCX and
  PPTX» that Kelk does not ship is named only, as before.

### Changed

- **One Fonts pane** (Settings → «فونت (قلم)» / Fonts / الخطوط): every font setting in one place — the text font,
  the Latin font, the code font and their sizes, the installed-font check and the font download. By default one
  choice serves the preview and every output (HTML, PDF, DOC, DOCX, PPTX); «Other fonts for DOCX and PPTX» gives
  those two fonts of their own, and only there may any installed font be typed. The Latin list is Calibri, Arial,
  Tahoma and Times New Roman in every language, or the text font's own Latin letters (the default); the PDF, which
  carries its fonts, writes a system Latin font's text with the text font's letters. The Word group and «Preview
  with the Word fonts» are gone; a profile with Word fonts typed keeps them as fonts of its own (schema 2). Since one
  choice serves every output, a DOCX or PPTX names Vazirmatn by default in English and Arabic too (2.4: Arial and
  Calibri), and carries it (embedded fonts, above).
- **B Nazanin and B Mitra** in the text font list, for the preview (their TTFs as they are, loaded on first choice),
  PDF, HTML, DOCX and PPTX; B Titr for PDF. They have no Latin letters: Latin text takes Times New Roman (DejaVu
  Sans in the PDF) unless a Latin font is chosen. The font download adds them in `borna-rayaneh/`, with its
  `NOTICE.txt`. (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt.
- **The slide check also runs when text comes in while the Slides view is on**: a paste (Ctrl+V or the Paste
  buttons) or an import that is plainly not in slide format switches to the document view, with the same report
  (its button makes slides anyway). Editing — typing, deleting, cut, undo and redo, replace — never switches the
  view; a PPTX export checks the text again and, when it no longer fits, shows the report with «Export PPTX
  anyway».
- Settings → Fonts: one button, «وب‌سایت Vazirmatn و Sahel», for both fonts' page (rastikerdar.github.io).
- The B fonts: their NOTICE lists the three files they were obtained from (BNAZANIN.rar, BMITRA.rar,
  BTITRBD.rar); Settings → Fonts has a button to Borna Rayaneh's website; a DOCX or PPTX names them with their
  Arabic character set (178), embedded or not.

### Fixed

- The document view no longer builds slides: a slides build still under way when the view changes (or overtaken
  by a newer one) stops at its next step, and its progress window closes; nothing builds slides outside Slides.
- The first slides build opens its progress window at once (it waited 300 ms, which a long first build — the
  libraries, the formulas, every slide's layout — stretched to a second or two); later builds still wait 300 ms.
- Settings → Fonts: with «Other fonts for DOCX and PPTX» ticked, a font not installed on this computer is said
  so again, in red (as Word's settings did). The check asks for the system font itself (CSS `local()`): the page's
  own web fonts — Vazirmatn, a B font once chosen — no longer pass for installed ones. The text font list has no
  such note (Kelk ships those fonts); the Latin list keeps it.

### Development

- Publishing a release comes only after the release PR (the one that changes the version) is merged:
  `CLAUDE.md` and `docs/RELEASING.md` section 6 say so, and that the request to publish is a message of its own.
- Every pull request targets `main`; one that builds on another unmerged one says so at the top, with the merge
  order and the button to use (`CLAUDE.md`).
- The startup size budget is 1,613,500 bytes (+12.5 KB over 2.4): the Fonts pane, the slide check's hooks, the
  «not installed» check, font embedding's option and message (`lib/FontEmbed.js` loads on demand). Loading the
  slides view on demand (2.6) gives far more back.

## [2.4] — 2026-11-09

A simpler page: the export buttons follow the view, a check before making slides, progress for slides work, and a
preview that scrolls on a phone.

### Added

- **A slide-format check**: switching to the Slides view checks the text, leniently. A text plainly not in slide
  format (no `##` headings, or slides far too long for a slide) stays in the document view, with a report that says
  why, a button to make slides anyway and one to copy the slide prompt.
- **Progress for slides work**: PowerPoint export shows its steps and a bar (preparing, writing the file, slide N of
  M, compressing); the slides preview shows its steps in the same progress window (the icon set on first use, formulas,
  pictures, laying out slide N of M) when the work lasts longer than 300 ms — never while typing a short deck. For
  the preview the window is not modal: it takes no focus from the editor, clicks pass through it, and the page
  stays usable.

### Changed

- **The export buttons follow the view**: DOCX, PDF, HTML and DOC in the document view, PPTX alone in the Slides
  view; Ctrl+Enter exports the view's own format.
- Settings → Word: its heading stands out in the document view, as Settings → Slides' does in the Slides view.
- The tagline draws the two-way conversion with an icon (Markdown ⇆ Word, PowerPoint, PDF and HTML), the same in
  every font; the page title and its meta tags keep it as text, with en dashes (less room in a browser tab).
- Settings → Word: the font download is one zip of the Persian fonts, `persian-fonts-ttf.zip` (was
  `vazirmatn-sahel-ttf.zip`), its button no longer naming two fonts; the fonts' web pages are two links, Vazirmatn
  and Sahel.

### Fixed

- **On a phone** (one column), the preview did not scroll with a finger, and a finger on it did not scroll the page
  either, even with the preview empty.
- The Slides view no longer requests a file named `placeholder` for each picture written `![…](placeholder)` (the
  slides sample's).

### Development

- The slide-format check, its words and its report content load on the first switch to the Slides view
  (`scripts/slidecheck.js`): the report panel shows another module's content (`Kelk.ui.report.custom`), and
  `tools/check-i18n.js` reads the words of modules loaded on demand.
- `PptxBuilder`: `model({ onProgress })` (formulas, pictures, the layout slide by slide, pausing every 20 slides)
  and `toBlob(model, { onProgress })` (build, write, slides, zip).
- One progress window across the app: `Kelk.ui.bar()` shows the task window (`#task`) without making it
  modal, and a task takes it over. The startup size budget is 1,601,000 bytes (+16 KB over 2.3, for 2.4's page items), its reasons noted in
  `tools/size-budget.json`; loading the whole slides view on demand is planned for 2.5.
- The working instructions moved from `docs/WORKING.md` to `CLAUDE.md` at the root; the owner's release steps,
  click by click, and the release notes format are now in `docs/RELEASING.md` (section 6). Related low-risk items
  share a pull request, one commit each.

## [2.3] — 2026-11-05

Word tables and forms: lists and merged cells in a table's cells, a table's title, and a form's pairs in one order.

### Added

- Settings → Import → **Cells merged over rows**: *Repeat in each row* (default) or *First row only*, for Word,
  HTML and PDF import (`importer.mergedRows`; the `mergedRows` option of `MarkdownImporter` and `PdfImporter`). A
  cell merged over columns is written once either way.

### Changed

- **A table's title is bold text, not a heading**: «جدول 2- …», «Table 3: …» over or under its table — set as a
  heading, set plain, or as the table's merged first row — comes back bold and stays out of the outline. A sheet's
  title row that does not start so stays a heading.
- **A form's pairs in one order**: a block of «label: value» pairs over a table (a payslip's, a library card's) is a
  list, row by row, as a form's pairs elsewhere already were (before: paragraphs, column by column).

### Fixed

- **Lists in a table's cells** (Word PDFs): a cell of «- …» items came back as one run-on line; each item now keeps
  its line. A cell of numbered items («1) …», the text hanging after the number) broke the table — the items left
  it as bold list items and its part on the next page was not joined; they now stay in their cell, each on its
  line, and the row cut by the page break joins the row above.
- **Merged cells in PDF tables** (Word): a value merged over rows came back in its first row only (now repeated,
  as set); a band over some columns above the header row took a column of the header (now a paragraph over the
  table); a band between two groups of rows stood in the middle of a row (now a row of its own, bold in its first
  cell).
- **Merged cells in Word and HTML import**: a row with a cell merged into it from above came back one cell short,
  its cells shifted a column; the table is now filled out, as for PDF.
- **A form's header**: an invoice's title set in the middle of its header, its date and number at the far side,
  came back between the two pairs; it now comes first.

### Development

- `docs/WORKING.md`: how we work — where a new session starts reading, the agreements (the owner merges and
  releases; private files never in the repository), the release steps click by click, a few words on git and CI.
- The release zips are built by CI: `tools/build-release.sh`, run by `.github/workflows/release.yml` on a
  published release (attached to it) or by hand (Actions → release → Run workflow).
- A pull request from an automated scanner (CWE-918 in `scripts/importer.js`) was reviewed and closed: the image
  URI there is made by Kelk itself (`canvas.toDataURL`), never taken from the PDF.

### PDF lab

- Three new Persian Word pages for 2.3 (`make-word23-rtl.py`): cells of dash and numbered items in a table over two
  pages (its page now breaks inside the numbered row, as the real file's did), merged cells and bands, a merged
  title row; and a designed booklet from Chromium for 2.4
  (`make-booklet.js`, 45.4, failing on purpose until then). 196 PDFs.
- `word-longcells--long-cells-fa` 59.0 → 100.0, `word-merged--merged-cells-fa` 61.3 → 100.0,
  `word-titlerow--title-row-fa` 100.0; `chrome-form--form`, `--form-fa` order 98 → 100.
- Expected Markdown changed with the decisions above: table titles bold (`frame-table-fa`, `sides-fa`, corpus and
  golden), a table's preamble as a list row by row (`form-row-fa`: 88.0 with the old code, 100.0 with the new).
- The gate passed at every step with no file worse: corpus 95.0 → 95.5 (with the new cases; 2.2 ended at 95.7
  without them), real held-out 84.5.

## [2.2] — 2026-11-04

PDF import: faster on long files, Persian text from fonts with a scrambled character map, a table's first column
inside a page border, and a form's fields over a table.

### Fixed

- **Long PDFs no longer stall at «Building lines»:** the import waited up to 300 ms for every picture pdf.js had
  not decoded yet, one after another, and none ever arrived. A 137-page Word book imports in about 16 s instead of
  100 s, a 46-page report in 7 s instead of 43 — the same Markdown.
- **Persian text read as gibberish** (a Word font through another PDF program whose ToUnicode names almost every
  letter wrong, «ثٝ» for «به»): the font's own joining forms show which reading is right, and the text comes back.
- **A table's first column lost** when the table is a few points wider than the text inside a page's art border:
  Word draws its frame a piece a row, and the pieces were taken for the border.
- **A form's «label: value» fields over a table:** a box of them in the table's frame came back as one paragraph,
  or after the table; each pair is now its own paragraph or item, before the table.

### PDF lab

- Four new Persian Word pages, one for each fix (`make-word22-rtl.py`): 94.5, 97.0, 80.5 and 72.8 before, 100 now.
  The gate passed with no file worse: corpus 95.6 → 95.7 (192 PDFs), golden 92.7, held out 86.0, real held-out 84.5.

## [2.1] — 2026-11-04

The import's progress and report made clearer, the version beside the name, and a new prompt for slides.

### Changed

- **PDF import progress:** the bar runs through every step — reading the pages, repairing fonts, building lines,
  laying out, writing the Markdown — instead of standing on the last page for most of a large file's time.
- **The import report** comes with every PDF import, the same panel whatever the file (a clean one in the calm
  color, without the safe-mode button); it collapses to its head after 3 seconds (`config.reportOpenMs`) and its
  toggle opens it again. It belongs to its text: Clear, a sample or another import hides it, Undo brings it back.
- The version beside the name, linking to its release notes.
- Settings → Slides: the prompt for AI models plans the deck first and chooses each slide's form from its content
  (tables for comparisons, charts for numbers, cards for parallel ideas).
- The link preview image (`assets/og-image.png`) shows PowerPoint and PDF import.

### Fixed

- Settings beside a maximized panel at 901–1100 px (a zoomed window) had its label lying flat: it stays below the
  panel there, as the layout around it.

### Documentation

- `docs/RELEASING.md`: the release checklist.

## [2.0] — 2026-11-03

The third release. Kelk reads **PDF** — a PDF becomes Markdown again — and writes a fifth output, **PowerPoint**:
the Markdown on screen becomes an editable .pptx deck. Both in the browser, offline. The libraries in `lib/` are
2.0; the new `PdfImporter` and `PptxBuilder` are 1.0 (the slide convention: `lib/SLIDES.md`).

PDF import, where it stands: a lab of 188 PDFs — 144 from our generators (96.2 on average), 44 from Word, Excel,
PowerPoint, Microsoft Print to PDF, Edge, Chrome and Firefox on Windows — reads at 95.6 on the 171 open files (84.5 on
the 17 held out);
style-fuzzed PDFs in English, Persian and Arabic at 86.8 (held out 88.0), right-to-left ones the weaker side. Also
weak: Persian PDFs from wkhtmltopdf and LibreOffice's HTML import, borderless two-column tables, turned text,
formulas from other programs; a scan needs an OCR layer. How it
works and its limits: `lib/PDFIMPORT.md`.

### Added — slides (PowerPoint)

- **Document | Slides** above the preview shows the same text as slides, with each slide's layout and
  warnings and its speaker notes. **PPTX** sits in the export bar (Ctrl+Alt+Enter); **Present** (F5)
  shows the slides full screen.
- **The convention:** the first `#` is the title slide, later `#`s are numbered section slides and the
  last one is the closing slide. Every `##` is a slide, a `<!-- … -->` comment holds its speaker notes,
  `> [!NOTE]` and the other GitHub alerts are callouts, and front matter sets the title, footer,
  direction, theme and size.
- **Layouts from the content:** cards, steps, stats, statement, quote, columns, a picture beside a list,
  and an agenda made from the sections. `<!-- layout: … -->` chooses one by name, and **timelines** are
  horizontal or vertical, with one date highlighted.
- **Diagrams as PowerPoint shapes:** process (chevrons), cycle, pyramid, funnel, hierarchy (from a
  nested list), matrix and Venn. All of them stay editable.
- **Native charts from tables:** `<!-- chart: column -->` before a table makes a column, bar, line,
  area, pie, doughnut or radar chart (stacked, percent, labels). Edit Data opens the chart's sheet.
- **Icons:** any Lucide name (`:rocket:`) or an emoji before an item's label.
- **Right to left:** the slides are mirrored and each paragraph takes its direction from BidiCore.
  Persian and Arabic text and English text each get their own font and language. Table columns and
  chart categories start on the right.
- **Text that fits:** text is measured and shrunk down to 70%. A long list or table continues on the
  next slide, and the preview marks any text that still overflows.
- Titles go into real title placeholders, so the outline view and accessibility tools work. Code stays
  colored and editable under its language label (as in Word and PDF), and pictures keep their size.
- **Formulas are PowerPoint's own equations** (OMML), display and inline, editable in PowerPoint's
  equation editor as in the Word output. Programs that do not read them show the formula's picture.
- **Sections:** each `#` also starts a PowerPoint section, so the slide sorter groups the slides.
- **The deck's identity:** `logo:` puts a logo on the title, section and closing slides and at the end of
  every title row, like a letterhead; without one, the document's logo (Header and footer) is used.
  `tagline:` adds a brand line to the title and closing slides, `classification:` a badge («Internal»,
  «محرمانه») on every slide, `contact:` a line on the closing slide. Settings → Slides: logo on every slide,
  the cover only, or none.
- **Bullets and title marks:** the list bullet (• ○ ▪ ❖ ➢ ✓ ❑ –) and the mark beside titles (steps, bar,
  none — each theme has its own) are settings, or `bullet:` and `decoration:` in the front matter.
- **A deck's front matter is its default, and Settings override it:** a `theme:` (or colors, bullet, title
  mark, aspect, footer) written into the deck shows in Settings → Slides as the deck's value; picking
  another one there changes this deck at once, for this document only — the settings kept for other decks
  stay as they were. A note under the theme lists what the deck brings and what was changed, with a link
  back to the deck's own values; another document starts from its own front matter again.
- A `statement` directive on a slide with a chart no longer drops the chart: the layout follows the
  content, with a warning.
- **Title slide:** a picture under the first `#` (an SVG logo too) stands over the title, and
  `presenter:` in the front matter adds “Presenter: …” in the deck's language.
- **Ten themes** with general names: Modern Emerald, Scholarly Blue, Corporate Blue, Tech Dark (dark
  slides), Tech Warm, Minimal Mono, Ocean Teal, Sunset Coral, Forest Green and Royal Purple. Text on every
  fill is white or black according to the fill's luminance.
- **Right to left in PowerPoint:** each run is split by script, decided over the whole paragraph. Spaces,
  «», brackets and dashes take the side they belong to (`(ML)`, `فارسی — English`, `فارسی - 2024`), and
  digits stay Latin. Every run states its direction (`a:rtl`) and every paragraph keeps one set of
  paragraph properties. Speaker notes are right to left, line by line, in the deck's fonts; the theme's
  complex-script font is the bidi font, so charts are no longer drawn in Times New Roman. A list mixing
  Persian and English items keeps the deck's direction.
- **Settings → Slides** comes after the Word group. Its heading stands out in the Slides view, and a note
  says which other settings reach the slides. It sets the theme, two colors, light or dark title slides,
  16:9 or 4:3, text size, timeline direction, footer, slide and section numbers, PowerPoint sections, speaker notes,
  automatic layouts, and long slides split. A button copies the convention as a prompt for AI models,
  with its rules for nesting.
- **A light preview:** the first two slides are drawn at once and the rest as they scroll into view. In
  the Slides view the hidden document is drawn only when an export needs it. Pictures and icons are
  read once.
- **Slides sample:** “AI literacy” (generative, general-purpose AI) in fa, en and ar, 33 slides that use
  every layout, both charts, every diagram, Lucide icons and emoji, an SVG logo and a presenter, code,
  display and inline formulas, a quote, callouts and speaker notes. It opens with the sample button in the Slides view. A sample written for the other
  view is swapped when the view changes, with a toast; Undo brings the text back.
- **Word fonts in PowerPoint:** the Word fonts set in Settings (complex scripts and Latin) are the deck's
  fonts too — they were read from the wrong place and the deck stayed in Vazirmatn. The slides preview
  redraws when they change.
- **File names:** the exports take the name of the file on screen — an imported file or the sample
  (`slides-sample.fa.pptx`), also after a reload of a text an older version stored.

### Added — PDF import

- **Import a .pdf** like a .docx or .html: drop it on the Markdown panel or pick it with Import.
- **Text and direction:** words, spaces and lines rebuilt from where each glyph is drawn; the direction of every
  paragraph, cell and list item from its own letters; numbers in the order the page shows them.
- **Persian and Arabic:** wrong character maps (ToUnicode) repaired against the font itself; ZWNJs the file never
  drew put back; Arabic ي ك and digits written as Persian and ASCII (two settings, on by default).
- **Structure:** headings, lists, quotes, code, tables (ruled, borderless, merged cells, across pages), links,
  footnotes and endnotes, tables of contents, forms, letter heads.
- **Pages:** running heads and footers, page numbers, borders and banners left out; columns and sidebars read in
  order; pictures kept as pictures and text over them kept as text.
- **Producers:** Word, Microsoft Print to PDF, Excel, PowerPoint, LibreOffice, Chrome, Edge, Firefox, Opera,
  Prince, iText, Acrobat, InDesign, wkhtmltopdf, pandoc, LaTeX, ReportLab, OCR layers.
- **It says what may be wrong:** pages with unreadable characters, words run together or text under a picture;
  scans, password-protected and damaged files — in the interface's three languages.

- **An import report** instead of toasts: page by page, what was read in full, what may be wrong (characters a font
  could not name, words run together, text under a picture) and how the page was read. A PDF that was not read well
  can be imported again in **safe mode** (headings and paragraphs only).
- Pages set upright by the PDF's own rotation (Word landscape pages, upside-down pages) are read upright; a diagonal
  watermark stays out of the text; text and its `/ActualText` are read from compressed object streams too.
- The importer loads on the first PDF import (the page starts lighter).

### Added — formulas through PDF

- PdfBuilder writes each formula's LaTeX into the PDF (an `/ActualText` span and an XMP map); PdfImporter gives it
  back exactly as `$…$` / `$$…$$`. `setMath({ source: false })` turns it off.

### Added — import and export in the app

- **Several files at once, and .zip:** picked or dropped together, they become one document in name order (numbers
  in numeric order), each after a separator chosen in Settings (its name and a rule, a rule, or a blank line). A
  zip's md, txt, html, docx and pdf files are imported, and its images found by the paths the text gives them
  (JSZip, loaded on the first zip).
- **The order of several files:** before they are imported, a window lists them with the icon of their kind (md,
  txt, html, docx, pdf), in name order — drag them or move them with the arrows, leave some out; files that cannot
  be converted, or are too large, are listed apart with the reason.
- **A progress dialog** while a file is imported or made: the page waits, a PDF shows its pages going by, and
  Cancel stops it.
- **The MD file keeps its images:** pictures the text names (dropped, pasted, or from a PDF) go into the file as
  data URIs at its end, and come back as pictures when it is imported again.
- **Each new line is a new line** (Settings → Text, on by default): the lines of a paragraph keep their breaks in
  the preview and every output, as chat apps show a model's answer; off is GFM's standard soft break.
- Settings: the largest file to import (10, 20 — the new default —, 40 or 60 MB); line spacing 0.8 and 0.9.
- PDF, .docx and HTML carry their properties: title, author, and Kelk as the creator.

### Changed

- The exports are named after the imported file (or the about document's file), also after a reload; a click on
  a file name copies it.
- The copy button of the Markdown sits by the MD button.
- The app's title and texts say the way back too: Markdown to Word, PDF and HTML — and back; the editor's hint and
  the drop area name .pdf.
- About and samples (fa, en, ar): PDF import, and **cleaning up a Word document** — a .docx imported and exported
  again comes back with its direction, alignment, styles and tables made uniform.
- Messages of an import come once, grouped by kind with a count.

### Fixed

- PDF: the space between text and a formula or image at a block's edge was lost.
- PDF: shapes that are emoji by default (⚪ ⚫ ⬛ ⬜ ◽ ◾) are drawn as text unless FE0F asks for the emoji.
- Markdown import: a line break is written as a backslash, so it survives (a letter's address lines had run
  into one).
- `tools/bidi-lab.html` is in step with `lib/` again.
- Scroll sync: dragging the preview's scrollbar fast no longer makes the two panes answer each other (the thumb
  shook and lagged).
- The empty preview's hint takes the interface's direction, not the last document's.
- .doc export no longer has the page try to load its picture parts (`document_files/…` errors in the console).
- Markdown import: a `|` in a table cell is escaped (`\|`); it had split the cell, and the table was no table.
- Dark theme: scrollbars and form controls in their dark version (they were white).

### Quality and security

- **Safer preview and exports:** a Content Security Policy for the page; Markdown can no longer take over the app's
  own elements or restyle it (ids prefixed, `<style>`, forms and inputs removed); the custom header and footer HTML is
  sanitized; the HTML export strips scripts, `on…` handlers and embedded pages.
- **Settings keep what you chose:** the stored profile holds only what differs from the defaults, with a schema
  version — old migrations no longer overwrite a choice made on purpose; two tabs no longer undo each other's text
  and images.
- **An export right after typing** has the last keystroke in it (the preview's pending render is drawn first).
- PDF output: ى (U+0649) joins with its proper initial and medial forms (it was drawn as a Cyrillic mark); letters
  without presentation forms join their neighbors; a table row taller than a page no longer runs off it; one table
  of named colors for every builder; a download's link is kept long enough for every browser.
- PDF import: nested Persian quotes come back as quotes (they were lost in every producer).
- Arabic interface: Arabic words and dates in the documents it makes (they were Persian); the interface language and
  theme are set before the first paint (no flash of the wrong language).
- Accessibility: code colors with enough contrast in both themes, named task checkboxes, scrolling code blocks and wide
  formulas reachable by keyboard.

### Documentation and tests

- `lib/PDFIMPORT.md`: how the importer works, a field guide to the producers, what a PDF itself loses.
- `tests/pdf-lab/`: the import lab (Node + Playwright) — corpus, generators, scorer, style fuzzing in English, Persian
  and Arabic, a metamorphic net of 20 transforms × 24 seeds (185 of 199 unchanged files read exactly the same), a gate
  against regressions, PDFs from real producers on Windows, hand-written reference Markdown (golden files) and a
  held-out protocol (`tests/pdf-lab/HELDOUT.md`). Inside, the importer is split into one function per step, with
  one registry of its 1,007 thresholds and a calibration of each document (`lib/pdfimport/README.md`).
- Continuous integration on GitHub (`.github/workflows/`): the lab and its gate, the four builders against golden
  snapshots, every .docx checked against the OOXML schemas and opened by LibreOffice, unit tests, lint, links,
  accessibility (axe) in fa / en / ar, a startup size budget, generated files kept fresh, one version string.
- `tests/pdf-import-suite.html` (was `import-suite.html`): PDFs you pick, scored in the browser, offline.
- `tests/slides-suite.html` runs the slide cases and samples and reads each .pptx back.

### Third-party

- Added: PDF.js 6.4.299 (Apache-2.0) with its OpenJPEG and JBIG2 decoders (BSD), wrapped as classic scripts by
  `tools/build-pdfjs.js` so it runs from `file://`; JSZip 3.10.2 (MIT, for .zip import); PptxGenJS 4.0.1 (MIT, for .pptx).

## [1.5] — 2026-10-03

The second release. Highlights: **LaTeX formulas** in the preview and all four outputs — as real,
editable **Word equations** in `.docx` and `.doc`, as **vectors** in PDF — and Word equations back to
LaTeX on import; **table styles** (lines × fill, three colors, a total row) and **code and quote
colors**, the same in every output; a regrouped **Settings** pane; a **PreviewBuilder**, so the
preview and the HTML export share one logic and one stylesheet.

### Added — formulas (LaTeX)

- `lib/MathCore.js` (new): formulas as AI models and scientific texts write them — inline `$…$` and
  `\(…\)`, display `$$…$$` and `\[…\]` on their own lines. The Pandoc dollar rule keeps amounts such as
  "$5 and $10" as money; code spans and code blocks are never read.
- Local **MathJax 4.1.3** (`vendor/mathjax_4.1.3/`, Apache-2.0): TeX input and extensions, SVG output,
  `ui/safe`, the New Computer Modern font and the mhchem font extension — loaded on the first formula,
  no CDN, works from `file://` in Chrome, Edge and Firefox.
- **Preview:** formulas drawn as SVG; right-to-left `\text{…}` (Persian, Arabic) in the document font,
  as one correctly ordered run.
- **Preview** and **HTML export** draw formulas the same way: SVG (default, the same drawing as the other outputs) or native **MathML**
  (selectable, lighter) — adapted to MathML Core (letter styles as Unicode math letters, primes,
  column alignment); a formula browsers cannot draw (`\cancel`, `\boxed`, tags, table rules, wide
  accents and braces, extensible arrows, mhchem) is written as SVG.
- **`.docx`:** each formula is Word's own, editable equation (MathML → OMML, `MathCore.toOmml`,
  own converter, MIT); mhchem stays a picture (SVG with a PNG fallback, sharp at any zoom in Word 2016+).
- **`.doc` (MHTML):** Word equations too, in the form Word itself writes in HTML (OMML inside
  `<!--[if gte msEquation 12]>`, with the picture for other readers).
- **PDF:** formulas as **vector paths** (MathJax SVG drawn with jsPDF's path operators); right-to-left
  `\text` as a high-resolution PNG. Any inline image — formula or not — is now an atom of the line:
  the line grows around it and the text keeps its baseline.
- Inline formulas sit on the text baseline in every output; display formulas are centered; numbered
  equations (`\tag`) span the text column; in the preview and HTML a display formula wider than its
  column shrinks to fit.
- **Import:** formulas come back as `$…$` / `$$…$$` from KaTeX (text pasted from ChatGPT, Claude …),
  MathML with a TeX annotation (Wikipedia), MathJax 4 pages, Kelk's own HTML and formula pictures —
  and **Word equations in a `.docx`** (read from the zip before mammoth, `MathCore.ommlToTex`).
- Settings → **Formulas**, in two parts: *Preview & HTML* (SVG / MathML) and *Word (.docx / .doc)*
  (Word equations — editable / pictures — as in the preview).
- Samples: new section **6.5 LaTeX formulas** in the three about documents (fa, en, ar) —
  an introduction, a ready-to-copy prompt that asks language models for LaTeX in Kelk's format,
  and three real problems (probability and linear algebra; the Haber process; training a classifier)
  with formulas in paragraphs, lists, quotes and table cells.
- `lib/LATEX.md` (new, English): how formulas travel to every format and back, and the findings
  behind each decision (MathJax 4 from `file://`, MathML Core, Word's HTML form of equations …).
- Tests: `tests/builder-suite.html` also checks that the preview and the HTML export give every block the
  same direction and every table cell the same style, and that the `table-dir-*` cases put every cell
  in its stated direction; `table-style-*`, `colors-code-quote` and edge cases (only a table, a
  one-row table, a single line, inline code with RTL text, code in a list item) in the corpus;
  `tests/math-file.html` (MathJax from `file://` with no network, render checks, OMML
  well-formedness, TeX → OMML → TeX round trip, importer sources), `tests/math-modes.html`
  (38 constructs, SVG and MathML side by side), and formula documents in the builder corpus.

### Added — tables

- Settings → **Tables** group: table width (moved from Page) and **table alignment** — center,
  with the text (the document's side), right, left. A table in a list item or a quote always stands
  at the start of that item or quote. The same rule in the preview, HTML, PDF, `.docx` and `.doc`.
- **Table style**: *lines* (none, under the header, horizontal, vertical, outer frame, grid) ×
  *fill* (none, colored header, zebra stripes, colored header + stripes), three colors (header,
  stripes, lines), *center the header row* and *bold header row* (both on; a column's own Markdown
  alignment `:---` `:---:` `---:` always wins), and *last row is a total* (bold, a line above it).
  Default: grid, colored header and stripes in blue-gray (`#E4E9EF`, `#F5F7FA`, lines `#A9B5C4`).
  Colors a style does not use are dimmed; one ↺ restores the whole style; text on a dark fill
  turns white.
- A table whose only row is its header — a one-row Markdown table, or a one-row table imported
  from Word or HTML (GFM makes its first row the header) — has no header: the row is styled as a
  body row, and Word does not repeat it as a header row.
- One model for every output — `BuilderBase.setTableStyle({ lines, fill, total, headerCenter,
  headerBold, headerColor, stripeColor, borderColor, borderWidth })`; `_tableStyleGrid` resolves each cell's four lines once
  (a line between two rows is drawn when either asks for it; start and end are the table's own
  sides) and the builders only paint: inline cell styles in HTML and `.doc`, cell borders and shading
  in `.docx` (direct formatting, no Word table style), lines and fills in the PDF.
- Column widths from the content in the **preview** too (the same shares as the outputs); formulas
  and images count with their real width.

### Added — code and quotes

- Settings → **Code** → colors: background, language bar (its text turns light on a dark bar),
  frame. Settings → **Quotes** (new group): bar color and width (thin / medium / thick), **fill**
  and text color. One ↺ per group.
- **Quote fill** in every output (new template option `quoteBg`): Quote style shading in `.docx`
  (and the cell of a quote table), the Quote style and quote table in `.doc`, a fill laid **under**
  the text in the PDF (also across page breaks).
- New defaults: code background `#FCFCFC`, language bar `#E7F1EE`, frame `0.75pt #D4D0C8`; quote
  bar `#1F6F5C`, fill `#F6F9F8`. In the preview and HTML, code blocks have 6 px corners and the
  quote box rounds its end corners; the language bar has a line under it.

### Added — interface

- `lib/PreviewBuilder.js` (new): the preview drawn with HtmlBuilder's logic and stylesheet — the same
  directions, code frames, table widths and sides, formulas and table of contents as the HTML export;
  code frames in the preview take the export's style and keep their copy buttons.
- **Maximize** button on the editor and the preview: the other panel and Settings step aside; the
  same button or Esc restores (replaces the editor's close button).
- **Settings regrouped** by subject: Document (with the document direction and the table of
  contents) · Text · Code · Quotes · Tables · Formulas · Page & header (with the logo) · Word (its
  fonts and "Preview with the Word fonts") · App settings. Settings of one output sit in that
  output's group; the Text group links to the Word group.
- **App settings** moved from a dialog into the last group of the Settings pane (only its heading
  tinted); the top-bar button is gone.
- Every setting that reaches the preview redraws it at once (`SCOPES` in `scripts/settings.js`;
  typing after a short pause) — the table of contents, code size and fonts included.
- **Dark theme**: the preview shows the document's colors (tables, code, quotes, table of contents)
  in a dark version of the same hues, with dark-theme syntax colors; the exports keep the chosen
  colors.
- **Clear & paste** button next to Paste: the clipboard becomes the document (after a confirmation).
- **Copy** button in the editor panel (the Markdown as it is).
- Export buttons ordered DOCX, PDF, HTML, DOC (DOCX primary, PDF soft accent, HTML and DOC secondary).
- `<head>`: charset first, one description, canonical URL, theme color, **Open Graph** and
  **Twitter card** link previews with `assets/og-image.png` (1200×630).

### Changed

- Table lines are 0.5 pt in every output (Word and HTML drew 1 pt); `pdf.tableBorder` is gone
  (`setTableStyle` sets the lines). Template defaults follow the new look (`tableHeaderBg`, code and
  quote colors).
- A table cell **without letters** — digits of any script (`0-9`, `٠-٩`, `۰-۹`), signs, symbols, an
  empty cell — takes its table's direction, in every table and document (before: only ASCII-digit
  cells, and only in right-to-left tables). `NUMBERS_ONLY_PATTERN` knows Arabic-Indic and Persian
  digits.
- `setToc({ title })` takes one text or `{ rtl, ltr }`; the builder picks the one of the document's
  direction.
- "Preview with the Word fonts" reaches the preview's stylesheet, not only the editor.
- American spelling throughout (interface, docs, comments).

- End-of-block punctuation after a final English word in a right-to-left paragraph: the colon joins
  the period (`endPunctuation: ['.', ':']`) — "… معماری Transformer:" now ends on the left like
  a sentence; `?` and `!` stay with the English phrase ("are you ready?", "surprise!").
- Task-list checkboxes are ☐ / ☑ characters in `.doc` too (shared `taskMarks` in BuilderBase);
  no form control, no security warning in Word.
- `.docx` inline code uses a named character style (**Inline Code**), and the importer brings inline
  code and Kelk's code frames (with their language) back as backticks and fenced blocks.
- Column-width estimate: Arabic-script letters and bold header cells count a little wider.
- README (en / fa / ar): LaTeX formulas, table styles, maximize, Clear & paste; new screenshots of the
  interface and of formulas (`docs/screenshots/kelk-math-{en,fa,ar}.png`). Download links point to
  `kelk_1.5.zip`.
- Samples: section 4 follows the regrouped settings; the tables section introduces the table style.
- Version 1.5 in every `lib/` file, `config.js` and `tools/bidi-lab.html` (whose inlined engine was
  synchronised with `lib/`).

### Fixed

- Inline code with right-to-left text and brackets (`![نام](نام)` in a Persian sentence) lost its
  order in PDF and Word: an RTL run inside code no longer spans a bracket (as UBA's bracket rule
  does in a browser), and Word gets the code inside an LTR embedding (`BidiCore.codeForWord`; the
  importer removes those marks again).
- `.html` export: a code block inside a list item was split, its language bar caught by the item's
  text (code frames are now made after the directions, as in the preview).
- `.docx` / `.doc`: a filled left-to-right quote left a white gap between its bar and its fill. Word
  positions a paragraph's shading by the border spacing of the opposite side, so the side opposite
  the bar now has a hairline in the fill's color with spacing equal to the bar's; quotes stay
  paragraphs in the Quote style. In `.docx` quotes drawn as a table (lists, tables, nested quotes
  inside), the bar is a cell border without spacing, so the cell fill reaches it.

- The table of contents (and code size, Latin font …) did not redraw the preview until another
  setting changed.
- The table of contents kept the previous document's title language when the interface language
  switched with the about document open.
- The preview fitted tables before the web fonts arrived (a cell could wrap); it now redraws once
  they are in, and whenever the pane's width changes.
- Settings opened at the rail's width from a maximized panel.

- `.docx`: a table cell (or list item) holding only an image or a formula was left empty.
- `.docx`: the space before an inline formula or image was dropped.
- `.docx`: thin spaces inside equations (`\,`, `\ `) were lost (docx.js trims whitespace-only runs).
- `.doc`: tables in list items were stretched to 98% — the template's `table.MsoNormalTable`
  width overrode them; the 98% now belongs to the header/footer table only.
- `.doc`: a counter-direction quote and code frames were positioned with `align` on the table, which
  Word reads as "text wrapping: around" (the table floated into the paragraph before);
  a `<div align>` around them now, as Word writes it.
- `.doc`: an inline picture's neighbouring space was moved to one side by Word's BiDi (a formula glued
  to the next word); display pictures were lowered and clipped.
- Word (`.docx` and `.doc`): inline pictures were lowered twice as far as asked — Word applies a
  picture's run position twice (`BuilderBase.WORD_PICTURE_LOWER` compensates).
- HTML export: a table's width ignored formulas, which could overflow their column; nested tables in
  lists and quotes were crushed.
- Preview: a short first column could be squeezed by a long one beside it.

### Third-party

- Added: MathJax 4.1.3, its New Computer Modern font and mhchem font extension (Apache-2.0).
- Considered and not used: svg2pdf.js (Kelk draws the vectors itself), mathml2omml (LGPL; Kelk has
  its own MIT converter).

## [1.0] — 2026-09-29

- Markdown (GFM) → Word `.docx`, Word `.doc` (MHTML), PDF and standalone HTML — and Word / HTML /
  `.docx` back to Markdown — entirely client-side, offline, from `file://`.
- Right-to-left first (Persian, Arabic, Hebrew, Urdu …) with every left-to-right language: one
  direction engine (`BidiCore`) for all outputs and the preview (`BidiView`).
- PDF with its own layout engine on jsPDF: BiDi, Arabic shaping, mark positioning, per-glyph font
  fallback, emoji; embedded fonts (Vazirmatn, Sahel, DejaVu, Vazir Code Hack, Noto Emoji).
- Header and footer (automatic or custom HTML), logo, table of contents, page size and margins, code
  frames with language labels, images in every output.
- Interface in Persian, English and Arabic; light and dark themes; about document and samples.
- `lib/` as a standalone library (`BuilderBase` API for all builders), MIT license.

# Roadmap

The releases planned, in order: what each holds and the decisions already taken for it. A release's number is set
when its session starts (`docs/RELEASING.md`, *Versions*). What is not placed yet is in [`BACKLOG.md`](BACKLOG.md);
the decisions taken are in [`decisions/`](decisions/). References such as «Left from 3.11.0» or «High» name sections
of the backlog.

## 3.15.0 — tables, fonts, and what 3.11.0 and 3.12.0 left (next)

**3.15.0** (the owner, 2026-12-16): tables and fonts in digitally born PDFs, the items 3.11.0 and 3.12.0 left, and what
the owner's new samples showed — payslips, an invoice, a decree, a policy's cards, reports from Word, OpenOffice,
pdfFactory, Jaws PDF Creator, Distiller, a Mac's Quartz and a print driver. One release, at most eight pull requests (the
owner: 3.15.0 and what was to be 3.16.0 merged; OCR quality has releases of its own, below). The aim: every item below
is done here, or leaves with its reason and its lab file — no «Left from 3.15.0» of items that were in reach. A sample is
in this session only: what a fix needs from it is written in general words and made into a lab file of our own.

**The pull requests, in order** (each importer pull request with the lab report of `CONTRIBUTING.md`; a rule that lowers
another lab file is dropped and goes to the backlog with its lab file):

1. `test/lab-tables-fonts` — the lab, no importer change. The 3.15.0 lab files (below), all failing on purpose but the
   controls; the scorer's `dup` (the source's words given more often than the source gives them) and the gate failing a
   file whose `dup` rises (text read once comes once); `expect.json`'s second readings (`of`, `options`: a lab file read
   again with Settings → Scanned pages «Ask») and `known` (a code a file carries by a fault its pending item fixes).
2. `fix/pdf-import-font-trust` — what the import report says of fonts and pages:
   - «Read with OCR» offered again for a font no reading takes (3.12.0's one verdict per font named it garbled and
     dropped the offer): `driver-print~ask--decipher-titr-alone-fa`;
   - a Type 3 font of outlines named by numbers, no ToUnicode, reported garbled (today: ASCII signs, reported clean):
     `distiller-type3--type3-payslip-fa` (garbledText until PR 3);
   - a page whose text is drawn as shapes (a print driver's outlines, no font), and a page that is a picture of text under
     a title in text, read with OCR or offered to it as a page that is one picture: `foxit-print--outline-text-fa`,
     `chrome-form--picture-page-fa` and their «Ask» readings.
3. `feat/pdf-import-type3-shapes` — a Type 3 font with no ToUnicode read by its outlines (3.2's shapes and 3.5's
   decipherment, marked approximate), then `distiller-type3--type3-payslip-fa` expects `fontApprox` and not `garbledText`
   (agreed 2026-12-16); and glyphs no reading names (`unreadGlyphs`, 3.12.0) read by their shapes
   (`distiller-cidcff--unread-glyphs-fa`, 95.2). The lab face is FreeSerif, which no reader knows.
4. `fix/pdf-import-glyph-names` — glyph names and blank glyphs:
   - a simple font with no ToUnicode read by its glyphs' names in every file, not only once the font arbiter has enough
     of it, and standard names written as strings («bullet»): `pdffactory--symbol-few-fa` (its two bullets come «∑»);
   - Wingdings' names («budleafsw», «square4», «head2right», «xrhombus») as list bullets, not U+FFFD in a table:
     `jaws-names--wingdings-bullets-fa`;
   - a lam-alef drawn as two glyphs: `word-lamalef--lam-alef-split-fa` (65.4);
   - a blank glyph read as a ZWNJ: wkhtmltopdf's (`wk-rtl--*`) and a print driver's word space drawn in a font subset of
     its own (a Jaws sample: 333 word spaces before «و» came out ZWNJ) — the second's lab file is made from the sample in
     this pull request.
5. `fix/pdf-import-lines-quotes` — lines, figures and quotes:
   - text turned a quarter read as a turned line, and its font no longer judged garbled («letters»):
     `quartz-word--rotated-heads-fa` (a report's turned table heads gave 80 pages a garbled warning and a confidence of
     0.47); a chart's labels drawn a letter at a time (Fonts 6 of 3.12.0) by the same rule;
   - numbers at a line's start («4.2.1.»), a raised footnote number inside a word (it stays at the word's end), a line
     ending in Latin words, a period and a footnote number, a paragraph that runs into the list above it, footnotes run
     together: `oo-writer--footnote-heading-fa`;
   - a sentence whose last word wraps alone onto the next line (its second last line cut into cells), check boxes drawn
     as squares (☐): `pdffactory-decree--decree-fields-fa`;
   - one glyph of a word in the bold face (bold only for a whole word), the print driver's lines that come in pieces and
     their false nested quotes — lab files made from the samples here;
   - **quotes**: in a document, an indent alone makes one level of quote at most; a nested quote needs a mark drawn for
     each level (a bar, a frame, a background) or the structure tree (the owner, 2026-12-16: nested quotes are rare in
     documents). No quote for a centred numbered title, a heading's indented text, a framed box with a title bar, a tinted
     band (`chrome-form--band-title-fa`). Measured on `features.md` too (a web page's nested quote by indent): if it
     drops, the rule is dropped (`CONTRIBUTING.md`);
   - Word's drawn diagram (filled boxes, labels, arrows) and a bar chart of rules and bars as one picture:
     `word-shapes--shape-diagram-fa`, `word-report--chart-fa`.
6. `fix/pdf-import-payslip-tables` — rows:
   - earnings beside deductions in one table whose row wraps on one side with its other cells in the middle of the row:
     the whole table came as one row of every line. `chrome-form--slip-tagged-mid-fa`, `--slip-plain-mid-fa`,
     `--slip-tagged-top-fa`, `chrome-form--payslip-wrap-fa`; `--slip-tagged-even-fa` is the control. The structure
     tree's rows taken for right-to-left tables and for a table the geometry made of two (`_treeTables`, left to right only
     today); the geometry's rows for untagged files;
   - a header of «label: value» fields with a wrapped value (it came as table pieces; a sample gave every field twice:
     the `dup` check);
   - a number and its dash «3-» is not «-3» (a minus only before a number, and only in a number cell); a negative
     number in a right-to-left table shown in the preview and each export as written «-14.5» (the owner, 2026-12-08);
     a number and its unit in a right-to-left cell («<15 mg/l», `chrome-form--numbers-signs-fa`); the lines of one cell
     kept apart (`chrome-form--lab-result-en`); the second reading's column with a name and no values.
7. `fix/pdf-import-form-regions` — boxes and regions:
   - an invoice: the totals box beside a payment box with a title bar, two signatures and a line under both:
     `chrome-form--invoice-boxes-fa` (the totals came after the signatures, the payment box cut and quoted);
   - a decree: two signers side by side (a table of two columns, as `pdffactory-decree--decree-fields-fa` expects; the owner,
     2026-12-16, with the footnote number at its word's end and «☐» for a drawn check box), a total's label and amount in cells of their own, two numbered fields on one line;
   - a policy's cards: `chrome-form--insurance-cards-fa` (its last card a quote), `chrome-form--colon-card-fa` (a postal
     code on the next heading's baseline), a value's wrapped line out of its table, an address line opening «10،» read
     as a list item;
   - bordered form boxes as tables; a title over a ruled table; a table's outer double rule written «---»
     (`word-report--span-header-fa`); the two 3.12.0 tables: `word-table--grouped-head-fa` (48.6),
     `distiller-table--row-labels-fa` (52.0);
   - right to left: zebra tables, cells of two or three lines, a short page's header row breaking off, LibreOffice's HTML
     tables (cells a word space apart), Chrome's browser-default style (tables lost in Persian and Arabic), two columns
     over a table and the fuzz files' two-column tables. These have their lab files already; each is tried, and one
     that would lower another file goes back to the backlog with that file named.
   - `distiller-word--wrapped-cells-fa` (Word's ruled table of wrapped cells through Distiller, read right today) is a guard;
   - moved from PR 5 (the owner, 2026-12-16): Word's drawn diagram and a bar chart as one picture
     (`word-shapes--shape-diagram-fa`, `word-report--chart-fa`; Word drawings read right elsewhere — `word-rich`'s
     process diagram — so the difference is what to find), and the print driver's lines that come in pieces, the false
     nested quotes of two samples (a lab file made from them);
   - the decree's check boxes both ways (the owner, 2026-12-16): one row with each label before its box, one with each
     label after it, read where drawn (`pdffactory-decree--decree-fields-fa`, its expected text changed with it).
8. `chore/release-3.15.0` — the versions, the two changelogs, the release notes, `baseline.json`.

**Not in 3.15.0**, each with its reason:

- Text that runs round two pictures in a real two-column report («Left from 3.11.0»): no sample in this session —
  `BACKLOG.md`, *needs a sample*.
- A drawn ZWNJ before «ی» after a letter that never joins forward (Foxit's «نوآور‌ی» against «پا‌یه», Fonts 4 of 3.12.0):
  the source's habit cannot be told apart without samples of both — *needs a sample*.
- A picture in a table cell; tables inside quotes; bare HTML tables whose cells hold inline code: tables, but none of this
  release's samples has them — `BACKLOG.md` with their lab files.
- The font items no sample of this release shows (CFF inside OpenType, a plain CFF font remapped by `/Differences`, seac
  accents, Persian digits sharing a glyph with Arabic-Indic ones, the offset solver, hollow faces, very short fonts, the
  closest reference family first, the serif readings, IranNastaliq, FreeSerif's alef, wkhtmltopdf's interleaved lines):
  `BACKLOG.md` «Left from 3.2», «Left from 3.3», «Open from 3.5», «Left from 3.1», for a session of old Persian fonts.
- OCR's quality on the pages PR 2 sends to it: the OCR releases below.

## Then — Persian OCR

**Persian OCR** (the owner, 2026-11-24; numbered 3.13.0 before the structure and PowerPoint releases took its place, 2026-12-10;
a release of its own, 2026-12-16): the layout quality of scanned pages read in Persian. The items that belong to it:

- «Open from 3.6» above: a bold title in the body's size (its stroke width would tell bold from regular); running heads
  by their place (the top line, over a rule), on the lab's pages and on real scanned books; a list's number whose period
  Tesseract dropped; the index without borders and numbers with a Persian comma; a framed or shaded box whose rows run
  together; a part printed sideways read turned; a drawing's label on the drawing's own pixel rows; a paragraph's line
  read a size smaller; a dash at a line's start inside a paragraph.
- «Open from 3.4»: the whole real scan crashing the headless browser's tab now and then.
- A page read with OCR as it is read (3.7, item 2 above): its pixels serve OCR and the picture and are freed at once — no
  second decode, no pixels waiting for the OCR pass.
- OCR's confidence for the same file on a phone and on a desktop («Left from 3.7» above).
- The pages 3.15.0 sends to OCR: text drawn as shapes, a picture of text under a title (`foxit-print--outline-text-fa`,
  `chrome-form--picture-page-fa`): how well they are read.

## Then — Arabic OCR

**Arabic OCR** (the owner, 2026-12-16: a release of its own): the Arabic model (about 10 MB with `best`), once Persian OCR
is stable and its quality checked («Optional, later»).

## Then — English OCR

**English OCR** (the owner, 2026-12-16: a release of its own): the English model, after Arabic OCR.

## A session of its own — real Arabic PDFs and Arabic fonts

**A session of its own: real Arabic PDFs and Arabic fonts** (the owner's request, 2026-11-18) — «Left from 3.1» below.

# tests/pdf-lab/ — the PDF import test harness

A corpus of documents, the PDFs other programs make of them, and the scripts that import those PDFs
with `lib/pdf-import/pdf-importer.js` and score the result against the source. It runs headless (Node +
Playwright's Chromium, from `file://`, through `tools/labs/pdf-lab.html`): the whole corpus in a few
seconds, so it can be run after every change. The why of the importer is in
[`lib/docs/PDFIMPORT.md`](../../lib/docs/PDFIMPORT.md); this file is how to use the lab.

```text
corpus/    the sources: Markdown documents and the office files (.docx, .xlsx, .csv, .pptx) — each with
           the Markdown it should come back as
pdf/       the PDFs made from them: <producer>--<doc>.pdf (343 files), in six folders by what they test:
             en/         the English corpus through every producer we run (61)
             rtl/        the right-to-left corpus through the same producers, and our scans (58)
             office/     the office files — sheets, a deck, Word documents — through LibreOffice (13)
             pages/      one document a layout problem: web layouts, layers, forms, templates, pictures, a letterhead, a booklet, a printed mail (62)
             producers/  producers we cannot run here, imitated glyph by glyph: Word, PowerPoint, Prince,
                         iText, Acrobat, Adobe PDF Library, a print driver, Distiller (105)
             real-producers/  the real programs on Windows (make-real.ps1, make-real.js): Word, Excel, PowerPoint
                         2024 "Save as PDF", Microsoft Print to PDF, Edge, Chromium (chrome--: Playwright's, not a desktop Chrome), Firefox — our own CC0 documents
                         (corpus/real-*, sources in corpus/real-src/) and the lab's Word and Excel files (44)
           A file's folder follows from its name (scripts/env.js: pdfGroup); generators write through
           pdfPath(name) and the runners walk every folder (labPdfs), so names stay unique across folders
           and a filter matches as before
golden/    golden files: <name>.md typed by hand from the pages of the lab PDF <name>.pdf (scripts/golden.js)
scripts/   generators, the importer runs, the scorer, inspection tools
out/       (made when run) the imported Markdown / HTML and _scores.json (golden files: out/golden/)
fuzz/      (made when run) style-fuzzed PDFs: dev/ and heldout/, each with its manifest.json (and the sources
           whose digits a style rewrote, <name>.md)
           (their results go to out/fuzz-dev/, out/fuzz-heldout/)
           tables-dev/ and tables-heldout/: the table sets (make-tables.js; results in out/tables-dev/, out/tables-heldout/)
meta/      (made when run) the metamorphic net: meta/<transform>/<seed>.pdf and manifest.json
           (results in out/meta/)
baseline.json  the scores the gate compares with (scripts/gate.js --update writes it)
expect.json    what the import report must say of a lab file (scripts/report-expect.js; the gate checks it)
```

## Requirements

Node 18+ (20.19+ for `npm run lint`), the `playwright` package (Chromium), `pdf-lib` and, for `make-docx.js`, `docx`. The repository's
`package.json` pins `playwright` and `pdf-lib` (the versions CI uses, locked in `package-lock.json`); from the
repository root:

```
npm ci                              # or npm install: node_modules/ at the root, which the scripts find
npx playwright install chromium
```

`docx` is not in `package.json` (only `make-docx.js` needs it): `npm install --no-save docx` at the root.
A tools folder outside the repository still works — `npm install playwright@<the pinned version> pdf-lib@…`
there and set `NODE_TOOLS=…` to its `node_modules`; the scripts look next to themselves (that is, up to the
root `node_modules`) first, then in `NODE_TOOLS`. The generators also need what they drive: LibreOffice
(`soffice`), wkhtmltopdf, pandoc, Python 3 with openpyxl and python-pptx, fontTools and the DejaVu fonts
(`make-word-rtl.py`); the fuzz styles' fonts (Liberation, DejaVu, Carlito, Caladea, Inter, and Noto Naskh Arabic
from `fonts-noto-core` — Vazirmatn and Sahel come from the repository). The importer
runs and the tools need none of those — only Node and Playwright.

`scripts/env.js` finds Kelk three folders up; `KELK=/path/to/kelk` tests another copy.

## The corpus

The lab reads with Kelk's own defaults, as the page does: numbers in ASCII digits and signs, and Arabic ي/ك as
Persian ی/ک in a Persian document (`asciiNumbers`, `persianLetters`; no lab script sets them). So the expected
Markdown holds them too: `node scripts/keys-writeout.js --write [key.md …]` passes keys through the importer's own
write-out (no file: every `corpus/` and `golden/` key; without `--write` it lists those that would change). Run it
after a script that writes a key (below).

| Document | What it exercises |
|---|---|
| `article.md` | prose, emphasis, nested list, numbered list, quote, code block, table with right-aligned numbers, rule, link |
| `features.md` | lists in lists (bullets in numbers in bullets), a list starting at 5, nested quote, a long URL that wraps, a wide table split over pages, a task list, a level-4 heading |
| `readme.md` | a project README: code blocks, a table whose cells hold inline code, a task list, nested numbered list |
| `report.md` | two tables, one of 40 rows over three pages (repeated header or not), numbers right-aligned, a numbered list |
| `symbols.md` | emoji of every kind (single, text-default, skin tones, ZWJ families, flags, keycaps), box drawing, math signs, currencies, super/subscripts, Latin with diacritics, Vietnamese, combining marks, no-break and thin spaces |
| `monobody.md` | a document set wholly in a monospace font (a text file printed) — plain text, not code |
| `layout-*.md` | web pages with real layouts: a sidebar, two columns, a floated figure (made by `make-layouts.py`) |
| `word-tables.docx`, `word-rich.docx` | Word files: ruled and borderless tables, mixed text; header / footer, footnote, endnote, highlight, a drawn process diagram (`make-docx.js`, `add-diagram.py`) |
| `xl-*.xlsx`, `orders.csv`, `survey.csv` | sheets as people print them: no borders, black borders, white borders, long (repeated print titles), wide (printed down then over), several sheets, a sales report (`make-xlsx.py`, `make-more.py`) |
| `template.md` | a service agreement — `make-template.js` prints it in a company template (its date and reference fields first: the header template's, kept once) |
| `web-rtl.md` | a Persian web page — `make-web-rtl.js` prints it with what a site carries on every page |
| `word-rtl.md` | a Persian memo with a table — the Markdown `make-word-rtl.py` writes with its PDF |
| `slides-rtl.md` | a three-slide Persian deck: a title, two paragraphs (one drawn without space glyphs), an agenda, a link to an attached file — the Markdown `make-slides-rtl.py` writes with its PDF |
| `deck-arial.md` | a three-slide Persian deck in Arial: a title box, a justified paragraph beside a dot grid with ZWNJs drawn and not, a Latin run, a bracketed word; a slide whose only text is its framed title; a list beside the grid — the Markdown `make-deck-arial.py` writes with its PDF |
| `letter-dash.md`, `plan-fa.md` | a Persian letter (a justified paragraph with a number range broken at its dash, a copy list of dash items) and a research plan's form (a cover in a border of bands with a calligraphic title, framed field boxes, a row of options with box pictures) — the Markdown `make-plan-rtl.py` writes with their PDFs |
| `cards-*-fa.md`, `cards-one-en.md`, `contents-dots-fa.md`, `numbers-fa.md` | cards of label and value, alone and side by side, with a colon and without; a contents page with dotted rules, no table; negative numbers and percents in a right-to-left table, and a numbered column (`make-pairs311.js`); cards whose frames are pictures, with a code turned on its side (`make-pairs311-rtl.py`) |
| `contact-nocolon-fa.md` | a letter's foot with labels and addresses and no colon between them, a phone number in Persian digits (`make-pairs311-rtl.py`) |
| `payslip-*.md`, `invoice-rows-fa.md`, `invoice-total-fa.md`, `invoice-cols-en.md`, `receipt-shop-fa.md` | tables ruled in part (3.11.0): payslips whose column rules stop at the last item, rules between rows or columns only, a total over several columns; `payslip-wrap-fa` (a wrapped label) is not read yet (`make-grids311.js`) |
| `rowbox-order-fa.md`, `frame-invoice-fa.md` | the same as report tools draw them: a box a row, rules stroked cell by cell in a frame, a totals box ruled in groups (`make-grids311-rtl.py`) |
| `zebra-*.md`, `callouts-fa.md`, `sections-fa.md`, `float-text-fa.md` | striped tables as Word tints them (3.11.0): one column with and without rules, wrapped columns, a number column outside the tints, left to right; and what is no stripe: tinted quotes between prose, bold section bands, a paragraph beside a picture (`make-stripes311.py`) |
| `digits-swapped-fa.md`, `digits-form-fa.md`, `digits-nocmap-fa.md` | numbers the ToUnicode names by other digits (3.11.0): in prose, in a form (dates, codes, amounts), and with no cmap to set them right — that one must be reported `garbledText`; its key holds the numbers as drawn (`make-digits311-rtl.py`) |
| `lead-brackets-fa.md`, `cidmap-zwnj-fa.md`, `tracked-spaces-fa.md`, `oo-clusters-fa.md`, `symbol-bullets-fa.md`, `glyph-names-fa.md`, `cid-layout-fa.md`, `unread-glyphs-fa.md`, `lam-alef-split-fa.md` | Kelk 3.12.0's font cases (`make-fonts312-rtl.py`), failing on purpose until fixed (`docs/BACKLOG.md`): brackets of a sound bold map turned round where the regular map names «(» a space; Word 2016's renumbered CIDs (a CIDToGIDMap stream) and its ZWNJ drawn one letter off; InDesign's tracked spaces; OpenOffice's names by the text a glyph was first drawn in; a Symbol bullet read «∑»; fonts with no ToUnicode whose glyphs are named; CID-keyed CFF fonts that share one glyph layout; a tanwin and «ؤ» no reading names (reported, `unreadGlyphs`); Word's lam-alef drawn as two glyphs, the alef right of the lam (failing until fixed) |
| `grouped-head-fa.md`, `row-labels-fa.md` | Kelk 3.12.0's table cases left for the next release (`make-tables312-rtl.py`, B Nazanin), failing on purpose until fixed (`docs/BACKLOG.md`): a Word table whose last header cell is a group of two columns over a second header row, its frame and rules drawn in pieces; a Distiller table with no column rules whose right column holds two-line labels (a bold name, its unit under it) beside six columns of Persian numbers, numbered group headings across |
| `font-sound-map-fa.md` | one font name written twice, embedded for the letters and not for the digits (3.11.0): the digits' codes are other glyphs' in the embedded program; the numbers must stay numbers (`make-forms311-rtl.py`) |
| `numbers-signs-fa.md`, `titles-groups-fa.md`, `decree-form-fa.md`, `lab-result-*.md` | signs before numbers in right-to-left cells (3.11.0); an item list with two title rows over its header and groups merged down; a form of numbered fields in ruled rows over a table of amounts; lab results with a rule under the header only, section bands, marked rows, ranges over several lines, two tables side by side, no rule at all (`make-borderless311.js`) |
| `request-form-fa.md`, `tail-row-fa.md`, `policy-cards-fa.md`, `amounts-cell-fa.md` | a test request (a form box with a title row and a value of two lines centred on its row, fields side by side in a box, a word split at its mark, fields far apart on one line, a page number apart from its label); a striped table whose last row stands alone at the top of the next page; cards with a title between two pictures, an address centred beside its lines, a long label; a cell of four amounts — the report must call the table doubtful (`make-borderless311.js`, 3.11.0) |
| `band-title-fa.md`, `colon-card-fa.md` | left for the next session (each scores below what it should): a tinted band holding a section's bold title and its text, read as a quote (the score barely weighs a quote: compare the Markdown); a card of «label :» fields whose address is centred beside its lines and whose postal code shares the next heading's baseline (`make-borderless311.js`) |
| `symbol-few-fa.md`, `wingdings-bullets-fa.md`, `type3-payslip-fa.md`, `outline-text-fa.md` | Kelk 3.15.0's font cases (`make-fonts315-rtl.py`), failing on purpose until fixed: pdfFactory's Symbol bullets, too few for the font arbiter, their name «bullet» written as a string («∑» today); Jaws' Wingdings subset named «budleafsw», «square4», «head2right», «xrhombus» (U+FFFD in a table today); a payslip in one Type 3 font of outlines named by numbers with no ToUnicode (ASCII signs, reported clean); a payslip drawn as outlines with no font (nothing read). The two payslips are FreeSerif's outlines, a face no reader knows; their text stays out of `letterstats.js` and `calibrate-shapes.js` |
| `rotated-heads-fa.md`, `footnote-heading-fa.md`, `decree-fields-fa.md`, `shape-diagram-fa.md`, `wrapped-cells-fa.md` | Kelk 3.15.0's layout cases (`make-tables315-rtl.py`), failing on purpose until fixed but the last (a guard): table heads turned a quarter (letter by letter, the font judged garbled); OpenOffice's numbered headings, a footnote number inside a word, a paragraph run into a list, a last line of Latin words and a footnote mark read the wrong way round; a decree's check boxes, a last word wrapped alone, a total's cells, two signers side by side (a two-column table, the owner's decision); Word's drawn diagram (one picture); Word's ruled table of wrapped cells through Distiller (read right) |
| `slip-tagged-mid-fa.md`, `slip-tagged-top-fa.md`, `slip-plain-mid-fa.md`, `slip-tagged-even-fa.md`, `invoice-boxes-fa.md`, `insurance-cards-fa.md`, `picture-page-fa.md` | Kelk 3.15.0's forms printed by Chromium (`make-forms315.js`), failing on purpose until fixed but `slip-tagged-even-fa` (the control): payslips of earnings beside deductions in one table, drawn from four axes (which side wraps, the cells in the middle or at the top of a wrapped row, tagged or not, a header value that wraps) — a wrapped row in the middle gives one row of every line; an invoice's totals box beside a payment box over two signatures; a policy's four cards; a picture of printed text under a title (to be read with OCR) |
| `circular-fa.md` | a three-page Persian circular: a deep letterhead on every page (its number, date and time fields come back once, from page 1), justified paragraphs, articles with «مرحله N:» clauses, a diagram and its caption — the Markdown `make-itext-rtl.py` writes with its PDF |
| `cells-fa.md` | a Persian call for proposals: a ruled table whose middle column's cells hold lists (an item a line, one wrapped), bold numbered titles in the first column, a running head and foot with their border rules — the Markdown `make-cells-rtl.py` writes with its PDF |
| `booklet-fa.md` | two pages of a Persian booklet: a quote, a heading, clauses (one wrapped with a hanging indent), a line with «نیروی», a framed table — the Markdown `make-acrobat-rtl.py` writes with its PDF |
| `flyer-fa.md` | a one-page Persian flyer in an art page border: a title, bullet items, a note, a label-and-list line set larger, two centred field lines, a date drawn with spaces under its slashes — the Markdown `make-flyer-rtl.py` writes with its PDF |
| `memo-fa.md` | a three-page Persian circular on a Word letterhead: the fields, the office's name and its holder's title in the head (kept once, in reading order), an invocation in calligraphy, a numbered title over bullet items — the Markdown `make-memo-rtl.py` writes with its PDF |
| `prince-table.md` | a Persian letter with a ruled three-column table over two pages and a signature at the far side, its head's date, number and attachments labelled — the Markdown `make-prince-table.py` writes with its PDF |
| `book-front.md` | four pages of a book's front matter: a table of contents over a verso and a recto with dot leaders at three depths (chapter entries and the last one bold), two "about" pages with a portrait beside a biography's first lines, the text running on under it — the Markdown `make-book-toc.py` writes with its PDF |
| `length-ref.md` | a two-page English service note whose «fi», «fl» and «ff» are named only in their `/ActualText`, each page's content stream with its `/Length` a reference to another object — one of one digit, one of two (`make-length31.py`, 3.1) |
| `report-fa.md` | a three-page Persian report: a cover with the title, subtitle and a bold «تهیه کننده: …» line in white on a coloured band; paragraphs with footnote and endnote marks (endnotes at the end, a footnote on the last page too), the page's last paragraph running on to the next page past the two notes at its foot; a signature at the far side — the Markdown `make-report-rtl.py` writes with its PDF (kept by hand in `corpus/`) |
| `fa-end-punct.md` | Kelk's own PDF (`make-kelk38.js`, 3.8.0) of Persian lines that end in English: a Persian sentence ending in an English word, then three Persian sentences each followed by a whole English sentence; the period stays outside the English run (`endPunctuation`), at the line's left end. Two lines come back English first with the period in front, failing on purpose until fixed (`docs/BACKLOG.md`); the file is its own expected Markdown |
| `math.md`, `fa-math.md` | formulas in a short report (English) and in Persian text: inline ones between words, display ones alone (a fraction under a root, `cases`), in list items and table cells, money that stays text («from $5 to $10») — `make-math.js` prints them with Kelk's PdfBuilder; the files are their own expected Markdown |
| `plan-box-fa.md` | a Word form's framed boxes of bold «label: value» fields, one value a sentence long wrapped over two lines (its second line under the label), then a short field — the third file of `make-plan-rtl.py` |
| `frame-table-fa.md`, `form-box-fa.md`, `form-row-fa.md`, `scrambled-fa.md` | Kelk 2.2's rounds: a ruled table a few points wider than the text inside a page's art border, its outer rule drawn a piece a row (its first column was lost with the border); a box of «label: value» pairs as a table's first row, inside its frame (the pairs read after the table) and the same box a run a row (its rows read as one paragraph); a bilingual reader whose Persian font's ToUnicode names every letter wrong (read as gibberish) |
| `long-cells-fa.md`, `merged-cells-fa.md`, `booklet-cards-fa.md` | Kelk 2.3's cases, failing on purpose until fixed (`docs/BACKLOG.md`): a Word table over two pages with cells of dash items and of hanging numbered items; a Word table with cells merged over rows and bands across columns; a designed booklet from Chromium — a table of contents with number badges, chapter badges, a drop cap, a callout with an icon, a formula of boxes, two cards side by side |
| `faces-fa.md`, `tounicode-fa.md`, `parens-fa.md`, `renumbered-fa.md` | Kelk 2.9's font cases in the B fonts (`make-fonts29-rtl.py`), read by the font arbiter since `pdf/2.9-font-arbiter` (the first is the control): the six faces with a right ToUnicode (the control); B Mitra Bold with a ToUnicode wrong for half its joining forms and B Mitra for a few; B Nazanin with the mirrored brackets named «م» and a space and the comma named «.» (amounts read «4.518.260»), a line justified by tatweels; a print driver's renumbered fonts with nothing to name their letters, and a line above the page (its Markdown ends with the hidden-text block); `renumbered-pages-fa.md`: the same over two pages — the regression file of a crash (a paragraph with no line in the run-on test across columns) |
| `renumbered-en.md`, `hidden-fa.md`, `contact-fa.md`, `labels-fa.md` | Kelk 2.9's other cases (`make-lab29-rtl.py`), failing on purpose until fixed: the print driver's font in English; a page with text no reader sees (above the page, white on white, half a point, render mode 3) beside a white title on a dark band, which is seen — the hidden text comes back at the document's end, in the hidden-text block; an address centred on its own line after a paragraph's short last line, and centred «label: value» lines whose values are links; dash-marked bold labels («- **برنامه‌ها**»), bold sub-labels under a short item, numbered items |
| `markers-fa.md`, `markers-en.md` | lists as Word writes them (`make-lists29-rtl.py`), every marker with and without its space: numbered items «1)…» and «1) …» (ASCII and Persian digits), «1.…» and «2. …», a long item wrapped; bullets «-…», «- …», «•…», «• …»; numbered items with dash items set in under them; in Persian, numbered paragraphs «1- …» that stay paragraphs. Markdown writes every ordered item «1.» |
| `glyph-index-fa.md` | a Word cover page (`make-cover29-rtl.py`): its first line and its year in a bold font Kelk does not know whose ToUnicode names each glyph by a glyph index (Latin Extended letters; the space U+0003) and whose codes run from 33 in order of first use; blank lines of spaces in that font, drawn twice; then a page of body text. Kelk 2.9 reads the blank lines as blank and reports the font unreadable (`garbledText`); its two lines stay unread until Kelk reads fonts it does not know (3.0) |
| `unknown-serif-fa.md`, `unknown-serif-en.md`, `unreadable-fa.md` | fonts Kelk does not know, for Kelk 3.2 (`make-unknown32.py`), each page in a print driver's renumbered font (no ToUnicode, no glyph names): a Persian page in FreeSerif and an English page in Liberation Serif — typefaces Kelk does not ship, so only their shapes can tell the letters; and a Persian page whose glyphs are abstract bars, which no reading can recover and which must always be reported garbled |
| `cff-cid-fa.md`, `cff-type1c-fa.md`, `cff-known-fa.md`, `cff-unreadable-fa.md`, `cff-zwnj-fa.md`, `teh-fa.md`, `tatweel-fa.md` | Kelk 3.3's font cases (`make-cff33.py`), failing on purpose until fixed (`docs/BACKLOG.md`): a Persian page in a CID-keyed CFF font Kelk does not know (its CIDs are not its glyph ids; the space, digits and ASCII marks in a second CFF subset with standard glyph names); the same text habits in a renumbered plain CFF font, 2048 units an em, drawn through nested local and global subroutines; a face Kelk ships (Vazirmatn) as a renumbered CFF font; a renumbered CFF font of abstract bars, which must always be reported garbled; `shapes-fa`'s ZWNJ case in CFF subsets; Word's ت named «"» in its ToUnicode beside a word in real quotes; a ToUnicode that names final forms as tatweels plus the letter. Their text stays out of `letterstats.js` for good |
| `scan-plain-fa.md`, `scan-framed-fa.md`, `scan-low-fa.md`, `scan-headings-fa.md`, `scan-columns-fa.md` | Kelk 3.4's OCR cases (`make-scans.js`): scanned pages of our own Persian text, a picture a page and no text layer — two pages in B Nazanin, a page in B Mitra inside a printed frame, a 150 dpi grey JPEG page in Vazirmatn, B Titr headings over B Nazanin paragraphs, a page in two columns (read as one column in 3.4: `expect.json` wants `ocrColumns`, the report's note; its answer key is the right order, so its order scores low). Written for these files, so in no text the language model counted (`tools/lm/lm.json`); out of `letterstats.js` too. The lab runs with OCR on (`ocr: 'read'`): they are read, and `expect.json` checks `ocrRead`; `scripts/ocr-check.js` gives CER and WER, time a page, the steps named, Cancel within a line |
| `scan-list-fa.md`, `scan-table-fa.md`, `scan-index-fa.md`, `scan-heads-fa.md`, `scan-picture-fa.md`, `scan-columns2-fa.md`, `scan-specks-fa.md`, `scan-pageframe-fa.md`, `scan-dust-fa.md`, `scan-cover-fa.md`, `scan-labels-fa.md`, `scan-sideways-fa.md` | Kelk 3.6's OCR cases (`make-scans.js`), for OCR lines laid out as any page's: scanned pages of our own Persian text in B Nazanin (titles in B Titr), 300 dpi, 1-bit — a numbered list with one item wrapped and bullets set in under an item; a ruled table under its «جدول 1- …» title; a two-column index without borders; three pages under a running head (title, page number, a rule) with paragraphs running on from page to page; a line drawing between two paragraphs with its caption (one picture: none of it in the expected text); a running head and a full-width title over two columns; dust in the margins beside a few lines (`scan-specks-fa`, added with the fix: a speck read at a line's end is left out); two pages in a page frame, a running head over a thick rule on each (`scan-pageframe-fa`, added with PR 3's rules: a lone rule or a frame is no table, no `---`; the score does not count `---`, the output shows it); with the fix PR, small dots at line starts and ends beside a real bullet list and real periods (`scan-dust-fa`), a framed cover with a hatched band (`scan-cover-fa`: the text wins), a drawing with two short labels (`scan-labels-fa`: the labels go into its description) and a table of figures printed sideways (`scan-sideways-fa`: it stays a picture). Measured with 3.5's importer before any change (OCR pages skipped the layout then). Their text stays out of `lm.json`, `letterstats.js` and `calibrate-shapes.js` |
| `decipher-body-fa.md`, `decipher-cid-fa.md`, `decipher-subsets-fa.md`, `decipher-digits-fa.md`, `decipher-marks-fa.md`, `decipher-short-fa.md`, `decipher-hollow-fa.md`, `decipher-cyrillic-ru.md`, `decipher-cross-fa.md`, `decipher-ocr-terms-fa.md`, `decipher-ocr-digits-fa.md`, `decipher-titr-small-fa.md`, `decipher-titr-large-fa.md`, `decipher-titr-alone-fa.md` | Kelk 3.5's decipherment cases (`make-decipher35.py`): Persian in typefaces Kelk neither ships, fingerprints, has the Arabic shapes of nor calibrates its feature model on (DejaVu Sans, FreeSerif), renumbered with no ToUnicode: two pages of body text; a page in CID-keyed CFF programs; one font in six subsets, a page each (pooling); page numbers, a numbered list over three pages and years (digits); the marks ؛ : . ، ( ) - / and a rule of kashidas; a body font with headings in a short font; a hollow face (never taken by the decipherment); a Russian page (not Arabic script: never deciphered, reported garbled); a ToUnicode that names three common forms as two letters, which the judge accepts (the cross-check reports it, never rewrites it); a few terms in a short font of their own, and single digits with nothing to count them by (OCR's votes); and an old Titr face the repository does not hold (`TITRBOLD=<its .ttf>`; without it the two files are left as they are), which rough prints partly know — a short title and a year in a small subset under the arbiter's 80 %, and a page in a larger subset over it, which rough prints read and the decipherment must leave; and the title and the year alone in that small subset, its ToUnicode naming the glyph ids, over a body fontprints know — garbled today, as a real file of this kind, and the target of OCR's votes. Read by 3.2's shapes until the decipherment; written for these files, so in no text `tools/lm/lm.json` counted, and out of `letterstats.js` and `calibrate-shapes.js` for good; `TWIN=<folder>` writes the same files with a right ToUnicode, to check that the layout reads back as the Markdown says |
| `ruled-header-fa.md`, `span-header-fa.md`, `nested-rows-fa.md`, `tall-header-fa.md`, `group-header-fa.md`, `chart-fa.md`, `frame-head-fa.md`, `heads-fa.md` | a yearly report's tables and lines as Word prints them (`make-tables30-rtl.py`), for Kelk 3.0's tables and lines, failing on purpose until fixed (`docs/BACKLOG.md`) but `frame-head-fa` and `nested-rows-fa` (controls): a borderless table with only its header ruled, column by column, over cells of one or two centred lines; a header of two rows on a table whose double border lies a point from the page's border of tiles; rows nested under a first-column cell over two rows; header cells of two to six short centred lines; a group title over the last two columns, names a tab apart, kashidas in the header; a bar chart drawn of rules and bars (one picture: none of its labels is in the expected text); three pages in Word's art border under one running head; numbered bold titles in the body's size, a bold title ending in a Latin phrase in brackets, «label: value» lines the first of which fills its measure |
| `mail-fa.md`, `figure-labels-fa.md` | designed pages from Chromium (`make-designed.js`), for Kelk 3.0, failing on purpose until fixed: a printed web mail — the print's head, a side box of short lines, links drawn as centred buttons, a numbered list with every other row tinted, «label : value» lines — and a booklet's chapter with a figure of pieces with short labels woven in, its caption, a thin strip between two parts, statements beside number badges, a figure of pieces that touch (a figure is one picture, its labels in the alt text: not in the expected text) |
| `sides-fa.md` | a Persian Word report: a justified paragraph, a signer's name centred at the far side, its caption on one baseline with the next table's title at the start side (one line of glyphs, a run of spaces between), a ruled table — the Markdown `make-sides-rtl.py` writes with its PDF |
| `shapes-fa.md` | a Persian letter in a modern font as Prince prints it: two paragraphs in the regular face, two bold lines each with «توسعه‌های», no ZWNJ drawn — the Markdown `make-shapes-rtl.py` writes with its PDF |
| `fa-weights.md` | a short Persian page in Vazirmatn[wght] at 400, 700 and 800: a title, a section heading, bold words, a bold label, two paragraphs wrapping once each at `line-height: 1.8` — the Markdown `make-varfont.js` writes with its PDF |
| `letter-ltr.md` | an English letter of two pages: an office's name and three bare head values (a date with its month's name, a reference «NA/2026/0457», «2 pages») in the page header of both pages, nine paragraphs, a signature — the Markdown `make-letter-ltr.js` must give back (kept by hand in `corpus/`) |
| `cut-row.md` | a ruled table of three rows whose first row Chrome cuts at the page break (its first lines at a page's foot under no closing rule, the rest on the next page): the lab file of the report's `lostText` (`make-lost31.js`, 3.1) |
| `deck.pptx` | a four-slide deck: title, bullets with a second level, a table, two columns (`make-more.py`) |
| `slides.md`, `slides-fa.md`, `brochure.md` | pages with pictures (`make-pictures.js`): the text of slides and of a two-page brochure |
| `form.md`, `form-fa.md` | an invoice: a header of pairs, boxed sections of «label: value» pairs under title bands, a remark wrapped over three lines with an address in it, a ruled goods table closed by a note merged over its last row (`make-form.js`) |
| `banner.md` | a news card and a cookie banner over it (`make-overlay.js`) |
| `inline.md`, `inline-fa.md` | pictures in the lines of text (`make-pictures.js`): an icon before and after a heading, a badge in a sentence, a list with picture bullets, a float, a dot grid in the margin |
| `fa-article.md`, `fa-features.md`, `fa-report.md`, `ar-article.md` | the right-to-left corpus (`make-rtl.js`): Persian prose with ZWNJ words, English terms, ASCII and Persian digits, brackets and «guillemets»; nested and numbered lists, a task list, nested quotes, code with a Persian comment, tables (one of 35 rows over pages); Arabic with ي ك ة, a few harakat and Arabic-Indic digits |
| `fa-mixed.md` | a Persian infrastructure report full of English terms (Kubernetes, `maxSurge`, p95), version numbers, percentages, ASCII and Persian digits and short bracketed spans — the `rtl` column's targets; written for the lab (CC0). Fuzz only (`make-fuzz.js`): no corpus PDF is made of it |

## The producers

| Prefix | Made by | Notes |
|---|---|---|
| `chrome-plain-hf` | Chromium (Skia) "Save as PDF", browser-default CSS, header and footer on | the same engine as Chrome and Edge |
| `chrome-github-bg`, `chrome-github-nobg-hf`, `chrome-blog-bg` | Chromium with a GitHub-like or a blog stylesheet, background graphics on or off | quote bars, code boxes, table shading |
| `chrome-tagged` | `chrome-github-nobg-hf` with a structure tree and an outline (`tagged`, `outline`: what desktop Chrome writes) | its Markdown must equal its untagged twin's — tagging alone must not move the importer |
| `chrome-layout`, `chrome-mono` | Chromium: the layout pages; the monospace document | |
| `chrome-float-tagged` | `infobox.md` as an encyclopedia prints from Chrome / Edge (`make-infobox.js`, tagged): a framed table floated beside a squeezed paragraph | the table and the paragraph from the structure tree |
| `chrome-quote-italic` | `fa-quote-italic.md` from Chrome (`make-quote-italic.js`): paragraphs with a first-line indent and no space between them, quotes set in and in italic by the stylesheet — Vazirmatn slanted by Chrome (no italic face) — one right after a numbered list | the quote read as the last item's text, a plain paragraph taken into the quote |
| `chrome-form` | `make-form.js`: the invoices in Chromium, landscape, every word bold; pairs in one run or apart, an empty value, a value raised 6 pt, rules between rows; a wrapped remark; a table note in a colspan cell | pairs one per item, bands as headings, the note after the table (r9: 45 and 48) |
| `chrome-layers--banner` | `make-overlay.js`: a news card that is one link as a whole, a cookie banner over its lower part with its own heading, text, link and button | the banner keeps its own link only (the previous importer gave it the card's: `lnk` 33) |
| `chrome-layers` | `overlay.md` as a web app prints it (`make-overlay.js`): in a framed card, its text drawn twice, a paragraph under an opaque panel | the visible text only, each word once |
| `wk-github`, `wk-plain-hf` | wkhtmltopdf (Qt WebKit), its own header / footer in the second | checkboxes as drawn boxes, colour emoji with broken ToUnicode |
| `lohtml` | the HTML opened in LibreOffice Writer → PDF | quote borders per paragraph, rows far apart, asymmetric margins |
| `kelkdocx-lo` | Kelk's DocxBuilder → LibreOffice Writer → PDF | shaded quote paragraphs, Word bullets |
| `pandoc-lo` | pandoc .docx (Word default styles) → LibreOffice → PDF | headings in their own font family, booktabs-like tables |
| `lowriter` | the two Word samples → LibreOffice Writer → PDF | |
| `calc` | the sheets → LibreOffice Calc → PDF | cells that touch, print titles, wide sheets |
| `impress` | the deck → LibreOffice Impress → PDF | |
| `kelk` | Kelk's own PdfBuilder (jsPDF) | without the embedded source: the layout path; formulas from the TeX map PdfBuilder writes (`kelk--math`, `kelk--fa-math`: 61 and 64 before it, 100 now) |
| `chrome-template` | `template.md` in a company template (`make-template.js`): a side panel (name, address, a grey fill) fixed to every page, a logo (SVG) and a reference in the top margin, a footer line — Chrome's header and footer templates | the body and the date / reference fields once (round 19); the previous importer 86 (the panel came out as a quote on each page) |
| `chrome-web-rtl` | `web-rtl.md` as a Persian site prints (`make-web-rtl.js`): side tabs in turned text and a floating ad fixed to every page; sections in framed cards (a bold heading line); a price table whose rows are separated by rules drawn cell by cell, each cell two lines tall | the previous importer 67 |
| `word-print` | `make-word-rtl.py`: a PDF built glyph by glyph (also a calligraphic «بسمه تعالی» on a slope in a 2.7-em-tall font, in fake bold — every glyph drawn twice 0.32 pt apart) (fontTools, DejaVu Sans subsets) with the habits of Microsoft Word and Print to PDF in Persian — ToUnicode names base letters, Arabic yeh / kaf, logical brackets and Persian digits where the font's cmap says presentation forms, mirrored shapes and ASCII; ZWNJ lost or drawn misplaced; 1-pt text and a far-left letterhead; framed running head and foot; numbered clauses; a highlight; an RTL list with Courier «o»; kashidas stretching a justified line; an amount parted by Arabic commas; a table with a title cell and an open corner | the old importer read it at 30 |
| `pptx-rtl` | `make-slides-rtl.py`: a deck built glyph by glyph (fontTools, DejaVu Sans subsets, 16:9 pages) with PowerPoint's habits with a legacy Persian font — a ToUnicode one entry off for the space («ً»), «ً» («ا») and the final lam-alef («ل»); one paragraph with no space glyphs over one with them; a wrapped line's space drawn at its far end; an agenda centred left of a picture panel, its last item without a full stop; a link whose URI is UTF-8 bytes | the old importer read it at 37 |
| `pptx-arial` | `make-deck-arial.py`: a deck built glyph by glyph (DejaVu Sans as three subsets under one name, 16:9) with PowerPoint's habits in Arial — shapes that lie about joining back (medial as initial, a right-joining letter isolated after a joiner, tah one glyph), ZWNJs drawn as zero-width glyphs and not drawn, Arabic yeh; a Latin run in its own subset with no space glyphs, brackets named logically; a dot grid of 4- and 4.5-pt discs; a framed title alone on a slide | the old importer read it at 56 |
| `prince-letter`, `word-plan` | `make-plan-rtl.py`: a letter as Prince justifies it — a line that opens «– 1403/06/12،», dash-typed copy items — and a plan's form as Word prints it: a page border of filled bands, a title in a font named Nastaliq (spaces 0.04 em, two words drawn touching), boxes of bold «label: value» fields, ☑ in the font and ☐ as pictures wider than their box, a row's halves a run of spaces apart | the old importer read them at 95 and 47 |
| `itext-word` | `make-itext-rtl.py` (with `rtl_pdf.py`): a Word export stamped by iText — the body font's ToUnicode wrong for five presentation forms (lam, noon, yeh, heh) while its cmap is right; a letterhead at 0.87 of the page on every page; clause lines set in; a picture between a clause and the next article; a «…:» line with room left over «الف) …» | the old importer read it at 51 |
| `word-cells` | `make-cells-rtl.py` (with `rtl_pdf.py`): page-wide head and foot border rules 25 and 20 pt from their text on both pages; cells of items opened by «o» in a font named CourierNewPSMT, a gap after it, a long item wrapped under its text; «1)» bold with its bracket in the regular face | the previous importer: `---` at the pages' join, every «o» inline code, a cell's items on one line |
| `acrobat-word` | `make-acrobat-rtl.py` (with `rtl_pdf.py`, its ghost picture): PDFMaker's zero-width ZWNJ at each cell run's start, a hair inside its leftmost letter; a space glyph under the final sheen of «ورزش‌شناسی» and under the isolated yeh of «نیروی»; an empty picture under an all-zero soft mask by the quote; a double page frame, the table's right rule 8 pt past its cells near it; a clause's hanging indent | the previous importer lost the table to the page-border rule and parted the clause |
| `word-flyer` | `make-flyer-rtl.py` (with `rtl_pdf.py`): Word's art page border — 18-pt tiles round the page, each filled, outlined in four strokes, a small square in it —; a note ending a sentence at 11 pt over a line whose label is at 11 and its list at 13; two centred 13-pt field lines; a date with a space glyph under each «/» | the old importer 99.2 (the page one table cell; the owner's flyer came apart into 28 columns) |
| `word-memo` | `make-memo-rtl.py` (with `rtl_pdf.py`): Word's letterhead in the page header on every page — a table of fields (labels in a font named Nastaliq, values a cell apart), the office's name under a logo picture with a ZWNJ typed in it, its holder's title in three lines down the right; the last page's priority value drawn with a ZWNJ; the invocation's words touching; «2. …:» in bold over bullet items set in | the old importer read it at 82.8 |
| `prince-letter` (table) | `make-prince-table.py`: Prince's simple TrueType subsets (one-byte codes, the font's glyph order, base letters in the ToUnicode, no ZWNJ drawn) in a regular and a bold face; cell borders as inset / outset L-bands; justified cells set tighter than their size; the table's last row on page 2; a signature centred at the left, its bold heh three codes only; the letterhead one picture behind each page, the head's values over it on both pages (round 19) | the old importer read it at 56 (round 18's at 94); its number wrapped under itself (round 20) |
| `pdflib-book` | `make-book-toc.py`: Adobe PDF Library's habits in a typeset book — the contents over two pages (the verso filled to its foot, its last entry and the recto's first each a line), their dot leaders in the body font with the period mapped to U+FFFD and an `/ActualText` U+0008 over each leader, one entry in a bold face used for it alone; running head and folios as `/Artifact /Pagination`; rectos with mirrored margins (the measure 18 pt right of the contents page's); a picture at the margin beside a biography's first lines, justified text running on under it | the leaders as dots, an entry a line; the biographies one paragraph each, no quote |
| `loref` | `make-length31.py`: LibreOffice's way of writing a stream's length — «/Length 12 0 R», the number in an object of its own after the stream (read as a length of 1 before 3.1: the page's content lost, its ligatures' letters with it) |
| `word-report`, `word365-report` | `make-report-rtl.py` (with `rtl_pdf.py`): Word's report habits — a cover band with a bold white line a size over the body under the title; footnote marks small and raised after a word, the notes at the page's foot under a short rule at the start side, set at 9 pt and opened by their marks, one mark drawn as a small picture (at one place on two pages); endnotes on the last page under their rule, raised roman marks «i», «ii»; a bracketed Persian phrase, its brackets named logically; the twin `word365-report` the same file with its dictionaries in object streams (qpdf), as Word for Microsoft 365 writes; the page's last paragraph cut by the page break, its last line full; a signature bold and a size up at the far side | the cover's line no heading; the notes after the paragraph they would have cut, that paragraph whole |
| `word-plan` (box) | `make-plan-rtl.py`: a frame of bold fields as Word prints it, one value wrapped under its label | the previous importer read the frame as a quote (75) |
| `word-frame`, `word-form`, `word-nitro` | `make-word22-rtl.py` (with `rtl_pdf.py`): the four files of `frame-table-fa`, `form-box-fa`, `form-row-fa` and `scrambled-fa` — Word's double frame drawn cell by cell, a form's box in a table's frame, a ToUnicode scrambled throughout (the cmap names the joining forms) |
| `word-longcells`, `word-merged` | `make-word23-rtl.py` (with `rtl_pdf.py`): the files of `long-cells-fa` and `merged-cells-fa` (2.3's cases) |
| `word-bfonts`, `driver-print` (fa) | `make-fonts29-rtl.py` (with `rtl_pdf2.py`): Word's files in the B fonts and a print driver's — **imitated**: the wrong ToUnicode tables are written by the script (our own tables, after the kinds of error Word's files show: a form named by a space, by another letter, by its glyph index + 1), the renumbered fonts built by `rtl_pdf2.Renum` (codes from 33 in order of first use, a (1,0) cmap only, no glyph names, no ToUnicode) | the importer of 2.8: `tounicode-fa` 69.2 (a quarter of the words), `parens-fa` «م‌وابسته …», `renumbered-fa` 0.6 with a confidence of 1 |
| `word-bfonts` (lead), `word-cidmap`, `indesign-tracked`, `oo-names`, `pdffactory`, `jaws-names`, `distiller-cidcff` | `make-fonts312-rtl.py` (with `rtl_pdf2.py` and `rtl_cff.py`; the B fonts, DejaVu Sans, FreeSerif): **imitated** — Word's regular B Nazanin map naming «(» a space and «)» «م» beside a sound bold map, a bold «الف)» label before regular text; Word 2016's renumbered CIDs with a CIDToGIDMap stream (`rtl_pdf2`: a font's `cids`), its ZWNJ two space glyphs of no advance one letter off; InDesign's one TJ a line, letters kerned tighter, each space kerned over the letter before it; OpenOffice 3.3's ToUnicode naming a glyph by its first cluster («‌ب», a kashida «ش», «با», a lam-alef «ل»); pdfFactory's Symbol subset (code 0xB7, glyph «bullet», no name table: pdf.js reads «∑»); Jaws's simple fonts with codes of their own and named glyphs («wawfinal», «checkbld»); Distiller's CID-keyed CFF fonts sharing one CID layout, one face widened and some glyphs redrawn, so no print knows them, and a tanwin and «ؤ» given CIDs past 0xFF; Word's lam-alef as a lam form and a final alef left to right | 3.11.0: brackets «الف(», ZWNJs inside words, words run together, extra and lost letters, «∑» items on one line, digits and «و» lost |
| `word-table`, `distiller-table` | `make-tables312-rtl.py` (with `rtl_pdf2.py`; B Nazanin): **imitated**, the geometry measured on the files that showed the faults — Word 2016's table with a group of two columns as its last header cell over a second header row, cells filled blue, the frame and the rules drawn in pieces cell by cell, 17 rows; Distiller's table with no column rules, a double rule under the header in pieces, white-filled header cells, two-line labels (a bold name, its unit) beside six columns of Persian numbers, numbered group headings | 3.12.0: the group's title cut to a word, both outer columns lost; the labels lost and the numbers run together |
| `driver-print` (en), `word-hidden`, `word-contact`, `word-labels` | `make-lab29-rtl.py` (with `rtl_pdf2.py`; DejaVu Sans): see the corpus table | the importer of 2.8: the hidden lines in the text (the half-point one dropped unsaid), the address joined to the paragraph with its «/» and «:» moved, each value before its label, the dash labels headings and the sub-labels glued to the item before |
| `word-lists` | `make-lists29-rtl.py` (with `rtl_pdf2.py`): see the corpus table — right to left, a closing bracket drawn mirrored and named «)», as Word does | the importer of 2.8: right to left, an item typed against its word was an item only when its first letter has no joining forms (lists 76.5); left to right, never (66.7) |
| `word-cover` | `make-cover29-rtl.py` (with `rtl_pdf2.py`: a renumbered font, `Renum`, may now have a ToUnicode of its own — `names`): see the corpus table | the importer of 2.8: each blank line a row of «�», the title font's letters «ŒœŔ ŕŖŗ» unreported (too little text for the judge) |
| `driver-print` (unknown fonts) | `make-unknown32.py` (with `rtl_pdf2.py`; FreeSerif, Liberation Serif): see the corpus table | the importer of 3.1: all three reported garbled (`garbledText`), their text unread |
| `distiller-cff`, `prince-cff` | `make-cff33.py`: **imitated** CFF programs (`FontFile3`) — Acrobat Distiller's `/CIDFontType0C` (Identity-H, ROS Adobe-Identity-0, CIDs from the source font's glyph ids, `/W`, no names, no ToUnicode) with a `/Type1C` subset for the space and ASCII marks; renumbered `/Type1C` subsets (codes from 33 in order of first use, names that say nothing, no ToUnicode); Prince's `/Type1C` subsets (shuffled codes, base letters in the ToUnicode, no ZWNJ drawn) | the importer of 3.2: the CID file reported garbled; the renumbered files read as ASCII and not reported; «برنامههای». 3.3 reads their outlines (`cff.js`) |
| `word-save` | `make-cff33.py` (with `rtl_pdf2.py`; FreeSerif): **imitated** Word «Save as PDF» files — every form of ت named «"» in the ToUnicode, the program's cmap right; a calligraphic font whose ToUnicode names stretched final forms «ـــی» | the importer of 3.2: «ان"شارا"» (reported garbled); the tatweels kept («کهـــن»). 3.3: the cmap's ت, the tatweels dropped |
| `word-report` (the eight above), `word-lines` | `make-tables30-rtl.py` (with `rtl_pdf2.py`; DejaVu Sans): see the corpus table. The borders of `span-header-fa` are drawn as Word draws them — filled rectangles cut cell by cell, the outer border double, thick then thin from the left on both sides, the row rules ending short of the outer thin line — and the page's border as Word's art border, tiles 18 pt long | the importer of 2.9: `ruled-header-fa` four tables and loose lines; `span-header-fa` its first column lost whole (the table's right edge goes with the page border); `tall-header-fa` the header a row per line (`_tableRowSplit`); `group-header-fa` the group title lost, the kashidas kept; `chart-fa` the chart's numbers as paragraphs and rules; `heads-fa` the third numbered title no heading, each «زمان:» glued to the line before it, «(Web Writing) Web» |
| `word-sides` | `make-sides-rtl.py` (with `rtl_pdf.py`): a signature's caption at the far side and the next table's title at the start side, one baseline, one line of glyphs with spaces across the gap; the signer's name over the caption | the previous importer put the title between the name and its caption (96.7 order) |
| `prince-shapes` | `make-shapes-rtl.py`: Prince's simple TrueType subsets (one-byte codes, base letters in the ToUnicode, no ZWNJ drawn) of a font whose codes keep no order of forms (shuffled, no glyph names — a modern font, its forms from GSUB); the regular face used enough to learn by use, the bold face for two lines only | the previous importer read «توسعههای» (98.5) |
| `chrome-rtl-varfont` | `make-varfont.js`: Chromium with Vazirmatn[wght] from `assets/fonts`: Skia's Type 3 fonts, one subset tag per instance, every one named `Vazirmatn-Regular` | the previous importer read no bold, no headings below the title (91.7) |
| `chrome-rtl-plain-hf`, `chrome-rtl-github-bg`, `chrome-rtl-tagged` | the right-to-left corpus through Chromium: browser-default CSS in Vazirmatn with header and footer; a GitHub-like sheet mirrored for RTL with backgrounds; the same in Sahel, tagged (`make-rtl.js`) | |
| `wk-rtl`, `lohtml-rtl` | the same through wkhtmltopdf, and the HTML opened in LibreOffice Writer (installed Vazirmatn) | wkhtmltopdf's Persian fonts carry a broken ToUnicode (pdftotext loses letters too) |
| `kelk`, `kelkdocx-lo` (fa-, ar-) | the right-to-left documents through Kelk's PdfBuilder, and Kelk's DocxBuilder → LibreOffice | |
| `chrome-pictures--inline*`, `wk-pictures--inline` | `make-pictures.js`: the inline pages in Chromium (English, Persian) and wkhtmltopdf | text wins: no Markdown line holds a picture and words (`mix`); the r7 importer split the paragraph at the badge and lost the list |
| `chrome-pictures`, `wk-pictures` | `make-pictures.js`: slides (English and Persian: a raster background, a title over a raster panel, an icon and a dot grid beside a paragraph, a photo with its caption beside a list, decorative pills) and a brochure (a logo, a cover band with text over it, a chart with its caption) — every picture a raster drawn on a canvas | the text must stay text: before the picture rules 4.7–14 % of it lay under cropped figures (`pic`) |
| `chrome-positioned` | `make-positioned.js`: a Persian letter whose long paragraphs have their words placed by gaps (0.22 em, no space glyph: spans with `<wbr>`) while the page's other lines draw their spaces — as Prince and InDesign set justified lines | the previous importer glued those lines (38) |
| `chrome-headtable` | `make-headtable.js`: the report (English and Persian) under a running head made as a two-cell bordered table in the top margin, its long table over pages with its header row repeated | the head goes, the table stays one (the previous importer 88: the head read as table rows) |
| `chrome-mail`, `chrome-booklet--figure-labels-fa` | `make-designed.js`: see the corpus table | the importer of 2.9: the tinted rows and the buttons quotes, the second name of the side box glued to the line before it, the footer's lines joined; the figure's labels paragraphs, each badge's number apart from its line |
| `chrome-letterhead` | `make-letter-ltr.js`: an English letter whose head (Chromium's header template) repeats on both pages with bare values, their labels the paper's | the head once, first, its values labelled «Date», «No.», «Attachments» |
| `chrome-cutrow` | `make-lost31.js`: a table row cut by Chrome's page break; read whole since 3.11.0 (`expect.json`: no `lostText`) |
| `chrome-card--receipt`, `lowriter--merged` | `make-tables-rtl.js`: a Persian web receipt (a framed card, rules between rows and between label and value, an amount with ٬ separators); a Word table (docx) through LibreOffice with a merged title row and a paragraph merged over three columns (its last row: since round 11 a closing note, given back after the table), every cell with its own borders | the previous importer 70.8 and 73.4 (no table found; merged cells sliced) |
| `chrome-rtl-rows--fa-rows` | `make-rows-rtl.js`: a Persian page (Vazirmatn 11 pt, line height 1.15) with a borderless table at the text's own pitch, no wider gap above or below it; its first column «left»-aligned (`:---`), its numbers right-aligned, so the two meet at their shared side only the cells' padding apart (9 pt, under a column's gap) | the previous importer 80.0 (tables 0: the rows as paragraphs, the header bold with «·» between the cells) |
| `chrome-fa-links` | `make-links.js`: a Persian article's back matter as a Firefox print of a Persian encyclopedia page has it — contents with dot leaders (bold, a line apart), a Persian reference and Latin ones in one numbered list (numbers on both sides), links wrapped mid-address, a link underline drawn long and clipped to the link, Latin items of a right-to-left list with «▪» at their right end, a page number in a circle halfway down the margin and a rule down it |
| `ocr-tesseract` | `make-ocr.js`: `chrome-plain-hf--article`, `--features`, `--report` printed to images (`pdftoppm -r 200 -gray`), then `tesseract … pdf` | an OCR layer over a scan: one font, no bold, sizes from letter heights, bullets misread. The rules were written on the article (62 → 91); features and report check them (62 → 92, 84 → 92) |
| `scan-300`, `scan-150` | `make-scans.js`: our text set by Chromium in faces Kelk ships, then degraded in a canvas (a slight skew, blur, noise; Otsu's threshold) and written one image a page — 1-bit Flate at 300 dpi, a grey JPEG at 150 dpi — on a 5.5 × 8.5 in book page; **imitated** (a real scan is often JBIG2 or CCITT; pdf.js decodes them all) | 3.3: a picture a page, reported `ocrNeeded`; 3.4: read with OCR; 3.6: six more pages with lists, tables, running heads, a picture, columns |

Not in the lab (no program here to make them): Microsoft Word "Save as PDF", Microsoft Print to PDF,
Excel's own export, Prince / WeasyPrint, InDesign — Word's and Print to PDF's habits in Persian are
imitated by `word-print` (above), from what the user's real files showed. Real files of those kinds were tested by hand; add
them to `pdf/` with a `--<doc>` suffix to score them, or to any folder for `run-real.js`.

## Running it

```sh
node scripts/run-import.js [filter]   # import pdf/*/*.pdf, score against corpus/<doc>.md, write out/ (held-out real documents left out)
node scripts/run-import.js --real-heldout   # the PDFs of the held-out documents, wherever they lie: their mean only (HELDOUT.md)
node scripts/heldout.js               # the real-producer split: the documents on each side
node scripts/roundtrip.js             # Kelk's own round trip: tests/builder-suite.html, md → PDF → md
node scripts/math-roundtrip.js        # formulas through Kelk and back: every case of tests/math-cases.js, en and fa (76 checks)
DIR=folder node scripts/run-real.js   # any PDFs: words found (recall) and their order, against pdftotext
node scripts/run-crash.js [folder]    # stability: every PDF under a folder (default pdf/ and ladder/, subfolders too); exit 1 on an error or timeout
node scripts/run-stress.js big.pdf small.pdf   # a long file (thread held < 1 s by the importer's steps; opening the file is counted apart, < 3 s), injected faults (the ladder's rungs), an abort, ladder/*.pdf demoted
node scripts/make-longscan.js [pages]         # out/longscan.pdf: the lab's 300 dpi scans joined to a 290-page book (3.7; made when needed, never committed)
node scripts/run-longscan.js [file.pdf]        # that book in the app (index.html, «Ask»): import time, pages drawn, memory, the report; «Read with OCR» on two ranges; a reload — numbers for a PR's text, not a gate
node scripts/make-ladder.js                    # ladder/: PDFs the fallback ladder must demote (a scan, glued Type 3 words) — not corpus files
node scripts/run-import.js --mode safe         # the corpus in safe mode (its own LAB_OUT): means of words and order ≥ 70
node scripts/cmp.js A B dir…             # two versions of the importer (a Kelk folder or its lib/pdf-import/pdf-importer.js): what changed
node scripts/snapshot.js pdfs/ snap/ [--against older/]   # a regression set of real (private) PDFs: Markdown + signals, compared
node scripts/writeout.js                 # the import settings that write the text out (digits, ٬ ٫ ٪ ،, ي/ك): checks of _writeOut
node scripts/make-meta.js && node scripts/run-meta.js     # the metamorphic net
node scripts/features.js [folder…]        # the coverage matrix, and the cells other files add
```

A file `<producer>--<doc>.pdf` is scored against `corpus/<doc>.md`. The scores (`scripts/score.js`):

| Column | Meaning |
|---|---|
| `words` | recall: the share of the source's words found (NFC, punctuation and Markdown marks ignored) |
| `order` | the longest common subsequence of the words, over the source's words |
| `head` | headings, with their level (F1) |
| `list` | list items, with ordered / bullet, task / checked and depth (F1) |
| `tabl` | table cells by row and column (F1), times the ratio of table counts (one table cut in two scores less) |
| `code` | code block lines (F1) |
| `quote` | quotes, nested markers included (F1) |
| `total` | the mean of the columns that apply (`-` = the document has none of it) |
| `pic` | the share of the file's text lying under a figure the importer cropped (`r.quality`); a drawing's own labels count (the process diagram of `word-rich`: 3.5). Outside the total; the gate fails when it rises |
| `lnk` | links, outside the total: each `[words](address)` of the source (a bare address counts as a link to itself) found as such, F1. The gate fails a file whose links drop |
| `mix`, `figs` | the Markdown lines that hold a picture and words (text wins over pictures: should be 0; the gate fails when it rises), and the pictures in the file. The run keeps the pictures as short names (`![](img-<page>-<n>)` in `out/`) and takes them out before scoring |
| `dup` | the share of the source's words the output gives more often than the source does (3.15.0: a payslip's header fields came twice) — words the source never has are not counted. Outside the total; the gate fails a file whose `dup` rises more than half a word in a hundred |
| `rtl` | right-to-left documents only, outside the total: of the source's words with a ZWNJ, a yeh or kaf, a digit, the share found exactly as written, and of its bracketed spans the share found the right way round — the mean of the four (`zwnj`, `yehKaf`, `digits`, `brackets` in `_scores.json`). The gate holds it per file as it holds the total |

Where the scores stood at the end of the English round (October 2026): Chrome / Edge, Calc, Kelk and
LibreOffice from .docx 99–100; wkhtmltopdf 99.2 (its colour emoji are lost in the PDF itself);
LibreOffice from HTML 97.7 (it drops checkboxes and turns a nested numbered list into bullets);
pandoc 96.8 (it flattens nested quotes into the .docx); Impress 97.6. What is left below 100 is, case
by case, written down in `lib/docs/PDFIMPORT.md` §9.

The right-to-left corpus at its first run (October 2026): Kelk 85–100 (rtl 99–100), Chrome 67–100 (rtl
98–100; styled pages 83–100, the browser-default style loses tables and quotes), LibreOffice from
.docx 40–89 and from HTML 51–69 (rtl about 70: word spaces read as ZWNJ, brackets mirrored), wkhtmltopdf
47–69 (its fonts' ToUnicode is broken). These are the next rounds' work (TODO).

## Style fuzzing: dev and held-out

The corpus scores say how well the importer reads *these* PDFs — the ones its rules were written on.
They say little about the next PDF: in October 2026 the corpus stood at 99–100 while the same
documents through the same Chromium, in styles nobody had tuned on, scored in the low 80s. The fuzz
sets measure that gap.

```sh
node scripts/make-fuzz.js dev        # 100 PDFs: fuzz/dev/      (seeds 1–100)
node scripts/make-fuzz.js heldout    # 100 PDFs: fuzz/heldout/  (seeds HELDOUT_BASE…: 100001–100100 until the first rotation)
node scripts/run-fuzz.js dev         # mean, per direction, scores per style value, weakest files, what moved
node scripts/run-fuzz.js heldout     # mean, per direction and scores per style value only (no Markdown, no per-file rows written)
```

Each sample is one corpus document (round robin, so every document is equally present: since generator 4
`article`, `features`, `readme`, `report`, `symbols` and the right-to-left `fa-article`, `fa-report`, `ar-article`,
`fa-mixed` — 44 of each split's 100 files right to left) printed in a
style drawn from a seeded generator: producer (Chromium 3 : wkhtmltopdf 1), body font (8 families),
size (9–13 pt), leading, paper (A4, Letter, A5), margins, left or justified, one or two columns,
heading scale and family, spaced or indented paragraphs, five quote styles, five code-block styles,
code font, inline-code chips, five table styles, list indent, Chrome's header / footer, headings in
capitals or not, tagged or not (a structure tree, an outline and `/Lang`), and since generator 4:

| Dimension | Values | What it does |
|---|---|---|
| `dir` | `ltr`, `rtl` | follows the document (fa / ar → `rtl`): `<html dir="rtl">` with `lang` `fa` or `ar`, the sheet mirrored (bars, indents, start alignment on the right — `align: left` means start-aligned there); code blocks are not mirrored (left to right, their bar and indent on the left); a table column's `align="left"` (Markdown `:---`) is kept as written, as browsers, GitHub and `make-rtl.js` print it |
| `font` (right to left), `latinFont` | `vazirmatn`, `sahel`, `noto-naskh`; the 8 Latin families (`-` for left to right) | the body font of a right-to-left file serves the Arabic script only — its `@font-face` (families `Fuzz Vazirmatn`, `Fuzz Sahel`, `Fuzz Naskh`) carries a `unicode-range` of the Arabic blocks, ZWNJ / ZWJ and the direction marks — so Latin letters, ASCII digits, spaces and Latin punctuation are set in the drawn `latinFont` (Vazirmatn and Sahel have Latin glyphs of their own, which would otherwise take every Latin run). Vazirmatn and Sahel are the static TTFs of `assets/fonts/download/persian-fonts-ttf.zip` (wkhtmltopdf takes no woff2); Noto Naskh Arabic is the system's, through `local()`. Headings `sans` / `serif` are Vazirmatn / Noto Naskh Arabic there. **wkhtmltopdf (generator 5):** it draws the text of an `@font-face` font as outlines, with no text layer at all (generator 4's right-to-left wkhtmltopdf files: total ≈ 26, a quarter of the words found — the PDF's loss, not the importer's). Since generator 5 it takes the right-to-left font as an installed one (a fontconfig file of its own adds the folder the TTFs are written to; `Noto Naskh Arabic` is the system's), named first, so its own Latin letters set the Latin text: `latinFont` is `own` for those files |
| `digits` | `ascii` 1, `native` 1, `asis` 1; `-` | a right-to-left file's numbers: `asis` as the document has them (fa-report and fa-mixed mix ASCII and Persian digits on purpose); `ascii` all ASCII; `native` the running text's numbers in Persian ۰–۹ (fa) or Arabic-Indic ٠–٩ (ar), with the decimal point ٫, the thousands separator ٬ and a following percent sign ٪ (as ar-article writes them) — except a number attached to a Latin word, directly or through one space or hyphen (SHA-256, p95, Alpine 3.19, 64 GB stay ASCII). Code, link targets, addresses and list markers keep theirs; table cells are text. A rewritten source is written beside the PDF (`<name>.md`, `source` in the manifest) and scored instead of `corpus/<doc>.md`; `-` for left-to-right files |
| `tracking` | `none` 2, `tight` 1, `loose` 1 | `letter-spacing` 0 / −0.04 em / +0.08 em over the whole text: the producer lays the lines out with it — the real-producer counterpart of the metamorphic `trackTight` / `trackLoose` (Tc after the fact) |

The new dimensions are drawn after the old ones for every seed, whatever its document, so the draws before them
keep their values (the documents themselves moved: round robin over nine). In two columns, tables and code
are set smaller and break only words that cannot fit, as a real two-column document's do. The style of every file is in
`manifest.json`, with its `env`: the generator's version (`GENERATOR` in `make-fuzz.js` — raise it when
a dimension or a style changes, since every seed then draws another PDF), the Chromium and wkhtmltopdf
versions and the font files (Noto Naskh Arabic recorded `null` where the browser lacks it — those files are set in
its fallback, `make-fuzz.js` says how many, and such a run never matches a baseline's env). A new dimension is drawn last, so the earlier ones keep their values per
seed. The PDFs are not shipped — 20 seconds make them again.

`run-fuzz.js` prints an `rtl` column beside the total (outside it, as in the corpus: ZWNJ, yeh / kaf, digits and
brackets kept, `score.js`; its mean is over the right-to-left files only), the means per direction (`ltr`, `rtl`)
under the split's mean, with the four `rtl` parts, and `dir`, `digits`, `tracking` in the per-value table;
`_scores.json` holds them (`summary.byDir`), and the gate holds them too (below). "Change since last run" is printed
only when the previous run read PDFs of the same generator and env.

**The rule of the two splits.** `dev` is for work: open its files, read its Markdown, write rules from
what you see. `heldout` is for judgement: only its means and its per-value table are read
(`run-fuzz.js heldout` hides file names; `--show` prints them). A rule written after looking at a
held-out file has turned that split into a second dev set, and nothing measures generalisation any more
— then draw a new held-out split with other seeds (the rotation of [`HELDOUT.md`](HELDOUT.md):
`--show` on held-out is logged to `tests/pdf-lab/heldout-opened.log` (committed), and `make-fuzz.js` `HELDOUT_ROTATION` moves the
seed base up by 100000). A change is good when dev improves **and**
held-out does not drop.

**Reading the table.** Per dimension, the weakest value comes first: that is where to look next (in
`dev`). A metric of 0 where the source has none of the thing (`quote` 0 for `symbols`) is a false
positive — the importer made a quote that is not there. Each run is compared with the previous one of
the same split (`out/fuzz-<split>/_scores.prev.json`). The fuzz sets are scored **case-folded**
(`score(src, got, { fold: true })`): a style may set headings in capitals (`headCase: upper`), which no
PDF can undo; the corpus is scored as it is.

Where it stood at the start (October 2026, 100 + 100 PDFs): dev 83.5, held-out 87.2 (the corpus:
99–100). Generator 2 (headings in capitals, tagged files) with the right-to-left fix below: dev 83.7,
held-out 87.4; with headings from the structure tree 84.0 / 87.4; with code beside a bar read as code
88.3 / 90.0. Generator 3 (two-column content fits its column: a table wider than the column had been
cut at the page edge, its last column never drawn — a loss in the PDF, not the importer's): 89.3 / 89.9;
with zebra rows as fences and row bounds 89.9 / 90.3; with tables joined across columns and the body
size from running text 90.4 / 90.8; with tagged tables from the structure tree 90.6 / 90.7. Weak in both splits alike: two columns (total about 62; tables 8–29), code blocks drawn with a
side bar (74–78: taken for quotes), quotes in general (52–60, false quotes included). Before round 24: 91.1 / 91.8.
Round 24 (the weak columns — lists, tables, quotes): dashed borders as rules, typed bullets of a wrapped sentence,
shallow indents and nested quotes without a gap, italic quotes plain, justified lines no table, a header row
closer than a column's gap, wrapped rows with centred cells: dev 96.0 (lists 85.3 → 97.0, tables 84.3 → 88.8,
quotes 82.9 → 89.7, code 85.1 → 95.7), held-out 94.6 (every column up or equal); the corpus unchanged, file by
file. Still weak in both: two columns (held-out 78: tables 53, lists 69) and A5 paper — tables that cross a page
or a column break inside a wrapped row. That is generator 3 on the CI runner (dev 96.0, held-out 94.6).

Generator 4 (1405-08-11: the right-to-left documents, `digits`, `tracking`) draws another set; its baseline is
built on the CI runner. On a Windows machine without wkhtmltopdf or Noto Naskh
Arabic — indicative only — dev 86.0 (ltr 92.4, rtl 78.0, `rtl` 91.0), held-out 86.8 (ltr 91.1, rtl 81.4, `rtl`
93.0), where generator 3 there gave 95.8 / 93.9. Weak: right-to-left headings (dev 68) and quotes (67);
`tracking: loose` (dev 75.4: ltr 80.7 against 96.2 untracked); Noto Naskh Arabic, and its fallback here.

Generator 5 (wkhtmltopdf's right-to-left fonts installed, so they keep a text layer) is the baseline's since 2.8,
built on the CI runner (the *pdf-lab* workflow run by hand with «baseline»; its fuzz part only): dev 89.3 (ltr 93.2,
rtl 84.4, `rtl` 92.3), held-out 88.9 (ltr 91.9, rtl 85.2, `rtl` 90.6). Weakest: quotes (dev 78.7) and tables (80.9).

**A paired test.** `--tagged=all` / `--tagged=none` force one value of `tagged` on every Chromium file:
the same styles with and without a structure tree, in folders of their own (such a set is no dev or
held-out split):

```sh
LAB_FUZZ=/tmp/p/none node scripts/make-fuzz.js dev --tagged=none && LAB_FUZZ=/tmp/p/none LAB_OUT=/tmp/p/out-none node scripts/run-fuzz.js dev
LAB_FUZZ=/tmp/p/all  node scripts/make-fuzz.js dev --tagged=all  && LAB_FUZZ=/tmp/p/all  LAB_OUT=/tmp/p/out-all  node scripts/run-fuzz.js dev
for f in /tmp/p/out-none/fuzz-dev/*.md; do cmp -s "$f" /tmp/p/out-all/fuzz-dev/$(basename "$f") || echo "$f"; done
```

The first run of it (October 2026) found 7 of 100 files read differently. Six were one bug: with no
`/Lang` (untagged Chrome writes none, tagged Chrome writes `en`) a table in the right column of a
two-column page was taken for right-to-left — its columns reversed, "2026-10-01" read "-2026 10-01" — in
an English document. Fixed (PDFIMPORT.md §6); one file is left: flags and keycaps drawn through the emoji
font's supplementary private-use codes, which only the tagged file's `/ActualText` names (TODO).

## The table sets: `make-tables.js`, `run-tables.js`

The fuzz sets dress nine documents in many styles; the tables in them are always the same few. The table sets (3.11.0)
vary the table itself: ten families (payslip, invoice, receipt, lab order, lab result, policy cards, bank statement, school
marks, report, and pages with no table), their rows and columns, rules, fills, wrapped and empty cells, a total row, two
tables stacked or side by side, what stands around them, Persian, Arabic and English. 150 files a split, made in seconds.

```sh
node scripts/make-tables.js dev            # fuzz/tables-dev/: the PDFs, their keys (.md), manifest.json
node scripts/run-tables.js dev             # means per family and style value, the weakest files
node scripts/make-tables.js heldout && node scripts/run-tables.js heldout    # means only
node scripts/run-tables.js dev --against <another run's LAB_OUT>             # the gate, with the files that got worse
```

`fit` is what a file is about: its table cells, the items of a one-column striped table, or, on a page with no table,
whether none was found. `nums` is the share of the page's numbers found whole. The rule of the two splits holds here too.
CI draws both sets and reads them with both importers; a drop of more than 1 point in a split, or 3 in a family, fails.

Where Kelk 3.10.0 stood: dev 71.3 (weakest: policy cards 33.3, payslips 49.5, reports 58.3), held-out 72.0 (receipts 26.7,
reports 41.3, policy cards 46.7). The aim of 3.11.0: held-out 95, no family under 90.
After the borderless tables (December 2026, `_pbSecondReading`): dev 99.4, held-out 98.8; the weakest family lab results
(held-out 93.6), then reports (95.0).

## Metamorphic testing: `make-meta.js`, `run-meta.js`

The corpus and the fuzz sets ask "is this PDF read right?". The metamorphic net asks "does the reading
survive a change that should not matter?" — and needs no new document for it. Twenty-four seeds (one or two lab
PDFs of every producer family; 11 right-to-left: Chrome's Arabic and Persian, Kelk, Word print, a Word memo, a
PowerPoint deck, Prince, iText, Acrobat, a Persian encyclopedia page) are rewritten by twenty transforms
(generator 3): `pdf-lib` for the page level, qpdf's QDF form for the operators, and Chromium for the generator
side — the seed's Markdown drawn again with a change, for the five seeds whose recipe `make-meta.js` knows
(`recipe()`: make-chrome.js / make-rtl.js variants). A generator-side file is compared with a *control* drawn
the same way without the change (`meta/_control/`), never with the shipped seed.

| Transform | Kind | Via | What changes |
|---|---|---|---|
| `scale80`, `scale125` | same | pdf-lib | content at 80 % on the same paper (a "fit to page" print); page and content at 125 % |
| `rotate90`, `rotate180` | same | pdf-lib | the content turned by its matrix (a quarter, a half) and `/Rotate 90` / `180` turning it upright again: Word's landscape page, a page scanned upside down (`v2`; `v1` only added `/Rotate` to upright content, which an importer reading user space passes by construction) |
| `cropbox` | same | pdf-lib | MediaBox grown by a 36 pt bleed (origin negative); CropBox and TrimBox the old visible page; crop marks and a job / plate line in the slug outside the CropBox, to drop |
| `hfInject` | same | pdf-lib | a running head and «Page n of N» at the paper's edges, marked `/Artifact /Pagination` (Acrobat's Header & Footer): furniture to drop |
| `renderMode` | same | pdf-lib | the page's text again, invisible (`3 Tr`), over itself — fills, pictures and forms left out of the copy |
| `objstm` | same | qpdf | object streams and recompression (as post-processors do) |
| `untag` | same | qpdf | structure tree and MarkInfo removed (tagged seeds only) |
| `color`, `pagebg`, `band` | near | qpdf, pdf-lib | dark fills turned dark blue; a light fill under the page; a coloured band behind its top third |
| `stamp` | hard | pdf-lib | a diagonal «CONFIDENTIAL DRAFT» watermark, grey at 30 % opacity, unmarked (the plan's "near"; measured it behaves "hard") |
| `tz85`, `trackTight`, `trackLoose` | near | qpdf | type condensed to 85 % (`Tz`); letters 0.04 em closer, 0.08 em apart (`Tc`) |
| `fontSubst`, `letterSpace`, `pageSize` | near | Chromium | body font replaced (Latin → DejaVu Sans, Vazirmatn ↔ Sahel); CSS `letter-spacing: 0.05em`; A4 ↔ Letter (reflow) |
| `noToUnicode` | hard | qpdf | every ToUnicode map removed: the repairs must read the fonts |

```sh
node scripts/make-meta.js     # 404 PDFs in meta/, seconds (pdf-lib; qpdf with fix-qdf; Playwright's Chromium)
node scripts/run-meta.js      # per transform: files read exactly as their reference, mean total, Δ, a relation, the worst
```

A family whose tool is missing is skipped with a note (`manifest.json` → `skipped`): without qpdf, 13 of the 20
transforms are made. A file a transform finds nothing to change in is an expected note (`∅`, `manifest.json` →
`notMade`); any other file that cannot be made fails `make-meta.js` (exit 1). Each transform carries its own
version `v` (raised when its code changes) and `via`. The generator-side files depend on the platform's fonts
(the GitHub style's Segoe UI on Windows, Liberation Sans on Linux): their env records Chromium and the platform.

**The "same" assertion.** A "same" transform must give back its reference's Markdown byte for byte: `run-meta.js`
exits 1 on any file that does not, unless the file is listed in `KNOWN` (in `run-meta.js`) with the total measured
when it was listed, its Δ and the reason — importer findings, kept visible until fixed. A listed file still fails
when it crashes or falls more than `FLOOR_TOL` (1 point) under its listed total; one that reads exactly again is a
note (take it off). Before a file is listed, the transform is checked to be right (`rotate90`, `cropbox`,
`renderMode` render pixel for pixel as their seed; `rotate180` within a few anti-aliased pixels). **Reference-free
relations**, counted per transform: under "same" the multiset of words equals the reference's (`words≠`), under
`untag` also the heading count does not rise (`heads↑`), under "near" the block count stays within ± 1
(`blocks±>1`). The run ends with the transforms ordered by loss — the order to work through them in. Measured at
generator 3 (1405-08-11, 24 seeds, references 99.9): `rotate180` −83.0, `rotate90` −82.4 (the importer does not
apply `/Rotate`), `noToUnicode` −81.0, `stamp` −32.7, `trackLoose` −12.2, `tz85` −9.2, `trackTight` −3.6, `pagebg`
−3.3, `band` −2.7, `scale80` −1.4, `objstm` −0.7, `pageSize` −0.4, `renderMode` −0.3, `scale125` −0.2, the rest 0.0;
"same": 133 of 199 files exact, 66 known exceptions. Since then:
`rotate90` and `rotate180` 0.0, every file exact (the page read in its upright frame, `_pageFrame`); `objstm` 0.0,
every file exact (descriptors and `/ActualText` read from object streams); `stamp` 0.0, 24 of 24 (the watermark
rule, `_watermark`); `tz85` −0.1, `trackTight` 0.0, `trackLoose` −0.8 (runs laid out again from their untracked
widths when their gaps follow the drift — calibration.js `drift`, lines.js `untrack`: a rule that fires on the
synthetic transforms only — no real producer leaves those gaps: `lines.untracked` fires on no corpus file); `noToUnicode` −46.1
(fonts with no ToUnicode named by their programs, `_gsubByCode`); "same": 185 of 199 files exact, 14 known
exceptions.

**In the gate**, each transform is compared on its own with a baseline entry of the same `v` and the same env
for what it depends on (pdf-lib; qpdf and its package version; Chromium and the platform), over the seeds both
have (a seed added to `SEEDS` is not a change); a new or changed transform, or a baseline entry without these
records (generator 2), is a note — not compared, never a failure. A "same" file outside `KNOWN` (or under its
floor, or crashing) fails the gate too, and so does a "same" file the compared side has and this run lacks.

"same" transforms should give back the seed's Markdown byte for byte, "near" ones nearly, "hard" ones are
measured only. Where it stood at its first run (October 2026, seeds 99.8): rotate, untag and colour fully
invariant; scale80 −1.0, scale125 −0.3; objstm −4.6 (`/ActualText` inside object streams is not read: the
Persian Word file −55); pagebg −3.4, band −2.6 (a deck −35); **tz85 −13.5, trackTight −5.7, trackLoose −16.2**
(set where each run stands, these three open gaps no real producer leaves for the producers that place every
run by its own position — LibreOffice, pandoc —; their losses are largely the transform's: kept as regression
guards; the real-producer measure is the fuzz generator's `tracking` dimension, generator 4 — the untracked
layout repairs them and fires on these transforms only); noToUnicode 14.7 (see above). The gate holds each
transform's mean (−1 point; −3 for `noToUnicode`); CI makes the PDFs once and runs both importers on them.

## Coverage: `features.js`

`r.features` (PDFIMPORT.md §2c) describes how a PDF is drawn as axis=value cells — fonts, ToUnicode, Arabic
forms or letters, spaces drawn or as gaps, condensed or tracked type, text over pictures or in forms, fills,
rules, pictures, transparency, tags, paper. `features.js` counts the lab's PDFs (and the metamorphic ones)
per cell; given other folders, it prints each file's cells that no lab PDF has, and the thin ones (one or two
files). A real file that reads poorly usually sits in such a cell: that names the lab PDF to make next.

```sh
node scripts/features.js                    # the matrix
node scripts/features.js ~/private-pdfs     # … and each private file's new and thin cells (names printed, never written)
node scripts/features.js --json file.pdf    # one file's whole r.features
```

## Structure trees: `struct.js`

`node scripts/struct.js [dir|file …] [--tree N]` audits the structure trees as pdf.js gives them to the
importer: the roles, the headings and their levels, **cover** (the share of the text inside marked
content the tree points to), **sem** (the share whose nearest tagged ancestor is a heading, a list, a
table, code, a quote, a caption … — not P, Span or Div) and **art** (text marked `/Artifact`). Where the
lab's producers stood (October 2026):

| Producer | Tagged | cover | sem | What the tree holds |
|---|---|---|---|---|
| Chromium, `tagged: true` | yes | 93 | 47 | H1–H4 with levels, L / LI, Table / TR / TH / TD, Link; **no** BlockQuote or Code (Div) |
| LibreOffice Writer (from .docx, pandoc, HTML) | yes | 100 | 50–58 | headings with levels, lists with Lbl / LBody, tables, Figure, Link, Note; from HTML also **BlockQuote and Code** |
| LibreOffice Impress | yes | 100 | 93 | H (no level), lists, tables |
| LibreOffice Calc | yes | 1 | 0 | one empty root: tagged, and no help at all |
| headless Chromium (default), wkhtmltopdf, jsPDF / Kelk | no | – | – | |

A tree is worth what it covers and what it says: Calc's is complete in name only. The importer measures
the same (`r.profile.tagged.trust`, PDFIMPORT.md §2b), and `profile.js` checks it: trust as expected per
producer, and the trees' headings against the source's (Chrome tagged 100, LibreOffice 93–100, the tagged
fuzz files of dev 99.5 — the importer's own headings on those: 93.3). That is the trust
weight of the next step (TODO: the structure tree as a prior).

## Golden files

A corpus reference (`corpus/<doc>.md`) is the *source* of a document: every producer's PDF of it is scored
against the same text, so a producer that drops a heading level, draws a list as plain paragraphs or loses a line
is scored against what it never printed. A golden file is the other reference: `golden/<name>.md` is what a careful
person types from the pages of one lab PDF, `<name>.pdf` (found anywhere under `pdf/`) — its text, the heading
hierarchy as it looks, lists and their nesting, tables with their real rows and columns, quotes, code; running heads,
feet, page numbers and decorations left out, as the corpus does. 50 of them, across the producer families: 23
Persian, 10 Arabic, 17 English (the plan's 20 / 10 / 20 counted by producer: three of the English-side producer
families — Prince's letter table, the PowerPoint-in-Arial deck and the web receipt card — exist in the lab only
with Persian documents, so their goldens are Persian).

**The rule.** A golden is written from the page, **never from the importer's output** — not started from `out/`,
not corrected after a look at a run, or it would hold the importer's mistakes as right. The source reference may be
copied for the exact characters (Persian and Arabic typed from a picture go wrong), but the page decides structure
and text. The owner checks the Persian ones.

**What a golden holds** — the decisions the 50 share:

- *What the page shows, not what the PDF holds.* Text clipped off the page (outside the crop box, under a frame's
  edge, cut by a cell) is not in a golden, even when the text layer still holds it; nor is invisible text.
- *Running heads and feet.* A letter's head block printed on every page (the office, the number, date and time
  fields) is kept **once, at its first appearance** — it carries the letter's fields; other running heads and feet
  (a document title in the margin, an address or «page n» in the foot, a header table) are left out
  (`itext-word--circular-fa`, `word-memo--memo-fa`, `chrome-letterhead--letter-ltr`, `prince-letter--prince-table`).
- *Site chrome.* A web page's banner (the site's name), its navigation (a sidebar or menu of topics) and the
  browser's print header and footer (date, title, address, «1/1») are left out as running heads are; the golden
  holds the page's main content (`chrome-layout--layout-sidebar`: the «Topics» sidebar is navigation, not content).
- *Headings as they look.* The largest text is the top heading and the rest follow by relative size and weight
  (`itext-word--circular-fa`: the office's name `#`, the circular's title `##`); blocks drawn alike take one role
  (`chrome-form--form-fa`: the four identical grey title bands are four `##` headings, the goods table's included).
- *A table's title is bold.* «جدول N …», «Table N …» right over or under a table is `**…**`, never a heading,
  whatever it looks like on the page (`word-sides--sides-fa`: drawn plain); a sheet's title over its table that does
  not start so stays a heading (the owner's decision, Kelk 2.3).
- *Tables as drawn.* A bordered box of «label: value» pairs is a GFM table with the page's rows and columns, one pair
  to a cell, a row with fewer pairs padded with empty cells and a full-width remark in the first cell of its row
  (`chrome-form--form-fa`: 3 × 3 for each box); a note merged over a table's last row goes after the table, as
  the corpus writes it.
- *List markers.* The glyph a producer draws for a bullet («•», Word's Courier «o», «▪», «✓») is the list's sign, not
  its text: a golden writes the corpus convention — `-` and `1.` items outside tables, `• ` items joined by
  `<br>` inside a cell (`word-cells--cells-fa`, drawn with «o») — whatever the glyph.
- *Paragraphs.* Lines set closer than the paragraphs around them are one paragraph, even when the source broke them
  (`acrobat-word--booklet-fa`: the quote is one paragraph of two lines).

`scripts/golden.js` imports each PDF as `run-import.js` does (the same options, pictures out before scoring), scores
it with `score.js` against its golden, and compares the structure (`scripts/structdiff.js`) — three sequences, each
aligned with the fewest edits:

| Part | Sequence | An edit |
|---|---|---|
| heading tree | the heading levels, in order | a heading missing, extra, or at another level |
| table shapes | rows × columns of each table (the header row counted), in order | a table missing, extra, or of another shape |
| list nesting | the depth of each list item, in order | an item missing, extra, or at another depth |

Headings, tables and lists inside quotes and list items count. The diff compares **shapes only, not text**: a
heading of the right level with the wrong words, or a table of the right shape with wrong cells, is no edit (the
words are `score.js`'s); and a numbered and a bulleted item count alike (a depth, not a kind). A structure cell
prints as `12/13 −1 +2 ~0`: the golden's count / the import's, then missing, extra, changed.

```sh
node scripts/golden.js [filter]            # every golden/*.md (filter: a regexp on the name)
node scripts/golden.js --dir other/        # another folder of goldens (trying the tool, a draft) — never written to the baseline
```

It writes `out/golden/<name>.md` (the importer's Markdown, pictures as `![](img-<page>-<n>)`) and
`out/golden/_scores.json`: `{ dir, lab, filter, n, errors, mean, rows }`, each row `{ name, ms, recall, order,
headings, lists, tables, code, quotes, total, rtl…, extra, struct: { headings, tables, lists: { want, got, missing,
extra, changed }, edits } }`; `mean` holds each metric's mean over the files that have it and the edits per file. A
golden whose PDF is not in the lab is an error row, and any error row exits 1. A missing `golden/` folder is no error
(nothing to score).

**Goldens on held-out PDFs.** Five goldens are typed from PDFs of held-out real-producer documents (`scripts/heldout.js`,
[`HELDOUT.md`](HELDOUT.md): `real-letter-ar` three times, `real-report-fa`, `real-memo-fa`). A score per
file would read those documents one by one, so they are read as the held-out is: `golden.js` scores them but prints
and writes no row, no Markdown and no name with a score of them — only `heldout: { n, errors, mean: { total, rtl,
edits } }` in `_scores.json` and one `held-out` line; a filtered run leaves them out. They stay in `golden/` (a golden
is typed by a person; moving them would mean typing others) and are gated as a mean (below).

**In the gate**, as the corpus, file by file: a golden file fails when it crashes (or lost its PDF), or its total
drops more than **0.5 point** (`TOL_GOLDEN`) against the compared side (`baseline.json`'s `golden` section, or
`--against DIR`'s `golden/_scores.json`), or a golden file of the compared side is missing from an unfiltered run
of the lab's own `golden/` (as a corpus file no longer scored: deleting a golden on purpose takes a new baseline). A
new golden file, one missing from a filtered or `--dir` run, one metric down while the total holds, and a structure
diff that grew are notes. The comparison is `scripts/gate-golden.js` (pure; `tests/unit/gate-golden.test.js`). `--update` writes the `golden` section only from a run of the lab's own
`golden/` holding every golden file (a filtered run is refused as the corpus is, `--partial` merges its files; a
`--dir` run is refused); a run without `golden.js` keeps the old section. The held-out goldens are one mean
(`baseline.json` `goldenHeldout`, `--against`'s `golden/_scores.json` `heldout`): a crash, or the mean total dropping
more than **1 point** over as many files, fails; `--update` writes it from an unfiltered run, else keeps the old one.
In CI both importers import head's goldens.

## The gate

`scripts/gate.js` reads the results of the runs (it runs nothing) and fails — exit code 1 — when a
change made the importer worse:

| What | Fails when |
|---|---|
| corpus | a file crashes, or its total drops more than 0.5 point, or its right-to-left details (`rtl`) drop more than 0.5 point, or it is no longer scored (its `corpus/<doc>.md` missing or renamed) |
| golden | a golden file crashes or has no PDF, or its total drops more than 0.5 point, or it is missing from an unfiltered run; the goldens on held-out real PDFs as one mean, more than 1 point (see «Golden files») |
| fuzz `dev`, `heldout` | a PDF crashes, or the split's **mean** total drops more than 1 point, or so does a direction's (`ltr`, `rtl`) mean total or the `rtl` column's mean over the right-to-left files (a loss on the 44 right-to-left files alone barely moves the split's mean); an older baseline without them gives a note |
| real held-out | the held-out real-producer documents (`scripts/heldout.js`, [`HELDOUT.md`](HELDOUT.md)), scored by `run-import.js --real-heldout` as one mean: a crash, or the mean total dropping more than 1 point (compared only over the same documents and count) |
| report (`expect.json`) | a lab file's import report carries a finding it must not (`not`; `never` for every file: no lab file but the ones that expect it is reported garbled), or lacks one it must carry or a confidence it must stay under (`has`, `confBelow`) — unless the entry is `pending` (work not done yet: printed, not failed; noted once it holds). A code under `known` is a fault its pending item fixes: it does not fail `never`, and a note says once it is gone. An entry with `of` and `options` is a second reading of the lab file `of` with those importer options, a row of its own (`driver-print~ask--decipher-titr-alone-fa`: read with Settings → Scanned pages «Ask», where the lab reads with OCR on). Read from this run's rows alone (`scripts/report-expect.js`, `tests/unit/report-expect.test.js`) |
| inline markup (`mkup`) | bold, italic, strike or inline code the importer wrote in HTML that a CommonMark parser no longer finds in its Markdown (`markup.js`: «بود**.**» stays literal asterisks) — any rise, on a corpus file or summed over a fuzz split; it should stay 0 |
| words given twice (`dup`) | a corpus file whose `dup` rises more than 0.5 point (3.15.0: text read once comes once) |

A metric that drops while the total holds (headings −3, tables +3) is printed as a note, not failed.
The fuzz splits are gated on their means only: per file would read held-out files one by one, and the
groups per style value are too small (fewer than 15 files in most) to tell a change from noise.

```sh
node scripts/run-import.js && node scripts/run-import.js --real-heldout && node scripts/golden.js && node scripts/run-fuzz.js dev && node scripts/run-fuzz.js heldout && node scripts/run-meta.js
node scripts/gate.js                       # against baseline.json
node scripts/gate.js --update              # this run becomes the baseline (refused if the gate fails)
node scripts/gate.js --update --partial    # a filtered run: its files merged into the baseline, the others kept
node scripts/gate.js --baseline cand.json  # read (and with --update write) cand.json instead of baseline.json
```

**What `--update` refuses.** A run that lacks lab PDFs (every PDF under `pdf/`, compared by name): a
filtered `run-import.js math` written as the whole baseline would leave every other file ungated. The
gate prints how many files the run holds against the lab and the first missing names; run
`run-import.js` without a filter, or add `--partial` to merge only this run's files into an existing baseline
(`--partial` with no baseline to merge into is refused). `--update` with
`--against` is refused too (the comparison would be with another run, not with the baseline being
written). A fuzz split or the meta part this run lacks (no wkhtmltopdf or qpdf on the machine) is kept
from the old baseline, and the gate says which. A corpus file scored in the baseline that is no longer
scored (no crash) fails: its source Markdown is gone, so nothing gates it any more.

**Two ways to compare.** Against `baseline.json` (local work): the corpus PDFs are files, so their
scores hold anywhere; the fuzz PDFs are drawn by the local Chromium and fonts, so their stored means are
compared only when the manifest's `env` (the generator's version, Chromium, wkhtmltopdf, the font files) matches the
baseline's — otherwise the gate says so and skips them; a new `GENERATOR` is named as such ("drawn by generator 4,
the baseline's by generator 3"), and its fuzz part is rebuilt with a manual CI run with `baseline` ticked. Against another run (`--against DIR`): two
importers on the very same PDFs, which needs no such care. `LAB_OUT=…` sends a run's results to
another folder and `KELK=…` picks the importer, so

```sh
KELK=/path/to/old-kelk LAB_OUT=/tmp/old node scripts/run-import.js   # (and run-fuzz.js dev / heldout)
node scripts/gate.js --against /tmp/old
```

is the old version and the new one on the same files. That is what CI does
(`.github/workflows/pdf-lab.yml`): on every push or pull request that touches the importer, pdf.js or
the lab, the commit before and this one, on fuzz PDFs drawn once on the runner. Raise the baseline
(`--update`) when a change is good — dev up, held-out not down — so the next change is held to it.

`tests/pdf-import-corpus.js` keeps its fixed floors for the browser suite (`tests/pdf-import-suite.html`, PDFs
you pick); the lab's gate is the baseline instead — it rises with the scores, the floors do not.

## Private real files: `snapshot.js`

Real PDFs a user sends are kept out of the repository — the files, and their names too. They still make
the best regression set, so `snapshot.js` keeps one outside it: every PDF of a folder (subfolders too) is
imported, its Markdown written (pictures shortened to a hash), and a few signals measured with no source to
score against — pdftotext's words found and their order, **glued** (Arabic-script words of 12 letters or more
per thousand words, beside pdftotext's own figure: lost spaces show here), pictures, U+FFFD, and the counts of
headings, list items, tables, cells, code blocks and quotes. With `--against` an earlier snapshot, each file is
`same` or shows its changed lines and the signals that moved:

```sh
node scripts/snapshot.js ~/private-pdfs ~/snap/before            # once, before a change
node scripts/snapshot.js ~/private-pdfs ~/snap/after --against ~/snap/before
```

Each problem such a file shows is then rebuilt as a lab PDF of our own (`make-*.js`, like `word-print`),
so that it is tested in public from then on. This is the held-out protocol's third, reference-free guard ([`HELDOUT.md`](HELDOUT.md)): the private files kept in `real/` (gitignored), snapshotted before and after a rule change.

## Inspection tools

When a score drops, look at what the importer saw, layer by layer:

| Script | Shows |
|---|---|
| `dump.js file.pdf page [from] [n]` | the raw glyphs of a page: character, code point, x, y, width, size, font, space, unmapped |
| `words.js file.pdf page yTop yBottom` | per baseline, the runs of glyphs (split at gaps over ¼ em), monospace marked, drawn spaces counted |
| `shapes.js file.pdf page yFrom yTo` | small marks (bullets, checkboxes and their ticks), images, vector parts, rectangles with colours |
| `lines.js file.pdf yMin yMax` | the lines (segments) handed to the layout: page, y, x-range, size, bold share, `cell` flag, marker, monospace share |
| `kelk-app.js import|pdf|trip …` | Kelk itself, headless (index.html): a PDF imported as the app imports it, Markdown exported to PDF as the app exports it (its settings, fonts loaded on demand), or both — the owner's round trip end to end |
| `run-longscan.js [file.pdf] [range] [range] [out.json]` | Kelk on a long scan as a user meets it (3.7): the import's time, how often pdf.js drew and read each page, the renderer's memory at its height, the report's head and actions; «Read with OCR» on two ranges through the report's own field; a reload (the text, its pictures kept). Its 1-bit pages are Flate: a real scan's JBIG2 pages cost far more memory to decode, which this book does not show |
| `md.js <kelk folder or lib/pdf-import/pdf-importer.js> file.pdf` | the Markdown of one file with a given version of the importer (its core and `lib/pdf-import/` parts); `IMAGES=1` keeps the pictures (shortened) to show where they land |
| `dbg.js file.pdf "<js>"` | runs JavaScript in the page after the import (`r` is the result) |

To see inside a step, copy the importer (`lib/pdf-import/pdf-importer.js` and `lib/pdf-import/`, the folder layout kept),
put a `console.log` in the part of the layer you are looking at, and load the copy — `md.js` and `cmp.js` take
the copied `pdf-importer.js` (or the folder above its `lib/`) and add the core and its parts after
`tools/labs/pdf-lab.html` (`env.js`'s `importerFiles`). Rendering a strip
of a page (`pdftoppm -f N -l N -r 200 -x … -y … -W … -H … -png`) settles what the PDF really shows.

## Regenerating the PDFs

The PDFs are ordinary git files marked `binary` (no LFS). A script that writes an expected Markdown too writes it
as drawn: pass it through `node scripts/keys-writeout.js --write` afterwards (The corpus, above).
Every regeneration writes a whole new binary (creation dates and IDs are not pinned), and the old one stays in history
for good — so commit a regenerated PDF only when its content changed, and pin timestamps where a producer allows it.

```sh
python3 scripts/make-xlsx.py && python3 scripts/make-more.py && python3 scripts/make-layouts.py
node scripts/make-docx.js && python3 scripts/add-diagram.py
node scripts/make-chrome.js           # chrome-*
node scripts/make-overlay.js && node scripts/make-infobox.js   # chrome-layers, chrome-float-tagged
node scripts/make-quote-italic.js     # chrome-quote-italic
python3 scripts/make-word-rtl.py      # word-print (and corpus/word-rtl.md)
python3 scripts/make-slides-rtl.py    # pptx-rtl (and corpus/slides-rtl.md)
python3 scripts/make-deck-arial.py    # pptx-arial (and corpus/deck-arial.md)
python3 scripts/make-plan-rtl.py      # prince-letter, word-plan ×2 (and corpus/letter-dash.md, plan-fa.md, plan-box-fa.md)
python3 scripts/make-sides-rtl.py     # word-sides--sides-fa (and corpus/sides-fa.md)
python3 scripts/make-shapes-rtl.py    # prince-shapes--shapes-fa (and corpus/shapes-fa.md)
python3 scripts/make-itext-rtl.py     # itext-word (and corpus/circular-fa.md)
python3 scripts/make-prince-table.py  # prince-letter--prince-table (and corpus/prince-table.md)
python3 scripts/make-memo-rtl.py      # word-memo--memo-fa (and corpus/memo-fa.md)
python3 scripts/make-flyer-rtl.py     # word-flyer--flyer-fa (and corpus/flyer-fa.md)
python3 scripts/make-acrobat-rtl.py   # acrobat-word--booklet-fa (and corpus/booklet-fa.md)
python3 scripts/make-cells-rtl.py     # word-cells--cells-fa (and corpus/cells-fa.md)
python3 scripts/make-word22-rtl.py    # word-frame--frame-table-fa, word-form--form-box-fa, word-form--form-row-fa, word-nitro--scrambled-fa (and their corpus files)
python3 scripts/make-word23-rtl.py    # word-longcells--long-cells-fa, word-merged--merged-cells-fa (and their corpus files)
python3 scripts/make-fonts29-rtl.py   # word-bfonts--faces-fa, --tounicode-fa, --parens-fa, driver-print--renumbered-fa (the B fonts; and their corpus files)
node scripts/make-pairs311.js          # chrome-form--cards-*, --contents-dots-fa, --numbers-fa (and their corpus files)
python3 scripts/make-pairs311-rtl.py   # pdflib-cards--cards-pictures-fa, word-contact--contact-nocolon-fa (and their corpus files)
node scripts/make-grids311.js          # chrome-form--payslip-*, --invoice-*, --receipt-shop-fa (and their corpus files)
python3 scripts/make-grids311-rtl.py   # itext-grid--rowbox-order-fa, itext-grid--frame-invoice-fa (and their corpus files)
python3 scripts/make-stripes311.py     # word-stripes--*, word-float--float-text-fa (and their corpus files)
python3 scripts/make-digits311-rtl.py # word-digits--digits-swapped-fa, pdflib-digits--digits-form-fa, pdflib-digits--digits-nocmap-fa (and their corpus files)
python3 scripts/make-fonts312-rtl.py  # word-bfonts--lead-brackets-fa, word-cidmap--, indesign-tracked--, oo-names--, pdffactory--, jaws-names--, distiller-cidcff-- (two), word-lamalef-- (and their corpus files)
python3 scripts/make-tables312-rtl.py # word-table--grouped-head-fa, distiller-table--row-labels-fa (and their corpus files)
python3 scripts/make-lab29-rtl.py     # driver-print--renumbered-en, word-hidden--hidden-fa, word-contact--contact-fa, word-labels--labels-fa (and their corpus files)
python3 scripts/make-lists29-rtl.py   # word-lists--markers-fa, --markers-en (and their corpus files)
python3 scripts/make-cover29-rtl.py   # word-cover--glyph-index-fa (and its corpus file)
python3 scripts/make-unknown32.py     # driver-print--unknown-serif-fa, --unknown-serif-en, --unreadable-fa (and their corpus files)
python3 scripts/make-decipher35.py    # driver-print--decipher-*, distiller-cff--decipher-cid-fa (and their corpus files; TWIN=<folder> for the named twins, TITRBOLD=<.ttf> for the three TitrBold files)
node scripts/char-accuracy.js [filter]   # an import's letters against the expected ones (default: the files in fonts Kelk does not know)
node scripts/decipher-side.js [filter]   # the decipherment against fontprints on the fonts they read (3.5; letters, digits, marks; not a gate)
node scripts/shape-accuracy.js [--misses]  # how well the glyph shapes name those files' fonts (FreeSerif, Liberation Serif installed)
python3 scripts/make-tables30-rtl.py # word-report--ruled-header-fa, --span-header-fa, --nested-rows-fa, --tall-header-fa, --group-header-fa, --chart-fa, --frame-head-fa, word-lines--heads-fa (and their corpus files)
node scripts/make-booklet.js          # chrome-booklet--booklet-cards-fa (and corpus/booklet-cards-fa.md)
node scripts/make-designed.js         # chrome-mail--mail-fa, chrome-booklet--figure-labels-fa (and their corpus files)
python3 scripts/make-book-toc.py      # pdflib-book--book-front (corpus/book-front.md is kept by hand)
python3 scripts/make-length31.py      # loref--length-ref (corpus/length-ref.md is kept by hand)
python3 scripts/make-report-rtl.py    # word-report--report-fa and word365-report--report-fa (qpdf; corpus/report-fa.md is kept by hand)
node scripts/make-letter-ltr.js        # chrome-letterhead--letter-ltr (corpus/letter-ltr.md is kept by hand)
node scripts/make-lost31.js           # chrome-cutrow--cut-row (corpus/cut-row.md is kept by hand)
node scripts/make-varfont.js          # chrome-rtl-varfont--fa-weights (and corpus/fa-weights.md)
node scripts/make-math.js             # kelk--math, kelk--fa-math (from corpus/math.md, fa-math.md)
node scripts/make-template.js         # chrome-template
node scripts/make-web-rtl.js          # chrome-web-rtl
node scripts/make-others.js           # wk-*, kelk, kelkdocx-lo, pandoc-lo, lohtml
node scripts/make-pictures.js         # chrome-pictures--*, wk-pictures--brochure
node scripts/make-positioned.js && node scripts/make-headtable.js   # chrome-positioned, chrome-headtable--*
node scripts/make-tables-rtl.js       # chrome-card--receipt, lowriter--merged
node scripts/make-rows-rtl.js         # chrome-rtl-rows--fa-rows
node scripts/make-links.js            # chrome-fa-links--fa-links
node scripts/make-scans.js [name …]   # scan-300--scan-*, scan-150--scan-low-fa (3.4, 3.6); names: only those files
node scripts/make-rtl.js              # the right-to-left corpus: chrome-rtl-*, wk-rtl, lohtml-rtl, kelk / kelkdocx-lo of fa-*, ar-*
                                      # (first: unzip assets/fonts/download/persian-fonts-ttf.zip into ~/.fonts)
# lowriter, calc, impress: LibreOffice straight from the office files, then renamed <prefix>--<doc>.pdf
soffice --headless --convert-to pdf --outdir /tmp/lo corpus/word-*.docx corpus/xl-*.xlsx corpus/*.csv corpus/deck.pptx
```

The PDFs in `pdf/` are kept so the lab runs without those programs; a new version of a producer can
change them (keep the old ones to compare).

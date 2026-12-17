# Product rules — the standing decisions, by release

The owner's decisions on how Kelk behaves, as they were taken release by release (moved here from `TODO.md`,
2026-12-10). Each is in force unless a later one changes it; the code and `lib/docs/` say how each is done, and
[`README.md`](README.md) lists the decisions about Kelk's architecture and process. References such as «Left from 3.1»
or «High» name sections of [`../BACKLOG.md`](../BACKLOG.md).

## 2.3 – 3.4

**Standing rules from 2.3** (the owner's decisions; done — `CHANGELOG.md` 2.3): any «جدول N» / «Table N» title next
to a table is bold, whatever it looks like in the PDF (`_tableTitles`); Excel's merged title row is the sheet's title
and stays a heading, unless it starts «جدول N» or «Table N». Merged cells: a value merged over rows is repeated down
its rows (with `repeat`, below) and written once across its columns (`pq` in `table-rowspan-colspan`); a band over the header is a
paragraph over the table; a band between rows is a row of its own, bold in its first cell (`_tableMerges`). The row
behaviour is a setting, Settings → Import → *Cells merged over rows*: `empty` (first row only, as 2.2 did; the
default again since 3.1, the owner's decision of 2026-11-18) | `repeat` (the default from 2.3 to 3.0); column spans are written once either way; the same for Word, HTML and PDF import
(`importer.mergedRows`). A form's pairs are list items, row by row, everywhere (`_formRows`, `_tablePreamble`).

**Standing rules from 2.4** (the owner's decisions; done — `CHANGELOG.md` 2.4): the export buttons follow the view
(DOCX, PDF, HTML, DOC in the document view; PPTX alone in Slides); switching to Slides checks the text leniently and
stays a document, with a report, when it is plainly not in slide format (2.5: a paste or an import while in Slides
is checked too and switches to the document — since 3.9.0 only a whole text coming in, and the other way too; editing
never switches the view; a PPTX export checks again and
offers to export anyway); slides work shows its progress in one progress
window across the app (the preview's after 300 ms, not modal, taking no focus from the editor).

**Standing rules from 2.5** (the owner's decisions; done — `CHANGELOG.md` 2.5):

- Settings → Fonts («فونت (قلم)») holds every font setting. One choice serves the preview and every output
  (`Kelk.settings.fontsFor(kind)`); `fonts.wordOwn` gives DOCX, DOC and PPTX fonts of their own, the only place
  for a typed font, with a red «not installed» note (`Kelk.fonts.installed`: the system font, CSS `local()`).
  Vazirmatn is the default in every interface language. The Latin list is Calibri, Arial, Tahoma, Times New
  Roman, or '' (the text font's own letters); a text font without Latin letters (`config.fontsNoLatin`) takes
  Times New Roman, DejaVu Sans in the PDF.
- `fonts.embed` (on by default): a DOCX or PPTX carries the fonts it uses that Kelk ships, regular and bold
  (`Kelk.fonts.embed`, `lib/core/font-embed.js`): DOCX obfuscated (§17.8.1), PPTX Embedded OpenType 0x00020001,
  uncompressed ([MS-OI29500] §2.1.1134). The B fonts are named with charset 178 (`config.fontCharset`).
- The B fonts are in two commits, «The B fonts: B Nazanin, B Mitra, B Titr» and «The B fonts: their sources, the
  publisher's website, their character set», each listing its files and references; removing them means reverting
  both, the later first. Their files: `lib/pdf/fonts/borna-rayaneh/` (TTFs, `NOTICE.txt`,
  `pdf-font-b-*.js`) and `borna-rayaneh/` in `assets/fonts/download/persian-fonts-ttf.zip`.
- Every pull request targets `main`; the request to publish comes only after the release PR is merged.

**Standing rules from 2.6** (the owner's decisions; done — `CHANGELOG.md` 2.6):

- Excel is a third view. Each Markdown table is a sheet, named by the heading or bold line above it; every CSV or XLSX
  import, and a CSV paste in the Excel view, becomes Markdown in the editor — one `##` heading and one table per sheet
  (`<br>` a line break in a cell, `\|` a bar) — so the three flows share one pipeline. Cells pasted as an HTML table
  in the Excel view get a «Table N» heading too.
- XLSX has fonts of its own, on by default (B Nazanin, Calibri): Excel cannot embed fonts, and the view says so. SheetJS
  writes the workbook, loaded on demand; `lib/xlsx/xlsx-builder.js` styles it (the standalone page's polish step).
- An XLSX comes in on its own only (never from a zip); a zip with CSVs and documents: the user picks one kind. Merged
  cells follow Settings → Import. More than 100,000 cells is refused (measured: 50 ms a key at 100,000 cells, 90 ms
  and 4.5 s to load at 200,000; the textarea's own cost).
- Wide tables in the preview (the document and the Excel view) behave like fenced code: no wrapping before a real line
  break, scrolling sideways in their own block (`kelk-wide`: the columns' longest words do not fit the pane).
- Each view has its own sample (about, slides, excel). Settings → Excel's words load with the Excel module.

**Standing rules from 2.7** (the owner's decisions; done — `CHANGELOG.md` 2.7):

- No generic progress anywhere in Kelk: every task, import or export, names the step under way, in fa / en / ar
  (`Kelk.ui.steps`; `Kelk.ui.task` refuses an empty step); the page repaints before a long step that holds it.
- The imported file's information (PDF, DOCX, XLSX, HTML) sits in the import report, collapsed, shown only when there
  is something to show; what the file says, as written, apart from what Kelk infers (labelled a guess, with its
  evidence); the operating system only when the file names it, never from the fonts. A button copies it as GFM
  tables. The report stays open `reportOpenMs` (5 s) after an import.
- Kelk writes what the PDF says: a numbered badge that draws only «1» comes back «## 1 title», no period added.
- New lab files are ours, made by a script, with no personal metadata (author, company, user names).
- Excel: header rows and the other rows wrap separately (`excel.wrapHead` all, `excel.wrap` none by default); any RTL
  cell still makes the whole sheet RTL (2.6), so each sample keeps an all-English sheet to show one left to right.

**Standing rules from 2.8** (the owner's decisions; done — `CHANGELOG.md` 2.8):

- Every report panel has one copy button, *Copy report*, the same in each: the whole report as Markdown (findings a
  list, pages and file information GFM tables). The «no tables» message has none.
- Scroll sync applies only side by side; in one column it is ignored, the setting kept.
- Code that only some users need loads on first use, from file:// too (`Kelk.libs.need`, script tags): the export
  builders, the slides deck with PptxBuilder; the step is named while it loads. HtmlBuilder and the Word template stay
  at startup (the preview is built on them).

**Standing rules from 2.9** (the owner's decisions; done — `CHANGELOG.md` 2.9):

- Real samples the owner shows stay private: never a file, its name, its text or its content in the repository,
  a commit, a pull request or this file. Each problem gets a lab file of our own, made by a script.
- Fontprints, not a rule per font: a glyph is known by its outline's hash (`lib/pdf-import/fontprints.js`). Fonts the
  owner supplies enter as hashes only. The B fonts' fontprints are in commits of their own, and no face is written
  over a B face (a family taken out takes no other face's records).
- The font arbiter: where a file's map is sound, only a glyph named as another kind of character takes the face's
  (a bracket read «م», a comma read as a stop); where the map is not the font's, every glyph the face knows does. A
  digit the file names stays; ي / ی and ك / ک stay the file's (no outline tells them apart).
- The judge reports, it does not rewrite: `garbledText` names the fonts and pages; the Markdown stays.
- Hidden text is shown, never dropped unsaid: one quote at the end (default), in place, or left out (Settings →
  Hidden text in a PDF); its note in the document's language (the trusted text, a Persian or Arabic `/Lang`, the
  interface). Never an OCR layer.
- GitHub alerts come out in every export: a bold label in the quote's language; the preview and HTML draw them as
  GitHub does.
- A number with its period or closing bracket, or a bullet, typed against the item's word starts an item, as with a
  space; a number and a dash («1- …») is a paragraph. Markdown writes every ordered item «1.».
- `---` in Markdown is a horizontal rule, never a page separator.

**Standing rules from 3.0** (the owner's decisions; done — `CHANGELOG.md` 3.0):

- One release per session; a change that makes another lab file worse is dropped, not tuned around; each importer PR
  reports the lab; a lab expectation that looks wrong is flagged, not changed (the working agreements, 2026-11-17).
- A chapter's number badge stays «## 1 title»: no period the PDF does not have (2026-11-11).
- «label: value» lines are paragraphs of their own, everywhere; the pieces the field rule splits off keep their
  joined paragraph's direction and are no heading.
- A band over some of a table's columns is a column group: in the header, written once, the cells beside it repeated
  under it; a band over all columns is the table's title.
- A bracket pair of Latin content drawn after a Latin word stays the golden `rtl-basic`'s reading
  («(Business Process) BPMS») when the glyphs cannot tell.
- A drawing with short labels is one picture, its labels in the alt text; a mail's print head is its subject in bold,
  then its sender and date.

**Standing rules from 3.1** (the owner's decisions; done — `CHANGELOG.md` 3.1): `lostText` fires only for text a
step drops with no known reason — what a step drops on purpose (page furniture, pictures, page borders, a table's
header row repeated on the next page) is not lost text, at most a plain count, never a warning. Cells merged over rows
come in their first row only by default (`mergedRows: 'empty'`, page and libraries alike; `repeat` stays a choice).
ASCII numbers and Persian letters apply to every import and rich paste, not to typed text, an opened .md file or
code. A PDF, like an XLSX, does not come in from a zip. A lab expectation that a fix makes untrue (`wk-rtl--fa-article`
no longer garbled) is turned around only with the owner's approval. The app zip holds the app, its three sample
documents, README.md, LICENSE and the notices; the with-pdf-lab zip is the whole tree, CLAUDE.md with it.

**Standing rules from 3.2** (the owner's decisions; done — `CHANGELOG.md` 3.2): a font Kelk does not know, which the
file does not name, is read by the shapes of its glyphs against the fonts Kelk ships, only when the reading reads as
language, and reported «recovered, approximate» (`fontApprox`) — never marked in the Markdown; Settings → Import →
*Fonts Kelk does not know*, «Read approximately» by default. The shape data (300 KB) loads only when a PDF has such a
font, never at startup, from file:// too. The reading's limits and the shapes' weights are set on the fonts Kelk ships
only (`tools/build/calibrate-shapes.js`), never on the lab files; the lab files whose text a reading must find stay out of
`letterstats.js` (`MEASURED` in `tools/build/build-letterstats.js`). `driver-print--unreadable-fa` must always report garbled
text. A lab font's shapes never enter `shapes.js` (FreeSerif, Liberation Serif: the answers). The B fonts' shapes stay
removable in one commit, as their fontprints.

**Standing rules from 3.3** (the owner's decisions; done — `CHANGELOG.md` 3.3): bare CFF programs (FontFile3
`/Type1C`, `/CIDFontType0C`) are read by `lib/pdf-import/cff.js` — a CID-keyed font by CID, its charset mapping CIDs
to glyphs; a CFF font no reading recovers is always reported garbled (`distiller-cff--cff-unreadable-fa`), never
passed off as text. DejaVu Serif's TTFs are a build input of `shapes.js` only (its ASCII letters), out of the app
zip; the Latin limits stayed (0.04, 0.10). Word's ت named «"»: the font's own cmap wins over an ASCII sign as over a
wrong letter. A ToUnicode value of tatweels and one letter is the letter. In a Persian text ي ك ى become ی ک ی and ە ھ
become ه, in every import — Arabic keeps ى, a text with Urdu or Kurdish letters keeps ە and ھ. The text of 3.3's lab
files stays out of `letterstats.js` and of `calibrate-shapes.js`'s letter pairs for good. The lab's generators write
TrueType programs with a fixed date (`rtl_pdf.fixed`).

**Standing rules from 3.4** (the owner's decisions; done — `CHANGELOG.md` 3.4): OCR is Tesseract through
tesseract.js-core 7.0.0's SIMD-LSTM build (never the relaxed-SIMD one, which aborts with the `best` models), called
directly (tesseract.js's worker cannot load from `file://`), with the `fas` `best` model only; the core, the model,
`lm-fa.js` and the report's OCR section (`scripts/ocrreport.js`) load on demand, never at startup. Our own line
finding, each line read alone (psm 13), then `postCorrect` with the language model's words; Persian only, pages that
are one picture only. Settings → *Scanned pages*: «Ask» by default. OCR runs on the main thread: its steps are named
by page and line, Cancel stops within a line, the report's «Read with OCR» has a page range. The lab runs with OCR on;
the scans' text is ours and stays out of `lm.json`, `letterstats.js` and `calibrate-shapes.js`. A lab answer key with
one heading level writes it as `#`.

## 3.5

**Standing rules from 3.5** (the owner's decisions; done — `CHANGELOG.md` 3.5): an Arabic-script font that no fontprint
knows and whose file names no letter (or names them wrong) is read as a cipher (`lib/pdf-import/decipher.js`,
`lib/docs/PDFIMPORT.md` «Reading a font Kelk does not know as a cipher»). The order: fontprints (rough prints with them),
then the decipherment for Arabic-script fonts (a forward-joining share of 0.3 or more), then 3.2's shapes; where the
decipherment and the shapes both read a font, the reading whose words fit Persian better per letter is taken. The
verdict: `read` is taken, `low` and `garbled` are not; a hollow face is capped at `low`. The reading is shown as
approximate in the import report only (`fontApprox`), under Settings → Import → *Fonts Kelk does not know*. The
feature model is counted on the fonts Kelk ships only (`tools/build/build-featmodel.js`), never on a lab file; the B fonts
are a group of their own in `featmodel.js`, removed with them; B Mitra Bold is reported apart wherever accuracy is,
never among the unknown fonts. Subsets sharing enough outlines are one font. Digits come from the document's own
counting (page numbers, numbered lists, years); the rest are listed as uncertain. OCR's votes (3.4's engine, its
steps, Cancel and report patterns) follow Settings → *Scanned pages*: «Read with OCR» runs them, «Ask» names the fonts
(`fontOcr`) and offers «Read with OCR». The ToUnicode cross-check reports (`toUnicodeDoubt`), never rewrites. The
decipherment's parts load on demand (`pdfdecipher`), never at startup, from file:// too. The decipherment's lab files
(`make-decipher35.py`) are in typefaces Kelk neither ships, fingerprints nor calibrates on, or in the owner's old Titr
face (never committed: only the lab PDFs with their subsets); their text is ours and stays out of `lm.json`,
`letterstats.js` and `calibrate-shapes.js` for good. `driver-print--unreadable-fa` and
`distiller-cff--cff-unreadable-fa` stay garbled; `word-cover--glyph-index-fa` stays garbled until the owner decides
otherwise. Real samples are checked in the session only, reported in general words. The side-by-side check
(`tests/pdf-lab/scripts/decipher-side.js`) is a lab script, not a gate.

## 3.6

**Standing rules from 3.6** (the owner's decisions; done — `CHANGELOG.md` 3.6): an OCR page is read before the
layout; Tesseract's word boxes and baselines become glyphs in a font of their own (`kelk-ocr`, no glyph id) that the
font steps pass by, and the page then goes through the layout and the ladder as any page with text
(`lib/docs/PDFIMPORT.md`, OCR). Only a table's grid (three rules or more each way, meeting) reaches the layout; a lone rule
or a frame does not. A place that holds a line of known words is no picture: the text wins; a drawing with only short
labels keeps its picture, the labels its description. A part printed sideways (half its words one letter long) stays
a picture, noted `turned`. Dust is told by its size against the line's own ink height. The year-digit rule reads
Arabic-script digits only. Kept from 3.4 and 3.5: the progress steps, Cancel, «Ask» and the page range, each page's
pixels freed once read, nothing at startup, one engine shared with 3.5's OCR votes. The lab runs with Kelk's defaults
(numbers in ASCII digits and signs, ی/ک in a Persian document); its answer keys are written out the same way
(`tests/pdf-lab/scripts/keys-writeout.js`); the three 3.6 scan keys are in ASCII. Real scans are run outside the
repository and reported in general words only. Persian only: Arabic and English OCR wait (below).

## 3.7

**3.7: the app and large documents** (the owner's scope, 2026-11-24; four pull requests: the report's actions and the
measuring → scans → storage → release). From «Found with the scan report PR» above and «Open from 3.5» (the stress
check's margin):

1. **The import report's actions**: each action a framed group, its button with its own description — «Read with OCR»
   with its page range, «Re-import in safe mode»; «Copy report» apart. The panel does not collapse by itself while it
   holds an action (the user may be typing a range). Done in the first pull request.
2. **Large scans**: each scanned page decoded once — its picture cut from the image pdf.js already decoded, not drawn
   again; «Read with OCR» reads only the new pages and puts them in place, without importing the whole file again. A
   picture may differ from 3.6's in its pixels, never in a lower quality (the owner, 2026-11-24). Done in the second
   pull request (`_scanCut`, `options.pageCache`). Left: a page OCR reads is still decoded twice (once read, once for
   OCR's pixels at 300 dpi) — keeping its pixels from the reading until OCR runs would cost about 4 MB a page, 1.2 GB
   for a whole book read with OCR; OCR's own time (about 2.6 s a page) is most of it anyway. With Settings → Scanned
   pages «Read with OCR» the cost is the same: OCR runs as one pass after every page is read (`_ladOcrRead`), so a
   page's pixels would wait for it there too — reading each page with OCR as it is read would remove it (OCR's release, `../ROADMAP.md`).
3. **Large documents kept**: pictures as files (Blobs) and the OCR cache in IndexedDB instead of base64 text in
   `localStorage`. The logo stays in `localStorage`. The move from `localStorage` deletes the old copy only once the
   new one is stored and read back; any failure keeps the user's document (the owner, 2026-11-24). Where IndexedDB
   does not work from `file://` (`tests/storage-check.html`, run by the owner in Chrome, Edge and Firefox), 3.6's
   one-line notice stays. The owner's check (2026-11-30): IndexedDB, 80 Blobs of 1 MB stored and read back, kept after a
   reload, SHA-256 and BroadcastChannel all work from `file://` in Chrome 158, Edge 158 and Firefox 161. Done in the
   third pull request (`scripts/idbstore.js`, loaded on first use; `tools/check/check-storage.js` in CI's site job): our long
   scan's 285 pictures come back after a reload (3.6: none), and a file's OCR pages are kept by its SHA-256 and the
   importer's version (`config.ocrKeepFiles`, 20 files). Kept for later: the text still in `localStorage` (Medium,
   «Text kept safe»). Seen in the check's own runs: now and then Chromium gave a page reloaded by the test an empty
   `localStorage` (the text, the settings, the pictures' flag), while IndexedDB kept the pictures — the browser's, not
   Kelk's; the check runs that case again once.
4. **The stress check's margin**: `_toHtml` pauses between blocks, if it fits (dropped if a lab file or the stress
   check gets worse). Done in the second pull request: no task inside `_toHtml` is long any more (about 1.05 s on a slow
   machine before). The stress check's longest hold hardly moves (1.08 s → 1.06 s there, three runs each): another step
   now holds as long: `_approxGarbled`, the approximate reading of a font no other reading recovers (3.2; inside
   `_fontApprox`), about 1.1 s there (named 2026-11-30, each long task against the importer's step running in it); next
   `_lostOut` at the layout's end, about 0.5 s. CI's runs stayed under the 1,000 ms limit (490 and 460 ms on #116).

**How memory is measured from 3.7 on**: the renderer process's peak resident memory *during* the import (Linux `ps`,
every 250 ms; the largest renderer), Settings → Scanned pages «Ask», as `run-longscan.js` measures it. Not the JS heap
and not a reading after the import. 3.6's «5.3 GB → about 0.7 GB» for a 291-page book matches what the renderer holds
*after* the import (about 0.8 GB here); its peak during the import was 3.4–5.3 GB in four runs here (3.6's
`CHANGELOG.md` entry corrected in 3.7).

Measured on our own long scan (`make-longscan.js`, 290 pages, 1-bit Flate; `run-longscan.js`), 3.6 → 3.7's second pull
request: the import 26 s → 26 s, pages rendered for their pictures 291 → 0 (each scan decoded once), peak 0.6 →
0.5 GB; «Read with OCR» on 3 pages 30 s → 13 s and on 2 more 30 s → 12 s (291 pages read again each time → only the
new ones). A real scanned book of about 300 pages, JBIG2 (checked in the session only): the import 41 s → 33 s, peak
5.3 → 0.9 GB; «Read with OCR» about 43 s → 13–15 s a range. After a reload the text is back and none of the pictures
(3.7's third pull request).

**Where the real book's memory went** (3.7, measured page by page in the session): not the picture step (with pictures
dropped the peak was still 3.9 GB) and not memory still in use (a garbage collection forced after each page kept it
under 0.9 GB). pdf.js's worker code runs on the main thread under `file://`; the decoded image of a page (an
`ImageBitmap`, a `VideoFrame` for JBIG2) comes after its operator list, and the importer let the page's caches go
before it came — so it was never closed, and its memory, outside the JS heap, waited for the browser to collect it.
The book's pages are each an immediate lossless generic region, arithmetic-coded (template 0, no TPGDON, no symbol
dictionary), as Acrobat's image conversion writes them. Our long scan's Flate pages decode to `ImageBitmap`s too, but
peaked at 0.6 GB only; the smallest lab scan of our own that would show it: a JBIG2 generic-region encoder (the MQ
arithmetic coder, template 0) in the lab's tools, writing a long book of our text — proposed, not written.

## 3.8.0

**3.8.0: designed tables and page breaks** (released 2026-12-01; the owner's scope and decisions, 2026-11-30; six pull requests: the
golden cases and the version tooling (#119) → page breaks, the shared style subset and the setting (#120) → designed
cells in DOCX, PDF and DOC → the cover section and the cover prompt → the header/footer on the planner, only if the
owner approves it after #3's report → release). HTML inside the Markdown — a table with a `style` on itself or its
cells, and a page break — comes out the same in the preview and every export. The first release with three-part
versions (`docs/RELEASING.md`). The release notes list the three startup budget raises together: 1,096,000 (+14 KB,
#120), 1,102,000 (+6 KB, #121) and 1,109,000 (+7 KB, #122), approved 2026-11-30/12-01. Decided:

- **One CSS subset** (`BidiCore`, widened from the header/footer's `HF_STYLE_KEYS`): text-align, vertical-align,
  color, background(-color), font-size, font-weight, font-style, padding(-*), border(-*), width, break-before /
  break-after (and the legacy page-break-*). Never font-family (fonts come only from Settings), direction (the
  planner decides, as everywhere), position, or any url(). It applies to **every** element's style, in the preview and
  in the library, and is idempotent: the preview's sanitizer, the builder suite and golden harness, and each builder
  on its own input run the same helper. The header/footer uses it too.
- **A designed table**: a `style` on the table or a cell. Its own styles win; the table presets do not apply. GFM
  tables never carry a style: their output and goldens stay byte-identical. colspan / rowspan allowed; no `tr`
  styles in 3.8.0; a table nested in a designed table keeps its content and loses its styles. A `div` inside a
  designed cell becomes a `p`. Lines inside a cell are planned one by one (the quote's rule, no new BiDi logic);
  runs inside a line come from `findIsolateRanges`. The dark preview translates designed fills and text.
- **Page breaks** on top-level blocks only, in every output: DOCX (new), PDF (as before), HTML (print), DOC (Word's
  page-break `br`). PPTX and XLSX: a designed table becomes a plain table (spans flattened with filler cells), page
  breaks ignored. The PDF builder's own `addPageBreak()` breaks are kept whatever the setting.
- **The setting**: App settings, a sub-group «Markdown» after Import, ticked by default: «پذیرش سبک‌های HTML: جدول
  طراحی‌شده و شکست صفحه» / «Accept HTML styling: designed tables and page breaks» / «قبول تنسيق HTML: الجداول
  المصمَّمة وفواصل الصفحات». Off: tables are drawn like GFM tables and page breaks are ignored, in the preview and
  every export. The library's option `designedTables`, default true. The PDF honored page breaks before: the release
  notes say the setting now governs them.
- **The header/footer on the planner** (PR 5, the owner's rule after #3's report, 2026-12-01): direction and side
  apart, in DOCX, DOC and PDF (`BidiCore.hfLine`), the header/footer only — the body keeps its own rules. A line's
  direction is the planner's, so «ISO 2000 Report گزارش» reads in order; a line with no strong letter ({page}/{pages},
  dates, digits) keeps its container's (the cell's, else the header/footer's). Its side: its own text-align, else its
  cell's, else the start side of the header/footer's own direction — an LTR paragraph aligned right in an RTL header.
  Page numbers never move. The HTML export drops every header/footer line with {page}/{pages} (its words with it) and
  a box left empty (older than 3.8.0: every HTML export of such a custom header/footer). The cover's section break in
  DOCX and DOC sits in a paragraph as small as Word allows.
- **Tests**: golden cases `designed-cover` and `designed-cover-off` (a bilingual cover page: Persian, English and mixed
  lines, coloured cells, colspan, an SVG image, a page break after it); the suite counts the PDF's pages and the
  DOCX's page-break `w:br`. Every other golden unchanged except the version.
- The about-and-samples documents are checked for a style the subset drops (none uses a style); a startup-size raise
  is asked with the measured size.
- **Settled in PRs 1–3**: a designed cell's lines follow their cell's alignment, else their own; vertical alignment is
  top unless the cell says otherwise (as the HTML export); a th is bold unless it says otherwise; the table's own
  border draws the outer edges a cell says nothing about. PPTX flattens spans with empty filler cells; XLSX reads only
  Markdown (GFM) tables, so an HTML table — designed or not — stays out of a workbook, as before. A Persian line ending
  in a whole English sentence keeps its period outside the English run in every output (`endPunctuation`; the exports
  agree); the import's reading of it is the PDF import's item `kelk--fa-end-punct` below.
- **The cover section** (PR 4; a second setting in App → Markdown, on by default; its words in fa, en, ar). A cover:
  the document opens with a designed table, and a page break follows before any GFM content; everything up to that
  first break is the cover (it may run to two pages). No new marker unless needed.
  - DOCX: a next-page section break after the cover. Section 1 has no header/footer; section 2 has its own (not linked
    to the previous) and its page numbers restart at 1 (`w:pgNumType w:start="1"`); there {page} is PAGE and {pages}
    SECTIONPAGES.
  - DOC (MHTML): the same with Word HTML sections — an mso section break and a second WordSection with its own
    header/footer.
  - PDF: no header/footer on the cover's pages; numbering restarts at 1 after the cover; {pages} counts only the pages
    after it; the table of contents' page numbers follow the restarted numbering.
  - HTML (3.15.0, the owner's decision): the cover comes before the header, in a `div.kelk-cover` with a gap below it
    (`margin-bottom: 4rem`, not `<br>`) and `break-after: page` for print.
  - PPTX, XLSX: nothing beyond the page break.
  - Off: the break stays a plain page break; the header/footer and the numbering run through the whole document as
    today.
  - Goldens: the cover cases with the setting on and off, and a check of the DOCX section properties (2 sections,
    section 2's headers, `pgNumType start=1`, SECTIONPAGES).
- **«Copy prompt» for a cover** (PR 4), like the Slides prompt, in App → Markdown; the prompt is English only. The
  convention lives in one new document, `lib/docs/DESIGNED.md` (the subset, designed tables, page breaks, the cover rule);
  the prompt and that document must say the same — a line in `docs/RELEASING.md`'s checklist, like the Slides prompt and
  `lib/docs/SLIDES.md`. The prompt: the cover at the very start as one or more HTML tables with inline style, then the
  page-break div, then plain GFM; the allowed CSS properties; what is ignored — font-family (fonts come from Kelk's
  settings), direction (Kelk decides it), position, url(), styles on tr, styles of a table nested in another; one
  <p> per line, Persian and English as separate lines, colspan / rowspan allowed, widths in %, colours as hex, pictures
  as <img> with a width; the cover within one page (two at most). Short: models follow short prompts better.

## 3.14.0

The owner's decisions of 2026-12-11; the plan is in [`../ROADMAP.md`](../ROADMAP.md), the SmartArt architecture in
[0015](0015-smartart-definitions.md).

- **Line spacing never below 1.0** in a .pptx: the multiple is taken against the single line of the paragraph's tallest
  font, and the boxes are measured with the line actually drawn (`lib/docs/SLIDES.md` §2, *Line spacing*).
- **The default bullet** is the hollow square, Wingdings «q», and the second level the small filled square, Wingdings
  «§» (Office's own pair), in the library and the page alike.
- **SmartArt's bulleted lines** (an item's detail or sub-items inside its shape) take the deck's second-level bullet,
  ▪ under the default ❑, not Office's •.
- **A SmartArt layout by its gallery name** (`<!-- layout: Vertical Block List -->`, any case): written when the slide
  is one list of the layout's pattern and number of items (the catalog's table «Kelk's layouts»); otherwise the slide
  keeps the layout's form with a slide-check note. A form name itself wins; a gallery name the catalog marks as colliding keeps the form's reading (`pyramid list`). A named
  layout's text takes the graphic's style colors; a picture layout's icons are PNG pictures.
- **Office's layouts only**: every graphic Kelk picks is Office's own definition (catalog «Kelk's layouts», status
  auto); a horizontal timeline of 9 to 12 items not asked vertical is Basic Timeline; a list longer than its layout
  takes stays shapes. SmartArt text takes the graphic's style colors; the highlighted item's visible shapes take the
  accent. Every item and detail carries Kelk's size (custT): items at most 24 pt, details at most 18 pt, at the largest size that keeps every word whole in the text box PowerPoint draws for it (measured from the reference decks, scaled to the slide and the number of items); at least 8 pt.
- **The SmartArt style preset** (Settings → Slides, front matter `smartart-style:`): Simple, Outline, Subtle, Gradient or
  Colorful, each one SmartArt Style and one color set; the page's default is the library's.
- **Plain bullets in a real body placeholder**: a slide laid out as `bullets` writes its text in its layout's body
  placeholder (outline view, Reset Slide, a change of layout); autofit stays off.
- **The logo's backdrop**, by the contrast of its outer edge with what is under it: under 3:1 the polarity plate (as
  3.9.0); from 3 to 4.5:1 a subtle scrim, white or black at 20% by the same polarity, only where it raises the contrast
  by a tenth; from 4.5:1 none; never both. A mid green (#2F8F34) on white (4.1:1) stays as it is.
- **The logo on each background's slide layout**: one layout per kind of slide and background the theme names (default,
  soft, light, dark, primary, accent) carries the logo and its backdrop; a slide with a color of its own
  (`bg=#RRGGBB`) keeps its logo on the slide.
- **Charts in the schema's order**: Kelk writes PptxGenJS's chart parts as PowerPoint does — two axis ids per chart
  group, a line chart's grouping, invertIfNegative in bar series only, a line series' marker before its labels.
- **Tables' first row is marked as their header** (`firstRow`), for screen readers and the Accessibility Checker.
- **More forms as SmartArt**: cards with a Lucide icon on every item → Icon Circle Label List, or Horizontal Picture
  List when the details need more room (the icon at the picture slot's shape); `venn` → Basic Venn, or Radial Venn with
  the shared paragraph in the center; `matrix` → Basic Matrix. Where a layout has no second level, an item's label and
  detail are one point (the label bold, the detail after a line break). Kept only where the text reads at 12 pt or more
  (Icon Circle Label List: 14 pt); otherwise the slide keeps Kelk's shapes.
- **Accessibility Checker clean**: shapes with no text and connectors are marked decorative; a diagram's group takes its
  texts, a table its header row, as alternative text; every text meets WCAG's contrast (4.5:1, large text 3:1), a theme
  color short of it moved toward black or white by the least step; a designed table keeps its author's colors.

## 3.15.0

The owner's decisions of 2026-12-16; the plan is in [`../ROADMAP.md`](../ROADMAP.md).

- **A font no reading takes is reported not readable and offered to OCR**: the two notes stand together.
- **A page whose text is drawn as shapes**, or whose text is pictures under a title of its own, is read with OCR as a
  page that is one picture (Settings → Scanned pages: «Ask» offers «Read with OCR» for it).
- **Two signers side by side** come as a table of two columns; **a footnote number** stays at the end of its word
  («مجوزها⁶»), a word is never cut; **a check box drawn as an empty square** comes as «☐» where it is drawn (beside its label: after it in the
  samples, «جانباز ☐»).
- **A nested quote** needs a mark drawn for each level (a bar, a frame, a background) or the structure tree; in a
  document, an indent alone makes one level at most. Measured on `features.md` as agreed, the rule lost the nested quote
  of four web pages drawn by indent alone, and was dropped (`docs/BACKLOG.md`); the false nested quotes of the samples
  come from lines drawn in pieces.


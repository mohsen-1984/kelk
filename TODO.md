# TODO

Open work and backlog only — what is done lives in the code, `lib/README.md`, `lib/LATEX.md`,
`lib/PDFIMPORT.md` and the release notes (`CHANGELOG.md`: 2.0, the first with the PDF import).

## Next — priorities after 2.0

From the review of the 2.0 tree. Done and in 2.0: CI and the lab's gate, security, storage, builder bugs, i18n, the
importer split into steps with a threshold registry and calibration, the fallback ladder and the import report,
page rotation and watermarks, real Word / Excel / PowerPoint / Print to PDF files in the lab, golden files and a
held-out protocol (`tests/pdf-lab/HELDOUT.md`).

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
  (`Kelk.fonts.embed`, `lib/FontEmbed.js`): DOCX obfuscated (§17.8.1), PPTX Embedded OpenType 0x00020001,
  uncompressed ([MS-OI29500] §2.1.1134). The B fonts are named with charset 178 (`config.fontCharset`).
- The B fonts are in two commits, «The B fonts: B Nazanin, B Mitra, B Titr» and «The B fonts: their sources, the
  publisher's website, their character set», each listing its files and references; removing them means reverting
  both, the later first. Their files: `lib/pdf-base64-ttf-fonts/borna-rayaneh/` (TTFs, `NOTICE.txt`,
  `pdf-font-b-*.js`) and `borna-rayaneh/` in `assets/fonts/download/persian-fonts-ttf.zip`.
- Every pull request targets `main`; the request to publish comes only after the release PR is merged.

**Standing rules from 2.6** (the owner's decisions; done — `CHANGELOG.md` 2.6):

- Excel is a third view. Each Markdown table is a sheet, named by the heading or bold line above it; every CSV or XLSX
  import, and a CSV paste in the Excel view, becomes Markdown in the editor — one `##` heading and one table per sheet
  (`<br>` a line break in a cell, `\|` a bar) — so the three flows share one pipeline. Cells pasted as an HTML table
  in the Excel view get a «Table N» heading too.
- XLSX has fonts of its own, on by default (B Nazanin, Calibri): Excel cannot embed fonts, and the view says so. SheetJS
  writes the workbook, loaded on demand; `lib/XlsxBuilder.js` styles it (the standalone page's polish step).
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
- Fontprints, not a rule per font: a glyph is known by its outline's hash (`lib/pdfimport/fontprints.js`). Fonts the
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
only (`tools/calibrate-shapes.js`), never on the lab files; the lab files whose text a reading must find stay out of
`letterstats.js` (`MEASURED` in `tools/build-letterstats.js`). `driver-print--unreadable-fa` must always report garbled
text. A lab font's shapes never enter `shapes.js` (FreeSerif, Liberation Serif: the answers). The B fonts' shapes stay
removable in one commit, as their fontprints.

**Standing rules from 3.3** (the owner's decisions; done — `CHANGELOG.md` 3.3): bare CFF programs (FontFile3
`/Type1C`, `/CIDFontType0C`) are read by `lib/pdfimport/cff.js` — a CID-keyed font by CID, its charset mapping CIDs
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

Open from 3.4:
- **The whole real scan of about 300 pages crashed the headless browser's tab** in 3 of 6 runs before its layout
  ended, with or without OCR and with 3.3's importer too, its JavaScript heap staying under 100 MB — to look into
  (memory outside the heap: pdf.js's JBIG2 decoder?). Runs of up to 250 pages never crashed. The release notes say: for
  a very large scanned file, read a page range at a time. **3.7 found the memory outside the heap** («Where the real
  book's memory went» under 3.7 above): each page's decoded image, never closed, 3–5 GB at the peak; 3.7 closes it as
  the page is read (peak about 0.9 GB). No crash in this session's runs (seven, before and after); whether the crash is
  gone is to be checked again on the real file after 3.7.
- **OCR pages skip the page layout**: done in 3.6 (OCR lines laid out as positioned text; what is left: «Open from 3.6»).
- **OCR votes for decipherment** (unknown fonts read with OCR's help): done in 3.5.

**Standing rules from 3.5** (the owner's decisions; done — `CHANGELOG.md` 3.5): an Arabic-script font that no fontprint
knows and whose file names no letter (or names them wrong) is read as a cipher (`lib/pdfimport/decipher.js`,
`lib/PDFIMPORT.md` «Reading a font Kelk does not know as a cipher»). The order: fontprints (rough prints with them),
then the decipherment for Arabic-script fonts (a forward-joining share of 0.3 or more), then 3.2's shapes; where the
decipherment and the shapes both read a font, the reading whose words fit Persian better per letter is taken. The
verdict: `read` is taken, `low` and `garbled` are not; a hollow face is capped at `low`. The reading is shown as
approximate in the import report only (`fontApprox`), under Settings → Import → *Fonts Kelk does not know*. The
feature model is counted on the fonts Kelk ships only (`tools/build-featmodel.js`), never on a lab file; the B fonts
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

Open from 3.5:

- **Speed**: the unknown-font step takes several seconds on 15 pages (the 3 s target is not met): a short font is read
  twice (with and without the lexicon), each reading two or three runs of the search; OCR's votes add more.
- **The stress check's margin** (`_toHtml`'s part done in 3.7, item 4 above; what is left: the other holds below, and
  the step that now holds as long as `_toHtml` did on a slow machine): the merged document's longest hold is 0.5 s on most runners but came to 1.04 s once
  (a slow runner, the release PR's push run; its pull-request run 0.52 s). Measured in 3.6 (each long task against the
  steps that ran in it): the longest is `_toHtml`, the Markdown step, over the whole document in one go (about 0.8 s in
  a measuring run); then a page's `_lines` (0.5 s) and the GSUB check (0.6 s, several steps). 3.2's `_approxGarbled` is
  0.4 s; a pause between blocks in `_lostOut` changed nothing measurable (tried, dropped). Not small: `_toHtml` would
  have to become async and pause between blocks — kept here, not in 3.6.
- **Very short fonts that barely join**: `word-cover--glyph-index-fa`'s unknown font (11 glyphs) joins forward on 0.25 of
  its uses, under the 0.3 that marks Arabic script, so it is never deciphered (a lower bar for very short fonts).
- **Hollow (outline) faces** are capped at `low`: reported, not read (`decipher-hollow-fa`).
- **Rough prints on few glyphs**: `decipher-titr-large-fa` is read 99.0 % by rough prints, 100 % deciphered; the order
  stays, but the decipherment could check a font rough prints read on few glyphs.
- **A font in many subsets with very little text each**: OCR's votes are noisy there (a real sample; reported, not
  tuned for).
- **The closest reference family first** (3.2's shapes, «The serif shapes and the sans Latin readings» below): not taken
  in 3.5.
- Not in 3.5: the offset solver for a ToUnicode that holds glyph ids (the decipherment reads those fonts), Arabic text
  (its own language model, «A session of its own» below).

**Standing rules from 3.6** (the owner's decisions; done — `CHANGELOG.md` 3.6): an OCR page is read before the
layout; Tesseract's word boxes and baselines become glyphs in a font of their own (`kelk-ocr`, no glyph id) that the
font steps pass by, and the page then goes through the layout and the ladder as any page with text
(`lib/PDFIMPORT.md`, OCR). Only a table's grid (three rules or more each way, meeting) reaches the layout; a lone rule
or a frame does not. A place that holds a line of known words is no picture: the text wins; a drawing with only short
labels keeps its picture, the labels its description. A part printed sideways (half its words one letter long) stays
a picture, noted `turned`. Dust is told by its size against the line's own ink height. The year-digit rule reads
Arabic-script digits only. Kept from 3.4 and 3.5: the progress steps, Cancel, «Ask» and the page range, each page's
pixels freed once read, nothing at startup, one engine shared with 3.5's OCR votes. The lab runs with Kelk's defaults
(numbers in ASCII digits and signs, ی/ک in a Persian document); its answer keys are written out the same way
(`tests/pdf-lab/scripts/keys-writeout.js`); the three 3.6 scan keys are in ASCII. Real scans are run outside the
repository and reported in general words only. Persian only: Arabic and English OCR wait (below).

Open from 3.6:

- **A bold title in the body's size**: B Titr over B Nazanin has about the same ink height, so a title set so is a
  paragraph (`scan-heads-fa`, `scan-specks-fa`; 3.4 the same). The stroke width would tell bold from regular.
  `scan-dust-fa` reads worse in 3.6 than in 3.5 for it (79.6 → 72.9): 3.5, reading one column, kept its title a
  heading; 3.6's text there is cleaner (no «0» specks, the list read as a list).
- **A running head misread on one page** is not dropped: running heads are found by their text repeating, and OCR read
  one page's otherwise («تاریخچو شور» for «تاریخچهٔ شهر», `scan-heads-fa`). A head's place (the top line, over a rule)
  could count as well as its text.
- **A list's number without its period**: Tesseract drops the period after «۱» (`scan-list-fa`), so a numbered list
  is paragraphs that start with a number.
- **The index without borders** (`scan-index-fa`, 40.6 in 3.5 and in 3.6, both with Kelk's defaults): the line finder does join an index row's
  two cells into one line, but Tesseract reads that line's words well; laid out from their boxes, the rows now come out
  as a table, in pieces. What is lost is in the reading: a number with a Persian comma, «۱۲، ۴۵», comes back as one
  run of digits out of order with the comma gone («۴۵۵۲»), and a one-word line read alone comes back reversed, in
  visual order (so reading each cell alone is worse). Its answer key writes ASCII digits where the scan draws Persian
  ones; the lab now runs with Kelk's defaults (the owner, 2026-11-24: numbers in ASCII digits and signs, ی/ک in a
  Persian document — the lab scripts set neither, 23 corpus and 21 golden keys written out the same way), so its digits
  are matched.
- **Numbers with a Persian comma** (`scan-index-fa`): Tesseract gives a line's digit groups in visual order, left to
  right, and drops the comma between them — «۳، ۷، ۱۹» comes back «۱۹۷۳», «۱۲، ۴۵» «۴۵۵۲» (one digit misread too). The
  comma's place is not in what it returns (its TSV makes the run one word), so it cannot be put back from the text: it
  would take reading the number's own boxes (the ink's gaps inside the word) or a model that keeps the comma. Not small.
- **A framed or shaded box whose rows run together** (a real scan's credits page: a frame, a shaded box, an ornament)
  is one run of ink too tall for a line: a picture, its text not read. 3.4 and 3.5 read nothing there either (two
  lines of nothing). The frame's and the shading's rows would have to be taken out before the lines are found.
- **Running heads on a real scan** (the owner, 2026-11-24: for later; the release notes say so): on the lab's pages
  they are dropped, on a real scanned book they stay. OCR reads a head a little differently from page to page, so its
  text does not repeat; its place (the top line, over a rule) could count as well.
- **A part printed sideways** is kept as a picture (`scan-sideways-fa`, the report's note `turned`); reading it turned
  — the part rotated a quarter turn and read again — is for later.
- **A drawing's label on the same pixel rows as the drawing** stays part of its picture, not its description: the
  line finder sees one run of ink there (`scan-labels-fa` has its labels in a row of their own).
- **A paragraph's line read a size smaller** still starts a paragraph of its own now and then (`scan-dust-fa`'s first
  paragraph): its ink's middle reads under 0.75 of the body's size (`ladOcrBodyLo`). Sizes from the whole ink height
  were tried and dropped (agreement 12): `scan-heads-fa` 99.2 → 74.2, `scan-list-fa` 78.0 → 58.0, `scan-columns2-fa`
  92.1 → 67.1 (titles and body came out one size).
- **A dash printed at a line's start inside a paragraph** (once on the real scan) starts a list item, as it would on a
  page with a text layer; Tesseract reads it glued to the word after it. Telling it from a list's dash would take the
  lines around it (a list's items share their indent and their dash).

Found with the scan report PR (a real scan in the app, 2026-11-24), left for later — 3.7 below:

- **Each scanned page is decoded twice**: once when read (its operator list), again when its picture is cut (a
  render) — about 20 s of a 291-page book's 48. The picture could be cut from the image already decoded.
- **Pictures are kept as base64 text** (a 291-page book: 76 MB) and saved whole in the browser's storage, which
  refuses them (said in one line since 3.6). Files (Blobs) in IndexedDB would keep a large document.
- **«Read with OCR» re-imports the whole file** (about 45 s on 291 pages) though only the new pages are read (the
  others come from the session's cache): reading the new pages and putting them in place would take seconds.
- **The OCR cache lives in memory**, for the session: a reload reads the pages again.

**Left from 3.10.0** (released 2026-12-08):

- **SmartArt for funnel, matrix and Venn** (the owner asked for more SmartArt, 2026-12-08): they stay grouped shapes.
- **SmartArt outside PowerPoint**: Google Slides and Keynote unchecked; LibreOffice draws it only roughly. A drawing part
  made of Kelk's shapes would help them; the one tried asked for a repair, but with ids that counted up, so try it again.

**Left from 3.9.1** (released 2026-12-02):

- **A change to a deck's package is opened in PowerPoint before a release**, on more than one version where possible
  (`lib/SLIDES.md` §9): 3.9.0's schema order passed every check and still broke Office Professional Plus 2024.
- **Word pictures a browser cannot show** (EMF, WMF, TIFF): stored as they are, as before, and the preview shows an
  empty picture — convert them to PNG on import, or say so in the import report (medium).

**Left from 3.9.0** (released 2026-12-02; its decisions are in `CHANGELOG.md`, `lib/SLIDES.md` and `lib/DESIGNED.md`):

- **Checks in PowerPoint and other programs**, listed under Backlog → Slides: the logo's backdrop and the scrim, the
  logo on the slide master itself, Google Slides / Keynote / PowerPoint 2013, an Arabic deck end to end, an Accessibility Checker pass.
- **Escaped or fenced copies from other AI apps** (Gemini, Copilot …) to check the repair's detection (Backlog → Slides).
- **A deck's size after a save in PowerPoint**, beside the size as Kelk writes it (335 KB for a 25-slide deck with a
  large SVG logo, fonts embedded): measured only with a PowerPoint-like estimate so far.

**Left from 3.8.0** (released 2026-12-01):

- **Styles on a line outside a designed table** (`<p style="color:…;text-align:center">`): the subset keeps them and the
  preview and HTML draw them, but DOCX and PDF draw a top-level paragraph's own style only inside a designed cell
  (spans' styles work everywhere; DOC keeps it) — to bring DOCX and PDF in line, or to document.
- **Designed tables, not yet**: styles on `<tr>` (a row's fill), and a designed table nested in another (its styles are
  dropped now). XLSX leaves HTML tables out of a workbook (it reads Markdown tables only).
- **A whole English sentence after a Persian one** keeps its period outside the English run in every output
  (`endPunctuation`); the import's reading of it, and of a designed cover under a running header, are the PDF import's
  items `kelk--fa-end-punct` and `designed-cover-plain` below.
- **A cover filling its page completely** may still push the section break's paragraph to a new page in Word
  (`lib/DESIGNED.md`); the prompt asks for room to spare.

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
  - HTML, PPTX, XLSX: nothing beyond the page break.
  - Off: the break stays a plain page break; the header/footer and the numbering run through the whole document as
    today.
  - Goldens: the cover cases with the setting on and off, and a check of the DOCX section properties (2 sections,
    section 2's headers, `pgNumType start=1`, SECTIONPAGES).
- **«Copy prompt» for a cover** (PR 4), like the Slides prompt, in App → Markdown; the prompt is English only. The
  convention lives in one new document, `lib/DESIGNED.md` (the subset, designed tables, page breaks, the cover rule);
  the prompt and that document must say the same — a line in `docs/RELEASING.md`'s checklist, like the Slides prompt and
  `lib/SLIDES.md`. The prompt: the cover at the very start as one or more HTML tables with inline style, then the
  page-break div, then plain GFM; the allowed CSS properties; what is ignored — font-family (fonts come from Kelk's
  settings), direction (Kelk decides it), position, url(), styles on tr, styles of a table nested in another; one
  <p> per line, Persian and English as separate lines, colspan / rowspan allowed, widths in %, colours as hex, pictures
  as <img> with a width; the cover within one page (two at most). Short: models follow short prompts better.

**Left from 3.7** (released 2026-11-30; the owner, 2026-11-30):

- **Pictures left in IndexedDB that no text names.** When the browser gives the page an empty localStorage (seen in
  CI's test browser after a reload: the text and the pictures' flag gone, IndexedDB kept), the pictures stay in
  IndexedDB unread; nothing removes them. A clean-up at startup (pictures no text names, after the text is known) — to
  look into.
- **The storage check's repeats** (`tools/check-storage.js`, a case run again when the test browser loses its
  localStorage): count them in CI's summary, to see how often it happens.
- **Firefox's slower store**: the storage check stored its 80 MB in 4.5 s once (1 s before) — noted, nothing more.
- **OCR's confidence on a phone against a desktop** for the same file (a real one-page receipt: 81 % on a phone, 78 % on
  a desktop, different enough to cross a check's limits) — 3.13.0.
- **GitHub Pages** still serves `main` (High below).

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
   page's pixels would wait for it there too — reading each page with OCR as it is read would remove it (3.13.0 below).
3. **Large documents kept**: pictures as files (Blobs) and the OCR cache in IndexedDB instead of base64 text in
   `localStorage`. The logo stays in `localStorage`. The move from `localStorage` deletes the old copy only once the
   new one is stored and read back; any failure keeps the user's document (the owner, 2026-11-24). Where IndexedDB
   does not work from `file://` (`tests/storage-check.html`, run by the owner in Chrome, Edge and Firefox), 3.6's
   one-line notice stays. The owner's check (2026-11-30): IndexedDB, 80 Blobs of 1 MB stored and read back, kept after a
   reload, SHA-256 and BroadcastChannel all work from `file://` in Chrome 158, Edge 158 and Firefox 161. Done in the
   third pull request (`scripts/idbstore.js`, loaded on first use; `tools/check-storage.js` in CI's site job): our long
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

**A session of its own: real Arabic PDFs and Arabic fonts** (the owner's request, 2026-11-18) — «Left from 3.1» below.

**Left from 3.11.0** (the owner's samples of the 3.11.0 session; each has its lab file, and a rule that lowers another file is
dropped). The next session on tables starts here:

- a tinted band holding a section's bold title and its text is read as a quote (`chrome-form--band-title-fa`; its score barely
  moves: compare the Markdown);
- a card of «label :» fields: an address centred beside its lines and a postal code on the next heading's baseline run into the
  card's table (`chrome-form--colon-card-fa`, 88.9 on structure);
- an invoice's totals box beside a payment box, a line of signatures under both: the page is cut into columns first and the
  totals come after the signatures (a real invoice; a lab file of our own did not reproduce it: make one from that file's
  geometry first);
- text that runs round two pictures loses its order where the lines narrow beside the first (a real two-column report);
- a decree's signature block, two people side by side with their titles, comes as one paragraph;
- a payslip whose label wraps (`chrome-form--payslip-wrap-fa`, 90.6);
- two-column text over a table; LibreOffice's HTML tables and Chrome's browser-default style, right to left (their corpus files);
- a number and its unit typed in a right-to-left cell («<15 mg/l» comes «<mg/l 15», `chrome-form--numbers-signs-fa` 98.1); lines
  of one cell kept apart (`<br>`, `chrome-form--lab-result-en` 97.6); × ÷ and a star by a number are left as read;
- the second reading: a column with a name and no values is no fault yet (one file of a 1,500-file dev draw, 70.0 → 68.0);
- how a negative number in a right-to-left table is shown: written «-14.5» (the owner, 2026-12-08), the preview draws its minus
  at the right; look at the preview and each export;
- image-only pages (a scanned lab result): OCR's session (3.13.0).

**Tables: what the 3.11.0 session did not reach** (its own session was 3.11.0, with the owner's samples; the lists below are its
items not done yet, beside «Left from 3.11.0» above):

- «Left from 3.0»: a table's outer double rules come out «---» around it (`word-report--span-header-fa`); a bar chart
  drawn of rules and bars as one picture (`word-report--chart-fa`).
- «Right-to-left borderless tables, what is left»: `zebra` right to left, cells wrapping onto two or three lines,
  two-column pages, a short page's header row breaking off as headings.
- «High»: right-to-left fuzz tables (the weakest with quotes); Chrome's browser-default style losing tables in Persian
  and Arabic («From the right-to-left corpus» below).
- «Digits and form boxes» and «Medium»: bordered form boxes as tables.
- «Layout» below: tagged tables the geometry did not make a table; tables inside quotes; bare HTML tables whose cells
  hold inline code; rotated (vertical) table heads.
- «From the right-to-left corpus» below: LibreOffice HTML tables whose cells stand a word space apart.
- «Left from real files» below: a title over a ruled table stays a paragraph.
- «From the metamorphic net and the coverage matrix» below: a picture in a table cell.
- «Infrastructure» below: two columns — the rows at a table's ends, small headings beside a table's rows; the fuzz
  files' two-column tables (a zebra table cut by the column break, a wrapped row cut by a page break).

**3.12.0: fonts, with old Persian PDFs** (a session of its own, with the owner's samples; proposed 2026-11-24, renumbered from 3.9 on 2026-11-30 and from 3.10.0 on 2026-12-01, one more step on 2026-12-08). Real
Arabic fonts keep their own session (above). The items that belong to it:

The release's plan (the owner's approval, 2026-12-09; seven real files, old and new: font work ends with this release —
every font problem in them fixed, or reported honestly). Eight pull requests at most; each fix with its lab file
(`make-fonts312-rtl.py`, failing on purpose until fixed; `expect.json` entries changed only with the owner's approval):

1. `pdf/3.12-lab` — the lab files below.
2. `pdf/3.12-names` — fonts with no usable ToUnicode whose glyphs are named (AGL names, Arabic descriptive names such as
   «wawfinal» or «lamwithaleffinal», Wingdings' names such as «checkbld») are read by those names, before fontprints and
   the shapes; a Symbol subset's code read by its own glyph name (code 0xB7, glyph «bullet», read as Mac Roman «∑» by
   pdf.js: second-level bullets missed, their items run onto the parent's line). Lab: `jaws-names--glyph-names-fa`,
   `pdffactory--symbol-bullets-fa`.
3. `pdf/3.12-arbiter` — a blank glyph where the face has a sign takes the face's (Word's regular B Nazanin names «(» a
   space); brackets the font itself named by shape are left out of `_bracketsLogical`, whose per-font memory had turned a
   sound bold map's brackets round («الف(» since 2.9); a name of two letters or a ZWNJ and a letter where the face has one
   form, a kashida or a lam-alef named by a letter (OpenOffice 3.3 names a glyph by the text it was first drawn in); Word's
   ت in a short font. Lab: `word-bfonts--lead-brackets-fa`, `oo-names--oo-clusters-fa`.
4. `pdf/3.12-cidorder` — CID-keyed fonts with no ToUnicode that share one CID layout (an old family's fonts, embedded by
   Distiller): what one font's reading names a CID, a sibling's same CID is, where their shapes agree; a CID inside a known
   run of digits or forms that no print knows is filled in by its place in the run. With it: «A shape's scale and split
   subsets», «Many subsets of one font», and the speed of a long file of such fonts (measured). Lab:
   `distiller-cidcff--cid-layout-fa`.
5. `pdf/3.12-spaces` — done: a composite font's CIDToGIDMap stream read wherever its program is read by code; a ZWNJ
   Word 2016 draws one letter early dropped; InDesign's tracked spaces kept. Lab: `word-cidmap--cidmap-zwnj-fa`,
   `indesign-tracked--tracked-spaces-fa`. Left for later (below): wkhtmltopdf's ZWNJs and a blank glyph of no advance;
   a lam-alef drawn as two glyphs; a ZWNJ before ی after a non-joining letter.
6. `pdf/3.12-report` — done: one verdict per font in the import report; glyphs no reading names counted and reported
   (`unreadGlyphs`); the judge's Persian pairs from the language model too (a font read right had been judged garbled for
   «انرژی»); the real files checked again: their lost text is real (tables, item 7). Lab: `distiller-cidcff--unread-glyphs-fa`.
7. `pdf/3.12-tables` — «Left from 3.11.0» below, its three new lab files first; a table that loses its last column and row.
8. `release/3.12.0`.

Not in 3.12.0 (seen in none of the seven files; they stay below, unplaced): CFF inside OpenType, a plain CFF font remapped
by `/Differences`, seac accents, Persian digits sharing a glyph with Arabic-Indic ones, Type 3 fonts with no ToUnicode, the
offset solver, hollow faces, very short fonts, the closest reference family first and the serif readings, IranNastaliq,
FreeSerif's alef, wkhtmltopdf's interleaved lines.

- «Left from 3.12.0»: (1) a lam-alef drawn as two glyphs, a lam form and a final alef, with the alef's origin right of the
  lam's: ordered by x, the alef comes first and the word reads «پالک» for «پلاک» (seen in a Word file with B Nazanin; no lab
  file yet). (2) wkhtmltopdf's ZWNJs and a blank glyph of no advance read as a ZWNJ («Left from 3.1»; `wk-rtl--*`). (3) A
  drawn ZWNJ before ی after a letter that never joins forward, with no ZWNJ of the shapes after it («پا‌یه»), stays: the
  rule that drops it would also drop Foxit's own «نوآور‌ی». The source's habit has to be told apart first.
  (4) Glyphs no reading names are reported (`unreadGlyphs`) but not read: a long report's tanwin, «ؤ» and a final kaf,
  drawn in fonts read by the shared layout, could be read by their shapes. (5) A chart's labels drawn one letter at a time
  make a font be judged garbled («letters»), though its letters are right. (6) A wide table's row labels lost (the report
  says so: `lostText`); with item 7's table that loses its last column and row.
- «Left from 3.2»: short fonts alone (`word-cover--glyph-index-fa` stays reported garbled unless the owner decides
  otherwise); FreeSerif's alef read «أ».
- «Left from 3.3»: the serif shapes and the sans Latin readings; IranNastaliq still reported garbled; the Persian
  letters folding checked on a real file; CFF not read yet (a CFF table inside OpenType, a plain CFF font remapped by
  `/Differences`, seac accents); Word's ت in a short font; a real file with CID-keyed CFF fonts importing slowly.
- «A shape's scale and split subsets» and «Many subsets of one font».
- «Open from 3.5»: the unknown-font step's speed; very short fonts that barely join; hollow (outline) faces; rough
  prints on few glyphs; a font in many subsets with very little text each; the closest reference family first; the
  offset solver for a ToUnicode that holds glyph ids.
- «Left from 3.1»: wkhtmltopdf's ZWNJs and its lines run together (`wk-rtl--fa-article`, `--fa-brackets`; the owner,
  2026-11-24); a blank glyph of no advance read as a ZWNJ (a lab file first).
- «Digits and form boxes» and «Medium»: Persian digits that share a glyph with Arabic-Indic ones come back
  Arabic-Indic; fonts with no ToUnicode at all in Type 3 programs.

**3.13.0: OCR** (the owner, 2026-11-24; renumbered from 4.0 on 2026-11-30 and from 3.11.0 on 2026-12-01, one more step on 2026-12-08 — not breaking, so a minor): the layout quality of scanned pages, then Arabic and English OCR. The items that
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

**Not placed in a release yet** (moved out of 2.8's scope, 2026-11-11):

- **Left from 3.2** (2026-11-19):
  - **Short fonts alone** (`word-cover--glyph-index-fa`, stays reported garbled: the owner's decision, 2026-11-19): two lines of seven letters in a font Kelk does not know, no
    other font of the page read — under 20 letters the pairs say nothing (on the fonts Kelk ships, a wrong reading of
    30 letters passes one time in eight). 3.5's OCR votes did not reach it: it joins too little to be deciphered («Open from
    3.5» above).
  - FreeSerif's alef read «أ» in a few words («أن»): a hamza's small part weighs little (`W_DOTS`, set on the fonts
    Kelk ships); not tuned on the lab file.
- **Left from 3.3** (2026-11-21):
  - **The serif shapes and the sans Latin readings** (measured on the fonts Kelk ships): with DejaVu Serif among the
    references, a Vazirmatn page playing an unknown Latin font is accepted less often — 9 → 5 of 12 at 30 letters, 12 → 3
    at 150 and 12 → 3 at 600 (reported garbled, never read wrong; wrong readings still accepted 0 %). The idea to win it
    back (the closest reference family first) was not taken in 3.5.
  - **IranNastaliq is still reported garbled after the tatweel fix** (seen in a real Word file): its tatweels are gone,
    but the judge still doubts the font. Find out what it objects to — the Nastaliq title's spacing, words drawn
    touching, or its letters — before changing anything.
  - **The Persian letters folding has unit tests only** (`tests/unit/write-out.test.js`): no real file with ە, ھ or ى
    in a Persian text has been seen yet; check it on the first one.
  - **CFF, not read yet**: a CFF table inside an OpenType program (FontFile3 `/OpenType`); a plain CFF font whose codes
    the PDF's `/Encoding /Differences` remaps; seac accents.
  - **Real quotes around a Latin word in a right-to-left line** come back «Ketabnama""» (`word-save--teh-fa`; its title's
    «"اریخچه» is read since 3.12.0).
  - **A real file with CID-keyed CFF fonts imports about twice as slowly** (its body fonts now read by their shapes),
    and its report's confidence is lower: the fonts it cannot read are reported now, where 3.2 passed garbage through.
- **A shape's scale and split subsets** (3.3): a shape is measured against the median height of its program's
  glyphs, so a font whose digits and marks sit in another subset (Distiller's) reads a little differently from the
  same font whole — FreeSerif's alef read «أ» throughout `distiller-cff--cff-cid-fa`, in a few words of
  `unknown-serif-fa`. Not tuned on the lab files.
- **Many subsets of one font** (2026-11-21): one font embedded as dozens of subsets (a
  subset a page or a section), each with little text. A reading that has to learn a font from its own text (3.2's
  shapes, a later decipherment) does worse and takes longer on each alone; subsets that share outlines are one font
  and can be read together.
- **Left from 3.1** (2026-11-18):
  - **A table row cut by the page break is dropped** (Chrome splits a ruled table's row whose cells wrap: its first
    lines at a page's foot under no closing rule, the rest on the next page; both parts are lost). Found by
    `lostText`; the lab file `chrome-cutrow--cut-row` must report it until the fix, then its expectation is turned
    around with the owner's approval.
  - **wkhtmltopdf's ZWNJs** (`zwnj` 0 in `wk-rtl--fa-*`): a space laid over the letter before it, the next letter
    ending where that letter starts, the letters drawn joined across it (Qt shapes through the ZWNJ). Read as a ZWNJ
    and kept, `wk-rtl--fa-article` 58 → 76 and `--fa-brackets` 78 → 97, but the golden held-out mean fell 86.0 →
    84.8: dropped under agreement 12, another sign is needed.
  - **wkhtmltopdf's lines run together** (`wk-rtl--fa-article`): two lines' glyphs interleaved — a layout matter.
  - A blank glyph of no advance in a renumbered font read as a ZWNJ after a letter that never joins («بر‌گ»): no lab
    file shows it (a renumbered B Nazanin Bold came back right) — a lab file first, from a real case.
    3.2's approximate reading reads a glyph with no outline and no advance the same way (`_fontApprox`): the same lab
    file would test both.
  - **Real Arabic PDFs and Arabic fonts** (the owner's request, 2026-11-18; a session of its own, 2026-11-21): check PDF import against several real
    Arabic PDFs, made with Arabic fonts by several programs — a session of its own with the owner's samples (they
    stay private: synthetic lab files for each problem found).
- **Left from 3.0** (ideas dropped under agreement 12; another sign is needed for each):
  - a bold line right under a list item, at the list's pitch, as a label (bold text), not a minor heading
    (`word-labels--labels-fa`, 88.0) — it took a real `#### Small print` for one in seven *features* files;
  - a bracket pair of Latin content belonging to the Latin run on its left («Web (Web Writing)», `word-lines--heads-fa`
    99.8) — `rtl-basic`'s reading wins when the glyphs cannot tell;
  - a bar chart drawn of rules and bars as one picture (`word-report--chart-fa`, 80.0) — it took
    `wk-github--report`'s «## Project status» and its progress bars for one;
  - smaller: a table's outer double rules come out «---» around it (`word-report--span-header-fa`); the mail's rule
    under its subtitle is lost; a page whose largest heading is an `h2` comes back `#`.

- **Right-to-left borderless tables, what is left** (2.8 fixed the tables at the text's own pitch: fuzz `none` right
  to left 45.6 → 73.6): `zebra` right to left (≈ 52) — wider tables whose cells wrap onto two or three lines
  (`fz42-chr--fa-report`) and two-column pages (`fz23`, `fz53`, `fz62`); a short page (under 20 prose gaps) is never
  measured as drawing its spaces, and its borderless table's header row breaks off as headings.
- **The stress check's margin** (CI's *lab*, `run-stress.js`: never hold the page a second at once): 836 ms on CI
  (2.7 and 2.8), against the 1,000 ms limit. What is left is one page's own layout (one call of `_layoutPage` or
  `_toHtml`) and the lines' and furniture steps: look for the step that holds the page rather than leave files out.
  Found (2026-11-17): the second CI measured with the larger lab was no step of the importer — it starts before the
  first page is read: pdf.js reads the file's structure on the main thread under `file://`, in one piece, a second
  for the 22 MB the lab's files make together. `run-stress.js` now counts the opening apart (limit 3 s) and the
  importer's steps keep their second (a breath was added after `_toHtml`). To lift the opening itself: pdf.js in a
  worker where the page's origin allows one.

- **Digits and form boxes** (moved from 2.7): Persian digits that share a glyph with Arabic-Indic ones come back
  Arabic-Indic; bordered form boxes as tables.
- **Export progress inside the builders** (from 2.7's progress item): DocxBuilder, PdfBuilder, HtmlBuilder and
  WordHtmlBuilder build in one synchronous run, so during «building the document» the step name shows but the bar
  stands still. A moving bar needs the builders to yield between parts (sections, pages; PdfBuilder's two layout
  passes with a table of contents) and report them, as the slides build does.

**High**

- PDF import, right to left: RTL fuzz files score well below English ones (RTL ≈ 77–81 against LTR ≈ 92–93; tables
  and quotes weakest, then `zwnj` — see `CHANGELOG.md` 2.7 for what is done); Chrome's
  browser-default style loses quotes and code in fa / ar while the text is right
- PDF import: wkhtmltopdf Persian, its ZWNJs and lines — «Left from 3.1» above
- Release: GitHub Pages served from the app's set (`tools/build-release.sh`) rather than from the whole repository
  (no `.nojekyll`, no cache-busting today). Seen 2026-11-30: the site serves `main` (no Pages workflow: Pages is set to
  deploy from the branch), so it showed 3.6 with #115's report frames before 3.7 was released

**Medium**

- PDF import: put the calibrated thresholds to use (1,007 registered, none switched to calibrated yet); fonts with no
  ToUnicode at all (3.2 reads a renumbered TrueType program by its shapes; CFF and Type 3 programs not yet — CFF
  in 3.3); Persian digits that share a glyph with Arabic-Indic ones come back Arabic-Indic; bordered form boxes
  as tables
- Text kept safe: the pictures move to IndexedDB in 3.7 (item 3 above); left here: the text, still in `localStorage`
  (≈ 5 MB), and recovery snapshots (Clear and a crash can be undone after a reload)
- Accessibility and editor: Tab no longer traps the keyboard in the editor; quieter statistics for screen readers;
  find / replace; print stylesheet; automatic theme from the system
- Speed: the preview redoes every step on each render (cache per block); PDF.js on a real worker over http(s)
- Builders: shared helpers in one place (≈ 150 lines copied between builders, ≈ 1,400 lines of parallel per-feature
  code); DocxBuilder relies on docx.js internals
- Security: an inline `style` (`position: fixed`) can still overlay the preview pane; vendor files with checksums
- Docs: `lib/PDFIMPORT.md` (155 KB) split with a table of contents; the lab described in one place

**Optional, later**

- A layout model as an optional download (http(s) only, never from `file://`), as a second opinion on headings and tables
- **Arabic and English OCR** (placed in 3.13.0 above, the owner, 2026-11-24; lower priority, 2026-11-22): Persian OCR done in 3.4 and laid
  out in 3.6. Arabic and English models (each about 10 MB with `best`) come only once Persian OCR is stable and its
  quality is checked.

## Backlog

### Formulas

- mhchem arrows (private-use glyphs) → Unicode arrows: chemistry as native MathML and Word equations
- Right-to-left `\text` as vectors (PDF) and inside Word equations (today a PNG)
- Inline `$$…$$` inside a paragraph as a centered block in Word and PDF (today inline)
- Preview "copy": the formulas' TeX in the plain-text flavor
- Equations pasted from Word (rich HTML: OMML in `<!--[if gte msEquation 12]>`) → `$…$` (`ommlToTex` already reads Word's HTML form)
- OMML ↔ TeX: `\color`, `\binom` as a delimiter, table rules (array `|`), `\label` / `\ref`
- MathJax 4 size (1.5.1): prune unused font ranges (Braille, Cherokee …) from `vendor/mathjax_4.1.3` (~12 MB; about half the zip)
- Large documents: typeset formulas lazily (visible first) in the preview

### PDF

- GPOS kerning; marks on ligatures (MarkLigPos)
- `#anchor` links inside the document
- `rowspan` in tables

### PDF import (`lib/PdfImporter.js` and its parts in `lib/pdfimport/`; how it works: `lib/PDFIMPORT.md`; tests: `tests/pdf-lab/`, `tests/builder-suite.html`)

English PDFs from other programs: done for Chromium / Edge, wkhtmltopdf, LibreOffice (Writer, Calc, Impress,
HTML), pandoc, Kelk (corpus scores 97–100; what is left is lost in the PDFs themselves — `lib/PDFIMPORT.md` §9).

**Producers still to test** (files needed — none of these programs runs in the build environment)

- A Word file with real SmartArt (the lab's `.docx` holds a drawn diagram instead), through Word "Save as PDF" and
  Microsoft Print to PDF
- ~~Word "Save as PDF" and Microsoft Print to PDF of `corpus/word-*.docx`; Excel's own export and Microsoft Print to
  PDF of `corpus/xl-border-*.xlsx`~~ — done: `tests/pdf-lab/pdf/real-producers/`
  (`word2024-save--`, `msprint-word--`, `excel2024--`, `msprint-excel--`, made by `scripts/make-real.ps1`), with
  PowerPoint, Edge, Chromium and Firefox and the lab's own `corpus/real-*` documents
- WeasyPrint (the free alternative to Prince): `pip install weasyprint`, then the corpus's HTML through it
  (PyPI was blocked in the build session); Prince itself if a licence is at hand

**Layout**

- Provenance profile (`r.profile`, `PDFIMPORT.md` §2a): done; the user sees `printNoLinks` and `ocrLayer` notes
- Tagged PDFs in the lab and `scripts/struct.js` (structure trees audited): done. Chrome's trees cover 93 % of the text,
  LibreOffice's 100 %, Calc's 1 % (an empty root); quote and code roles only from LibreOffice's HTML import
- The structure tree read and measured (`_structure`, `g.struct`, `r.structure`, trust; `PDFIMPORT.md` §2b): done. Its
  headings match the source at 99.5 on the tagged fuzz files, the importer's own at 93.3 — the room for the next item
- The structure tree for headings (`_treeVote`, `PDFIMPORT.md` §8.4): done (tagged fuzz dev 93.3 → 96.8; the tree
  itself 99.5 — the rest of the gap: groups the tree reaches below 80 %?)
- From the tree, done: tables (`_treeTables`). Lists: no room measured (tree 93, importer 92). Left: tagged tables the
  geometry did not make a table block at all (text the tree calls cells, read as paragraphs), right-to-left tables
- The outline (read into `_outline`): headings of untagged files that carry bookmarks (Word, LaTeX hyperref) — titles
  matched to lines, levels from the outline's depth. Not built: the lab has no untagged file with bookmarks and its
  untagged headings stand at 98; measure on real Word files first
- Text beside a float, first lines (untagged files): one word a line beside a float — tagged files are joined by the
  tree now (an encyclopedia page from Edge)
- Floats beside text: a caption that runs beside the text below its figure can interleave with it
- A paragraph split by a float (table, footnote) between the end of one column and the next is not joined again
- Footnotes stay where they are on the page (after the text of that page), not collected at the end
- Rotated text (90°, vertical table headers): lines are not rebuilt
- Tables / code inside quotes (today lifted out of the quote); quote inside a list (nested quotes: done for
  bars, boxes and indentation)
- Bare HTML tables (no CSS) whose cells hold inline code: partly — a code cell beside a text cell is cut
  when the gap is a third of an em (LibreOffice's HTML tables); Chrome's bare tables with touching code
  chips not tested
- One-line paragraphs set about 2.4 lines apart, with too few wrapped lines to learn the leading (Kelk's
  symbols page): a line that nearly fills the column joins the next paragraph
- A fallback font with a wrong advance width (₹, ₿ in LibreOffice PDFs) runs into the next glyph: the space
  after it is lost; narrow and no-break spaces (U+202F, U+00A0) come back as plain spaces
- Formulas (LaTeX math drawn as glyphs or vectors): reading order inside a formula
- Inline code with letters the code font lacks (Persian in Courier) splits the code span

**From real files** (the user's own PDFs — English, Persian and mixed, a little under a hundred, from Word, Print to
PDF, Excel, Foxit, InDesign, Acrobat, Prince, iText, PowerPoint, Chrome, Edge, Firefox, Opera, web-to-PDF services,
ReportLab and others — read to an acceptable level. They are private: neither kept nor named here. Each pattern one
showed is rebuilt in the lab with our own text, and the lab is what the rules are checked against.)

- **Product owner: more real PDFs when they come.** Each problem is reported with the PDF and what is wrong (what the
  page shows, what came out), one issue at a time, and fixed in its own round with a lab PDF of our own for it
- Arabic ي ك and Arabic-Indic digits in a Persian document: decided — two import settings, on by default
  (numbers in ASCII; Persian letters in a Persian document), PDFIMPORT.md «Numbers and letters on the way out»
- Rebuilt in the lab, done (their open remainders are under «Left from real files» below): invoices and forms
  (`chrome-form--form`, `--form-fa`); Persian decks from PowerPoint (`pptx-rtl--slides-rtl`, `pptx-arial--deck-arial`);
  Prince letters (`prince-letter--letter-dash`, `--prince-table`); a Word plan's form (`word-plan--plan-fa`); an
  iText-stamped circular (`itext-word--circular-fa`); a circular on a Word letterhead (`word-memo--memo-fa`); a Word
  flyer in an art border (`word-flyer--flyer-fa`); an Acrobat PDFMaker booklet (`acrobat-word--booklet-fa`); a Word
  call with lists in its cells (`word-cells--cells-fa`); a field box with a wrapped value (`word-plan--plan-box-fa`), a
  caption and a title on one baseline (`word-sides--sides-fa`), a Prince letter in a modern font
  (`prince-shapes--shapes-fa`), a variable font through Chromium (`chrome-rtl-varfont--fa-weights`); an encyclopedia's back matter from Firefox
  (`chrome-fa-links--fa-links`); a floated infobox (`chrome-float-tagged`); a Word / Print to PDF memo (`word-print`)
- Limits the PDFs themselves set (no change planned): a mobile page wider than the paper is cut at its edge (the
  text beyond is not in the file); fonts that draw ASCII digits in Persian shapes keep ASCII (§4, the digit
  rule); a ZWNJ the source put where no shape needs it is kept; a list in a table cell is written «•» and `<br>`
  (Markdown has no list in a table)
- Left open, general (no lab file fails on it any more):
  - a cookie banner or dialog over a page: the text under it is hidden now, its own text stays between the
    page's blocks, under the links drawn beneath it
  - an untagged letterhead on the first page only is kept (no evidence tells it from a title); a watermark
    (rotated text across the page) is not looked for; a side panel that alternates sides on even and odd
    pages is not matched
  - fonts whose cmap has no presentation forms: a lost ZWNJ is read from the outlines where the font is an embedded
    TrueType program (round 26); not from CFF or Type 3 glyphs, nor without the program (the «می/نمی» rule covers the
    commonest case)
  - guessed glyphs with no name outside the presentation-forms order (a calligraphic font's ligatures) come out
    U+FFFD
  - recall against pdftotext for Arabic script (`run-real.js`) stays rough in word order inside mixed lines
- Decided in the rounds, kept as they are: a sheet's merged title row is a level-1 heading; a letter's mark at the
  other margin of its first line is read after the lines at the start side (reading order); `Medium` weights
  count as bold

**Text layer**

- Emoji drawn through supplementary private-use codes (U+F0000–U+10FFFF; Chrome's flags and keycaps with Noto Color
  Emoji): not taken for unmapped (only the BMP private-use area is), so they come out as those codes; the tagged
  file's `/ActualText` names them — trace them back through the font's GSUB as ligatures are
- Microsoft Print to PDF drops link annotations (links come back as plain text); a colour emoji whose
  embedded font has lost its cmap entry comes back as an inline image
- `/ActualText` is read from page content streams stored as plain or Flate objects; inside object streams,
  other filters or encrypted files it is not (the guesses for list numbers and minus signs remain)
- Text drawn as outlines (Microsoft Print to PDF can do this): no text layer — needs the OCR phase
- Scanned PDFs: Persian OCR on demand — done in 3.4 (its limits: «Open from 3.4» at the top)
- PDFs that already carry an OCR layer (lab `ocr-tesseract--article` 90.8, `--features` 99.1, `--report` 91.5): what is left is mostly the
  OCR's own misreadings (a struck word is misread under its strike). From the scan, still not read: italic (a
  slant), inline code (a monospace word in prose), a thematic break (a rule), an empty task list (an empty box
  is too faint to tell from a gap — a list needs one ticked box); the page's running foot read into a table
  (report). Features is no longer a check file: its rules were written on it

**Left from real files** (round 25b: every item says where it can be worked on — **lab:** a lab PDF holds it; **lab to
make:** the pattern is clear enough to rebuild without the file; **needs a sample:** the real file is gone and the
pattern cannot be rebuilt faithfully from the note alone — the owner re-uploads one, a lab PDF is made from it, then it
is fixed; **decided / limit:** kept as it is)

- Headings and titles
  - a banner's title lines at two heading levels (`##` over two lines, the larger line `#`, a kicker line between them
    a paragraph) — **needs a sample** (a Word flyer's banner)
  - slides: a cover's two titles (Persian and English) both `#`; a section title `##` under the cover's `#`; one role at
    different levels from slide to slide; a label line and the bold item under it as one paragraph with a `\` break —
    **needs a sample** (PowerPoint decks; `pptx-rtl`, `pptx-arial` hold other habits)
  - a home page printed by a web-to-PDF service (Type 3 fonts, no weight in their names): titles at 1.33 × the body no
    headings, a display sentence over three lines as three paragraphs, a card's label row out of its table, a button as
    a list item — **needs a sample**
  - titles drawn as pictures of text, or set in calligraphy on slides — **limit** (OCR only, the optional phase)
- Letters and forms
  - a letter's head matched across pages piece by piece only in the 12 % band (a field one page draws as one line and
    the others as two, deeper in) — **needs a sample**
  - a head with two dates or two numbers stays bare — **decided** (which date is which cannot be told)
  - a form's «label: value» box holding a sentence-long value over two lines — **lab:** `word-plan--plan-box-fa` (round
    26: the box was read as a quote; fields now)
  - two lines on one baseline at the page's two sides run together (a signature caption and the next table's title) —
    **lab:** `word-sides--sides-fa` (round 26: the rebuild, drawn apart or as one line of spaces, keeps them apart; it
    showed the order — the title came between the signer's name and the caption — fixed). That they ran together in the
    owner's file is not reproduced — **needs a sample** if it shows again
  - a title over a ruled table stays a paragraph (Excel's title cell rule); a header's title between its pairs may read
    after the first pair — **lab:** `chrome-form--form`, `--form-fa` (order 98)
  - a framed box at a page's foot reads as a quote — **needs a sample**
- Words and letters
  - a ZWNJ glyph's room read as a word gap inside a word (a space before «ه‌…») — **needs a sample** (which Word font)
  - a ZWNJ the file draws after a letter that joins nothing, a space drawn inside a word, a word drawn broken (a final
    form before an isolated alef) — **decided** (kept as drawn)
  - a ZWNJ in a font used for a few words only (bold, twice on a page) — **lab:** `prince-shapes--shapes-fa` (round 26:
    forms by outline, TrueType programs). The same in a CFF program (`FontFile3`: its outlines are not read) — **needs a
    sample**
  - a calligraphic title whose touching words appear nowhere else in the document (no witness) — **needs a sample**
  - a cover title in a decorative font loses letters — **limit** (pdftotext too)
  - word gaps under loose tracking — **lab:** the metamorphic `trackLoose` transform (7 of 18 files, −16)
  - a variable font's weight is not read (a `[wght]` font's bold reads regular) — **lab:**
    `chrome-rtl-varfont--fa-weights` (round 26: Skia's Type 3 instances told apart by width); italic of a variable font
    (a `slnt` / `ital` axis) is not read — **needs a sample**
- Pages
  - a cover drawn as one full-page picture, its title as text under it — **decided** (round 25a2: the text is read, the
    cover's own words)
  - a nine-column table exported to a portrait page wraps every cell — **limit** (the Markdown carries no orientation)
- An encyclopedia printed from Firefox: a reference mixing Persian and Latin in one wrapped item in a scrambled order;
  a Latin item of a right-to-left list found only on a right-to-left page; the margin rule's quote guard —
  **lab:** `chrome-fa-links` (the back matter; the guard itself is not reached there) — the rest **needs a sample**

**Lab PDFs to make** (the corpus's gaps: the **lab to make** items above, and the cells the coverage matrix finds empty)

- From the right-to-left backlog: Word's ToUnicode «ت → "»; a Hebrew Word file's brackets; full harakat on ligatures;
  nested numbered lists mixing directions
- From the coverage matrix: landscape paper, pattern fills, Arabic as plain letters, text over a page-size picture,
  an untagged file with bookmarks (the outline), rotated text (a watermark, vertical table heads)
- In the fuzz generator: a tracking dimension (CSS `letter-spacing`, `font-stretch`) to replace `tz85` / `trackTight` /
  `trackLoose`

**Kelk ↔ Kelk**

- PdfBuilder writes its Markdown source (XMP `kelk:source` or an attached `.md`), with a setting — the
  importer already reads both and returns them losslessly; PdfBuilder does not write them yet

**Next phase: right to left** (Persian, Arabic, Hebrew PDFs from other programs — fonts, ToUnicode repairs,
mixed-direction lists and tables)

- Word "Save as PDF" maps Persian ت to `"` in its ToUnicode («م"ن» for متن) — fix from the font's own cmap (3.3; lab file `word-save--teh-fa`)
  (as done for Microsoft Print to PDF); a Persian Excel sheet (Microsoft Print to PDF) repeats a merged
  cell's text in its last row
- A Hebrew Word PDF reads its brackets mirrored the wrong way ("15)ב()4(")
- Arabic with full harakat: marks on ligatures (ﷲ) can land on the wrong letter (the zero-width mark rule
  of `PDFIMPORT.md` §4 is limited to Latin marks so far)
- Nested numbered lists mixing directions: levels can be off by one

**From the right-to-left corpus** (`make-rtl.js`, `chrome-rtl-*`, `wk-rtl`, `lohtml-rtl`, `kelk`, `kelkdocx-lo`)
- Kelk's own designed cover under a running header (the builder suite's `designed-cover-plain`, 3.8.0; listed in
  `roundtrip.js`'s KNOWN): the import reads the cover table as loose lines, «A2 تا A1 دفترچهٔ تمرین — سطح» reversed
  (order 79.6 %); without the header on that page (the cover section on) it reads 85.7 %. The PDF draws it right. A
  lab file of Kelk's own designed cover first.
- A Persian sentence followed by a whole English sentence (`kelk--fa-end-punct`, 3.8.0; lines 3 and 4): the
  period stays outside the English run (`endPunctuation`), at the line's left end — HTML, DOCX, DOC and PDF all
  draw it so, the standard Unicode BiDi result — and the import reads the line back English first, the period in
  front («.A short English sentence … one نخستین صفحهٔ پس از جلد.»). Line 2, the same pattern, reads right: the
  misreading depends on the line. An import fix; the exports agree and stay as they are. (Whether a whole English
  sentence should keep its own period, unlike a Persian sentence ending in an English word, would be a new BiDi rule
  for every output and the preview: not planned.)

- LibreOffice (from .docx and from HTML): brackets mirrored (`brackets` 0 — probably Vazirmatn's RTL bracket
  glyphs, outside the cmap: read them by their outline), a nested numbered list read as a table, list markers
  as text. (Word spaces named ZWNJ: done)
- LibreOffice HTML tables whose cells stand a word space apart (0.25 em): cells run together, and inside them W2
  reads a number after the next cell's word (`lohtml-rtl--fa-report`: «%42»)
- **Decide: Kelk's PdfBuilder and bidi rule W2.** Kelk sets a number after Persian text as a European one
  («بند 2-6» drawn «2-6», «8%» with its sign at its right), where Word, Chrome and LibreOffice follow the
  Unicode algorithm (drawn «6-2», «%8»). The importer reads each as its producer meant (the provenance names
  Kelk), but Kelk's PDFs show a reader some numbers otherwise than Word would
- A heading only 1.2 × the body (18 / 15 px, bold) is read as a paragraph (`chrome-positioned`)
- Chrome, browser-default style: tables and quotes lost in Persian and Arabic (the styled pages 83–100)
- A slide's paragraph whose last line ends short is split before it (`slides-fa`)
- wkhtmltopdf with Vazirmatn: a broken ToUnicode (letters named «4», «@»; pdftotext loses them too) — done in 3.1
  (the font known by its advances and contours). Left: ZWNJ lost; runs interleaved in a line («Left from 3.1» above)
- Kelk's own: `fa-features` 85 (its quotes)

**From the metamorphic net and the coverage matrix** (round 2 of the 2.0 work; `run-meta.js`, `features.js`)

- Condensed and tracked type: the transforms `tz85`, `trackTight`, `trackLoose` set `Tz` / `Tc` where each run
  stands, so for producers that place every run by its own position (LibreOffice, pandoc) they open gaps no
  real producer leaves (a bold word and its comma, an italic word and its sentence) — much of their −5 to −16
  is the transform's. Replace them by a tracking dimension in the fuzz generator (CSS `letter-spacing`,
  `font-stretch`: Chrome lays the type out itself); keep them meanwhile as regression guards. (Word gaps from
  the line's own gaps, the Prince / InDesign family: done)
- Object streams: font descriptors inside them are read (round 25a2: the Persian Word file −50 → 0). Left: a tagged
  Chrome file −15 under `objstm` (its structure tree or `/ActualText`)
- A page background (`pagebg`: the deck −35, wkhtmltopdf's readme −15) and a coloured band (`band`)
- `scale80`: Chrome's report −10 — a threshold in points somewhere
- Cells no lab PDF has: landscape paper, pattern fills; one file only with Arabic as plain letters and
  with text over a page-size picture — make lab PDFs for them (pictures: `make-pictures.js`, done)
- Slides from PowerPoint (a real file): a gradient bar beside a paragraph reads as a quote bar. (Blank decorative
  shapes, one colour: done) (The ZWNJ inside words, «ه‌وشمند»; dot grids: done)
- Pictures: a picture in a table cell stays in its row (a row is one Markdown line — text wins there too?);
  a lone colour emoji kept only as a picture stays inline (it stands for a character)
- The scorer does not see a paragraph split in two (words and order hold): the inline badge's split scored 100
- A calligraphic (Nastaliq) line «بسمه تعالی» comes back in pieces and out of order (Prince letters) — PDFium's
  sloped and fake-bold run: done

**Infrastructure**

- Style fuzzing (`tests/pdf-lab/scripts/make-fuzz.js`, `run-fuzz.js`): done — dev 83.5, held-out 87.2 at the
  start. Next: more producers in the generator (LibreOffice from the same HTML)
- The gate (`scripts/gate.js`, `baseline.json`, `.github/workflows/pdf-lab.yml`): done; the workflow has not run
  on GitHub yet — check its first run (apt fonts, Playwright install)
- Two columns, done: a table continued in the next column (header repeated) is joined; lists in narrow columns
  (the body size). Left: the rows at a table's ends (above the first band, below the last) have no bound — two
  guesses were measured and dropped; small headings (1.15 em) beside a table's rows are taken into its row region;
  code wrapped by `pre-wrap` in a narrow column breaks into separate code blocks
- From real files (round 25b): a Latin letter's head — its bare date, reference and attachments labelled «Date», «No.»,
  «Attachments»; a date that names its month; a reference opening with letters: done (lab `chrome-letterhead--letter-ltr`)
- From real files (round 25a2): a Word letter's notes (one mark drawn as a picture), a cover's band line, a list's
  brackets in a file of object streams: done. Left: a cover drawn as one full-page picture with its title as text
  under it — the text is read though the reader sees only the picture (kept: it is the cover's own words)
- From real files (round 25a): footnotes collected after the paragraph they would have cut, a title page's second
  heading a paragraph — done (lab `word-report--report-fa`). Left: a note that runs on to the next page's foot; notes
  under no separator and with no mark of their own. (A signature bold and a size up reads as bold text, in the lab and
  in a real Word letter, round 25a2: the old case that read as a heading is not reproduced)
- From real files (round 24b): a typeset book's contents — the leaders, an entry a line, a portrait beside a biography:
  done. Left: the contents' depths (entries set in at three levels) come back as flat paragraphs; a leader's
  `/ActualText` of a control character (the tab it was) is not read as a tab
- Fuzz weak spots (round 24): lists, tables, quotes done (dev 91.1 → 96.0, held-out 91.8 → 94.6). Left, measured on
  dev: a two-column page's tables (held-out 53) — a zebra table cut by the column break, a wrapped row cut by a page
  break («P-» / «124» on two pages); a justified line that cannot stretch a long address (a URL and «so» at the
  far side) read as a row of two cells with the paragraph's next line; code boxes split in two columns; a page of
  emoji lines in wkhtmltopdf read as a quote
- Weak in both fuzz splits (earlier): two columns — shaded rows are no longer quotes, tables stay in their column;
  false quotes in documents that have none (fewer now). Done: a code block with a side bar read as a quote; one-line
  paragraphs with a first-line indent read as a quote

- Robustness (`_yield`, page isolation, `signal`, `page.cleanup`, no `getTextContent`, Markdown in chunks): done. A Cancel
  button while a file is read or made: done (the task dialog). Next: the GSUB repair's raw index
  (`_rawIdx`) is one pass over the whole file — the last hold of a quarter second on long files
- The round trip (`scripts/roundtrip.js`) in the workflow and the gate too
- Minified PDF.js: build `vendor/pdfjs/pdf.min_<v>.js` / `pdf.worker.min_<v>.js` from jsDelivr's
  `build/pdf.min.mjs` and `build/pdf.worker.min.mjs` with `tools/build-pdfjs.js`, then switch `scripts/config.js`
- Encrypted PDFs with a user password: a message only (`password` option exists, no prompt in the page)

### Slides (`lib/PptxBuilder.js`; convention: `lib/SLIDES.md`; tests: `tests/slides-suite.html`)

- Equations (`a14:m`) checked in more PowerPoint versions (Mac, the web) and with \text{…} in Persian
- **The logo's backdrop, tuned on many more logos** (the owner, 2026-12-02): colors, thin lines, detailed and
  two-tone marks, light and dark logos, on light and dark slides, checked in PowerPoint (not only LibreOffice); the
  polarity plate's thresholds (4.5:1, 3:1 apart, 85% kept, luminance 0.18) and the edge measure revisited. And a
  **subtle scrim**, distinct from the 88% plate: for a logo that passes the plate rule yet still blends in (the green
  #2F8F34 on white, 4.2:1, no plate), e.g. a 20% gray, semi-transparent backdrop — when it applies, its look, and that
  it never reads as a second plate.
- **The logo in one place**: changing it takes each of the four KELK_ layouts; consider putting the content slides'
  logo on the slide master itself (the title, section and closing layouts place it elsewhere).
- **Compatibility of 3.9.0's output** in Google Slides, Keynote and PowerPoint 2013 or older: SVG with its PNG fallback,
  the footer and number placeholders, the semi-transparent plate.
- **An Arabic deck end to end**: the sample and a deck of our own, through the preview, the .pptx and PowerPoint.
- **Escaped or fenced copies from other AI apps** (Gemini, Copilot and others): collect them to check the repair's
  detection (text coming in, 3.9.0).
- **Real body placeholders** on plain bullet slides, so PowerPoint's outline view, Reset Slide and a change of layout
  work with the text (large).
- **A PowerPoint Accessibility Checker pass** on the samples: reading order with the title first, alternative texts,
  table headers (medium; needs PowerPoint).
- **PptxGenJS's chart XML in the schema's order** (c:axId, c:varyColors, c:invertIfNegative; and a:buSzPct's
  thousandths, as PowerPoint writes): allowed in `tests/pptx-validate.js` until written in order.
- Transitions and simple builds (one bullet at a time): written into the slide XML after PptxGenJS
- Speaker notes with formatting (bold, lists), and notes per callout
- Pictures as backgrounds (`slide: image=…`, a dark veil under the title)
- More chart options: axis titles, a secondary axis, scatter with numeric X
- Import: .pptx → Markdown in the same convention (titles, lists, tables, notes)
- The slide preview drawn with the Word fonts when installed (now: the page's fonts)

### Excel (`lib/XlsxBuilder.js`)

- Low: write XLSX without SheetJS (its ~950 KB load on the first XLSX export): the polish step already rewrites the
  sheets' views, columns and styles; the cells, shared strings and links are a small writer of our own on JSZip.
  SheetJS would then load only to read an XLSX.
- Low: wide tables in DOCX, PDF and the HTML export are still squeezed to the page width (a column narrower than
  its longest word breaks it letter by letter). A fix: a landscape page, or a smaller font, for a table whose
  columns do not fit (the preview scrolls them instead, 2.6).

### Other

- Arabic texts (interface and about document) to be read by a native speaker

**Not the importer**

- Characters a document font lacks and no fallback has (Word's symbol fonts in the private-use area, U+F0xx, typed
  or pasted): a map to Unicode at the builders too (the importer maps them already)

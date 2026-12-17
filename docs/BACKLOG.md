# Backlog

Open work not placed in a release yet, and what each release left (moved here from `TODO.md`, 2026-12-10). What is
planned next is in [`ROADMAP.md`](ROADMAP.md); what was decided is in [`decisions/`](decisions/). When an item is
placed in a release it moves to the roadmap; when it is done it leaves this file and goes into `CHANGELOG.md`.
References such as «Left from 3.1», «High» or «Infrastructure» name sections of this file.

## Priorities

**High**

- PDF import, right to left: RTL fuzz files score well below English ones (RTL ≈ 77–81 against LTR ≈ 92–93; tables
  and quotes weakest, then `zwnj` — see `CHANGELOG.md` 2.7 for what is done); Chrome's
  browser-default style loses quotes and code in fa / ar while the text is right
- PDF import: wkhtmltopdf Persian, its ZWNJs and lines — «Left from 3.1» above
- Release: GitHub Pages served from the app's set (`tools/release/build-release.sh`) rather than from the whole repository
  (no `.nojekyll`, no cache-busting today). Seen 2026-11-30: the site serves `main` (no Pages workflow: Pages is set to
  deploy from the branch), so it showed 3.6 with #115's report frames before 3.7 was released

**Medium**

- PDF import: put the calibrated thresholds to use (1,007 registered, none switched to calibrated yet); Persian digits that
  share a glyph with Arabic-Indic ones come back Arabic-Indic; bordered form boxes as tables (not reached in 3.15.0; Type 3
  programs with no ToUnicode: done in 3.15.0)
- Text kept safe: the pictures move to IndexedDB in 3.7 (item 3 above); left here: the text, still in `localStorage`
  (≈ 5 MB), and recovery snapshots (Clear and a crash can be undone after a reload)
- Accessibility and editor: Tab no longer traps the keyboard in the editor; quieter statistics for screen readers;
  find / replace; print stylesheet; automatic theme from the system
- Speed: the preview redoes every step on each render (cache per block); PDF.js on a real worker over http(s)
- Builders: shared helpers in one place (≈ 150 lines copied between builders, ≈ 1,400 lines of parallel per-feature
  code); DocxBuilder relies on docx.js internals
- Security: an inline `style` (`position: fixed`) can still overlay the preview pane; vendor files with checksums
- Docs: `lib/docs/PDFIMPORT.md` (155 KB) split with a table of contents; the lab described in one place

**Optional, later**

- A layout model as an optional download (http(s) only, never from `file://`), as a second opinion on headings and tables
- **Arabic and English OCR** (placed in OCR's release, `ROADMAP.md`, the owner, 2026-11-24; lower priority, 2026-11-22): Persian OCR done in 3.4 and laid
  out in 3.6. Arabic and English models (each about 10 MB with `best`) come only once Persian OCR is stable and its
  quality is checked.

## Left from the releases

**Left from 3.15.0** (released 2026-12-17; tables planned for the release and not reached, each with its lab file;
medium):

- Distiller's table with no column rules, its labels two lines, a double rule under the header in pieces:
  `distiller-table--row-labels-fa` (52.0) — its numbers run together, part of them in a quote.
- A grouped header cell over two columns, cut in two at their rule (`word-table--grouped-head-fa`, «تح | صیلات»), and a
  header cell over two header rows split between them («سابقه کار» over «(سال)»).
- The print driver's lines that come in pieces, each set in a little: the false nested quotes of two samples (a lab
  file is to be made from them: the pieces' geometry, our own text).
- Right to left: zebra tables, cells of two or three lines, a short page's header row breaking off, LibreOffice's HTML
  tables, Chrome's browser-default style, two columns over a table, the fuzz files' two-column tables (lab files in
  place).
- **A signed number in a right-to-left PowerPoint slide** and the ideas 3.15.0 tried and dropped (nested quotes by
  indent alone, a tinted section as a quote, two rules of `oo-writer--footnote-heading-fa`): «PDF import» below.

**Left from 3.14.0** (released 2026-12-15):

- **A two-item Venn with details stays shapes** (the samples' «People and machines»): Radial Venn's circles around the
  center are small, and the details read under 12 pt there (medium). A layout with room for both, or details shown in
  the center's text, to try.
- **Emoji cards stay shapes**: an emoji is no picture for Icon Circle Label List; drawing it as one is possible (low).
- **`timeline numbered` with 7 or 8 items** crowds Kelk's own shapes (the preview, and the .pptx with SmartArt off);
  the prompt gives the SmartArt layout's count, 3 to 8 (low).
- **PowerPoint's Accessibility Checker on the samples** (3.14.1, en and fa alike): contrast, alternative text, table
  headers, slide titles and sections pass. Left: *Check reading order* on 37 slides with SmartArt, 34 without — the
  shape order is the drawing order (a band is drawn before the title it sits under), so putting the title first needs
  another way to keep it on top (medium); *Use of merged cells* 1 — the designed table's `colspan`, the author's
  choice (none).
- **SmartArt sizes are measured, not seen**: each layout's text boxes come from one reference slide, scaled by its
  orientation; PowerPoint's own layout may give more or less room for other counts (`smartart-all` decks to watch).

**Left from 3.10.0** (released 2026-12-08):

- **SmartArt for the funnel** (the owner asked for more SmartArt, 2026-12-08): it stays grouped shapes; matrix and Venn
  are SmartArt in 3.14.0 (`ROADMAP.md`).
- **SmartArt outside PowerPoint**: Google Slides and Keynote unchecked; LibreOffice draws it only roughly. A drawing part
  made of Kelk's shapes would help them; the one tried asked for a repair, but with ids that counted up, so try it again.

**Left from 3.9.1** (released 2026-12-02):

- **A change to a deck's package is opened in PowerPoint before a release**, on more than one version where possible
  (`lib/docs/SLIDES.md` §9): 3.9.0's schema order passed every check and still broke Office Professional Plus 2024.
- **Word pictures a browser cannot show** (EMF, WMF, TIFF): stored as they are, as before, and the preview shows an
  empty picture — convert them to PNG on import, or say so in the import report (medium).

**Left from 3.9.0** (released 2026-12-02; its decisions are in `CHANGELOG.md`, `lib/docs/SLIDES.md` and `lib/docs/DESIGNED.md`):

- **Checks in PowerPoint and other programs**, listed under Backlog → Slides: Google Slides / Keynote / PowerPoint 2013,
  an Arabic deck end to end (the logo's backdrop, the logo's place and the Accessibility Checker pass are in 3.14.0).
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
  (`lib/docs/DESIGNED.md`); the prompt asks for room to spare.

**Left from 3.7** (released 2026-11-30; the owner, 2026-11-30):

- **Pictures left in IndexedDB that no text names.** When the browser gives the page an empty localStorage (seen in
  CI's test browser after a reload: the text and the pictures' flag gone, IndexedDB kept), the pictures stay in
  IndexedDB unread; nothing removes them. A clean-up at startup (pictures no text names, after the text is known) — to
  look into.
- **The storage check's repeats** (`tools/check/check-storage.js`, a case run again when the test browser loses its
  localStorage): count them in CI's summary, to see how often it happens.
- **Firefox's slower store**: the storage check stored its 80 MB in 4.5 s once (1 s before) — noted, nothing more.
- **OCR's confidence on a phone against a desktop** for the same file (a real one-page receipt: 81 % on a phone, 78 % on
  a desktop, different enough to cross a check's limits) — OCR's release (`ROADMAP.md`).
- **GitHub Pages** still serves `main` (High below).

**Left from 3.11.0** and **Tables: what the 3.11.0 session did not reach**: done in 3.15.0, or left with it above, but
for:

- *needs a sample*: text that runs round two pictures loses its order where the lines narrow beside the first (a real
  two-column report; no lab file of ours reproduces it yet, and the sample was not in 3.15.0's session);
- a picture in a table cell («From the metamorphic net and the coverage matrix» below), tables inside quotes and bare
  HTML tables whose cells hold inline code («Layout» below): tables, but none of 3.15.0's samples has them.

**Needs a sample** (3.15.0: the items below wait for a file that shows them; each names the lab file that holds it, if any):

- a drawn ZWNJ before «ی» after a letter that never joins forward, with no ZWNJ of the shapes after it («پا‌یه»): the rule
  that drops it would also drop Foxit's own «نوآور‌ی» — the source's habit has to be told apart first (no lab file);
- text that runs round two pictures (above).

**Open from 3.6**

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

**Open from 3.5**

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

**Open from 3.4**

- **The whole real scan of about 300 pages crashed the headless browser's tab** in 3 of 6 runs before its layout
  ended, with or without OCR and with 3.3's importer too, its JavaScript heap staying under 100 MB — to look into
  (memory outside the heap: pdf.js's JBIG2 decoder?). Runs of up to 250 pages never crashed. The release notes say: for
  a very large scanned file, read a page range at a time. **3.7 found the memory outside the heap** («Where the real
  book's memory went» under 3.7 above): each page's decoded image, never closed, 3–5 GB at the peak; 3.7 closes it as
  the page is read (peak about 0.9 GB). No crash in this session's runs (seven, before and after); whether the crash is
  gone is to be checked again on the real file after 3.7.
- **OCR pages skip the page layout**: done in 3.6 (OCR lines laid out as positioned text; what is left: «Open from 3.6»).
- **OCR votes for decipherment** (unknown fonts read with OCR's help): done in 3.5.

## Not placed in a release yet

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
    84.8: dropped under agreement 12, another sign is needed. 3.15.0 tried the space laid over the letter before it,
    its neighbours touching, kept as a ZWNJ: no file changed (the ZWNJ is dropped later, between forms that join) —
    still another sign is needed; lab files `wk-rtl--fa-*`.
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

## By area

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

### PDF import (`lib/pdf-import/pdf-importer.js` and its parts in `lib/pdf-import/`; how it works: `lib/docs/PDFIMPORT.md`; tests: `tests/pdf-lab/`, `tests/builder-suite.html`)

English PDFs from other programs: done for Chromium / Edge, wkhtmltopdf, LibreOffice (Writer, Calc, Impress,
HTML), pandoc, Kelk (corpus scores 97–100; what is left is lost in the PDFs themselves — `lib/docs/PDFIMPORT.md` §9).

**Nested quotes by indent alone** (3.15.0, dropped). The rule «in a document, an indent alone makes one level of quote at
most» lost the nested quote of four web pages that draw it by indent alone (`chrome-plain-hf--features`,
`chrome-rtl-plain-hf--fa-features`, `wk-plain-hf--features`, `ocr-tesseract--features`: quotes 100 → 0), and was dropped.
Another sign would tell a document's set-in text from a web page's nested quote; the false nested quotes of the 3.15.0
samples came from a line drawn in pieces, not from this rule.

**Two rules tried in 3.15.0 and dropped** (lab file `oo-writer--footnote-heading-fa`, its two lines still wrong):
- a Persian paragraph's last line with more Latin letters than Persian ones is read left to right and becomes a paragraph
  of its own («⁵.را تشکیل می‌دهند Matrix و …»). Giving such a line the direction of the line above it, where it starts
  at the same edge, mended it, and broke list items of the samples into lines: dropped. Another sign is needed;
- a paragraph set in to a list's text column, under an item's short last line, runs on in the item after a line break.
  Breaking there when the line under it runs to the far side mended it, and split real items from their body (a short
  bold label, then its text): dropped.

**A tinted section read as a quote** (3.15.0, dropped; lab file `chrome-form--band-title-fa`). A tint across the text's
column, no frame, no bar, no icon, opening with a short bold title, was read as a section: the designed cover's title
band (golden `designed-cover`, `designed-cover-full`) then came out a heading with its line «A1 تا A2» reversed, and the
chapters a level down. Dropped; a cover's band and a section's band need telling apart.

**A signed number in a right-to-left PowerPoint slide** (3.15.0). The preview, Word, .docx and PDF show «-14.5» as
written in right-to-left text; PowerPoint has no isolate here, and whether it honours an embedding (LRE … PDF) around
the number is to be checked in PowerPoint itself before it is added.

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
  `build/pdf.min.mjs` and `build/pdf.worker.min.mjs` with `tools/vendor/build-pdfjs.js`, then switch `scripts/config.js`
- Encrypted PDFs with a user password: a message only (`password` option exists, no prompt in the page)

### Slides (`lib/pptx/pptx-builder.js`; convention: `lib/docs/SLIDES.md`; tests: `tests/slides-suite.html`)

- Equations (`a14:m`) checked in more PowerPoint versions (Mac, the web) and with \text{…} in Persian
- **Compatibility of 3.9.0's output** in Google Slides, Keynote and PowerPoint 2013 or older: SVG with its PNG fallback,
  the footer and number placeholders, the semi-transparent plate.
- **An Arabic deck end to end**: the sample and a deck of our own, through the preview, the .pptx and PowerPoint.
- **Escaped or fenced copies from other AI apps** (Gemini, Copilot and others): collect them to check the repair's
  detection (text coming in, 3.9.0).
- Transitions and simple builds (one bullet at a time): written into the slide XML after PptxGenJS
- Speaker notes with formatting (bold, lists), and notes per callout
- Pictures as backgrounds (`slide: image=…`, a dark veil under the title)
- More chart options: axis titles, a secondary axis, scatter with numeric X
- Import: .pptx → Markdown in the same convention (titles, lists, tables, notes)
- The slide preview drawn with the Word fonts when installed (now: the page's fonts)

### Excel (`lib/xlsx/xlsx-builder.js`)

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

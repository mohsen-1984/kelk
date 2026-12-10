# Roadmap

The releases planned, in order: what each holds and the decisions already taken for it. A release's number is set
when its session starts (`docs/RELEASING.md`, *Versions*). What is not placed yet is in [`BACKLOG.md`](BACKLOG.md);
the decisions taken are in [`decisions/`](decisions/). References such as «Left from 3.11.0» or «High» name sections
of the backlog.

## 3.13.0 — the structure release (in progress)

Folders, the library's own version and the working process; no behaviour change. Milestone *3.13.0*.

- `lib/` by format with kebab-case names, `tools/` by purpose, the samples by view, a README in every folder (#150).
- The PDF fonts by publisher, the library's own version (`lib/package.json`), the release process and
  `CONTRIBUTING.md` (#151).
- This roadmap, the backlog and the decisions, out of the old `TODO.md`.
- The release: Kelk 3.13.0, the library 4.0.0 (its paths changed: a breaking change for a library user only).

## Next — PowerPoint

Decks a person can edit by hand: PowerPoint's own SmartArt wherever the content allows, chosen from the content.

- Line spacing never below 1.0 in a .pptx (titles and table cells are written at 0.91, code at 0.81 now: the multiple
  is taken against a fixed 1.6 line instead of the run font's own line); box heights measured again.
- The default bullet becomes ❑ (the library's and the page's defaults together).
- More SmartArt: cards with icons (picture lists), columns, agenda and numbered lists, lists with a lead and a detail,
  a vertical process, Venn, matrix; stats stay shapes. The definitions come from a sample deck the owner makes in
  PowerPoint (Microsoft's definitions credited in `THIRD-PARTY-NOTICES.md`).
- The logo's backdrop: the polarity plate below 3:1, a subtle scrim between 3 and 4.5:1, never both; a test deck of
  logos on light and dark themes, checked in PowerPoint; the content slides' logo on the slide master.
- The PowerPoint prompt rebuilt as a whole (at most 6,000 characters) for weak and strong models alike.
- From the backlog, to place or leave: real body placeholders, an Accessibility Checker pass, the chart XML's order.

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

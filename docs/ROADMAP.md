# Roadmap

The releases planned, in order: what each holds and the decisions already taken for it. A release's number is set
when its session starts (`docs/RELEASING.md`, *Versions*). What is not placed yet is in [`BACKLOG.md`](BACKLOG.md);
the decisions taken are in [`decisions/`](decisions/). References such as «Left from 3.11.0» or «High» name sections
of the backlog.

## Persian OCR (next)

**Persian OCR** (the owner, 2026-11-24; numbered 3.13.0 before the structure and PowerPoint releases took its place, 2026-12-10;
a release of its own, 2026-12-16; after 3.15.0, 2026-12-17): the layout quality of scanned pages read in Persian. The items that belong to it:

- «Open from 3.6»: a bold title in the body's size (its stroke width would tell bold from regular); running heads
  by their place (the top line, over a rule), on the lab's pages and on real scanned books; a list's number whose period
  Tesseract dropped; the index without borders and numbers with a Persian comma; a framed or shaded box whose rows run
  together; a part printed sideways read turned; a drawing's label on the drawing's own pixel rows; a paragraph's line
  read a size smaller; a dash at a line's start inside a paragraph.
- «Open from 3.4»: the whole real scan crashing the headless browser's tab now and then.
- A page read with OCR as it is read (3.7): its pixels serve OCR and the picture and are freed at once — no
  second decode, no pixels waiting for the OCR pass.
- OCR's confidence for the same file on a phone and on a desktop («Left from 3.7»).
- The pages 3.15.0 sends to OCR: text drawn as shapes, a picture of text under a title (`foxit-print--outline-text-fa`,
  `chrome-form--picture-page-fa`): how well they are read.

## Then — Arabic OCR

**Arabic OCR** (the owner, 2026-12-16: a release of its own): the Arabic model (about 10 MB with `best`), once Persian OCR
is stable and its quality checked («Optional, later»).

## Then — English OCR

**English OCR** (the owner, 2026-12-16: a release of its own): the English model, after Arabic OCR.

## A session of its own — real Arabic PDFs and Arabic fonts

**A session of its own: real Arabic PDFs and Arabic fonts** (the owner's request, 2026-11-18) — «Left from 3.1».

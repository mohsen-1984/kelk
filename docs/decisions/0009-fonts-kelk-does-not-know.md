# 0009. Fonts Kelk does not know: fontprints, decipherment, then OCR

- Status: accepted
- Date: 2026-11-16 – 2026-11-22

## Context

Many Persian PDFs use fonts with wrong or no ToUnicode maps; there are hundreds of such fonts, and most users have none of them installed.

## Decision

No repository of reference fonts. A font is read by, in order: its fontprints (outline hashes of the fonts Kelk ships), the glyph shapes of those fonts, then a decipherment at runtime from the PDF's own outlines and a Persian language model, with OCR's votes. Approximate readings are reported as such; a font no reading recovers is reported garbled. OCR (Tesseract, Persian first, loaded on demand) reads scanned pages when asked. Calibration uses the bundled fonts only, never the lab's text.

## Consequences

Large data loads only when such a font appears. Arabic and English OCR come after Persian OCR is stable.

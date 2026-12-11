# Decisions

Architecture and process decisions, one file each ([MADR](https://adr.github.io/madr/)-style: context, decision,
consequences). A decision is changed by a new record that supersedes it, never by rewriting history. The rules on how
Kelk behaves, release by release, are in [`product-rules.md`](product-rules.md).

| # | Decision | Date |
|---|---|---|
| 0001 | [Client-side, offline, from file://](0001-client-side-offline.md) | 2026-09-29 |
| 0002 | [One direction engine for every output](0002-one-bidi-core.md) | 2026-09 |
| 0003 | [Behaviours are settings; the page's defaults are the library's](0003-parametric-defaults.md) | 2026-11-08 |
| 0004 | [The library on its own, with its own version](0004-library-own-version.md) | 2026-12-10 |
| 0005 | [Semantic versioning](0005-semantic-versioning.md) | 2026-11-30 (three parts), 2026-12-10 (rules) |
| 0006 | [A synthetic lab; private samples never committed](0006-synthetic-lab-private-samples.md) | 2026-10-21 |
| 0007 | [No regressions in the PDF import](0007-no-regression-gate.md) | 2026-11-17 |
| 0008 | [An honest import: say what could not be read](0008-honest-import.md) | 2026-11-16 |
| 0009 | [Fonts Kelk does not know: fontprints, decipherment, then OCR](0009-fonts-kelk-does-not-know.md) | 2026-11-16 – 2026-11-22 |
| 0010 | [Imported text is normalized: ASCII digits, Persian letters, numbers as numbers](0010-normalized-text.md) | 2026-11-18 – 2026-12-08 |
| 0011 | [Publishing the B fonts with attribution](0011-b-fonts.md) | 2026-11-06 |
| 0012 | [PowerPoint diagrams as SmartArt](0012-smartart-built-in.md) | 2026-12-08 |
| 0013 | [Designed tables and covers: a CSS subset](0013-designed-html-subset.md) | 2026-11-30 |
| 0014 | [Repository layout and process documents](0014-repository-layout.md) | 2026-12-10 |
| 0015 | [SmartArt from Office's own definitions, by content pattern](0015-smartart-definitions.md) (supersedes part of 0012) | 2026-12-11 |

A new record: the next number, a short slug, the same four parts; add it to this table.

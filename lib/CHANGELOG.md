# Library changelog

Changes to Kelk's library (`lib/`) as a library user sees them: its globals, their API, its files and their load
order. Its own semver (`lib/package.json`; the rules in [`../docs/RELEASING.md`](../docs/RELEASING.md#versions)).
Until 4.0.0 the library's files carried the app's version: see the app's [`CHANGELOG.md`](../CHANGELOG.md).

## [Unreleased]

## [4.0.0] — 2026-12-10 (Kelk 3.13.0)

### Added

- `BuilderBase.creator`: the creator written into exported files; when left `null`, «Kelk» and the library's version.

### Changed

- **Breaking:** the files are in folders by format, with lower-case hyphenated names (`core/bidi-core.js`,
  `pdf-import/pdf-importer.js`, `pptx/pptx-builder.js` …), the PDF fonts in one folder per publisher
  (`pdf/fonts/rastikerdar/` …), the documents in `docs/`. Load them by the paths and in the order
  [`README.md`](README.md#files-and-load-order) lists. The globals and their API are unchanged.
- One version for the whole library, in `lib/package.json`: `BuilderBase.version`, `MathCore.version`,
  `BidiView.version`, `PdfImporter.VERSION`, `PptxBuilder.VERSION`, `XlsxBuilder.VERSION` and `SheetImporter.VERSION`
  all say it (`PdfImporter` had its own numbering, 1.0 … 1.9). The files no longer carry a version line.

# Library changelog

Changes to Kelk's library (`lib/`) as a library user sees them: its globals, their API, its files and their load
order. Its own semver (`lib/package.json`; the rules in [`../docs/RELEASING.md`](../docs/RELEASING.md#versions)).
Until 4.0.0 the library's files carried the app's version: see the app's [`CHANGELOG.md`](../CHANGELOG.md).

## [Unreleased]

### Changed

- `HtmlBuilder`: a designed cover (`data-kelk-cover="end"`) goes into a `div.kelk-cover` before the header, with
  `margin-bottom: 4rem` and, in print, `break-after: page`.

### Fixed

- `DocxBuilder`, `WordHtmlBuilder`: a link in a table row with a text color (a striped or dark row) keeps the link color.

## [4.1.1] — 2026-12-15 (Kelk 3.14.1)

### Fixed

- `PptxBuilder`: a list of one item with its items under it (Basic Radial, Radial Venn, Titled Matrix) drawn as shapes
  keeps every item; text over a see-through shape takes the contrast of the shape over the slide; charts have
  alternative text.

## [4.1.0] — 2026-12-15 (Kelk 3.14.0)

### Added

- `PptxBuilder`: the option `smartArtStyle` (`simple`, `outline`, `subtle`, `gradient`, `colorful`) and front matter
  `smartart-style:`; a layout comment may name any of the 30 SmartArt layouts of `tools/smartart/CATALOG.md` by its
  gallery name; venn, matrix and icon cards become SmartArt where their text reads at 12 pt or more.
- `pptx/smart-art-tree.js` (`SmartArtTree`): a graphic's presentation tree generated from its layout's definition. Load
  it before `smart-art.js` (`README.md`, load order); without it, or without `smart-art-parts.js`, slides keep Kelk's
  shapes.
- `.pptx` accessibility: shapes with no text marked decorative, alternative text on diagrams' groups and tables, tables'
  header row marked, text colors meeting WCAG's contrast.

### Changed

- `pptx/smart-art-parts.js` (`SmartArtParts`) holds Office's definitions of the 30 layouts, copied unchanged, and the
  style presets; Kelk's own look-alike definitions are gone.
- Line spacing in a .pptx is never below 1.0; the default bullet is Wingdings ❑ with ▪ on the second level; a plain
  list is in its layout's body placeholder; charts are written in the schema's order.

### Removed

- `pptx/smart-art-layouts.js` (optional in 4.0.0): Kelk's look-alike layouts. A page that still loads it gets a
  missing file; nothing else changes.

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

# 0004. The library on its own, with its own version

- Status: accepted
- Date: 2026-12-10

## Context

`lib/` is used on its own too; its files carried the app's version (and PdfImporter, PptxBuilder, XlsxBuilder and SheetImporter numbers of their own), so a version said nothing about the library's changes.

## Decision

`lib/` has one version for all its files, in `lib/package.json`, apart from the app's (`scripts/config.js`); its changes go into `lib/CHANGELOG.md`. The files carry no version line; each global states the version. Exported files name the app (`BuilderBase.creator`). The library's own version starts at 4.0.0 with Kelk 3.13.0, its paths having changed.

## Consequences

A release raises one version, the other or both (`docs/RELEASING.md`). `tools/check/check-version.js` checks both.

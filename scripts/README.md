# scripts/ — the app page

The Kelk page's own scripts (`index.html` loads them; the namespace is `window.Kelk`). They use the library in
[`../lib/`](../lib/); the library never uses them. A script marked "on demand" loads on first use through
`Kelk.libs.need` (`config.js`, `libs`), from `file://` too.

| File | What it is |
|---|---|
| **boot.js** | Kelk.boot — the page's language, direction and theme before its first paint |
| **config.js** | Kelk.config — defaults and fixed paths |
| **coverprompt.js** | The cover prompt for AI models (on demand: the first click of «Copy the cover prompt») |
| **deck.js** | The Slides view's deck (on demand, with `lib/pptx/pptx-builder.js`, on the first use of Slides) |
| **editor.js** | Kelk.editor — the Markdown text area: stats, autosave, Tab indent, drag and drop |
| **exporter.js** | Kelk.exporter — the preview's HTML through the library's builders, configured from Settings |
| **fileinfo.js** | The imported file's information in the import report (on demand) |
| **fonts-loader.js** | Kelk.fonts — fonts that are loaded on demand (script tags, so file:// works) |
| **i18n.js** | Kelk.i18n — interface strings (fa / en / ar) and the page direction |
| **idbstore.js** | KelkIdb — IndexedDB for what is too large for localStorage: the text's pictures, OCR pages (on demand) |
| **images.js** | Kelk.images — images added to the text (dropped or pasted into the editor) |
| **importer.js** | Kelk.importer — the ONE way content enters the editor from outside |
| **incoming.js** | Text coming in: the repair of escaped or fenced copies, and its report (on demand) |
| **main.js** | Kelk — startup: language, theme, layout, modules, buttons and keyboard shortcuts |
| **names.js** | Kelk.names — values derived from the text when the user left them empty |
| **ocrreport.js** | OCR in the import report (3.4; Kelk.config.libs.ocrreport: loaded on demand with the PDF importer, with its words) |
| **preview.js** | Kelk.preview — Markdown → sanitized HTML in the preview pane |
| **report.js** | The PDF import report: what an import could not read in full, in a panel beside the text |
| **settings.js** | Kelk.settings — the Settings pane: the export profile (data-setting="path") |
| **sheets.js** | The Excel view (on demand, with `lib/xlsx/xlsx-builder.js`, on the first switch to Excel) |
| **slidecheck.js** | The slide-format check (Kelk.config.libs.slidecheck: loaded on the first switch to the Slides view) |
| **slides.js** | Kelk.slides — the preview's views (Document, Slides, Excel) and the way to the deck |
| **slidesprompt.js** | The PowerPoint prompt for AI models (on demand: the first click of «Copy the PowerPoint prompt») |
| **storage.js** | Kelk.store — everything the page remembers, in localStorage under "kelk.*" |
| **ui.js** | Kelk.ui — small interface services: toasts, theme, layout, panes |

# tools/vendor/ — Vendored libraries

Scripts that turn third-party builds into files Kelk loads from `file://` (`vendor/`), or fetch what only CI needs.

| File | What it does |
|---|---|
| **build-pdfjs.js** | Converts the ES-module PDF.js build (`pdf.mjs` + `pdf.worker.mjs`) into classic `<script>`-loadable files under `vendor/pdfjs/`, prepending `pdfjs-polyfills.js`. This lets the PDF importer work offline and from `file://`. |
| **pdfjs-polyfills.js** | Polyfills for recent JS built-ins that PDF.js uses (e.g. `Map.prototype.getOrInsertComputed`). Prepended by `build-pdfjs.js` to each output script; only defines what the browser lacks. |
| **vendor-ocr-model.js** | A Tesseract model as a script (`vendor/tesseract/<lang>-best.js`), so OCR loads from `file://`; the bytes unchanged, in base64. |
| **fetch-pml-xsd.sh** | Fetches PresentationML's schema for `tests/pptx-validate.js`, in CI only (SHA-256 checked; never committed). |

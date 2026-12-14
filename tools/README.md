# tools/

Build scripts, checks and development pages. None of them ship to the end user: they write, check or package the
files that do. Run them from the repository's root (`node tools/<folder>/<file>`); `package.json` names the common ones.

| Folder | What it holds |
|---|---|
| [`build/`](build/) | Scripts that write generated files: icons, samples, the PDF fonts, the PDF importer's data (letter pairs, fontprints, glyph shapes, the feature model, the language model) |
| [`check/`](check/) | The checks CI runs: versions, interface strings, startup size, accessibility, storage |
| [`release/`](release/) | The release zips, the README's screenshots, the social preview picture |
| [`vendor/`](vendor/) | Third-party builds made loadable from `file://` (PDF.js, the OCR model), and the schema CI fetches |
| [`labs/`](labs/) | Development pages: the PDF lab page the tests drive, the BiDi lab, fontprints without a shell |
| [`lm/`](lm/) | The Persian language model's sources and counts (`build/build-lm.js`) |
| [`smartart/`](smartart/) | PowerPoint's SmartArt layouts, one reference deck per gallery category: where `lib/pptx/smart-art-parts.js` takes its definitions from |

## Relationships

```
vendor/build-pdfjs.js ──→ vendor/pdfjs/pdf_*.js, vendor/pdfjs/pdf.worker_*.js
    uses vendor/pdfjs-polyfills.js (prepended to each output)

build/build-icons.js ──→ assets/icons.js

build/build-samples.js ──→ docs/samples/document/about-kelk-and-samples.js, docs/samples/slides/slides-samples.js
    reads docs/samples/document/about-kelk-and-samples.*.md, docs/samples/slides/slides-sample.*.md

build/build-pdf-fonts.py ──→ lib/pdf/fonts/pdf-font-*.js

build/build-fontprints.js, labs/fontprints.html ──→ lib/pdf-import/fontprints.js
    use lib/pdf-import/pdf-importer.js and lib/pdf-import/fontprint.js

build/build-shapes.js ──→ lib/pdf-import/shapes.js
    uses lib/pdf-import/pdf-importer.js, lib/pdf-import/fontprint.js and lib/pdf-import/shape.js

labs/pdf-lab.html ← used by tests/pdf-lab/scripts/*.js

smartart/*.pptx + CATALOG.md ──→ lib/pptx/smart-art-parts.js (Kelk's layouts and style presets, copied unchanged: build/build-smartart.js)
```

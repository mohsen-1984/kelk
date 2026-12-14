# Third-party notices

Kelk's own code is under the MIT License (see `LICENSE`). It ships the libraries and fonts below,
unchanged unless noted; each keeps its own license.

## Libraries (`vendor/`)

| Library | Version | License | File | Source |
|---|---|---|---|---|
| marked | 18.0.14 | MIT | `vendor/marked.umd.min_18.0.14.js` | https://github.com/markedjs/marked |
| DOMPurify | 3.4.16 | Apache-2.0 or MPL-2.0 | `vendor/purify.min_3.4.16.js` | https://github.com/cure53/DOMPurify |
| highlight.js | 11.12.0 (theme 11.11.1) | BSD-3-Clause | `vendor/highlight.js/` | https://github.com/highlightjs/highlight.js |
| Lucide | 1.48.0 | ISC | `vendor/lucide.min_1.48.0.js` (also the `:name:` icons of slides); subset in `assets/icons.js` | https://lucide.dev |
| Turndown | 7.2.4 | MIT | `vendor/turndown/turndown_7.2.4.js` | https://github.com/mixmark-io/turndown |
| turndown-plugin-gfm | 1.0.2 | MIT | `vendor/turndown/turndown-plugin-gfm_1.0.2.js` | https://github.com/mixmark-io/turndown-plugin-gfm |
| mammoth | 1.12.3 | BSD-2-Clause | `vendor/mammoth.browser.min_1.12.3.js` | https://github.com/mwilliamson/mammoth.js |
| docx | 9.7.1 | MIT | `vendor/docx.index.iife.min_9.7.1.js` | https://github.com/dolanmiu/docx |
| jsPDF | 4.2.1 | MIT | `vendor/jspdf.umd.min_4.2.1.js` | https://github.com/parallax/jsPDF |
| PptxGenJS (the minified build without its source-map line) | 4.0.1 | MIT | `vendor/pptxgen.min_4.0.1.js` | https://github.com/gitbrent/PptxGenJS |
| JSZip (with pako) | 3.10.2 | MIT (dual MIT / GPLv3; used under MIT) | `vendor/jszip.min_3.10.2.js` | https://github.com/Stuk/jszip |
| SheetJS Community Edition (`xlsx.full.min.js`, with its codepage tables) | 0.20.3 | Apache-2.0 | `vendor/xlsx.full.min_0.20.3.js` | https://git.sheetjs.com/sheetjs/sheetjs |
| PapaParse | 5.7.0 | MIT | `vendor/papaparse.min_5.7.0.js` | https://github.com/mholt/PapaParse |
| PDF.js (pdfjs-dist; wrapped as classic scripts by `tools/vendor/build-pdfjs.js`, code unchanged) | 6.4.299 | Apache-2.0 | `vendor/pdfjs/` (`LICENSE` there) | https://github.com/mozilla/pdf.js |
| OpenJPEG and PDFium JBIG2 decoders (WebAssembly builds shipped with PDF.js; base64) | PDF.js 6.4.299 | BSD-2-Clause (OpenJPEG), BSD-3-Clause (PDFium); PDF.js glue Apache-2.0 | `vendor/pdfjs/wasm/` (`LICENSE_*` there) | https://github.com/mozilla/pdf.js |
| MathJax (startup, core, TeX input + extensions, SVG output, ui/safe) | 4.1.3 | Apache-2.0 | `vendor/mathjax_4.1.3/` (`LICENSE` there) | https://github.com/mathjax/MathJax |
| MathJax New Computer Modern font (SVG data) | 4.1.3 | Apache-2.0 | `vendor/mathjax_4.1.3/fonts/mathjax-newcm-font/` | https://cdn.jsdelivr.net/npm/@mathjax/mathjax-newcm-font@4.1.3/ |
| MathJax mhchem font extension (SVG data) | 4.1.3 | Apache-2.0 | `vendor/mathjax_4.1.3/fonts/mathjax-mhchem-font-extension/` | https://cdn.jsdelivr.net/npm/@mathjax/mathjax-mhchem-font-extension@4.1.3/ |
| tesseract.js-core: Tesseract OCR and Leptonica in WebAssembly (its SIMD-LSTM build, `tesseract-core-simd-lstm.wasm.js`, code unchanged), loaded only to read a scanned page | 7.0.0 | Apache-2.0 (Tesseract, tesseract.js-core); Leptonica: BSD-2-Clause | `vendor/tesseract/` (`LICENSE` there) | https://github.com/naptha/tesseract.js-core |

The license text of each library is in its file header or at its source.

## Data

| Data | Source | License | Used for | File |
|---|---|---|---|---|
| Tesseract's Persian model `fas` (tessdata_best, in base64 by `tools/vendor/vendor-ocr-model.js`, bytes unchanged) | https://github.com/tesseract-ocr/tessdata_best | Apache-2.0 | OCR of scanned Persian pages (3.4), loaded only when needed | `vendor/tesseract/fas-best.js` |
| Persian language model (letter and word counts) | Kelk's own text and the Leipzig Corpora Collection's Iranian Persian corpora `pes-ir_web-public_2019_100K` and `pes_wikipedia_2021_100K` (https://wortschatz.uni-leipzig.de/en/download/pes) | the corpora: CC BY (https://wortschatz.uni-leipzig.de/en/usage); the Wikipedia corpus's source text is CC BY-SA | OCR's post-correction (3.4) and the decipherment of fonts Kelk does not know (3.5), loaded only when needed | `tools/lm/lm.json`, `lib/pdf-import/lm-fa.js` |
| Microsoft Office's SmartArt definitions: the layouts Organization Chart, Basic Chevron Process, Basic Cycle, Pyramid List and Basic Block List, the colors `accent1_2`, the style `simple1` | the test documents of https://github.com/dotnet/Open-XML-SDK, commit `431ab05cf160248cc3885a4a766026d4f8243792` | MIT, (c) .NET Foundation and Contributors (below) | SmartArt in a .pptx (3.10.0): copied into the decks that use it | `lib/pptx/smart-art-parts.js` |
| Microsoft PowerPoint's SmartArt layout definitions and gallery descriptions, in decks made in PowerPoint (Office LTSC Professional Plus 2024) | Microsoft PowerPoint | © Microsoft Corporation; included to make Kelk's .pptx files work with PowerPoint, and removed on request | The reference for choosing SmartArt layouts and the source of their definitions (build input, not in the app's zip); the 30 layouts Kelk writes are copied from them unchanged into `lib/pptx/smart-art-defs.js` (3.14.0) | `tools/smartart/` |

The model holds counts only — letter n-grams and the words seen at least ten times — no sentence of the corpora,
which are not in the repository; `tools/build/build-lm.js` rebuilds it from them. As the collection asks: D. Goldhahn,
T. Eckart, U. Quasthoff (2012), *Building Large Monolingual Dictionaries at the Leipzig Corpora Collection: From 100
to 200 Languages*, Proceedings of LREC 2012.

The SmartArt definitions are unchanged but for the `#1` at the end of two layouts' `uniqueId`; `lib/pptx/smart-art-layouts.js`
changes copies of two, under names of its own: title boxes on Organization Chart, a cap on Basic Chevron Process's text. Their license:

```
The MIT License (MIT)

Copyright (c) .NET Foundation and Contributors

All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Test documents (not shipped)

PDF import was checked, outside the repository, on public Persian PDFs from the **Iran Data Portal** of Syracuse
University (https://irandataportal.syr.edu/), with thanks:

- older text PDFs from the 2000s whose fonts Kelk did not know, such as the energy balance sheets of 1380–1383 on its
  *Energy & Environment* page (https://irandataportal.syr.edu/energy-environment), the case the reading of unknown
  fonts (3.2, 3.5) was built for;
- newer reports and statistical yearbooks, whose fonts Kelk already knows, as a check that nothing got worse;
- scanned-only documents, such as the development plans on its *Annual Budgets and Five-Year Development Plans*
  page (https://irandataportal.syr.edu/annual-budgets-development-plans/), for OCR (3.4).

A few public reports of the Majlis Research Center were used the same way. Old documents were wanted because their
fonts are the ones nobody fingerprints, while one such font is used across many documents of its time.

None of these files, their names or their text are in the repository or the app. Each problem they showed is
reproduced by a lab file made from Kelk's own text (`tests/pdf-lab/`).

## Fonts

| Font | Version | License | Where | License file |
|---|---|---|---|---|
| Vazirmatn | 33.003 | SIL Open Font License 1.1 | web font; PDF font; .ttf to install for Word; counts of its outlines' features in `lib/pdf-import/featmodel.js` (PDF import, 3.5: no font data) | `assets/fonts/rastikerdar/webfonts/VAZIRMATN-LICENSE-OFL.txt`, `lib/pdf/fonts/rastikerdar/VAZIRMATN-LICENSE-OFL.txt`, `vazirmatn/OFL.txt` in `assets/fonts/download/persian-fonts-ttf.zip` |
| Sahel | 3.4.0 | SIL Open Font License 1.1 | web font; PDF font; .ttf to install for Word; counts in `featmodel.js`, as Vazirmatn | `…/SAHEL-LICENSE-OFL.txt` (both folders), `sahel/OFL.txt` in the zip |
| Vazir Code (Hack variant) | 1.1.2 | changes in the public domain; Hack glyphs MIT; Bitstream Vera license | web font; PDF font | `assets/fonts/vazir-code/VAZIR-CODE-LICENSE.txt`, `lib/pdf/fonts/rastikerdar/VAZIR-CODE-LICENSE.txt` |
| DejaVu Sans, DejaVu Sans Mono | 2.37 | Bitstream Vera and Arev licenses (DejaVu changes in the public domain) | web fonts; PDF fonts | `assets/fonts/dejavu/DEJAVU-LICENSE.txt`, `lib/pdf/fonts/dejavu/DEJAVU-LICENSE.txt` |
| DejaVu Serif (regular, bold) | 2.37 | Bitstream Vera and Arev licenses (DejaVu changes in the public domain) | build input only: the glyph shapes of its ASCII letters in `lib/pdf-import/shapes.js` (PDF import); the TTFs are in the repository, not in the app zip | `assets/fonts/dejavu/DEJAVU-LICENSE.txt` |
| Noto Emoji | — | SIL Open Font License 1.1 | PDF font (monochrome) | `lib/pdf/fonts/noto-emoji/NOTO-EMOJI-LICENSE-OFL.txt` |
| B Nazanin, B Mitra, B Titr | 2.01 | (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt | preview font (B Nazanin, B Mitra: the TTFs as they are); PDF font; .ttf to install for Word; counts in `featmodel.js` (B Nazanin, B Nazanin Bold, B Mitra: a group of its own) | `lib/pdf/fonts/borna-rayaneh/NOTICE.txt`, `borna-rayaneh/NOTICE.txt` in the zip |

Vazirmatn, Sahel and Vazir Code are the work of the late Saber Rastikerdar
(https://github.com/rastikerdar).

**B Nazanin, B Mitra, B Titr** belong to Borna Rayaneh (https://www.bornaray.com/) and are downloadable from
Borna Rayaneh's website. They are kept apart, in `borna-rayaneh/` folders with their `NOTICE.txt`; regular and bold
are byte-identical to the publisher's files, and only the generated oblique styles of their PDF font files are
modified (each file's header says so).

**Modified versions.** The PDF fonts (`lib/pdf/fonts/pdf-font-*.js`) are modified as
their licenses allow: hinting removed, some cut down to Unicode subsets, oblique styles generated,
and — for Vazir Code — lam-alef composites added; each file's header says exactly what was done.
The Bitstream-Vera-based fonts (DejaVu, Vazir Code) keep names without "Bitstream" or "Vera", as
that license requires. `tools/build/build-pdf-fonts.py` rebuilds them.

The base64 web fonts in `assets/fonts/embed/` are the same web fonts, unchanged, encoded for the
standalone HTML export.

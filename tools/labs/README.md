# tools/labs/ — Labs

Pages for development and the tests: open them from `file://` in a Kelk checkout.

| File | What it does |
|---|---|
| **pdf-lab.html** | Minimal HTML page that loads PDF.js and PdfImporter for headless (Playwright) testing. Used by the scripts of `tests/pdf-lab/` (`run-import.js`, `dump.js`, the inspection tools) — not a user-facing tool. |
| **bidi-lab.html** | Interactive BiDi playground: paste or type mixed RTL/LTR text and see BidiCore + BidiView direction decisions in real time. A development/debugging tool. |
| **fontprints.html** | The same without a shell: drop `.ttf` files on the page, download the new `fontprints.js`, put it in `lib/pdf-import/`. Works from `file://`; nothing leaves the page. |

# vendor/ — third-party libraries

Kelk loads every library from here, never from a CDN, so it works offline and from `file://`. The version is in each
file's or folder's name; the licences and sources are in [`../THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md).
Files are kept as published, but for the builds `tools/vendor/` makes (PDF.js as classic scripts, the OCR model in
base64), each said in its own README.

# lib/pdf/fonts/ — fonts for PDF output

Each `pdf-font-*.js` adds one family to `window.PdfFonts` (regular, bold, italic, bold italic as base64 TrueType),
loaded on the first PDF export that uses it. Written by `tools/build/build-pdf-fonts.py`.

- Each family's licence is beside it (`*-LICENSE*.txt`).
- **borna-rayaneh/** — B Nazanin, B Mitra, B Titr: (c) Borna Rayaneh, no published license, see
  [`borna-rayaneh/NOTICE.txt`](borna-rayaneh/NOTICE.txt). Kept in their own folder.

# lib/pdf/fonts/ — fonts for PDF output

Each `pdf-font-*.js` adds one family to `window.PdfFonts` (regular, bold, italic, bold italic as base64 TrueType),
loaded on the first PDF export that uses it. Written by `tools/build/build-pdf-fonts.py`. One folder per publisher,
each family's licence beside it:

| Folder | Families | Licence |
|---|---|---|
| **rastikerdar/** | Vazirmatn, Sahel, Vazir Code (Hack variant) | SIL Open Font License 1.1 (Vazirmatn, Sahel); Vazir Code: public domain changes, Hack MIT, Bitstream Vera |
| **dejavu/** | DejaVu Sans, DejaVu Sans Mono | Bitstream Vera and Arev licenses |
| **noto-emoji/** | Noto Emoji (monochrome) | SIL Open Font License 1.1 |
| **borna-rayaneh/** | B Nazanin, B Mitra, B Titr | (c) Borna Rayaneh, no published license, see [`borna-rayaneh/NOTICE.txt`](borna-rayaneh/NOTICE.txt) |

The italics are generated obliques (Modified Versions where the licence asks for it); each file's header says what
was changed. Full credits: [`THIRD-PARTY-NOTICES.md`](../../../THIRD-PARTY-NOTICES.md).

# Kelk — Markdown ⇆ Word (DOCX, DOC), PowerPoint (PPTX), Excel (XLSX, CSV), PDF and HTML — in the browser

**Kelk** (کِلک) converts **Markdown** — full **GitHub Flavored Markdown (GFM)** — into
**Word DOCX**, **Word DOC (MHTML)**, **PowerPoint slides (PPTX)**, **Excel workbooks (XLSX) and CSV**, **PDF** and a
**standalone HTML** page, and converts **Word .docx, PDF, HTML, CSV, Excel .xlsx and rich text back to Markdown**. It runs **100% client-side in your browser**:
no server, no upload, no account, no installation — it even works **offline** from `file://`.

It gets **right-to-left and bidirectional text** right — **Persian (Farsi), Arabic, Hebrew, Urdu,
Kurdish** mixed with English — and works just as well for **every left-to-right language**
(English, French, German, Spanish, Greek, Russian …). Interface in **English, فارسی and العربية**.
Free and open source (MIT).

**▶ [Open Kelk online](https://mohsen-1984.github.io/kelk/)** ·
**⬇ [Download kelk_3.9.1.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.9.1.zip)** ·
[فارسی ↓](#fa) · [العربية ↓](#ar) · Contact: [mhn.com@gmail.com](mailto:mhn.com@gmail.com)

![Kelk — Markdown to DOCX and PDF converter, English interface: the about document opens with its designed cover; App settings → Markdown](docs/screenshots/kelk-en.png)

## What it does

- **Markdown → DOCX** with real Word styles (Heading, Quote, List Paragraph, TOC) — ready to edit.
- **Markdown → PDF** with its own layout engine: Arabic-script shaping, diacritics (harakat),
  embedded fonts, page numbers, a **table of contents with page numbers and links**, bookmarks.
- **Markdown → DOC (MHTML)** for Microsoft Word with a completely free-form header and footer.
- **Markdown → HTML**: one standalone file with fonts, styles and images embedded.
- **Markdown → PowerPoint (PPTX)**: every `##` is a slide, and the preview switches between **Document**
  and **Slides**. Layouts come from the content (cards, steps, stats, timelines horizontal or vertical,
  columns, agenda). Diagrams are PowerPoint shapes (process, cycle, pyramid, hierarchy, matrix, Venn),
  charts are made from tables (Edit Data works), speaker notes come from comments, and Lucide icons and
  callouts are supported. Right-to-left decks are mirrored. Everything stays editable, and a full-screen
  Present mode is included. In Slides the only export is PPTX; a text plainly not in slide format stays a
  document, with a note on why. The convention, and a prompt that teaches it to AI models: [`lib/SLIDES.md`](lib/SLIDES.md).
- **PowerPoint in 3.9.0**: designed tables on slides; a real slide master — the logo and the classification badge in
  the layouts, footer and slide number as placeholders, so Insert → Header & Footer works; the logo kept as SVG, never
  recolored, with a soft plate where it would not stand out; which logo a deck shows (Settings → Slides); each picture
  stored once (a 25-slide deck with a large logo: 15.6 MB in 3.8.0, 0.33 MB now); `subtitle:`; and «Copy» or «Download the PowerPoint prompt».
- **Text from AI chats** (new in 3.9.0): Markdown pasted or opened with its signs escaped (`\#`, `\*\*`, a backslash
  ending each line) or wrapped in one code block is turned back, and a whole deck coming into the document view opens
  in Slides. A report says what was repaired and why the view changed, with «Text as it came» and «Back to the
  document view».
- **Markdown ⇆ Excel (XLSX) and CSV**: the preview's third view, **Excel**, shows each table as a sheet (its name
  from the heading above it, its rows and columns, its first rows), and the exports are **XLSX** and a zip of
  **CSV** files. The workbook comes formatted for Persian and English alike: a right-to-left sheet when any cell is Persian, Arabic or Hebrew,
  fonts and alignment by content, a colored, frozen header row with a filter, stripes, column widths, print setup;
  leading zeros and long numbers stay text. **Excel and CSV → Markdown:** a CSV (UTF-8, or Windows-1256 from Persian Excel), a zip of
  CSVs or an XLSX becomes a heading and a table per sheet, ready to edit or hand to a model. CSV is to Excel what
  Markdown is to Word: a model that cannot make files can still answer in CSV.
- **DOCX / PDF / HTML / pasted rich text → Markdown** — clean input for AI models (fewer tokens, clear structure);
  several files or a .zip at once become one document, in the order you set: a window lists them with the icon of
  their kind, and marks those that cannot be converted.
  PDFs from browsers, Word, LibreOffice, Excel and others come back with their headings, lists, tables
  (ruled or not, across pages, with merged cells), code, quotes and links; in Persian and Arabic with their ZWNJs,
  letters and digits repaired; formulas in Kelk's own PDFs come back as their LaTeX. Designed pages come back too — a
  booklet's badges, drop caps, callouts and cards, a printed mail's head, a report's tables with ruled or grouped
  headers — and a drawing with short labels comes back as one picture, its labels in its description. A PDF is made
  for print: review what comes back, A scanned Persian page (a picture, no text) can be read with OCR — Tesseract, loaded on the first page read: App settings → *Scanned pages*, «Ask» by default, so the import report offers «Read with OCR» with a page range. Such pages are then laid out like any page (new in 3.6): columns and reading order, tables, lists, pictures inside the page, paragraphs running on across pages. Not yet: running heads on real scanned books, a part printed sideways (kept as a picture), numbers with a Persian comma. «Read with OCR» reads only the pages not read before, and a long scan's pictures are still there after the page is closed (new in 3.7); a very large scan is still best read a page range at a time ([how it works, and its limits](lib/PDFIMPORT.md)). When a file names a
  font's letters wrong, Kelk reads them from the font's own shapes if it knows the font (the common Persian fonts:
  Vazirmatn, Sahel, IRANSans, IRANYekan, IranNastaliq and many more). A font it does not know, which the file does
  not name, is read approximately, in TrueType and in CFF fonts (Adobe's, as Acrobat Distiller embeds them): a Persian
  font as a cipher, from its glyphs' outlines and how Persian words are written (on our lab's body text, 100 % of the
  letters right), other fonts from the shapes of their letters (a serif English page read in full); a title and a year
  alone in such a font are read with OCR's help. The report says «recovered, approximate» (Settings →
  *Fonts Kelk does not know*). A font it cannot read is reported, not passed off as text. Text the reader cannot see — off the page, white on white, invisible — comes back in a marked block
  (it may carry hidden instructions for AI tools; Settings → *Hidden text in a PDF*); text left out for no known
  reason is reported, to compare with the PDF. After an import, the
  report lists the file's information: what the file says about itself (title, author, application, fonts …) and,
  marked as a guess, what Kelk reads from it; *Copy report* copies the whole report, this included, as Markdown tables.
- **Clean up a Word document:** import a messy .docx and export DOCX again — direction and alignment set right
  per paragraph, cell and list item, one set of real Word styles, uniform tables, stray formatting gone.
- **Full GFM** ([spec](https://github.github.com/gfm/)): tables with alignment, task lists,
  nested lists, strikethrough, fenced code with syntax highlighting, quotes, links, images, and alerts
  (`> [!NOTE]`, `> [!WARNING]` …) in every output, labelled in the quote's language.
- **Images**: drop or paste a picture into the text (embedded in every output), use a public web
  URL, or add a logo to the header.
- **Bidirectional text done right**: the direction of every paragraph, list item, quote and table
  cell; numbers, brackets, formulas and English words inside RTL text keep their order.
- **LaTeX formulas** (`$…$`, `$$…$$`, `\(…\)`, `\[…\]`) in the preview and all four outputs:
  editable **Word equations** in DOCX and DOC, vectors in PDF, SVG or MathML in HTML — and Word
  equations come back as LaTeX on import. Local MathJax, no network.
- **Designed tables, page breaks and a cover** (new in 3.8.0): a table written in HTML with `style` on itself or its
  cells keeps its own fills, lines, padding, widths and text in the preview, HTML, DOCX, DOC and PDF;
  `<div style="page-break-after:always"></div>` starts a new page; a document that opens with such a table and a page
  break has a cover — in DOCX, DOC and PDF without a header/footer, the page numbers starting after it. Settings → App →
  Markdown, with «Copy the cover prompt» for an AI model ([the convention](lib/DESIGNED.md)).
- **Table styles**: lines (none, under the header, horizontal, vertical, frame, grid) × fill (none,
  colored header, zebra stripes, both), three colors and a total row — the same in every output;
  code blocks and quotes have their own colors.
- Maximize the editor or the preview; *Clear & paste* turns the clipboard into the document; light and dark theme.
- Header and footer (structured, simple or custom HTML), automatic title and edition, one font choice for
  every output (or other fonts for DOCX and PPTX; XLSX has its own, since Excel cannot embed fonts), fonts embedded in DOCX and PPTX, A3–A5/Letter/Legal pages, a monospace code font made for Persian and Arabic.

| Output | Best for | Fonts |
|---|---|---|
| **PDF** | sending, sharing, printing — the easiest | embedded |
| **DOCX** | editing in Word | must be installed on the reader's computer |
| **DOC** (MHTML) | a free-form header/footer; Microsoft Word only | must be installed |
| **HTML** | a standalone page for the web or an archive | embedded |
| **PPTX** | a talk: editable slides, charts and diagrams, speaker notes | must be installed |
| **XLSX** | data in Excel: each table a sheet, formatted | must be installed (Excel cannot embed fonts) |
| **CSV** | data for any tool or model: a zip, one file per sheet | — |

![A PDF made by Kelk: table of contents, mixed Persian and English, tables](docs/screenshots/kelk-pdf.png)

![Kelk's Slides view: the AI-literacy sample with a designed table on a slide, and Settings → Slides with its logo fields](docs/screenshots/kelk-slides-en.png)

![Escaped Markdown pasted from an AI chat: Kelk repairs it, opens it in Slides and says why](docs/screenshots/kelk-incoming-en.png)

![Kelk's Excel view: the Excel sample as sheets, its sheets summary, and Settings → Excel](docs/screenshots/kelk-excel-en.png)

![Slides made by Kelk: timelines, a native chart, diagrams and cards from Markdown](docs/screenshots/kelk-slides-gallery-en.png)

![LaTeX formulas in Kelk: preview of the samples' section 6.5](docs/screenshots/kelk-math-en.png)

![Importing a .zip in Kelk: its files in the order chosen, and those that cannot be converted](docs/screenshots/kelk-import-en.png)

![A scanned PDF in Kelk: the import report offers «Read with OCR» with a page range, and App settings → Scanned pages](docs/screenshots/kelk-ocr-en.png)

## Use it

- **Online:** [mohsen-1984.github.io/kelk](https://mohsen-1984.github.io/kelk/).
- **On your computer:** [download kelk_3.9.1.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.9.1.zip) (about 22 MB),
  unpack it and open `index.html` — offline, for personal use or inside a company network.
- **On your own host:** upload the folder to any static web host.

The about-and-guide document opens on the first visit, in the interface language:
[English](docs/about-kelk-and-samples.en.md) · [فارسی](docs/about-kelk-and-samples.fa.md) ·
[العربية](docs/about-kelk-and-samples.ar.md).

## For developers

`lib/` is a **standalone JavaScript library** with no build step: four builders with one API —
`DocxBuilder` (.docx, on docx.js), `PdfBuilder` (.pdf, on jsPDF), `WordHtmlBuilder` (.doc),
`HtmlBuilder` (.html) and `PptxBuilder` (.pptx slides, on PptxGenJS) — plus `XlsxBuilder` (.xlsx and CSV, on SheetJS),
`SheetImporter` (CSV and .xlsx → Markdown, on PapaParse and SheetJS), `PreviewBuilder` (a live preview in a page element, on
`HtmlBuilder`'s logic and stylesheet), `BidiCore` (every direction decision), `MarkdownImporter`
(.docx/HTML → Markdown) and `PdfImporter` (.pdf → Markdown, on pdf.js). Any font can be prepared for the PDF with `tools/build_pdf_fonts.py`.
Documentation: **[`lib/README.md`](lib/README.md)**; the reasons behind formulas and PDF import:
[`lib/LATEX.md`](lib/LATEX.md), [`lib/PDFIMPORT.md`](lib/PDFIMPORT.md), and the slide convention: [`lib/SLIDES.md`](lib/SLIDES.md).

```js
const pdf = await PdfBuilder.create()
    .registerFonts(window.PdfFonts)
    .configure({ fonts: { bidi: 'Vazirmatn', latin: 'Vazirmatn' }, toc: { levels: 2 } })
    .addFromHtml(marked.parse(markdown))
    .toBlob();
```

```text
index.html     the page            scripts/, styles/   the page's code (window.Kelk)
lib/           the library         assets/             icons and web fonts
vendor/        third-party libraries (pinned versions; THIRD-PARTY-NOTICES.md)
docs/          about + guide + samples (en / fa / ar), screenshots, RELEASING.md (the release checklist)
tests/         builder-suite.html — every test case through the four document builders, in the browser ·
               slides-suite.html — the slides: layouts, notes, warnings, the .pptx read back ·
               pdf-import-suite.html — PDFs you pick, scored offline ·
               pdf-lab/ — 272 PDFs (our generators and real Windows producers), scored, fuzzed and gated (Node + Playwright)
tools/         bidi-lab.html (every direction rule) · build_pdf_fonts.py · build-icons.js · build-samples.js · og-image.html (source of assets/og-image.png)
               · check-*.js (version, interface strings, accessibility, startup size) · build-release.sh (the two zips)
.github/       CI on every push: the PDF lab and its gate, the builders against golden snapshots, .docx checked
               against the OOXML schemas, unit tests, lint, links, accessibility; the release zips, attached to each release
package.json   the dev tools CI installs (npm ci) — the app itself has no build step and no dependencies to install
```

Release downloads: `kelk_3.9.1.zip` is the app (what most people want: the app, its sample documents, this README,
the license and the notices — no tests, tools or other docs); `kelk-with-pdf-lab_3.4.zip` is the whole repository,
`tests/pdf-lab/` (272 PDFs, about 31 MB) included, for working on Kelk and its PDF importer.

## Contact, credits, license

Questions and suggestions: **[mhn.com@gmail.com](mailto:mhn.com@gmail.com)** (e-mail is the best
way; this repository is not watched every day).
Code: **MIT** ([`LICENSE`](LICENSE)); libraries and fonts keep their own licenses
([`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)). OCR: Tesseract (tesseract.js-core) and its Persian model
from tessdata_best, Apache-2.0.
Vazirmatn, Vazir Code and Sahel are the work of the late
[Saber Rastikerdar](https://github.com/rastikerdar) — in his memory.
B Nazanin, B Mitra and B Titr: (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt
([`lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt`](lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt)).

---

<a id="fa"></a>
<div dir="rtl">

## کِلک — مارک‌داون ⇆ Word، PowerPoint، Excel، PDF و HTML، در مرورگر

**کِلک** متن **مارک‌داون** — با پشتیبانی کامل از **GitHub Flavored Markdown (GFM)** — را به
**Word DOCX**، **Word DOC (MHTML)**، **اسلایدهای PowerPoint (PPTX)**، **کارپوشهٔ اکسل (XLSX) و CSV**، **PDF** و یک صفحهٔ
**HTML مستقل** تبدیل می‌کند، و فایل **Word (.docx)، PDF، HTML، CSV، اکسل (.xlsx) و متن کپی‌شده از Word یا وب را به مارک‌داون** برمی‌گرداند. همه‌چیز
**کاملاً در مرورگر شما (client-side)** انجام می‌شود: بدون سرور، بدون بارگذاری فایل، بدون حساب کاربری
و بدون نصب؛ حتی **بدون اینترنت** و مستقیم از `file://` کار می‌کند.

متن **راست‌به‌چپ و دوجهتی (BiDi)** — **فارسی، عربی، عبری، اردو، کردی** در کنار انگلیسی — را درست
می‌چیند و برای **همهٔ زبان‌های چپ‌به‌راست** هم به همان خوبی کار می‌کند. رابط کاربری به فارسی،
English و العربية است. رایگان و متن‌باز (MIT).

**▶ [کِلک برخط](https://mohsen-1984.github.io/kelk/)** ·
**⬇ [دریافت kelk_3.9.1.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.9.1.zip)** ·
تماس: [mhn.com@gmail.com](mailto:mhn.com@gmail.com)

![کِلک — رابط فارسی: سند معرفی با جلد طراحی‌شده‌اش شروع می‌شود؛ تنظیمات برنامه ← مارک‌داون](docs/screenshots/kelk-fa.png)

### قابلیت‌ها

- **مارک‌داون به DOCX** با سبک‌های واقعی Word؛ آمادهٔ ویرایش.
- **مارک‌داون به PDF** با موتور چیدمان خود کِلک: شکل‌دهی حروف، حرکت‌گذاری، قلم‌های درون فایل، شمارهٔ صفحه و **فهرست مطالب با شمارهٔ صفحه و پیوند**.
- **مارک‌داون به DOC (MHTML)** برای Microsoft Word، با سربرگ و پانویس کاملاً آزاد.
- **مارک‌داون به HTML**: یک فایل مستقل با قلم‌ها، سبک‌ها و تصویرهای درون فایل.
- **مارک‌داون به PowerPoint (PPTX)**: هر `##` یک اسلاید است و پیش‌نمایش میان «سند» و «اسلاید» جابه‌جا می‌شود. چیدمان اسلاید از روی محتوا انتخاب می‌شود: کارت، گام‌ها، آمار، گاه‌شمار افقی یا عمودی، چندستونی و فهرست مطالب. نمودار وِن، چرخه، هرم، فرایند، ماتریس و درخت (سلسله‌مراتب) با شکل‌های خود PowerPoint ساخته می‌شوند، و نمودار داده از روی جدول (با Edit Data). یادداشت سخنران از کامنت‌ها می‌آید و نماد Lucide و کادر نکته هم پشتیبانی می‌شود. ارائهٔ راست‌به‌چپ قرینه چیده می‌شود. همه‌چیز قابل ویرایش است و نمایش تمام‌صفحه هم دارد. در نمای اسلاید تنها خروجی PPTX است؛ متنی که پیداست قالب اسلاید ندارد در نمای سند می‌ماند و یادداشتی دلیلش را می‌گوید. قاعدهٔ اسلاید و پرامپت آموزش آن به مدل‌ها: [`lib/SLIDES.md`](lib/SLIDES.md).
- **PowerPoint در 3.9.0**: جدول طراحی‌شده (designed table) روی اسلاید؛ اسلاید مستر (slide master) واقعی — لوگو و نشان طبقه‌بندی در چیدمان‌ها (layouts)، پانویس و شمارهٔ اسلاید به‌صورت placeholder تا Insert ← Header & Footer کار کند؛ لوگو به‌صورت SVG و هرگز بازرنگ‌نشده، با زمینهٔ نرم (plate) هر جا که دیده نشود؛ انتخاب لوگو (تنظیمات ← اسلاید)؛ هر تصویر یک بار در فایل (ارائهٔ 25 اسلایدی با لوگوی بزرگ: 15.6 مگابایت در 3.8.0، اکنون 0.33 مگابایت)؛ `subtitle:`؛ و «کپی» یا «دانلود پرامپت PowerPoint».
- **متن آمده از گفت‌وگوهای هوش مصنوعی** (تازه در 3.9.0): مارک‌داونی که با نشانه‌های گریزخورده (escaped: `\#`، `\*\*`، `\` در پایان هر سطر) یا درون یک بلوک کد چسبانده یا باز شود، به مارک‌داون برمی‌گردد، و ارائهٔ کاملی که به نمای سند بیاید در نمای اسلاید باز می‌شود. گزارشی می‌گوید چه چیزی اصلاح شد و چرا نما عوض شد، با «متن همان‌طور که آمد» و «بازگشت به نمای سند».
- **مارک‌داون ⇆ اکسل (XLSX) و CSV**: نمای سوم پیش‌نمایش، **اکسل**، هر جدول را یک شیت نشان می‌دهد (نامش از عنوان بالای آن، تعداد سطر و ستون، و سطرهای اول) و خروجی‌ها **XLSX** و یک zip از فایل‌های **CSV** است. کارپوشه برای فارسی و انگلیسی قالب‌بندی‌شده می‌آید: شیت راست‌به‌چپ وقتی سلولی فارسی، عربی یا عبری دارد، فونت و چینش بر اساس محتوا، سرستون رنگی و ثابت با فیلتر، سطرهای راه‌راه، پهنای ستون و تنظیمات چاپ؛ صفرهای ابتدایی و عددهای طولانی متن می‌مانند. **اکسل و CSV به مارک‌داون:** یک CSV (UTF-8 یا Windows-1256 اکسل فارسی)، یک zip از CSVها یا یک XLSX، برای هر شیت یک عنوان و یک جدول می‌شود؛ آمادهٔ ویرایش یا دادن به مدل. CSV برای اکسل همان است که مارک‌داون برای Word: مدلی که نمی‌تواند فایل بسازد هم می‌تواند پاسخ را CSV بدهد.
- **DOCX، PDF، HTML و متن کپی‌شده به مارک‌داون**: ورودی تمیز برای مدل‌های هوش مصنوعی؛ توکن کمتر و ساختار روشن‌تر؛ چند فایل یا یک zip با هم یک سند می‌شوند، به ترتیبی که خودتان تعیین می‌کنید: پنجره‌ای فایل‌ها را با نماد نوعشان فهرست می‌کند و فایل‌های غیرقابل تبدیل را جدا نشان می‌دهد. فایل PDF ساخته‌شده با مرورگر، Word، LibreOffice، Excel و برنامه‌های دیگر با عنوان‌ها، فهرست‌ها، جدول‌ها (با خط یا بی‌خط، حتی در چند صفحه، با خانه‌های ادغام‌شده)، کد، نقل‌قول و پیوندهایش برمی‌گردد؛ در فارسی و عربی با نیم‌فاصله‌ها، حروف و رقم‌های اصلاح‌شده؛ فرمول‌های PDFهای خود کِلک با همان LaTeX. صفحه‌های طراحی‌شده (designed pages) هم برمی‌گردند — نشان شماره‌ها (badge)، حرف بزرگ آغاز بند (drop cap)، کادرهای نکته (callout) و کارت‌های یک کتابچه، سربرگ چاپی یک ایمیل، جدول‌های گزارش با سرستون خط‌دار یا گروه‌بندی‌شده (column group) — و نقشه‌ای با برچسب‌های کوتاه یک تصویر می‌شود و برچسب‌هایش در توضیح تصویر (alt text) می‌آیند. PDF برای چاپ ساخته شده: نتیجه را بازبینی کنید؛ صفحهٔ اسکن‌شدهٔ فارسی (تصویری بی‌متن) را تشخیص نویسه (OCR) می‌خواند — Tesseract، که با نخستین صفحه‌ای که خوانده شود بارگذاری می‌شود: تنظیمات برنامه ← «صفحه‌های اسکن‌شده»؛ پیش‌فرض «بپرس» است و گزارش ورود، «خواندن با تشخیص نویسه (OCR)» را با بازهٔ صفحه‌ها پیشنهاد می‌کند. این صفحه‌ها سپس مانند هر صفحهٔ دیگری چیده می‌شوند (تازه در 3.6): ستون‌ها و ترتیب خواندن (reading order)، جدول‌ها، فهرست‌ها، تصویرهای درون صفحه و بندهایی که در صفحهٔ بعد ادامه می‌یابند. هنوز نه: سرصفحه و پاصفحه (running heads) در کتاب‌های اسکن‌شدهٔ واقعی، بخشی که چرخیده چاپ شده (به‌صورت تصویر می‌ماند)، و عددهای با ویرگول فارسی. «خواندن با تشخیص نویسه (OCR)» فقط صفحه‌هایی را می‌خواند که پیش‌تر خوانده نشده‌اند، و تصویرهای یک اسکن بلند پس از بستن صفحه هم می‌مانند (تازه در 3.7)؛ فایل اسکن‌شدهٔ خیلی بزرگ را همچنان بهتر است بازه‌به‌بازه بخوانید ([چگونگی کار و محدودیت‌ها](lib/PDFIMPORT.md)). اگر فایل حروف قلمی را نادرست نام‌گذاری کرده باشد و کِلک آن قلم را بشناسد (قلم‌های رایج فارسی: وزیرمتن، ساحل، ایران‌سنس، ایران‌یکان، ایران‌نستعلیق و بسیاری دیگر)، حروف را از روی شکل خود قلم (font shape) می‌خواند. قلمی را که کِلک نمی‌شناسد و فایل نام حروفش را نمی‌دهد، به‌تقریب می‌خواند، در قلم‌های TrueType و CFF (قلم‌های Adobe، آن‌گونه که Acrobat Distiller جاسازی می‌کند): قلم فارسی را مانند یک رمز (cipher)، از روی طرح گلیف‌ها (glyph outlines) و شیوهٔ نوشتن واژه‌های فارسی — روی متن اصلی فایل‌های آزمایشگاه خودمان 100 درصد حروف درست — و قلم‌های دیگر را از روی شکل حروفشان (یک صفحهٔ انگلیسی سریف‌دار (serif) به‌طور کامل)؛ عنوان و سالی که تنها در چنین قلمی آمده باشند با کمک تشخیص نویسه (OCR) خوانده می‌شوند. گزارش می‌گوید «بازیابی تقریبی» (تنظیمات ← «قلم‌هایی که کلک نمی‌شناسد»)؛ قلمی که خوانا نیست در گزارش اعلام می‌شود و به‌جای متن جا زده نمی‌شود. متنی که خواننده نمی‌بیند (متن پنهان، hidden text) — بیرون از صفحه، سفید روی سفید یا نامرئی — در بلوکی نشانه‌گذاری‌شده برمی‌گردد، چون ممکن است دستور پنهانی برای ابزارهای هوش مصنوعی باشد (تنظیمات ← «متن پنهان در PDF»)؛ متنی که به دلیلی نامشخص جا بیفتد هم در گزارش اعلام می‌شود تا آن را با PDF مقایسه کنید. پس از ورود، گزارش ورود اطلاعات فایل را هم نشان می‌دهد: آنچه خود فایل دربارهٔ خودش می‌گوید (عنوان، نویسنده، برنامهٔ سازنده، فونت‌ها …) و جدا از آن، با برچسب «حدس»، برداشت کِلک؛ «کپی گزارش» کل گزارش را، همراه این اطلاعات، به‌صورت مارک‌داون با جدول کپی می‌کند.
- **یکدست‌سازی و پاک‌سازی سند Word:** فایل docx به‌هم‌ریخته را وارد کنید و دوباره DOCX بگیرید: جهت و تراز هر پاراگراف، سلول و آیتم فهرست درست، یک مجموعه سبک واقعی Word، جدول‌های هم‌شکل و بدون قالب‌بندی‌های پراکنده.
- **پشتیبانی کامل از GFM** ([مشخصات](https://github.github.com/gfm/)): جدول با ترازبندی، فهرست کارها، فهرست تودرتو، خط‌خوردگی، بلوک کد با رنگ‌آمیزی، نقل‌قول، پیوند و تصویر، و هشدارها (alerts: `> [!NOTE]`، `> [!WARNING]` …) در همهٔ خروجی‌ها، با عنوانی به زبان همان نقل‌قول.
- **تصویر:** کشیدن یا چسباندن تصویر در متن (در همهٔ خروجی‌ها جاسازی می‌شود)، نشانی عمومی وب، یا لوگو در سربرگ.
- **دوجهتی درست:** جهت هر پاراگراف، آیتم فهرست، نقل‌قول و سلول جدول؛ عددها، پرانتزها، فرمول‌ها و واژه‌های انگلیسی ترتیبشان را حفظ می‌کنند.
- **فرمول‌های LaTeX** (`$…$`، `$$…$$`، `\(…\)` و `\[…\]`) در پیش‌نمایش و هر چهار خروجی: **معادلهٔ قابل ویرایش Word** در DOCX و DOC، برداری (vector) در PDF، و SVG یا MathML در HTML؛ معادله‌های Word هنگام ورود به LaTeX برمی‌گردند. MathJax محلی، بدون اینترنت.
- **جدول طراحی‌شده (designed table)، شکست صفحه (page break) و جلد (cover)** (تازه در 3.8.0): جدولی که به HTML و با `style` روی خودش یا خانه‌هایش نوشته شود، رنگ زمینه، خط‌ها، فاصلهٔ درونی، پهنا و متن خودش را در پیش‌نمایش، HTML، DOCX، DOC و PDF نگه می‌دارد؛ `<div style="page-break-after:always"></div>` صفحهٔ تازه‌ای آغاز می‌کند؛ سندی که با چنین جدولی و یک شکست صفحه شروع شود جلد دارد — در DOCX، DOC و PDF بی‌سربرگ و پانویس، با شمارهٔ صفحه از پس از جلد. تنظیمات برنامه ← مارک‌داون، با «کپی پرامپت جلد» برای مدل هوش مصنوعی ([قرارداد](lib/DESIGNED.md)).
- **سبک جدول (Table style):** خطوط (بدون خط، زیر عنوان، افقی، عمودی، قاب، شبکه‌ای) × پس‌زمینه (بدون رنگ، عنوان رنگی، راه‌راه یا هر دو)، سه رنگ و سطر جمع؛ در همهٔ خروجی‌ها یکسان. بلوک کد و نقل‌قول هم رنگ‌های خودشان را دارند.
- بزرگ‌کردن ویرایشگر یا پیش‌نمایش؛ «پاک کردن و چسباندن» (Clear & paste) محتوای کلیپ‌بورد را سند می‌کند؛ پوستهٔ روشن و تیره.
- سربرگ و پانویس (ساختاریافته، ساده یا HTML دلخواه)، عنوان و نسخهٔ خودکار، یک انتخاب فونت برای همهٔ خروجی‌ها (یا فونت دیگری برای DOCX و PPTX؛ XLSX فونت‌های خودش را دارد، چون اکسل فونت را درون فایل نمی‌گذارد)، فونت‌های جاسازی‌شده در DOCX و PPTX، صفحه‌های A3 تا A5، Letter و Legal، و قلم کد هم‌عرض (monospace) که برای فارسی و عربی ساخته شده.

| خروجی | مناسب برای | قلم‌ها |
|---|---|---|
| **PDF** | ارسال، اشتراک و چاپ؛ ساده‌ترین | درون فایل |
| **DOCX** | ویرایش در Word | باید روی رایانهٔ خواننده نصب باشد |
| **DOC** (MHTML) | سربرگ و پانویس آزاد؛ فقط Microsoft Word | باید نصب باشد |
| **HTML** | صفحهٔ مستقل برای وب یا بایگانی | درون فایل |
| **PPTX** | ارائه: اسلاید، نمودار و دیاگرام قابل ویرایش، یادداشت سخنران | باید نصب باشد |
| **XLSX** | داده در اکسل: هر جدول یک شیت، قالب‌بندی‌شده | باید نصب باشد (اکسل فونت را درون فایل نمی‌گذارد) |
| **CSV** | داده برای هر ابزار و مدل: یک zip، یک فایل برای هر شیت | — |

![نمای اسلاید کِلک: نمونهٔ «سواد هوش مصنوعی» با جدول طراحی‌شده روی اسلاید، و تنظیمات اسلاید با گزینه‌های لوگو](docs/screenshots/kelk-slides-fa.png)

![مارک‌داون گریزخورده از یک گفت‌وگوی هوش مصنوعی: کِلک آن را اصلاح می‌کند، در نمای اسلاید باز می‌کند و دلیلش را می‌گوید](docs/screenshots/kelk-incoming-fa.png)

![نمای اکسل کِلک: نمونهٔ اکسل به‌صورت شیت، خلاصهٔ شیت‌ها و تنظیمات اکسل](docs/screenshots/kelk-excel-fa.png)

![فرمول‌های LaTeX در کِلک: پیش‌نمایش بخش 6.5 نمونه‌ها](docs/screenshots/kelk-math-fa.png)

![ورود یک فایل zip در کِلک: ترتیب فایل‌ها و فایل‌های غیرقابل تبدیل](docs/screenshots/kelk-import-fa.png)

![یک PDF اسکن‌شده در کِلک: گزارش ورود «خواندن با تشخیص نویسه (OCR)» را با بازهٔ صفحه‌ها پیشنهاد می‌کند، و تنظیمات برنامه ← صفحه‌های اسکن‌شده](docs/screenshots/kelk-ocr-fa.png)

### استفاده

- **برخط:** [mohsen-1984.github.io/kelk](https://mohsen-1984.github.io/kelk/)
- **روی رایانه:** [kelk_3.9.1.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.9.1.zip) (حدود 22 مگابایت) را دریافت کنید، باز کنید و `index.html` را باز کنید؛ بدون اینترنت، برای استفادهٔ شخصی یا در شبکهٔ داخلی شرکت.
- **روی میزبان خودتان:** پوشه را روی هر میزبان وب ایستا بارگذاری کنید.

سند معرفی و راهنما در نخستین بازدید به زبان رابط کاربری باز می‌شود:
[فارسی](docs/about-kelk-and-samples.fa.md) · [English](docs/about-kelk-and-samples.en.md) ·
[العربية](docs/about-kelk-and-samples.ar.md).
پوشهٔ `lib/` یک کتابخانهٔ مستقل جاوااسکریپت است؛ مستندات آن به انگلیسی: [`lib/README.md`](lib/README.md).

### تماس، قدردانی و مجوز

پرسش و پیشنهاد: **[mhn.com@gmail.com](mailto:mhn.com@gmail.com)** (بهترین راه ارتباط ایمیل است).
کد با **مجوز MIT** منتشر شده؛ کتابخانه‌ها و قلم‌ها مجوز خودشان را دارند (`THIRD-PARTY-NOTICES.md`). تشخیص نویسه (OCR): Tesseract (tesseract.js-core) و مدل فارسی آن از tessdata_best، با مجوز Apache-2.0.
Vazirmatn، Vazir Code و Sahel کار زنده‌یاد [صابر راستی‌کردار](https://github.com/rastikerdar) است؛ یادش گرامی.
بی‌نازنین، بی‌میترا و بی‌تیتر: (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt
([`lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt`](lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt)).

</div>

---

<a id="ar"></a>
<div dir="rtl">

## كِلك — ماركداون ⇆ Word وPowerPoint وExcel وPDF وHTML، في المتصفح

يحوّل **كِلك** نص **ماركداون** — مع دعم كامل لـ **GitHub Flavored Markdown (GFM)** — إلى
**Word DOCX** و**Word DOC (MHTML)** و**شرائح PowerPoint (PPTX)** و**مصنفات Excel (XLSX) وCSV** و**PDF** وصفحة **HTML مستقلة**،
ويعيد **ملفات Word (.docx) وPDF وHTML وCSV وExcel (.xlsx) والنص المنسوخ من Word أو الويب إلى ماركداون**. يعمل كل شيء **بالكامل في متصفحك
(client-side)**: بلا خادم، ولا رفع ملفات، ولا حساب، ولا تثبيت؛ ويعمل حتى **دون إنترنت** من `file://`.

يعالج **النصوص من اليمين إلى اليسار وثنائية الاتجاه (BiDi)** — **العربية والفارسية والعبرية
والأردية والكردية** مع الإنجليزية — ويعمل بالجودة نفسها **لكل لغات الكتابة من اليسار إلى اليمين**.
الواجهة بالعربية والفارسية والإنجليزية. مجاني ومفتوح المصدر (MIT).

**▶ [كِلك على الإنترنت](https://mohsen-1984.github.io/kelk/)** ·
**⬇ [تنزيل kelk_3.9.1.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.9.1.zip)** ·
للتواصل: [mhn.com@gmail.com](mailto:mhn.com@gmail.com)

![كِلك — الواجهة العربية: يبدأ مستند التعريف بغلافه المصمَّم؛ إعدادات التطبيق ← ماركداون](docs/screenshots/kelk-ar.png)

### القدرات

- **ماركداون إلى DOCX** بأنماط Word حقيقية، جاهز للتحرير.
- **ماركداون إلى PDF** بمحرّك تخطيط خاص: تشكيل الحروف العربية، والحركات، والخطوط المضمَّنة، وأرقام الصفحات، و**جدول محتويات بأرقام الصفحات والروابط**.
- **ماركداون إلى DOC (MHTML)** لبرنامج Microsoft Word، برأس وتذييل حرّين تمامًا.
- **ماركداون إلى HTML**: ملف واحد مستقل بخطوطه وأنماطه وصوره.
- **ماركداون إلى PowerPoint (PPTX)**: كل `##` شريحة، وتنتقل المعاينة بين «مستند» و«شرائح». يُختار تخطيط الشريحة بحسب محتواها: بطاقات، وخطوات، وإحصاءات، وخط زمني أفقي أو عمودي، وأعمدة، وجدول محتويات. تُرسم المخططات بأشكال PowerPoint نفسها: عملية، ودورة، وهرم، وتسلسل هرمي، ومصفوفة، وفِن. وتُصنع مخططات البيانات من الجداول (مع Edit Data)، وتأتي ملاحظات المتحدث من التعليقات، وتُدعم أيقونات Lucide ومربعات الملاحظة. تُعكس شرائح العروض من اليمين إلى اليسار. كل شيء قابل للتحرير، ويتوفر عرض بملء الشاشة. في عرض الشرائح التصدير الوحيد هو PPTX؛ والنص الذي ليس بتنسيق الشرائح بوضوح يبقى مستندًا، مع ملاحظة تبيّن السبب. القاعدة وموجّه يعلّمها لنماذج الذكاء الاصطناعي: [`lib/SLIDES.md`](lib/SLIDES.md).
- **PowerPoint في 3.9.0**: جداول مصمَّمة (designed tables) على الشرائح؛ وشريحة رئيسية (slide master) حقيقية — الشعار وشارة التصنيف في التخطيطات (layouts)، والتذييل ورقم الشريحة عناصرَ نائبة (placeholders) فيعمل Insert ← Header & Footer؛ والشعار يبقى SVG ولا يُعاد تلوينه، مع خلفية ناعمة (plate) حيث لا يظهر بوضوح؛ واختيار الشعار (الإعدادات ← الشرائح)؛ وكل صورة مرة واحدة في الملف (عرض من 25 شريحة بشعار كبير: 15.6 ميغابايت في 3.8.0، و0.33 ميغابايت الآن)؛ و`subtitle:`؛ و«نسخ» أو «تنزيل موجّه PowerPoint».
- **نص من محادثات الذكاء الاصطناعي** (جديد في 3.9.0): يعود إلى ماركداون ما يُلصق أو يُفتح بعلامات مُهرَّبة (escaped: `\#` و`\*\*` و`\` في آخر كل سطر) أو داخل كتلة شيفرة واحدة، ويُفتح العرض التقديمي الكامل الوارد إلى عرض المستند في عرض الشرائح. ويقول تقرير ما الذي أُصلح ولماذا تغيّر العرض، مع «النص كما جاء» و«العودة إلى عرض المستند».
- **ماركداون ⇆ Excel (XLSX) وCSV**: العرض الثالث في المعاينة، **Excel**، يعرض كل جدول ورقةً (اسمها من العنوان فوقه، وعدد صفوفها وأعمدتها، وصفوفها الأولى)، والتصدير **XLSX** وملف zip من ملفات **CSV**. ويأتي المصنف منسَّقًا للعربية والإنجليزية معًا: ورقة من اليمين إلى اليسار حين تحوي خليةً عربية أو فارسية أو عبرية، وخطوط ومحاذاة بحسب المحتوى، وصف عناوين ملوّن مثبّت مع عامل تصفية، وصفوف مخططة، وعرض أعمدة، وإعدادات طباعة؛ وتبقى الأصفار في البداية والأعداد الطويلة نصًّا. **من Excel وCSV إلى ماركداون:** ملف CSV (UTF-8 أو Windows-1256 من Excel العربي والفارسي) أو zip من ملفات CSV أو ملف XLSX يصبح عنوانًا وجدولًا لكل ورقة، جاهزًا للتحرير أو لإعطائه نموذجًا. ملف CSV بالنسبة إلى Excel كالماركداون بالنسبة إلى Word: النموذج الذي لا يصنع ملفات يستطيع أن يجيب بـ CSV.
- **DOCX وPDF وHTML والنص الملصوق إلى ماركداون**: مدخلات نظيفة لنماذج الذكاء الاصطناعي؛ رموز أقل وبنية أوضح؛ وتصبح عدة ملفات أو ملف zip مستندًا واحدًا بالترتيب الذي تحدده: تعرض نافذة الملفات برمز نوعها، وتميّز الملفات التي لا يمكن تحويلها. يعود ملف PDF المصنوع بالمتصفح أو Word أو LibreOffice أو Excel وغيرها بعناوينه وقوائمه وجداوله (بخطوط أو دونها، وعبر الصفحات، مع الخلايا المدمجة) وشيفرته واقتباساته وروابطه؛ وبالعربية والفارسية مع إصلاح فواصل ZWNJ والحروف والأرقام؛ وتعود صيغ ملفات PDF التي صنعها كِلك بنص LaTeX نفسه. وتعود الصفحات المصمَّمة (designed pages) أيضًا — شارات الأرقام (badges) والحرف الاستهلالي الكبير (drop cap) ومربعات الملاحظات (callouts) والبطاقات في كتيّب، وترويسة رسالة بريد مطبوعة، وجداول التقارير ذات الرؤوس المسطّرة أو المجمّعة (column groups) — ويصبح الرسم ذو التسميات القصيرة صورة واحدة تأتي تسمياته في وصفها (alt text). صُنع PDF للطباعة: راجع النتيجة، والصفحة الفارسية الممسوحة ضوئيًا (صورة بلا نص) يقرؤها التعرّف الضوئي على الحروف (OCR) — Tesseract، يُحمَّل مع أول صفحة تُقرأ: إعدادات التطبيق ← «الصفحات الممسوحة ضوئيًا»؛ والافتراضي «اسأل»، فيقترح تقرير الاستيراد «القراءة بالتعرّف الضوئي (OCR)» مع نطاق صفحات. ثم تُرتَّب هذه الصفحات كأي صفحة أخرى (جديد في 3.6): الأعمدة وترتيب القراءة (reading order)، والجداول، والقوائم، والصور داخل الصفحة، والفقرات الممتدة إلى الصفحة التالية. ولم يُعالَج بعدُ: رؤوس الصفحات وتذييلاتها (running heads) في الكتب الممسوحة الحقيقية، والجزء المطبوع بالعرض (يبقى صورة)، والأعداد ذات الفاصلة الفارسية. ولا يقرأ «القراءة بالتعرّف الضوئي (OCR)» إلا الصفحات التي لم تُقرأ من قبل، وتبقى صور المسح الطويل بعد إغلاق الصفحة (جديد في 3.7)؛ ويظل من الأفضل قراءة الملف الممسوح الكبير جدًا نطاقًا بعد نطاق ([كيف يعمل وحدوده](lib/PDFIMPORT.md)). وإذا سمّى الملف حروف خطٍّ تسميةً خاطئة وكان كِلك يعرف ذلك الخط (الخطوط الفارسية الشائعة: Vazirmatn وSahel وIRANSans وIRANYekan وIranNastaliq وغيرها كثير)، قرأ الحروف من أشكال الخط نفسه. والخط الذي لا يعرفه كِلك ولا يسمّي الملف حروفه يُقرأ تقريبيًا، في خطوط TrueType وCFF (خطوط Adobe كما يضمّنها Acrobat Distiller): الخط الفارسي كأنه شيفرة (cipher)، من خطوط رسم حروفه (glyph outlines) وطريقة كتابة الكلمات الفارسية — 100 بالمئة من الحروف صحيحة في متن ملفات مختبرنا — والخطوط الأخرى من أشكال حروفها (صفحة إنجليزية بخط ذي زوائد (serif) كاملةً)؛ ويُقرأ العنوان والسنة وحدهما في مثل هذا الخط بمساعدة التعرّف الضوئي على الحروف (OCR). ويقول التقرير «استعادة تقريبية» (الإعدادات ← «خطوط لا يعرفها كلك»)؛ والخط الذي لا يمكن قراءته يُذكر في التقرير ولا يُمرَّر على أنه نص. والنص الذي لا يراه القارئ (نص مخفي) — خارج الصفحة، أو أبيض على أبيض، أو غير مرئي — يعود في كتلة مُعلَّمة، لأنه قد يحمل تعليمات مخفية لأدوات الذكاء الاصطناعي (الإعدادات ← «النص المخفي في PDF»)؛ ويُذكر في التقرير أيضًا النص الذي يسقط لسبب غير معروف، لتقارنه بملف PDF. وبعد الاستيراد يعرض التقرير معلومات الملف: ما يقوله الملف عن نفسه (العنوان، والمؤلف، والبرنامج المنتج، والخطوط …)، وعلى حدة، بوسم «تخمين»، ما يستنتجه كِلك؛ و«نسخ التقرير» ينسخ التقرير كله، ومعه هذه المعلومات، ماركداون بجداول.
- **توحيد مستند Word وتنظيفه:** استورد ملف docx مبعثرًا وصدّره DOCX من جديد: اتجاه كل فقرة وخلية وعنصر قائمة ومحاذاته صحيحان، ومجموعة واحدة من أنماط Word الحقيقية، وجداول متشابهة، بلا تنسيقات متفرقة.
- **دعم كامل لـ GFM** ([المواصفات](https://github.github.com/gfm/)): جداول بمحاذاة، وقوائم مهام، وقوائم متداخلة، وشطب، وكتل شيفرة ملوّنة، واقتباسات، وروابط، وصور، وتنبيهات (alerts: `> [!NOTE]` و`> [!WARNING]` …) في كل المخرجات، بعنوان بلغة الاقتباس نفسه.
- **الصور:** سحب الصورة أو لصقها في النص (تُضمَّن في كل الصيغ)، أو عنوان ويب عام، أو شعار في الرأس.
- **ثنائية اتجاه صحيحة:** اتجاه كل فقرة وعنصر قائمة واقتباس وخلية جدول؛ وتحافظ الأرقام والأقواس والمعادلات والكلمات الإنجليزية على ترتيبها.
- **صيغ LaTeX** (`$…$` و`$$…$$` و`\(…\)` و`\[…\]`) في المعاينة والمخرجات الأربعة: **معادلات Word قابلة للتحرير** في DOCX وDOC، ومتجهات (vector) في PDF، وSVG أو MathML في HTML؛ وتعود معادلات Word إلى LaTeX عند الاستيراد. MathJax محلي، بلا إنترنت.
- **الجداول المصمَّمة وفواصل الصفحات والغلاف** (جديد في 3.8.0): الجدول المكتوب بـHTML مع `style` عليه أو على خلاياه يحتفظ بألوانه وخطوطه وحشوته وعرضه ونصه في المعاينة وHTML وDOCX وDOC وPDF؛ و`<div style="page-break-after:always"></div>` يبدأ صفحة جديدة؛ والمستند الذي يبدأ بمثل هذا الجدول وفاصل صفحة له غلاف — في DOCX وDOC وPDF بلا رأس ولا تذييل، وترقيم الصفحات من بعده. إعدادات التطبيق ← ماركداون، مع «نسخ موجّه الغلاف» لنموذج ذكاء اصطناعي ([الاتفاقية](lib/DESIGNED.md)).
- **نمط الجدول (Table style):** الخطوط (بلا خطوط، تحت الرأس، أفقية، عمودية، إطار، شبكي) × التعبئة (بلا تعبئة، رأس ملوَّن، تخطيط أو كلاهما)، وثلاثة ألوان، وصف مجموع؛ واحد في كل المخرجات. ولكتل الشيفرة والاقتباسات ألوانها أيضًا.
- تكبير المحرّر أو المعاينة؛ و«مسح ولصق» يجعل محتوى الحافظة هو المستند؛ ومظهر فاتح وداكن.
- رأس وتذييل (منظَّم، أو بسيط، أو HTML حرّ)، وعنوان وإصدار تلقائيان، واختيار خط واحد لكل المخرجات (أو خطوط أخرى لـ DOCX وPPTX؛ ولـ XLSX خطوطه الخاصة، لأن Excel لا يستطيع تضمين الخطوط)، وخطوط مضمَّنة في DOCX وPPTX، وصفحات من A3 إلى A5 وLetter وLegal، وخط شيفرة ثابت العرض (monospace) مصمَّم للعربية والفارسية.
- **الخطوط:** Vazirmatn، الخط الافتراضي، يدعم العربية؛ ويمكن تجهيز خطوط عربية مثل Cairo وAmiri وNoto Naskh Arabic لملفات PDF.

| الصيغة | الأنسب لـ | الخطوط |
|---|---|---|
| **PDF** | الإرسال والمشاركة والطباعة؛ الأسهل | مضمَّنة |
| **DOCX** | التحرير في Word | يجب أن تكون مثبّتة على حاسوب القارئ |
| **DOC** (MHTML) | رأس وتذييل حرّان؛ Microsoft Word فقط | يجب أن تكون مثبّتة |
| **HTML** | صفحة مستقلة للويب أو الأرشيف | مضمَّنة |
| **PPTX** | عرض تقديمي: شرائح ومخططات قابلة للتحرير، وملاحظات المتحدث | يجب أن تكون مثبّتة |
| **XLSX** | بيانات في Excel: كل جدول ورقة، منسَّقة | يجب أن تكون مثبّتة (لا يستطيع Excel تضمين الخطوط) |
| **CSV** | بيانات لأي أداة أو نموذج: ملف zip، ملف لكل ورقة | — |

![عرض الشرائح في كِلك: نموذج «محو الأمية في الذكاء الاصطناعي» مع جدول مصمَّم على شريحة، وإعدادات الشرائح مع خيارات الشعار](docs/screenshots/kelk-slides-ar.png)

![ماركداون مُهرَّب من محادثة ذكاء اصطناعي: يصلحه كِلك ويفتحه في عرض الشرائح ويبيّن السبب](docs/screenshots/kelk-incoming-ar.png)

![عرض Excel في كِلك: نموذج Excel أوراقًا، وملخص الأوراق، وإعدادات Excel](docs/screenshots/kelk-excel-ar.png)

![صيغ LaTeX في كِلك: معاينة القسم 6.5 من النماذج](docs/screenshots/kelk-math-ar.png)

![استيراد ملف zip في كِلك: ترتيب الملفات والملفات التي لا يمكن تحويلها](docs/screenshots/kelk-import-ar.png)

![ملف PDF ممسوح ضوئيًا في كِلك: يقترح تقرير الاستيراد «القراءة بالتعرّف الضوئي (OCR)» مع نطاق صفحات، وإعدادات التطبيق ← الصفحات الممسوحة ضوئيًا](docs/screenshots/kelk-ocr-ar.png)

### الاستخدام

- **على الإنترنت:** [mohsen-1984.github.io/kelk](https://mohsen-1984.github.io/kelk/)
- **على حاسوبك:** نزّل [kelk_3.9.1.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.9.1.zip) (نحو 22 ميغابايت) وافتحه ثم افتح `index.html`؛ يعمل دون إنترنت، للاستخدام الشخصي أو داخل شبكة المؤسسة.
- **على استضافتك:** ارفع المجلد إلى أي استضافة ويب ثابتة.

يُفتح مستند التعريف والدليل في الزيارة الأولى بلغة الواجهة:
[العربية](docs/about-kelk-and-samples.ar.md) · [English](docs/about-kelk-and-samples.en.md) ·
[فارسی](docs/about-kelk-and-samples.fa.md).
المجلد `lib/` مكتبة JavaScript مستقلة؛ توثيقها بالإنجليزية: [`lib/README.md`](lib/README.md).

### التواصل والشكر والترخيص

للأسئلة والاقتراحات: **[mhn.com@gmail.com](mailto:mhn.com@gmail.com)** (البريد الإلكتروني أفضل وسيلة للتواصل).
الشيفرة بترخيص **MIT**؛ وللمكتبات والخطوط تراخيصها الخاصة (`THIRD-PARTY-NOTICES.md`). التعرّف الضوئي على الحروف (OCR): Tesseract (tesseract.js-core) ونموذجه الفارسي من tessdata_best، بترخيص Apache-2.0.
Vazirmatn وVazir Code وSahel من عمل الراحل [صابر راستي كردار](https://github.com/rastikerdar)، رحمه الله.
B Nazanin وB Mitra وB Titr: (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt
([`lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt`](lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt)).

</div>

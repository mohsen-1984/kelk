<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Kelk's logo: a reed-pen nib">

<h1>Kelk · کِلک</h1>

<p><strong>Markdown ⇆ Word · PDF · HTML · Excel/CSV, and Markdown → PowerPoint</strong><br>
Right-to-left first, entirely in your browser: no server, no upload, no account, no installation.</p>

<p>
<a href="https://github.com/mohsen-1984/kelk/releases/latest"><img src="https://img.shields.io/github/v/release/mohsen-1984/kelk?color=1F6F5C&amp;label=release" alt="Latest release"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1F6F5C" alt="License: MIT"></a>
<a href="https://github.com/mohsen-1984/kelk/actions/workflows/builders.yml"><img src="https://github.com/mohsen-1984/kelk/actions/workflows/builders.yml/badge.svg?branch=main" alt="Builders check"></a>
<img src="https://img.shields.io/badge/runs-offline-C07030" alt="Runs offline">
</p>

<p>
<a href="https://mohsen-1984.github.io/kelk/"><strong>▶ Open Kelk</strong></a> &nbsp;·&nbsp;
<a href="https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.12.0.zip"><strong>⬇ Download kelk_3.12.0.zip</strong></a> &nbsp;·&nbsp;
<a href="lib/README.md">Library docs</a> &nbsp;·&nbsp;
<a href="CHANGELOG.md">Changelog</a>
</p>

<p><a href="#en">English</a> &nbsp;|&nbsp; <a href="#fa">فارسی</a> &nbsp;|&nbsp; <a href="#ar">العربية</a></p>

<img src="docs/screenshots/kelk-en.png" width="900" alt="Kelk: the Markdown editor, the live preview with a designed cover, and the settings">

</div>

<a id="en"></a>

## What Kelk does

Kelk turns Markdown — the language AI models answer in — into finished files, and turns files back into clean Markdown.
Everything runs on your own computer, even offline from `file://`. Persian, Arabic, Hebrew, Urdu and Kurdish mixed with
English come out in the right order, and left-to-right languages work just as well.

| From Markdown to | You get |
|---|---|
| **DOCX** | real Word styles, editable equations, a table of contents; fonts embedded |
| **PDF** | shaped Arabic script, embedded fonts, bookmarks, a linked table of contents |
| **PPTX** | editable slides: SmartArt diagrams, native charts, speaker notes, right-to-left layouts |
| **XLSX, CSV** | a formatted sheet for each table; leading zeros and long numbers kept |
| **HTML, DOC** | one standalone page; a Word file with a free-form header and footer |

**Back to Markdown:** Word, PDF, HTML, Excel, CSV and pasted rich text; several files or a .zip become one document.

## Highlights

- **Slides from text.** Every `##` is a slide, and the layout follows the content. **New in 3.10.0:** timelines, steps,
  processes, cycles, pyramids and organization charts are PowerPoint's own SmartArt. A
  [prompt for AI models](lib/docs/SLIDES.md) is one click away in Settings.
- **PDF to Markdown, built for Persian and Arabic.** Rich text extraction: headings, lists, tables, code and links come back; wrong letters and
  digits are repaired. A report says what was recovered only approximately, and what could not be read. **New in 3.12.0:**
  fonts read by their glyph names and by the glyph layout a file's fonts share; brackets, ZWNJs and spaces right in Word,
  InDesign and OpenOffice files; one verdict per font in the report, and characters no reading names counted there.
- **OCR for scanned Persian pages**, in the browser, only when you ask for it.
- **Formulas.** LaTeX becomes editable equations in Word and PowerPoint, vectors in PDF, SVG or MathML in HTML.
- **Full GitHub Flavored Markdown**, with alerts, highlighted code, [designed tables and covers](lib/docs/DESIGNED.md).
- **Clean up a Word file:** import a messy .docx, export it again with one set of styles and the right directions.
- **Your look:** fonts, table styles, colors, logo, header and footer, page size, light and dark theme.

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-slides-en.png" alt="Kelk's Slides view: a timeline from Markdown, and Settings → Slides"><br><sub>Slides, and their settings</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-excel-en.png" alt="Kelk's Excel view: each table a sheet"><br><sub>Each table, an Excel sheet</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-import-en.png" alt="Importing a .zip: the order of its files"><br><sub>Several files, one document</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-ocr-en.png" alt="A scanned PDF: the import report offers «Read with OCR»"><br><sub>A scanned PDF, ready for OCR</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-math-en.png" alt="LaTeX formulas in the preview"><br><sub>LaTeX formulas</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-incoming-en.png" alt="Escaped Markdown from an AI chat, repaired and opened in Slides"><br><sub>Text from an AI chat, repaired</sub></td>
</tr>
</table>

<details>
<summary><strong>More pictures: a deck and a PDF made by Kelk</strong></summary>

<img src="docs/screenshots/kelk-slides-gallery-en.png" alt="Ten slides made by Kelk: a title, timelines, a process, a pyramid, a hierarchy, a cycle, a chart, cards and a matrix">

<img src="docs/screenshots/kelk-pdf.png" alt="Two pages of a PDF made by Kelk: mixed Persian and English, tables">

</details>

## Get started

- **Online:** open [mohsen-1984.github.io/kelk](https://mohsen-1984.github.io/kelk/).
- **Offline:** download [kelk_3.12.0.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.12.0.zip) (about 22 MB), unpack it and open `index.html`.
- **On your own host:** upload the folder to any static web host.

The guide opens on the first visit: [English](docs/samples/document/about-kelk-and-samples.en.md) ·
[فارسی](docs/samples/document/about-kelk-and-samples.fa.md) · [العربية](docs/samples/document/about-kelk-and-samples.ar.md).

**Good to know.** A PDF is made for print, so review what an import brings back ([how it works, and its
limits](lib/docs/PDFIMPORT.md)). SmartArt is drawn by PowerPoint; for LibreOffice or Google Slides, turn it off in
Settings → Slides. Excel cannot embed fonts.

## For developers

`lib/` is a standalone JavaScript library with no build step: `DocxBuilder`, `PdfBuilder`, `WordHtmlBuilder`,
`HtmlBuilder`, `PptxBuilder` and `XlsxBuilder` write files; `MarkdownImporter`, `PdfImporter` and `SheetImporter` read
them; `BidiCore` decides every direction.

```js
const pdf = await PdfBuilder.create()
    .registerFonts(window.PdfFonts)
    .configure({ fonts: { bidi: 'Vazirmatn', latin: 'Vazirmatn' }, toc: { levels: 2 } })
    .addFromHtml(marked.parse(markdown))
    .toBlob();
```

Documentation: [the library](lib/README.md) · [slides](lib/docs/SLIDES.md) · [designed tables](lib/docs/DESIGNED.md) ·
[formulas](lib/docs/LATEX.md) · [PDF import](lib/docs/PDFIMPORT.md) · [tests](tests/README.md) · [tools](tools/README.md).
Each release also has `kelk-with-pdf-lab`, the whole repository with the 316 PDFs the importer is tested on.

## Contact and license

Questions and suggestions: **[mhn.com@gmail.com](mailto:mhn.com@gmail.com)** (e-mail is the best way; this repository is not watched every day).

Kelk's code is under the [MIT License](LICENSE); libraries, data and fonts keep their own
([`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)). Vazirmatn, Vazir Code and Sahel are the work of the late
[Saber Rastikerdar](https://github.com/rastikerdar) — in his memory. B Nazanin, B Mitra and B Titr: (c) Borna Rayaneh, no
published license, see borna-rayaneh/NOTICE.txt ([`lib/pdf/fonts/borna-rayaneh/NOTICE.txt`](lib/pdf/fonts/borna-rayaneh/NOTICE.txt)).

---

<a id="fa"></a>
<div dir="rtl">

## کِلک چه می‌کند

کِلک مارک‌داون (Markdown) را، که زبان پاسخ مدل‌های هوش مصنوعی است، به فایل آماده تبدیل می‌کند و فایل‌ها را هم به مارک‌داون تمیز برمی‌گرداند. همه‌چیز روی رایانهٔ خودتان انجام می‌شود، حتی بدون اینترنت و از `file://`. متن فارسی، عربی، عبری، اردو و کردی در کنار انگلیسی با ترتیب درست درمی‌آید و زبان‌های چپ‌به‌راست هم به همان خوبی کار می‌کنند.

**▶ [کِلک برخط](https://mohsen-1984.github.io/kelk/)** · **⬇ [دریافت kelk_3.12.0.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.12.0.zip)**

<img src="docs/screenshots/kelk-fa.png" alt="کِلک با رابط فارسی: ویرایشگر مارک‌داون، پیش‌نمایش با جلد طراحی‌شده و تنظیمات">

| از مارک‌داون به | نتیجه |
|---|---|
| **DOCX** | سبک‌های واقعی Word، معادلهٔ قابل ویرایش، فهرست مطالب و فونت‌های درون فایل |
| **PDF** | شکل‌دهی درست حروف، فونت‌های درون فایل، نشانک (bookmark) و فهرست مطالب پیونددار |
| **PPTX** | اسلاید قابل ویرایش: نمودارهای SmartArt، نمودار داده، یادداشت سخنران و چیدمان راست‌به‌چپ |
| **XLSX و CSV** | یک شیت قالب‌بندی‌شده برای هر جدول؛ صفرهای ابتدایی و عددهای بلند حفظ می‌شوند |
| **HTML و DOC** | یک صفحهٔ مستقل؛ فایل Word با سربرگ و پانویس آزاد |

**برگشت به مارک‌داون:** Word، PDF، HTML، اکسل، CSV و متن کپی‌شده؛ چند فایل یا یک zip با هم یک سند می‌شوند.

### ویژگی‌های شاخص

- **اسلاید از متن.** هر `##` یک اسلاید است و چیدمان از محتوا پیروی می‌کند. **تازه در 3.10.0:** خط زمان، گام‌ها، فرایند، چرخه، هرم و نمودار سازمانی به‌صورت SmartArt خود PowerPoint ساخته می‌شوند. [پرامپت آماده برای مدل‌های هوش مصنوعی](lib/docs/SLIDES.md) در تنظیمات یک کلیک فاصله دارد.
- **ورود PDF، ساخته‌شده برای فارسی و عربی.** عنوان‌ها، فهرست‌ها، جدول‌ها، کد و پیوندها برمی‌گردند و حروف و رقم‌های نادرست اصلاح می‌شوند. گزارش می‌گوید چه چیزی تقریبی بازیابی شده و چه چیزی خوانده نشده است. **تازه در 3.12.0:** قلم‌ها از روی نام گلیف‌ها (glyph names) و چینش مشترک گلیف‌های قلم‌های یک فایل خوانده می‌شوند؛ پرانتزها، نیم‌فاصله‌ها و فاصله‌ها در فایل‌های Word، InDesign و OpenOffice درست می‌آیند؛ گزارش برای هر قلم یک حکم می‌دهد و نویسه‌هایی را که هیچ روشی نخواند می‌شمارد.
- **تشخیص نویسه (OCR) برای صفحه‌های اسکن‌شدهٔ فارسی**، در مرورگر و فقط وقتی بخواهید.
- **فرمول.** LaTeX در Word و PowerPoint معادلهٔ قابل ویرایش، در PDF برداری (vector) و در HTML به‌صورت SVG یا MathML است.
- **پشتیبانی کامل از GitHub Flavored Markdown**، با هشدارها (alerts)، کد رنگی و [جدول و جلد طراحی‌شده](lib/docs/DESIGNED.md).
- **مرتب‌کردن فایل Word:** docx به‌هم‌ریخته را وارد کنید و با یک مجموعه سبک و جهت درست دوباره خروجی بگیرید.
- **ظاهر دلخواه:** فونت، سبک جدول، رنگ، لوگو، سربرگ و پانویس، اندازهٔ صفحه، پوستهٔ روشن و تیره.

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-slides-fa.png" alt="نمای اسلاید کِلک: خط زمان از مارک‌داون و تنظیمات اسلاید"><br><sub>اسلایدها و تنظیماتشان</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-excel-fa.png" alt="نمای اکسل کِلک: هر جدول یک شیت"><br><sub>هر جدول، یک شیت اکسل</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-import-fa.png" alt="ورود یک فایل zip: ترتیب فایل‌ها"><br><sub>چند فایل، یک سند</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-ocr-fa.png" alt="یک PDF اسکن‌شده: گزارش ورود، خواندن با OCR را پیشنهاد می‌کند"><br><sub>PDF اسکن‌شده، آمادهٔ OCR</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-math-fa.png" alt="فرمول‌های LaTeX در پیش‌نمایش"><br><sub>فرمول‌های LaTeX</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-incoming-fa.png" alt="مارک‌داون گریزخورده از یک گفت‌وگوی هوش مصنوعی، اصلاح‌شده و بازشده در نمای اسلاید"><br><sub>متن گفت‌وگوی هوش مصنوعی، اصلاح‌شده</sub></td>
</tr>
</table>

### شروع کنید

- **برخط:** [mohsen-1984.github.io/kelk](https://mohsen-1984.github.io/kelk/)
- **بدون اینترنت:** [kelk_3.12.0.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.12.0.zip) (حدود 22 مگابایت) را دریافت و باز کنید و `index.html` را اجرا کنید.
- **روی میزبان خودتان:** پوشه را روی هر میزبان وب ایستا بارگذاری کنید.

راهنما در نخستین بازدید باز می‌شود: [فارسی](docs/samples/document/about-kelk-and-samples.fa.md) · [English](docs/samples/document/about-kelk-and-samples.en.md) · [العربية](docs/samples/document/about-kelk-and-samples.ar.md). مستندات کتابخانه به انگلیسی است: [`lib/README.md`](lib/README.md).

**خوب است بدانید.** PDF برای چاپ ساخته شده است؛ پس نتیجهٔ ورود را بازبینی کنید ([روش کار و محدودیت‌ها](lib/docs/PDFIMPORT.md)). SmartArt را خود PowerPoint می‌کشد؛ برای LibreOffice یا Google Slides آن را در تنظیمات اسلاید خاموش کنید. اکسل نمی‌تواند فونت را درون فایل بگذارد.

### تماس و مجوز

پرسش و پیشنهاد: **[mhn.com@gmail.com](mailto:mhn.com@gmail.com)** (بهترین راه ارتباط ایمیل است).

کد کِلک با [مجوز MIT](LICENSE) منتشر شده است؛ کتابخانه‌ها، داده‌ها و فونت‌ها مجوز خودشان را دارند ([`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)). Vazirmatn، Vazir Code و Sahel کار زنده‌یاد [صابر راستی‌کردار](https://github.com/rastikerdar) است؛ یادش گرامی. بی‌نازنین، بی‌میترا و بی‌تیتر: (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt ([`lib/pdf/fonts/borna-rayaneh/NOTICE.txt`](lib/pdf/fonts/borna-rayaneh/NOTICE.txt)).

</div>

---

<a id="ar"></a>
<div dir="rtl">

## ماذا يفعل كِلك

يحوّل كِلك نص ماركداون (Markdown)، وهو لغة إجابات نماذج الذكاء الاصطناعي، إلى ملفات جاهزة، ويعيد الملفات إلى ماركداون نظيف. يجري كل شيء على حاسوبك، حتى دون إنترنت ومن `file://`. تخرج العربية والفارسية والعبرية والأردية والكردية مع الإنجليزية بالترتيب الصحيح، وتعمل اللغات المكتوبة من اليسار إلى اليمين بالجودة نفسها.

**▶ [كِلك على الإنترنت](https://mohsen-1984.github.io/kelk/)** · **⬇ [تنزيل kelk_3.12.0.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.12.0.zip)**

<img src="docs/screenshots/kelk-ar.png" alt="كِلك بالواجهة العربية: محرّر ماركداون، والمعاينة بغلاف مصمَّم، والإعدادات">

| من ماركداون إلى | النتيجة |
|---|---|
| **DOCX** | أنماط Word حقيقية، ومعادلات قابلة للتحرير، وجدول محتويات، وخطوط مضمَّنة |
| **PDF** | تشكيل صحيح للحروف، وخطوط مضمَّنة، وإشارات مرجعية، وجدول محتويات بروابط |
| **PPTX** | شرائح قابلة للتحرير: مخططات SmartArt، ومخططات بيانات، وملاحظات المتحدث، وتخطيط من اليمين إلى اليسار |
| **XLSX وCSV** | ورقة منسَّقة لكل جدول؛ وتبقى الأصفار الأولى والأرقام الطويلة |
| **HTML وDOC** | صفحة واحدة مستقلة؛ وملف Word برأس وتذييل حرّين |

**العودة إلى ماركداون:** Word وPDF وHTML وExcel وCSV والنص المنسوخ؛ وتصبح عدة ملفات أو ملف zip مستندًا واحدًا.

### أبرز الميزات

- **شرائح من النص.** كل `##` شريحة، والتخطيط يتبع المحتوى. **جديد في 3.10.0:** الخطوط الزمنية والخطوات والعمليات والدورات والأهرام والمخططات التنظيمية هي SmartArt الخاص بـ PowerPoint نفسه. و[موجّه جاهز لنماذج الذكاء الاصطناعي](lib/docs/SLIDES.md) على بعد نقرة في الإعدادات.
- **استيراد PDF مصمَّم للعربية والفارسية.** تعود العناوين والقوائم والجداول والشيفرة والروابط، وتُصلَح الحروف والأرقام الخاطئة. ويبيّن التقرير ما استُعيد تقريبيًا وما تعذّرت قراءته. **جديد في 3.12.0:** تُقرأ الخطوط من أسماء رموزها (glyph names) ومن ترتيب الرموز الذي تشترك فيه خطوط الملف الواحد؛ وتأتي الأقواس وفواصل نصف المسافة والمسافات صحيحة في ملفات Word وInDesign وOpenOffice؛ ويعطي التقرير حكمًا واحدًا لكل خط ويعدّ الحروف التي لم تقرأها أي طريقة.
- **التعرّف الضوئي على الحروف (OCR) للصفحات الفارسية الممسوحة ضوئيًا**، في المتصفح وعند طلبك فقط.
- **الصيغ الرياضية.** تصبح LaTeX معادلات قابلة للتحرير في Word وPowerPoint، ومتجهات (vector) في PDF، وSVG أو MathML في HTML.
- **دعم كامل لـ GitHub Flavored Markdown**، مع التنبيهات (alerts) والشيفرة الملوّنة و[الجداول والأغلفة المصمَّمة](lib/docs/DESIGNED.md).
- **ترتيب ملف Word:** استورد ملف docx مبعثرًا وصدّره من جديد بمجموعة أنماط واحدة واتجاهات صحيحة.
- **مظهرك أنت:** الخطوط، وأنماط الجداول، والألوان، والشعار، والرأس والتذييل، ومقاس الصفحة، ومظهر فاتح وداكن.

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-slides-ar.png" alt="عرض الشرائح في كِلك: خط زمني من ماركداون، وإعدادات الشرائح"><br><sub>الشرائح وإعداداتها</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-excel-ar.png" alt="عرض Excel في كِلك: كل جدول ورقة"><br><sub>كل جدول ورقة Excel</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-import-ar.png" alt="استيراد ملف zip: ترتيب الملفات"><br><sub>عدة ملفات، مستند واحد</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-ocr-ar.png" alt="ملف PDF ممسوح ضوئيًا: يقترح تقرير الاستيراد القراءة بـ OCR"><br><sub>PDF ممسوح ضوئيًا، جاهز لـ OCR</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/kelk-math-ar.png" alt="صيغ LaTeX في المعاينة"><br><sub>صيغ LaTeX</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/kelk-incoming-ar.png" alt="ماركداون مُهرَّب من محادثة ذكاء اصطناعي، أُصلح وفُتح في عرض الشرائح"><br><sub>نص من محادثة ذكاء اصطناعي بعد إصلاحه</sub></td>
</tr>
</table>

### ابدأ

- **على الإنترنت:** [mohsen-1984.github.io/kelk](https://mohsen-1984.github.io/kelk/)
- **دون إنترنت:** نزّل [kelk_3.12.0.zip](https://github.com/mohsen-1984/kelk/releases/latest/download/kelk_3.12.0.zip) (نحو 22 ميغابايت) وفكّ ضغطه ثم افتح `index.html`.
- **على استضافتك:** ارفع المجلد إلى أي استضافة ويب ثابتة.

يُفتح الدليل في الزيارة الأولى: [العربية](docs/samples/document/about-kelk-and-samples.ar.md) · [English](docs/samples/document/about-kelk-and-samples.en.md) · [فارسی](docs/samples/document/about-kelk-and-samples.fa.md). وتوثيق المكتبة بالإنجليزية: [`lib/README.md`](lib/README.md).

**من المفيد أن تعرف.** ملف PDF مصنوع للطباعة، فراجع ما يعود به الاستيراد ([طريقة العمل وحدودها](lib/docs/PDFIMPORT.md)). يرسم PowerPoint مخططات SmartArt بنفسه؛ أوقفها في إعدادات الشرائح عند استخدام LibreOffice أو Google Slides. ولا يستطيع Excel تضمين الخطوط.

### التواصل والترخيص

للأسئلة والاقتراحات: **[mhn.com@gmail.com](mailto:mhn.com@gmail.com)** (البريد الإلكتروني أفضل وسيلة للتواصل).

شيفرة كِلك بترخيص [MIT](LICENSE)؛ وللمكتبات والبيانات والخطوط تراخيصها الخاصة ([`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)). Vazirmatn وVazir Code وSahel من عمل الراحل [صابر راستي كردار](https://github.com/rastikerdar)، رحمه الله. B Nazanin وB Mitra وB Titr: (c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt ([`lib/pdf/fonts/borna-rayaneh/NOTICE.txt`](lib/pdf/fonts/borna-rayaneh/NOTICE.txt)).

</div>

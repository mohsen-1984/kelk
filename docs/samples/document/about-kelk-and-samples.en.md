<table style="width:100%;border:1pt solid #1F6F5C">
<tr><td colspan="2" style="background:#1F6F5C;color:#FFFFFF;text-align:center;vertical-align:middle;padding:28pt 12pt">
<p style="font-size:30pt;font-weight:bold">Kelk</p>
<p style="font-size:15pt">From Markdown to a finished document</p>
<p style="font-size:11pt">About and guide</p>
</td></tr>
<tr><td style="background:#E8F1EE;width:50%;padding:8pt;text-align:center"><p style="font-weight:bold">Word · PDF · HTML</p><p>PowerPoint · Excel</p></td>
<td style="background:#E8F1EE;width:50%;padding:8pt;text-align:center"><p style="font-weight:bold">In the browser, offline</p><p>Persian, Arabic and English</p></td></tr>
<tr><td colspan="2" style="padding:8pt;text-align:center;color:#555555;font-size:9pt"><p>This page is a cover: a designed table and a page break (Settings → Document → Markdown).</p></td></tr>
</table>
<div style="page-break-after:always"></div>

# Kelk: from Markdown to a finished document — about and guide

This document does three things at once: it introduces Kelk, it is the guide to using it, and it is a test sample of everything Kelk can do. Every section can be seen in the preview and exported to all four formats; what you see in Word, Acrobat or a browser should be what you see here.

> 💡 **How to:** the book button in the Markdown panel reloads this document at any time, so feel free to edit it.

---

## 1. What is Kelk?

### 1.1 The name

**Kelk** (کِلک) is Persian for the reed pen — the pen of Persian calligraphy, and in classical poetry simply "the pen". Kelk is a pen for documents: it takes text as it is written today and makes a document that is correct, readable and familiar — including when the text runs right to left.

### 1.2 The anchor: Markdown, the common language of people and models

For a few years now, AI models have been used for far more than a quick question and answer: reports and drafts, summaries and analyses, teaching material, technical documentation, work inside organizations. Much of that work ends up as a **document**, and the language the models write in is Markdown: `#` for a heading, `**` for bold, lines of `|---|` for a table.

Even a simple question and answer can be kept that way: paste the model's answer, get a tidy document back.

### 1.3 Convergence: from raw text to a familiar document

Markdown was made for writing, not for sending. To most readers the raw text is strange: many people do not know that `**` means bold, `#` a heading, or what table the `|---|` lines build. **And they do not need to.** Most people know nothing about HTML, yet they open web pages many times a day — the browser hides the complexity. Kelk does the same for documents: it takes the Markdown syntax out of sight and delivers the formats everyone opens, edits and shares.

This is what usually gets sent:

```markdown
#### Weekly report — گزارش هفتگی
- **Status:** done ✓
- **Next:** review in *Word*

| Stage | Progress |
|---|---:|
| Design | 80% |
| Build | 35% |
```

and this is the same text, converted:

#### Weekly report — گزارش هفتگی

- **Status:** done ✓
- **Next:** review in *Word*

| Stage | Progress |
|---|---:|
| Design | 80% |
| Build | 35% |

Right-to-left text adds one more difficulty: **bidirectional text (BiDi)**. When English sits next to Persian, Arabic or Hebrew, numbers and words swap places, brackets flip, the final period jumps to the other end of the line, and lists and tables take the wrong direction. Kelk decides the direction of every paragraph, table cell and list item on its own, isolates the words that run the other way, and builds the document with real Word styles, so it stays editable.

Kelk was made first for Persian, and it works for every right-to-left language — Arabic, Hebrew, Urdu, Kurdish — and their mix with left-to-right text; it is just as good for purely left-to-right documents: English, French, German, Spanish, Greek, Russian and the rest.

### 1.4 The way back: from a document to Markdown

The road runs both ways. Kelk turns a Word file (.docx), an HTML page, or text copied from Word or the web into clean Markdown. Models answer in Markdown, and they read it best too: structured text without Word's formatting costs far fewer tokens, keeps headings, lists and tables, and is understood more precisely. The circle closes: document to Markdown, Markdown to the model, the model's answer back to a document.

**PDF comes back too** (new in 2.0 — PDF import). Kelk reads a PDF's text in the browser, offline, and makes Markdown of it: headings, paragraphs, lists, quotes, code, tables (ruled or not, even broken over pages), links, footnotes, forms and letter heads. For Persian and Arabic it repairs what producers commonly get wrong: wrong character maps (ToUnicode), letter shapes, ZWNJs the file never drew, Arabic ي and ك, Arabic digits. Formulas in PDFs Kelk made itself come back as their exact LaTeX. When a file names a font's letters wrong, Kelk reads them from the font's own shapes if it knows the font (the common Persian fonts). A font it does not know is read approximately — a Persian font as a cipher, from its glyphs' outlines and how Persian words are written (new in 3.5), others from the shapes of their letters; a title alone in such a font with OCR's help — and the report says «recovered, approximate»: check that text against the PDF (Settings → *Fonts Kelk does not know*). A font it cannot read is named in the report, not passed off as text. Text the reader cannot see (off the page, white on white, invisible) comes back in a marked warning block: it may carry hidden instructions for AI tools. Pages designed in a browser come back too (new in 3.0): a booklet's number badges, drop caps, callouts and cards, a printed mail's head, report tables with headers ruled column by column or grouped; a drawing with short labels comes back as one picture, its labels in the picture's description.

> ⚠️ **A PDF is made for print, not for the way back.** Kelk reads what the file kept: review the result, complex tables above all. A scanned Persian page without a text layer can be read with OCR (App settings → *Scanned pages*; the import report offers «Read with OCR» with a page range), laid out like any page — columns, tables, lists and pictures (new in 3.6); a second page range reads only its new pages, and a long scan keeps its pictures after the page is closed (new in 3.7); running heads on real scanned books and a part printed sideways (kept as a picture) are not handled yet; scans in other languages are not read. Turned text or formulas in other programs' PDFs are not read well yet. At the end of each import Kelk says which pages may be wrong.

> 💡 **How to:** drop a .docx, .html or .pdf file on the Markdown panel, or pick it with the Import button. Rich text pasted from Word or a web page becomes Markdown by itself; paste plain text with `Ctrl+Shift+V`. After a conversion the MD button at the bottom of the panel turns solid, to save the Markdown.

> **Copyright:** Kelk only converts the file; it does not change who owns its content. Use what you import only as far as the rights holder and the law allow.

### 1.5 Cleaning up a Word document

The same round trip is a simple way to **tidy a messy Word document**: import the .docx and export DOCX again. What comes back is one consistent document:

- **Direction and alignment set right:** every paragraph, table cell and list item takes its direction and alignment from its own text — a Persian paragraph left aligned, or a list numbered on the wrong side, comes out right.
- **Real, uniform Word styles:** headings are Heading, quotes Quote, lists List Paragraph; scattered fonts, sizes, colors and manual spacing give way to one format — Kelk's settings.
- **Tables alike:** every table in one table style, columns sized to their content.
- **Clean text:** empty paragraphs and stray formatting are gone; bold, italic, links, images and Word equations (as LaTeX, and Word equations again) stay.

> ⚠️ **What Markdown does not hold does not come back:** page layout, text boxes, the file's own header and footer, comments and tracked changes, and complex merged cells. Keep the original and review the result.

---

## 2. Quick start

1. **Text:** write or paste Markdown, or import an md, docx, html or pdf file. Images can be dropped or pasted into the text too. **Undo** and **Redo** (`Ctrl+Z`, `Ctrl+Y`) in the panel's bar cover every change of the text — the eraser, the sample, an import — so nothing asks for confirmation.
2. **Preview:** what the exports get, with the same directions.
3. **Settings:** open with the button at the side of the panel; the two buttons at its top expand or collapse all sections.
4. **File name:** change it in the name box under the preview before downloading. It starts as the imported file's name, the document title or the opening words; the export button sets the extension.
5. **Export:** press DOCX, PDF, DOC or HTML.

> 💡 **How to:** shortcuts — `Ctrl+S` saves the Markdown, `Ctrl+Enter` exports DOCX, `Ctrl+Shift+Enter` exports PDF, `F1` lists them all. Side-by-side or single-column layout and the light or dark theme are in the top bar.

### 2.1 Markdown and images

Kelk supports **GitHub Flavored Markdown** in full ([GFM spec](https://github.github.com/gfm/)): headings, nested and numbered lists, task lists, tables with column alignment, strikethrough, inline code and fenced code with a language, quotes, links and autolinks. Plain HTML inside the text is accepted too.

**Images** go into the text three ways:

- **Drop or paste** an image into the Markdown panel: Kelk registers it under a short name and inserts `![name](name)`; the image is kept in this browser and embedded in all four outputs.
- **A web address:** `![description](https://example.com/picture.png)`.
- **The logo:** in the Logo section of Settings, and in the text as `![logo](logo)`.

> ⚠️ **An image address must be reachable by this page:** a public web URL — not a local path (such as `C:\pictures\a.png`) and not a link behind a login or inside a private network. For pictures on your computer, drop them into the panel.

---

## 3. Outputs and import

| Format | Best for | Fonts | Note |
|---|---|---|---|
| **PDF** | sending, sharing, printing — the easiest | inside the file | looks the same everywhere |
| **DOCX** | editing in Word | must be installed | real Word styles; recommended for editing |
| **DOC** (MHTML) | a completely free header/footer | must be installed | Microsoft Word only |
| **HTML** | a standalone page for the web or an archive | inside the file | opens offline |
| **MD** | the text itself, to edit later or give a model | — | the MD button in the text panel |
| **PPTX** | a talk: slides you can edit, with speaker notes | must be installed | the Slides view shows it first |
| **XLSX** | data for Excel: each table a sheet | must be installed | in the Excel view; Excel cannot embed fonts |
| **CSV** | data for any tool or model | — | a zip with one file per sheet |

- **PDF** comes from Kelk's own layout engine: Arabic-script shaping, diacritics, a table of contents with page numbers, and fonts embedded in the file. To simply send a document, PDF is the easiest.
- **DOCX** is a standard Word document. If the document will be edited, DOCX is the better choice.
- **DOC** is an MHTML file: a multipart format (like an .mht file or an e-mail) that keeps the document's HTML, its images and the header/footer part together in one file. Its custom header and footer allow more than the others, because free HTML is accepted. The file can be opened in a text editor such as VS Code and reviewed like HTML — not recommended for everyday users, only for those who know HTML and the structure of Microsoft Office documents.
- **HTML** is a standalone file: fonts, styles and images are inside it, so it opens offline and looks the same on any computer. Printed (from Chrome, for example) it gets page numbers.

> ⚠️ **DOC works with Microsoft Word only.** Save it as .docx (Save As) the first time it is opened.

> 💡 **How to:** with "Table of contents" on in Settings, Word computes the page numbers itself: in DOC and DOCX right-click the table → Update Field → Update entire table. DOCX also offers the update when it opens. In the PDF the numbers are there from the start.

| Import | What comes back |
|---|---|
| **md, txt** | the text itself |
| **docx** | headings, lists, tables, images, and Word equations as LaTeX |
| **html**, and text pasted from Word or the web | the page's structure as Markdown; KaTeX, MathJax and Wikipedia formulas as LaTeX |
| **pdf** | the document's text and structure (section 1.4); formulas of Kelk's own PDFs as LaTeX |
| **csv**, **xlsx** | each sheet a heading and a table (section 3.2) |
| **several files**, or a **zip** | one document, with the separator of the app settings between the files; first a window lists them with their kind, in name order: drag them into another order or leave some out — files that cannot be converted are listed apart. A zip's images are found too; a PDF or an XLSX inside a zip is not imported (import it on its own) |

The MD button saves the text with its images (inside the file), and importing it again brings them back.

> 💡 **How to:** two import settings in the app settings, both on, apply to every import and rich paste (PDF, Word, HTML, CSV, XLSX) — not to typed text or an opened .md file: digits as Latin (ASCII), and Arabic ي and ك as Persian ی and ک in a Persian document. Turn them off to keep the file's own characters.

### 3.1 Slides (PowerPoint)

The same Markdown can also become a **PowerPoint deck**. Press **Slides** above the preview to see the text as slides, then export with **PPTX**. The first `#` is the title slide, a later `#` is a section slide, and every `##` is a slide. A `<!-- … -->` comment holds the speaker notes, and GitHub alerts (`> [!NOTE]`) become callouts. The layout follows the content: labeled items (`- **Label** — detail`) turn into cards, steps, stats or a timeline, and a table after `<!-- chart: column -->` becomes a real chart. `<!-- layout: … -->` picks a layout by name, including diagrams such as process, cycle, pyramid, hierarchy, matrix and Venn.

```markdown
## Our year
<!-- layout: timeline horizontal highlight=3 -->

- **Spring** — planning
- **Summer** — building
- **Autumn** — launch

<!-- Say here what the audience should remember. -->
```

Everything in the .pptx stays editable: text, diagrams, charts with Edit Data. Timelines, steps, processes, cycles, pyramids and hierarchies are PowerPoint's own SmartArt (new in 3.10.0): add an item and the diagram arranges itself. The preview shows Kelk's shapes; for LibreOffice or Google Slides, turn SmartArt off in Settings → Slides. LaTeX formulas (`$$…$$` and `$…$`) become PowerPoint's own equations, as in Word, editable in its equation editor. Each `#` also starts a PowerPoint section, a picture under the first `#` (an SVG logo, say) stands over the title, and `presenter:` in the front matter adds “Presenter: …”. `logo:` puts a logo on the cover and in every slide's header (`logo: logo` is the logo in Settings; Settings → Slides picks which logo a deck shows), `tagline:` a brand line on the cover, `classification:` a badge («Internal») on every slide and `contact:` a line on the closing slide. The bullet (• ❖ ✓ …) and the mark beside titles (steps, bar, none) are settings; what a deck's own front matter sets is that deck's default, shown in Settings; what you pick there replaces it for that deck only. The file is named after the file on screen (`slides-sample.en.pptx`). Right-to-left decks are mirrored. The whole convention is in `lib/docs/SLIDES.md`, and Settings → Slides copies it as a prompt for AI models.

> 💡 **How to:** in the Slides view the sample button opens a 33-slide deck on AI literacy that uses every layout, chart and diagram. **Present** (F5) shows it full screen.

> 💡 **How to:** to change the logo in PowerPoint, open View → Slide Master and, on each KELK_ layout, right-click the logo → Change Picture; every slide follows. Insert → Header & Footer turns the footer and the slide numbers on and off.

---

### 3.2 Excel and CSV

CSV is to Excel what Markdown is to Word: plain text any tool can read and write. For work with language models this matters: the same table as CSV or a Markdown table takes far fewer tokens and is within reach of any model, even one that cannot make files at all — just ask for the answer as a table or as CSV text.

The **Excel** button above the preview shows each table of the text as a sheet: its name, its rows and columns, and its first rows (how many: Settings → Excel; the files hold every row). The **XLSX** button makes an Excel workbook, the **CSV** button a zip with one file per sheet. A text without a table keeps its view, with a report saying why. The Excel view has its own sample.

#### 3.2.1 Markdown to Excel

Each table becomes a sheet, named by the heading or bold line above it — or, in Settings → Excel, all tables one after another in one sheet. Paste a model's answer straight in. The workbook comes formatted: a right-to-left sheet when any of its cells is Persian, Arabic or Hebrew, separate fonts for Persian and English cells, alignment by content, a colored and frozen header row with a filter, striped rows, borders, columns as wide as their content, and print settings. A code with leading zeros (`0012`) and a number of more than 15 digits stay text; links stay links, and `<br>` is a line break inside the cell.

> ⚠️ **Excel cannot embed fonts:** the file only names them. So XLSX has fonts of its own (Settings → Fonts): B Nazanin for Persian and Calibri for Latin, found on most Persian-language computers.

#### 3.2.2 CSV to Excel

Import a CSV file, or paste CSV text in the Excel view: each file becomes a heading and a table in the editor, editable right there. Several CSVs, or a zip of them, open the order dialog, which shows each file's rows, columns, encoding and separator. The encoding (UTF-8, UTF-16, or Windows-1256 — Persian Windows Excel's "CSV (Comma delimited)") and the separator (`,` `;` Tab `|`) are found by themselves. A zip with both CSVs and documents asks which to import. After the import, a report shows a summary table of the sheets. More than 100,000 cells is refused: the editor would slow down.

> 💡 **Tip:** if a value holds a comma itself, ask the model to put the values in straight double quotes (`"`), or the columns shift.

#### 3.2.3 Excel to CSV

For when you want to give a table to a model: import an XLSX file (on its own; an XLSX inside a zip is not imported). Each sheet becomes a table with the values Excel shows, and merged cells behave as in Word and PDF import. Then take the sheets as a zip with the **CSV** button, or paste the tables straight into the chat. Formulas (their values come), formatting and link targets do not come in.

## 4. Settings worth knowing

- **Title and edition** are automatic: the title comes from the first H1 or the opening words, the edition is "Draft". Change them or leave them empty on purpose; ↺ brings the automatic value back.
- **Each new line is a new line:** on in the Text group — consecutive lines of a paragraph keep their breaks, as a model's answer shows in a chat. Turn it off for the GFM standard (lines join; only a blank line starts a paragraph).
- **Header and footer:** structured (logo, title, edition; author and page numbers), simple, or custom HTML that starts from a sample.
- **Table of contents:** after the document title, with the heading levels you choose (H1, H1–H2, H1–H3).
- **Fonts:** one choice for the preview and every output; with one option, other fonts for DOCX and PPTX. PDF and HTML carry their fonts and need nothing installed; a Word or PowerPoint file embeds the fonts Kelk ships (an option of the same group, on by default); a font you type yourself must be installed on the reader's computer.
- **Tables:** width (automatic, as the content needs, up to 100% and at least a chosen minimum — 50% by default — or a fixed share; column widths always follow the content), alignment, and a **table style**: lines (none, under the header, horizontal, vertical, outer frame, grid) × fill (none, colored header, zebra stripes, or both), three colors, a centered and bold header row (each can be turned off) and an optional total row — the same in the preview and every output.
- **Code and quotes:** the code font is Vazir Code, made for code with Persian and Arabic in it, which keeps the columns aligned. The *Code* group also changes the colors of code blocks (background, language bar, frame), and the *Quotes* group the quote box (bar color and width, fill, text color).
- **Formulas:** SVG or MathML in the preview and HTML; editable Word equations or pictures in Word.
- **Arabic:** Vazirmatn, the default font, covers Arabic too; Arabic fonts such as Cairo, Amiri or Noto Naskh Arabic can be prepared for the PDF (see *For developers*), and in Word any installed Arabic font works.
- **Slides:** theme, two colors, light or dark title slides, 16:9 or 4:3, text size, timeline direction, footer, slide numbers and speaker notes. Like Word, PowerPoint names its fonts — those of the *Fonts* group.
- **Markdown** (in *Document*): designed tables and page breaks, and the cover's own section — both on by default; «Copy the cover prompt» gives an AI model the convention in a few lines.

> 💡 **How to:** this document has numbered headings — turn on "Table of contents" in the Document section of Settings and export a PDF.

Everything happens in your browser: no text is sent to any server, and settings are kept in this browser only.

---

## 5. Offline, in-house, hosted

Kelk is a plain page; it needs no server and no installation:

- **On your computer:** download the zip package, unpack it and open `index.html`; it works offline, straight from `file://`, for personal use or inside a company network.
- **On a host:** upload the same folder to any static web host (GitHub Pages, an intranet web server).

---

## 6. Feature gallery

This section puts the hard cases side by side, to be checked in all four outputs.

### 6.1 Paragraphs and direction

#### A long English paragraph

This long English paragraph checks line breaking, word spacing and justification over several consecutive lines. Imagine a 48-page report of 12,500 words and 35 tables, drafted partly by a language model and partly by colleagues. Terms such as API, JSON and Word Style, versions like 2.4.1 and sizes like 4k or 3.5GHz appear again and again, and a Persian phrase such as «سند آماده» or a word like پیش‌نویس must keep its own right-to-left order without disturbing the sentence around it.

#### A long Persian paragraph — پاراگراف فارسی

در این پاراگراف فارسی، واژه‌هایی مانند API، JSON و Word Style، نسخه‌هایی مانند 2.4.1 و اندازه‌هایی مانند 4k و 3.5GHz میان متن می‌آیند و نباید ترتیب جمله را به هم بزنند. نیم‌فاصله‌ها در «می‌شود» و «پیش‌نویس» نباید جدا شوند و گیومه‌ها باید درست قرینه شوند.

#### Mixed lines

English text that ends with a Persian word پایان.

The CEO Message + Executive Summary draft (3 صفحه تا بازخورد) goes out first — the number is read with the Persian phrase.

Chapter 3 صفحه اول — here the 3 belongs to «Chapter» and stays with it.

The file «گزارش-نهایی.pdf» was 4.2 MB (compressed: 1.1 MB).

Numbers and signs: 45% growth, 3/4 done, -15 degrees, +20 points, 1,234.56 rials, 14:30.

### 6.2 Many scripts

**Persian — فارسی:** کِلک متن مارک‌داون را به سند Word و PDF تبدیل می‌کند.

**Arabic — العربية:** هٰذِهِ الأَدَاةُ تُحَوِّلُ نُصُوصَ «مارك داون» إِلَى مُسْتَنَدَاتِ Word وَ PDF، وَتَدْعَمُ الحَرَكَاتِ وَالأَرْقَامَ مِثْلَ 2026.

**Hebrew — עברית:** שלום עולם! זהו טקסט בעברית עם המספר 2026 ושם באנגלית Kelk. בְּרֵאשִׁית בָּרָא אֱלֹהִים (עם ניקוד).

**Urdu — اردو:** یہ ایک مثال ہے، جس میں انگریزی لفظ Kelk اور عدد 2026 بھی ہیں۔

**Left-to-right only:** French — « guillemets », œuvre, naïveté, 18 h 30 ; German — Größe, Übung, Straße; Spanish — ¿Dónde está? ¡Qué bien!; Greek — Καλημέρα κόσμε; Russian — Привет, мир.

**Mixed line:** Hello سلام مرحبا שלום Γειά Bonjour Hola Hallo — six languages in one line.

### 6.3 Digits: three shapes, one system

Latin, Arabic and Persian digits are three shapes of **one** system, the Hindu–Arabic numeral system; only the symbols differ:

| Shape | Digits | Name | Unicode |
|---|---|---|---|
| Latin | 0123456789 | Western Arabic numerals | U+0030–0039 (ASCII) |
| Arabic | ٠١٢٣٤٥٦٧٨٩ | Eastern Arabic (Arabic-Indic) | U+0660–0669 |
| Persian | ۰۱۲۳۴۵۶۷۸۹ | Extended Arabic-Indic | U+06F0–06F9 |

The Persian digits are a variant of the Eastern family with code points of their own; Persian ۴ ۵ ۶ are shaped differently from Arabic ٤ ٥ ٦. The family has more members, such as the Devanagari (U+0966–096F) and Bengali digits. All three shapes in one line: 2026, ٢٠٢٦, ۲۰۲۶; and 1,234.5 = ١٬٢٣٤٫٥ = ۱٬۲۳۴٫۵.

In the PDF each shape is drawn with a font that has it: Vazirmatn, the default, has all three.

### 6.4 Math with Greek letters

- Circle area: A = π r²
- Euler's identity: e^(iπ) + 1 = 0
- Sum: ∑ (i=1 → n) i = n(n+1)/2
- Integral: ∫₀^∞ e^(−x²) dx = √π / 2
- In Persian — مجموع: ∑ (i=1 → n) i = n(n+1)/2
- Sets: A ∩ B ⊆ A ∪ B, x ∈ ℝ, ∀ε > 0 ∃δ > 0

### 6.5 LaTeX formulas

LaTeX is the typesetting language built on Donald Knuth's TeX and brought to its present form by Leslie Lamport in the 1980s; ever since, it has been the common language for formulas in scientific and educational papers, books and course notes. With the spread of AI models it is used more than ever: every large language model (LLM) reads and writes formulas in LaTeX, and their answers in mathematics, physics, chemistry and programming are full of `$…$` and `$$…$$`.

The three examples in this section — mathematics, chemistry and machine learning — come from real problems and are deliberately varied: from a simple inline formula to a matrix, a numbered equation and a chemical reaction, inside a paragraph, a list, a quote and a table cell. Reading the Markdown of these samples shows how Kelk works, and helps elsewhere too: an inline formula between `$…$` or `\(…\)`, a display formula between `$$…$$` or `\[…\]` on its own lines; an amount like $5 is not a formula. To have language models deliver formulas exactly this way, send them the code block at the end of this introduction at the start of the conversation.

In Word (.docx and .doc), Kelk writes every formula as Word's own equation, editable with a double click; for the look of the preview instead, choose "Pictures" under "Word (.docx / .doc)" in the "Formulas" group of Kelk's settings panel. Chemical formulas (written with mhchem, the LaTeX package for reactions, as `\ce{…}`) are always inserted as pictures, since their special reaction arrows have no character in Word's equations.

```prompt
When your answer contains mathematical, scientific or chemical formulas, write them in LaTeX so they can be rendered:
- Inline formulas: wrap them in single dollar signs, with no space just inside, e.g. $E = mc^2$
- Display formulas: put $$ alone on the line before and on the line after the formula, e.g.
  $$
  \int_0^1 x^2\,dx = \frac{1}{3}
  $$
- Chemistry: use the mhchem notation, e.g. $\ce{2H2 + O2 -> 2H2O}$
- Put any non-Latin words (e.g. Persian or Arabic) inside \text{...}, never directly in math mode, e.g. $\text{مساحت} = \pi r^2$
- Never put formulas in code blocks or inline code (no backticks), and do not escape their backslashes.
- Write amounts of money as plain text, e.g. 5 USD, so a dollar sign is never read as a formula.
```

#### Mathematics: probability, analysis and linear algebra

Adult height in a city is normally distributed with mean $\mu = 170$ and standard deviation $\sigma = 8$ cm, so $P(162 \le X \le 178)$ is the one-sigma probability, about $0.683$. For a sample of $n = 64$, the standard error of the mean is $\sigma_{\bar{x}} = \sigma / \sqrt{n} = 1$ and the 95% confidence interval is $\bar{x} \pm 1.96$.

$$
f(x) = \frac{1}{\sigma\sqrt{2\pi}}\, e^{-\frac{(x-\mu)^2}{2\sigma^2}}
$$

A test with sensitivity $P(+ \mid D) = 0.99$ and false-positive rate $P(+ \mid \neg D) = 0.01$, for a disease with prevalence $P(D) = 0.01$: Bayes' theorem shows a positive result is right only half the time.

$$
P(D \mid +) = \frac{P(+ \mid D)\,P(D)}{P(+ \mid D)\,P(D) + P(+ \mid \neg D)\,P(\neg D)} = \frac{0.0099}{0.0198} = 0.5
$$

The Taylor series of $e^x$ in three steps:

1. Every derivative is the same: $\frac{d^n}{dx^n} e^x = e^x$, so $f^{(n)}(0) = 1$.
2. The series: $e^x = \sum_{n=0}^{\infty} \frac{x^n}{n!}$ for every $x \in \mathbb{R}$, absolutely convergent.
3. With $x = i\pi$ and $e^{i\theta} = \cos\theta + i\sin\theta$ we reach Euler's identity.

> "The most beautiful formula" is often said to be $e^{i\pi} + 1 = 0$: it brings the five fundamental constants $0$, $1$, $\pi$, $e$ and $i$ together with three basic operations.

$$
A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}, \qquad
\det(A - \lambda I) = \begin{vmatrix} 2-\lambda & 1 \\ 1 & 2-\lambda \end{vmatrix} = (\lambda - 1)(\lambda - 3) = 0
$$

\[
\begin{aligned}
\int_0^1 x^2\,dx &= \left[\frac{x^3}{3}\right]_0^1 = \frac{1}{3} \\
\lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^n &= e \approx 2.718
\end{aligned}
\]

$$
\underbrace{1 + 2 + \cdots + n}_{n\ \text{terms}} = \frac{n(n+1)}{2}, \qquad
\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0} \tag{1}
$$

#### Chemistry: the Haber process

In the Haber process nitrogen $\ce{N2}$ and hydrogen $\ce{H2}$ become ammonia $\ce{NH3}$ over an iron catalyst. The reaction is exothermic ($\Delta H^\circ = -92\ \mathrm{kJ\,mol^{-1}}$), so by Le Chatelier's principle a lower temperature favors the product but slows the reaction; industry runs at about $450\,^{\circ}\mathrm{C}$ and $200\ \mathrm{atm}$.

$$
\ce{N2(g) + 3H2(g) <=>[\text{Fe}][450^\circ\text{C}] 2NH3(g)}
$$

$$
K_c = \frac{[\ce{NH3}]^2}{[\ce{N2}]\,[\ce{H2}]^3}, \qquad
\Delta G^\circ = -RT \ln K = \Delta H^\circ - T\,\Delta S^\circ
$$

How the rate depends on temperature (the Arrhenius equation):

$$
k = A\, e^{-E_a / RT} \quad\Longrightarrow\quad \ln\frac{k_2}{k_1} = \frac{E_a}{R}\left(\frac{1}{T_1} - \frac{1}{T_2}\right)
$$

| Substance | Formula | Role |
|---|:---:|---|
| Nitrogen | $\ce{N2}$ | reactant |
| Hydrogen | $\ce{H2}$ | reactant |
| Ammonia | $\ce{NH3}$ | product |
| Gas constant | $R = 8.314\ \mathrm{J\,mol^{-1}\,K^{-1}}$ | in $\Delta G^\circ = -RT\ln K$ |

Other reactions — thermal decomposition, a precipitate and beta decay:

$$
\begin{gathered}
\ce{CaCO3(s) ->[\Delta] CaO(s) + CO2 ^} \qquad \ce{Ag+(aq) + Cl-(aq) -> AgCl v} \\
\ce{^{14}_{6}C -> ^{14}_{7}N + e-} + \bar{\nu}_e
\end{gathered}
$$

#### Machine learning: training a classifier

A model with parameters $\theta$ gives each input $x$ the scores $z = Wx + b$, and softmax turns them into probabilities $\hat{y}_k = e^{z_k} / \sum_{j} e^{z_j}$. Training minimizes the cross-entropy loss $\mathcal{L}(\theta)$ with small steps $\eta$ against the gradient $\nabla_\theta \mathcal{L}$, toward $\theta^{*} = \arg\min_\theta \mathcal{L}(\theta)$.

$$
\mathcal{L}(\theta) = -\frac{1}{N} \sum_{i=1}^{N} \sum_{k=1}^{K} y_{ik} \log \hat{y}_{ik} + \frac{\lambda}{2} \lVert \theta \rVert_2^2
$$

The Adam optimizer, at each step $t$:

1. Gradient: $g_t = \nabla_\theta \mathcal{L}(\theta_{t-1})$
2. Moments: $m_t = \beta_1 m_{t-1} + (1-\beta_1)\, g_t$ and $v_t = \beta_2 v_{t-1} + (1-\beta_2)\, g_t^2$
3. Update: $\theta_t = \theta_{t-1} - \eta\, \hat{m}_t / (\sqrt{\hat{v}_t} + \epsilon)$ with $\hat{m}_t = \frac{m_t}{1-\beta_1^t}$ and $\hat{v}_t = \frac{v_t}{1-\beta_2^t}$

$$
\mathrm{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V
$$

\[
PE_{(pos,\,i)} = \begin{cases} \sin\!\left(pos / 10000^{i/d}\right) & i \text{ even} \\ \cos\!\left(pos / 10000^{(i-1)/d}\right) & i \text{ odd} \end{cases}
\]

| Metric | Formula |
|---|:---:|
| Precision | $P = \frac{TP}{TP + FP}$ |
| Recall | $R = \frac{TP}{TP + FN}$ |
| F1 | $F_1 = \frac{2PR}{P + R}$ |
| Accuracy | $\frac{TP + TN}{TP + TN + FP + FN}$ |

> Rule of thumb: a low training loss with a high validation loss means the model overfits — raise the regularization weight $\lambda$ or add data.

$$
\text{Precision} = \frac{\text{true positives}}{\text{all predicted positives}}
$$

### 6.6 Symbols and emoji

A browser finds another font by itself when a character is missing, and Word on Windows draws emoji with Segoe UI Emoji. A PDF has no such help: every character must come from a font embedded in the file. So Kelk embeds two helper fonts: DejaVu Sans for text symbols and Noto Emoji for emoji (monochrome in the PDF).

Status: ✓ done → next, ✗ failed, ☐ open, ☑ closed, ★ starred, ⚠ warning, ← ↑ ↓ ↔, ① ② ③, ░▒▓█.

Emoji: 👍 👍🏽 👨‍👩‍👧 🧑‍💻 🇮🇷 🇩🇪 1️⃣ in English text, and 😀 🚀 ✅ در متن فارسی.

**Bold ✓ 😀**, *italic ✓ 😀*, ***both ✓ 😀***.

### 6.7 Tables

The look of these tables — lines, fill and colors — is the **table style** in *Settings → Tables*: choose lines and a fill (for example a line under the header with a colored header and zebra stripes, or a full grid) and every output follows. A cell holding only digits, of any script, takes the direction of its table.

| Right (---:) | Center (:---:) | Left (:---) | Default (---) |
|---:|:---:|:---|---|
| English text | English text | English text | English text |
| متن فارسی | متن فارسی | متن فارسی | متن فارسی |
| 1,234,567 | 1,234,567 | 1,234,567 | 1,234,567 |

| # | Output | Description |
|---|---|---|
| 1 | DOCX | A standard Word document with real styles: headings, quotes, multi-level lists and tables; header and footer with logo, title, edition and page numbers. This cell is long on purpose, to check wrapping inside a cell. |
| 2 | PDF | موتور چیدمان خود کِلک: شکل‌دهی حروف، حرکت‌گذاری و قلم‌های جاسازی‌شده. |
| 3 | HTML | One standalone file. |

A table written in HTML, with `style` on itself or its cells, is a **designed table** (new in 3.8.0): it keeps its own fill, lines, padding, widths and text, and the table style does not apply. Each line of a cell has its own direction. A `<div style="page-break-after:always"></div>` starts a new page; a document that opens with a designed table and a page break has a **cover**, without a header or footer, the page numbers starting after it — this document opens with one. In PowerPoint the title slide is the cover. The convention, and a prompt to have a model write a cover, are in *Settings → Document → Markdown*.

<table style="width:100%;border:1pt solid #1F3864">
<tr><td colspan="2" style="background:#1F3864;color:#FFFFFF;text-align:center;padding:6pt">
<p style="font-size:14pt;font-weight:bold">جدول طراحی‌شده</p>
<p>A designed table</p>
</td></tr>
<tr><td style="background:#DEEAF6;width:40%;padding:4pt">رنگ، خط و پهنای خودش</td><td style="padding:4pt">Its own fill, lines and widths</td></tr>
</table>

### 6.8 Lists

- The first item is written long on purpose, to check line breaking inside a list item: the second and third lines must align with the text, not with the bullet.
- مورد دوم فارسی است و علامت و تورفتگی آن سمت راست است.
  - English sub-item under a Persian item
  - زیرمورد فارسی
    1. level three, one
    2. سطح سوم، دو
- Third item with 4k and ✓

1. Write the text
2. متن را در کِلک بچسبانید
   1. Check the preview
   2. خروجی بگیرید
3. Send the document

- [x] Draft with a model
- [x] پیش‌نمایش را ببینید
- [ ] Review in Word

### 6.9 Quotes

> This is an English quote with a Persian phrase «سند آماده» inside it.

> نقل‌قول فارسی در سند انگلیسی: پیش از فرستادن، سند را یک بار باز کنید.

> A quote with a list:
> - item one
> - مورد دوم
>
> > A nested quote with **bold text** and `inline code`.

> A quote with a table — the table stands at the start of the quote box:
>
> | Version | Date | Change |
> |---|---|---|
> | 1.0 | 2026-09-30 | First release |
> | 1.1 | 2026-10-23 | LaTeX formulas |

### 6.10 Code

Inline code in English text: `value = 2`, and in Persian `متغیر = 1`.

```js
// A comment in English — توضیح فارسی: جمع دو عدد
function add(a, b) {
  const msg = "سلام دنیا";
  return a + b;
}
```

```
┌──────┬────────┐
│ key  │ 42     │
├──────┼────────┤
│ name │ مقدار  │
└──────┴────────┘
```

````md
Documentation with a nested code block:

```python
def greet(name):
    return f"Hello {name}"
```
````

### 6.11 Images and links

![Kelk logo — نشان کِلک][kelk-logo]

Links: [CommonMark](https://commonmark.org) and [GitHub Flavored Markdown](https://github.github.com/gfm/).

---

## 7. For developers

Kelk's core, the `lib` folder, is a standalone library that works in any web project without this page: four builders with one shared API — `WordHtmlBuilder` (.doc), `DocxBuilder` (.docx), `PdfBuilder` (.pdf) and `HtmlBuilder` (.html) — plus `PreviewBuilder` (a live preview inside an element of your page, on `HtmlBuilder`'s logic and stylesheet, so the preview and the .html export draw the same; the preview of this page is one), `BidiCore` (every direction decision) and `MarkdownImporter` (the way back).

```js
const blob = await PdfBuilder.create()
    .registerFonts(window.PdfFonts)
    .configure({ fonts: { bidi: 'Vazirmatn', latin: 'Vazirmatn' }, toc: { levels: 2 } })
    .addFromHtml(html)
    .toBlob();
```

- **Fonts:** the PDF is not limited to the fonts that come with Kelk — for text, emoji, code or any other role, any font can be prepared with `tools/build/build-pdf-fonts.py`, as long as its owner's license allows it. Web fonts for the HTML output are added the same way (one base64 file).
- **PDF import:** `PdfImporter` (with `lib/pdf-import/`) turns a PDF back into Markdown, on pdf.js, from `file://`; every rule and its limits are in `lib/docs/PDFIMPORT.md`, its lab in `tests/pdf-lab/`.
- **Slides:** `PptxBuilder` (on PptxGenJS) makes the .pptx from the same HTML. It lays each slide out once, so its preview and the file match. The convention and its API are in `lib/docs/SLIDES.md`.
- **Details:** load order, every builder's API and more in `lib/README.md`.

---

## 8. What to check

- **Formulas:** the formulas of 6.5 look as in the preview in all four outputs — inline ones on the baseline, display ones centered, sharp when zoomed in Word (.docx).
- **Slides:** the slides sample (Slides view → sample) as PPTX. Check the title placeholders in the outline view, Edit Data on the two charts, the equations (double-click), the sections in Slide Sorter, the speaker notes, and the right-to-left decks mirrored (fa, ar).
- **Direction:** mixed paragraphs, numbers and brackets, nested Persian and English lists, tables and quotes look in all four outputs as in the preview.
- **Word:** the styles (Heading, Quote, List Paragraph, TOC) appear in the style gallery, and the table of contents stays right-to-left in right-to-left documents after "Update entire table".
- **PDF:** text can be selected and searched in Acrobat, diacritics sit on their letters, and the table of contents links work.
- **HTML:** the file opens the same way offline and on another computer.
- **The way back:** export this document as PDF and import that PDF again: headings, lists, tables and formulas should come back. Import a .docx and export it again too (section 1.5).

---

## 9. In memory of Saber Rastikerdar

Three of Kelk's fonts — Vazirmatn, Vazir Code and Sahel — are the work of the late [Saber Rastikerdar](https://github.com/rastikerdar), whose free and open fonts have made Persian text readable on the web, in software and in documents for years. May his memory be honored.

End of document. ✓

[kelk-logo]: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNDAgODAiIHdpZHRoPSIyNDAiIGhlaWdodD0iODAiPjxyZWN0IHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgcng9IjE4IiBmaWxsPSIjMWY2ZjVjIi8+PHBhdGggZD0iTTIyIDYwIEw1MiAyMCBMNjIgMjggTDMyIDY4IFoiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMjIgNjAgTDE3IDcyIEwzMiA2OCBaIiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuNyIvPjx0ZXh0IHg9IjEwMCIgeT0iNTIiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjM0IiBmb250LXdlaWdodD0iNzAwIiBmaWxsPSIjMWY2ZjVjIj5LZWxrPC90ZXh0Pjwvc3ZnPgo=

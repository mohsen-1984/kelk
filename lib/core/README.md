# lib/core/ — shared by every builder and importer

| File | Global | What it does |
|---|---|---|
| **bidi-core.js** | `BidiCore` | Every direction decision: document, blocks, runs; the table of contents, table widths, designed HTML |
| **bidi-view.js** | `BidiView` | BidiCore's decisions applied to HTML in a browser (classes) |
| **builder-base.js** | `BuilderBase` | The configuration surface the builders share: fonts, page, header/footer, options |
| **image-core.js** | `ImageCore` | Images: registered names, data URIs, URLs, SVG → PNG |
| **math-core.js** | `MathCore` | LaTeX formulas: MathJax 4 (local) → SVG / MathML, OMML ↔ TeX ([`../docs/LATEX.md`](../docs/LATEX.md)) |
| **markdown-importer.js** | `MarkdownImporter` | .docx, HTML and pasted rich text → Markdown; the PDF importer's last step too |
| **font-embed.js** | `FontEmbed` | Fonts embedded into a .docx or .pptx (loaded on demand) |

The load order and the API: [`../README.md`](../README.md).

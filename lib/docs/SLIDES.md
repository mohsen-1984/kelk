# Slides: Markdown → PowerPoint (`PptxBuilder`)

`PptxBuilder` turns plain GitHub Flavored Markdown into an **editable PowerPoint deck** (.pptx), in the
browser. It reads the same HTML as the other builders (marked's output, MathCore placeholders), so a
document needs no second format: a slide convention on top of GFM decides where slides begin and how
each is laid out. Everything here stays valid GFM — on GitHub the file reads as an ordinary document.

Why Markdown and not HTML: AI models write Markdown cleanly and consistently, the file reads without a
converter, and its few block types are exactly what slides need. Free HTML (positions, flex, grid,
gradients) has no faithful PowerPoint equivalent; a fixed vocabulary does.

## 1. Where slides begin

| Markdown | Slide |
|---|---|
| front matter `---` … `---` at the very top | the deck's settings (§5) |
| the first `#` | the **title slide**; the paragraphs under it — and a `###` right under it, and front matter `subtitle:` first — are its subtitle lines; a picture under it (`![Logo](…)`, an SVG too) is its **logo**, over the title |
| a later `#` | a **section slide** (numbered 01, 02 …) and a **PowerPoint section** (the slide sorter groups by it); the **last** `#` of the deck is the closing slide |
| `##` | a **content slide**; the heading is its title |
| `###` | a column heading (two or three of them make columns) |
| `---` between slides | not needed, and ignored |

## 2. What goes on a slide

| Markdown | On the slide |
|---|---|
| paragraphs, lists (2 levels), numbered lists | text; numbers stay Latin digits; bullets on the side of the text's direction |
| `- **Label** — detail` | a **lead item**: cards, steps, stats, timelines and diagrams are built from them (`—`, `–`, `-`, `:` all separate) |
| `- :rocket: **Label** — detail` | an **icon** before the label: any [Lucide](https://lucide.dev/icons) name, drawn white in a colored circle (a picture) |
| `- 🚀 **Label** — detail` | an **emoji** instead of an icon (text: PowerPoint draws it in color) |
| a table | a native table; header row in the primary color; in a right-to-left deck the first column on the right |
| a designed table (`lib/docs/DESIGNED.md`) | a native table with its own look: spans, fills, lines, padding, widths; never split across slides. A document's cover is left out, with a warning |
| `<!-- chart: column -->` right before a table | a **native chart** (§4) |
| `![description](url)` | a picture; next to a list it stands beside the text; `placeholder` (or an address that cannot be read) draws an image frame with the description |
| `> quote` | a quote slide when alone; a line starting with `—` is the speaker; a quote nested in it (`> >`) is shown as a muted inner quote — one level reads best |
| `> [!NOTE]` … (`TIP`, `IMPORTANT`, `WARNING`, `CAUTION`) | a **callout** at the bottom of the slide (GitHub alerts); one per slide |
| fenced code | a code box under its language (`python`, as the Word and PDF outputs label it), colored by highlight.js — as colored text runs, still editable; fences written inside a longer fence stay text; a block whose lines start in Persian or Arabic (a prompt) is right to left |
| code or a table inside a list item | left out, with a warning — put it after the list |
| `$$ … $$`, `$…$` | **PowerPoint's own equation** (OMML, editable in PowerPoint's equation editor), as in the Word output; programs that do not know them (LibreOffice, PowerPoint 2007) show the formula's picture — or, inline, its TeX. mhchem (`\ce{}`) stays a picture, or TeX inline (a warning says so) |
| `<!-- … -->` | **speaker notes** (any comment that is not a directive; several are joined) |

**Line spacing** (3.14.0) is never below 1.0 in the .pptx. A paragraph's spacing is taken against the single line of its
tallest font — right-to-left text in the text font, code in the code font, Latin letters in the Latin font — as
PowerPoint spaces it: the typo line when the font sets `USE_TYPO_METRICS`, else the Windows line (Vazirmatn 1.563 em,
Vazir Code Hack 1.201, DejaVu Sans Mono 1.165; `FONT_LINES` in `pptx-builder.js`, written by
`tools/build/build-font-lines.js` from the fonts Kelk ships). A font Kelk does not ship counts as 1.6 em for complex
scripts and 1.35 em for Latin text and code. The layout measures every box with the line actually drawn, and the
preview draws it too, so a title or a table cell set tighter than its font's own line gets the font's line, and a long
code block shrinks or continues on the next slide.

## 3. Layouts

Without a directive the layout follows the content (`autoLayout`, on by default):

| Content | Layout |
|---|---|
| one short paragraph alone (≤ 160 characters) | `statement` — large, centered |
| a quote alone | `quote` |
| two or three `###` | `columns` |
| a numbered list of lead items (2–6) | `steps` |
| lead items that all have sub-items or icons (2–6) | `cards` |
| one picture or chart with a list or paragraphs | `image` — picture at the end side |
| lead items with icons | rows of icon, label and detail |
| anything else | `bullets` — the text flows; a long list or table continues on the next slide (`split`) |

In a SmartArt graphic that shows an item's detail or sub-items as bulleted lines inside its shape (Basic Block List,
Basic Chevron Process, Pyramid List, Basic Cycle), those lines take the deck's **second-level bullet**, as a list's
sub-items do — ▪ (Wingdings «§») under the default ❑ — instead of Office's own • (3.14.0).

A `bullets` slide writes its first text — a plain list and the paragraphs around it — in its layout's **body
placeholder** (3.14.0), not in a text box: PowerPoint's outline view shows it, and Reset Slide and a change of layout
keep it. The layout's placeholder takes the deck's list style (both bullets, the size, the color, no space before) at
the place of the first such slide; each slide keeps its own place and size. Autofit stays off. Other layouts keep
their text boxes.

A **directive** — a comment whose first word is `layout`, `slide`, `chart` or `diagram`, followed by a
colon — chooses explicitly. Flags are bare words, options `key=value`:

```markdown
## How it grew
<!-- layout: timeline vertical highlight=3 -->
```

| `layout:` | From | Options |
|---|---|---|
| `bullets` | anything | — |
| `statement` | paragraphs | — |
| `cards` (`blocks`) | lead items (sub-items, icons) | `cols=N`, `blocks` |
| `steps` | a list of lead items | — |
| `stats` | lead items whose label holds a number → big tiles; the rest beside them | `row`, `column` |
| `timeline` | lead items: label = date (its first token holding a digit large — «decade 1980»: 1980 — else its first word), detail = event; a paragraph after it is a caption | `horizontal`, `vertical`, `numbered`, `highlight=N` — automatic: vertical above 6 items or with long text (`slides.timeline` sets the default) |
| `agenda` | a list — or **nothing**: then the section titles (`#`) that follow, numbered | — |
| `columns` (`two-column`, `three-column`) | `###` headings, or the blocks split evenly | `cols=N` |
| `process` | lead items → chevrons with the detail under them | `vertical` |
| `cycle` | lead items around a circle, arrows from each to the next; details listed beside | — |
| `pyramid`, `funnel` | lead items, top first; details beside each level | `pyramid`: `list` |
| `hierarchy` (`org`, `tree`) | a nested list → a tree (up to 4 levels) | `titles` |
| `matrix` | four lead items, or four `###` | — |
| `venn` | two or three lead items; a paragraph after the list is what they share | — |
| `quote`, `image`, `table`, `chart` | as their names say | `image`: `full`, `start` |

A `statement` or `quote` directive on a slide that also holds a chart, table, list or picture would leave
them out: the layout then follows the content, with a warning.

`diagram: NAME` is the same as `layout: NAME`. An unknown name, or a misspelled directive (`layot:`),
gives a warning instead of becoming a note.

`slide:` — `bg=dark|light|soft|primary|accent|#RRGGBB`, `hidden` (kept in the file, skipped in the
show), `number=off`, `footer=off`.

## 4. Charts

```markdown
<!-- chart: column labels -->

| Model | Parameters (billions) |
|---|---|
| GPT-2 | 1.5 |
| GPT-3 | 175 |
```

The first column holds the categories, every other column with numbers is a series (its header the
series' name). Numbers may have separators, `%`, and Persian or Arabic-Indic digits. Types: `column`,
`bar` (horizontal), `line`, `area`, `pie`, `doughnut`, `radar`; flags `stacked`, `percent`, `labels`;
`title="…"`. The chart is PowerPoint's own (Edit Data opens its sheet in Excel). In a right-to-left
deck the first category stands on the right and horizontal bars grow to the left.

## 5. Front matter and settings

```markdown
---
title: AI Literacy
subtitle: Generative AI for everyone
footer: AI literacy | a Kelk slides sample
dir: ltr
theme: corporate-blue
aspect: 16:9
presenter: …
tagline: …
classification: Internal
contact: hello@example.com
logo: logo (the page's logo), https://… or a data URI
date: …
---
```

`title` (the file's title and the default footer), `subtitle` (the title slide's first subtitle line), `footer` (`''` for none), `dir` (`rtl` | `ltr`;
otherwise from the text, BidiCore), `theme`, `primary` / `accent` (`#RRGGBB`), `aspect` (`16:9` | `4:3`),
`presenter` (a line "Presenter: …" on the title slide, the label in the deck's language — ارائه‌دهنده,
المقدِّم), `author` and `date` (a line under it), `tagline` (the brand line at the foot of the title and
closing slides), `logo` (a picture: on the title, section and closing slides, and at the end of every
title row, as a letterhead; `logo` names the page's logo — in Kelk the one in Settings; one that cannot be read
falls back to the page's logo with a warning; never recolored: where its outer edge stands out less than 3:1 from
what is under it, a soft plate goes behind it — light on a dark area, dark on a light one, the theme's light or dark
color at 88%, placed when it stands out from the slide (3:1) and keeps at least 85% of the logo's contrast there; from
3 to 4.5:1, a subtle scrim instead — white or black at 20%, by the same polarity, only where it raises the contrast by
a tenth (a mid green on white stays as it is); never both, never for a logo on an opaque tile of its own; kept as
SVG in the .pptx, with a small PNG for programs without SVG), `classification` (a small badge — «Internal», «محرمانه» — on every slide),
`contact` (a line on the closing slide), `bullet` (`•` `○` `▪` `❖` `➢` `✓` `❑` `–`, or disc, circle, square,
diamond, arrow, check, box, dash) and `decoration` (`steps` | `bar` | `none`: the mark beside the titles and
on the title slides; each theme has its own). The deck's own settings win over the builder's. In Kelk
they are the deck's defaults: Settings → Slides shows them, and a value picked there overrides them for
that document only.

`configure({ slides: { … } })`:

| Option | Default | |
|---|---|---|
| `theme` | `'modern-emerald'` | `modern-emerald`, `scholarly-blue`, `corporate-blue`, `tech-dark` (dark slides), `tech-warm`, `minimal-mono`, `ocean-teal`, `sunset-coral`, `forest-green`, `royal-purple` — 1.0's first names still work (`kelk`, `pasargad`, `ocean`, `graphite`) |
| `primary`, `accent` | `null` | `'#RRGGBB'` over the theme's |
| `titleStyle` | `'dark'` | title and section slides `dark` or `light` |
| `aspect` | `'16:9'` | or `'4:3'` |
| `size` | `'medium'` | body text `small`, `medium`, `large` |
| `minScale` | `0.7` | text shrinks to this before a warning |
| `numbers`, `sectionNumbers`, `notes` | `true` | slide numbers, 01/02 on sections, notes in the file |
| `decoration` | `'auto'` | `steps`, `bar`, `none` — `auto`: the theme's (Scholarly Blue and Forest Green: steps; Minimal Mono: none; the others: bar) |
| `smartArtStyle` | `'simple'` | SmartArt's style preset: `simple`, `outline`, `subtle`, `gradient`, `colorful` (3.14.0, [the presets](../../tools/smartart/CATALOG.md#kelks-styles)); front matter `smartart-style:` |
| `bullet` | `'❑'` | the list bullet (a second level takes `–` or `•`; under ❑ the small square ▪). ❑ and ▪ are written as Wingdings «q» and «§», Office's own pair (3.14.0); another symbol than • – is drawn in Segoe UI Symbol |
| `logo`, `logoSrc`, `logoFrom` | `'all'`, `null`, `'auto'` | where the logo goes (`all`, `cover`; `none` as `logoFrom: 'none'`); `logoSrc`: the page's logo; which logo: `auto` (the deck's `logo:`, else `logoSrc`), `page` (`logoSrc` only), `deck` (the deck's only), `none` |
| `sections` | `true` | PowerPoint sections: the slides before the first section under the deck's title, then one for each `#` |
| `smartArt` | `true` | diagrams as PowerPoint's SmartArt (below); `false`: shapes. Needs `smart-art-parts.js`, `smart-art-tree.js` and `smart-art.js` loaded; without them, shapes |
| `codeLanguage` | `true` | the language over a code block (`configure({ codeBlock: { showLanguage, fallbackLabel } })` as for the other builders) |
| `equations` | `true` | formulas as PowerPoint equations (`false`: pictures only) |
| `footer` | `null` | `null` → the deck's title; `''` → none |
| `autoLayout`, `split` | `true` | layouts from the content; long lists (`maxBullets` 7 lines) and tables (`maxRows` 8) continue |
| `timeline` | `'auto'` | `horizontal`, `vertical` |
| `labels` | by language | `{ rtl: { continued, image, agenda, part, presenter, intro }, ar: {…}, ltr: {…} }` — `ar` for an Arabic deck |
| `icons` | — | `function (name) → the inner markup of a 24×24 SVG` (Kelk passes Lucide; without it `:name:` icons warn) |

**SmartArt** (3.10.0; Office's own layouts only since 3.14.0): in the .pptx these slides are SmartArt graphics, so an
item added in PowerPoint is laid out by itself. The preview shows Kelk's shapes.

| Slide | Graphic |
|---|---|
| `timeline` | Small Dots Horizontal, or Vertical; Basic Timeline for 9 to 12 items not asked vertical; the `highlight=N` item's shapes in the accent color |
| `timeline numbered`, `steps` | Numbered Dots Horizontal, or Vertical |
| `process` | Basic Chevron Process |
| `cycle` | Basic Cycle |
| `pyramid` | Basic Pyramid, each detail beside its level; `pyramid list`: Pyramid List |
| `hierarchy` | Organization Chart; Name and Title Organization Chart (`- **Name** — title`) when every item has a detail, or with `hierarchy titles` |
| `blocks` (or `cards blocks`) | Basic Block List; plain `cards` stay shapes |
| `cards` with a Lucide icon on every item | Icon Circle Label List; Horizontal Picture List when the details are too long for it (5 items at most); the icon drawn at the picture slot's shape, so it is never stretched |
| `venn` | Basic Venn; Radial Venn when a paragraph follows the list (what they share, in the center circle) |
| `matrix` | Basic Matrix (four labeled items) |

In the last three, the layout has no second level apart from its items, so an item's label and its detail are one
point: the label bold, the detail after a line break. Such a graphic is kept only where its text reads at 12 pt or more
(14 pt for Icon Circle Label List) at the size below; otherwise the slide keeps Kelk's shapes. The test decks
`smartart-forms-ltr/rtl` show each case, and the slides files build them a second time with SmartArt off
(`…-shapes.pptx`), to compare.

Each layout takes at most the items its catalog row allows; more, and the slide keeps Kelk's shapes. The text takes the
graphic's style colors, so a style or color set chosen in PowerPoint keeps it legible. Office sizes the text to fill the
shapes, up to 65 pt, far larger than the slide's text; so Kelk writes the size of every item and detail (`custT`: the
graphic keeps it when items are added in PowerPoint): items at most 24 pt and details at most 18 pt (× the deck's size
factor; every level of a tree, and a center's items, count as items), at the largest size at which every word stays whole
in its box. The boxes are PowerPoint's: `tools/build/build-smartart.js` measures, in each layout's reference deck, the
text boxes PowerPoint drew (its drawing part), and the builder scales them to the slide's box and the number of items
(by the layout's orientation; shapes that keep their proportions take the smaller of the width's and the height's
scale, so the text may come out smaller than its room, not larger). Basic Chevron Process keeps the rule of Kelk's own
chevrons (a chevron 0.4 as tall as wide, its text between its points, the details 0.8 of its width under it). A text
that does not fit even at 8 pt (long words in a layout's most items) is written at 8 pt. The test decks
`smartart-all-ltr/rtl` show every layout at its fewest, typical and most items. The graphic's style is the deck's
**SmartArt style preset** (`smartArtStyle`, Settings → Slides): Simple, Outline, Subtle, Gradient or Colorful, each
one of PowerPoint's SmartArt Styles and one color set ([the catalog](../../tools/smartart/CATALOG.md#kelks-styles)).

`smartart` or `shapes` in the layout comment (`<!-- layout: process shapes -->`) chooses for one slide, whatever the
option says. Shapes stay where SmartArt could not hold everything: icons (but on a hierarchy, which draws none, and
icon cards above; an emoji is no picture),
formulas, links, struck, underlined, raised, lowered, highlighted or colored text, sub-items outside a hierarchy or
blocks, a vertical process, more than eight items on a horizontal timeline, a cycle of fewer than three. A caption
under a process or a timeline and the text beside a cycle are text boxes. The theme's accents 1 and 2 become the
deck's colors.

**A layout by its gallery name** (3.14.0): the layout comment may name one of the SmartArt layouts Kelk writes by
its name in PowerPoint's gallery, in any case — `<!-- layout: Vertical Block List -->`; other words may follow it
(`smartart`, `shapes`). The 30 layouts, their content patterns, numbers of items and forms are in the catalog's table
[Kelk's layouts](../../tools/smartart/CATALOG.md#kelks-layouts). A form name itself wins over a gallery name; a gallery name
the catalog marks as colliding keeps the form's reading (`pyramid list` is the pyramid form with its `list` word, the
same graphic). A named layout covers the slide's content box when the slide
is one list of its pattern — L1 items only, L2 `**Label** — detail`, L2+ sub-items too, P an icon (`:name:`) on every item,
T a tree, C one item with its items under it, N a fixed count — and of its number of items. Otherwise the slide keeps
the layout's form, with the slide-check note «the SmartArt layout "…" does not fit this content»; an unknown name is an
unknown layout, as before. With SmartArt off, or `shapes` in the comment, the form is drawn, as in the preview. Its text
takes the graphic's style colors, not Kelk's; a detail goes where the layout shows it — the title box of Name and Title
Organization Chart, a second line in a tree's box, else a sub-item; Numbered Dots and Numbered Title List get their
numbers. A picture layout's icons are PNG pictures in the graphic's picture places: white on a colored shape (Icon
Circle Label List), dark elsewhere. The presentation tree of a named layout is generated from its definition
(`smart-art-tree.js`), the same as PowerPoint writes it for every one of the 30 (tests/unit/smartart-tree.test.js). Text
capped at a size (`custT`, a capped graphic keeps its size when items are added in PowerPoint) is the mechanism 3.14.0's
layouts use where Office's text would grow past the title's size.

**Diagrams that stay shapes** (3.10.0) are one group in the .pptx, unless an equation is on the slide; a hierarchy's
lines are connectors glued to their boxes. What a layout draws is named for the Selection Pane («Cards 1»).

Front matter written without its `---` lines is read too, when every line is a known key and a heading follows. An
arrow typed as `-->` in a speaker note is read as →.

Fonts come from `fonts` (`bidi`, `latin`, `code`) as for Word: PowerPoint names fonts, so they must be
installed where the deck is shown — or embedded: Kelk's export (Settings → Fonts → Embed fonts, on by default)
embeds the fonts it ships that the deck uses, regular and bold, as Embedded OpenType (`lib/core/font-embed.js`); the
library itself only names them. Each run is split by script, so Persian/Arabic text takes the bidi
font and English the Latin font, each with its own language tag.

## 6. API

```js
const { html, meta } = PptxBuilder.markdownToHtml(md);      // front matter, marked (global), comments kept
const b = PptxBuilder.create()
    .configure({ fonts: { bidi: 'Vazirmatn', latin: 'Calibri', code: 'Consolas' },
                 slides: { theme: 'scholarly-blue', icons: name => lucideInnerSvg(name) } })
    .addFromHtml(html).setDeck(meta);

const model = await b.model();                              // the laid-out deck
el.innerHTML = PptxBuilder.previewHtml(model, { notesLabel: 'Speaker notes' });
PptxBuilder.markOverflow(el);                               // indexes of slides whose text overflows
const blob = await b.toBlob(model);                         // or toArrayBuffer(), toPptx() (PptxGenJS)
// a large deck: toBlob(model, { onProgress(step, done, total) }) — 'build', 'write', 'slides' (done of the slides),
// 'zip' (done of 100); most of the time is in write and zip
```

`addFromMarkdown(md)` does the first two steps at once. A sanitizer between marked and the builder
must keep `data-kelk-comment` (DOMPurify keeps `data-*` by default). `model.slides[i]`: `layout`,
`warn` (`{ code, arg }`, codes in `PptxBuilder.WARNINGS`), `notes`, `shapes`. Static:
`THEMES`, `LAYOUTS`, `CHARTS`, `frontMatter`, `protectComments`, `previewCss`.

**One model, two renderings.** Every slide is laid out once into positioned shapes (inches on a
10 × 5.625 or 10 × 7.5 slide, written left to right and mirrored for a right-to-left deck); the preview
and the .pptx are both drawn from it. Text is measured on a canvas in the bidi font and shrunk to fit.
Titles sit in real title placeholders (slide layouts `KELK_TITLE`, `KELK_SECTION`, `KELK_CONTENT`, and
`KELK_CONTENT_2` … where slides of a kind differ). The logo, its plate or scrim and the classification badge are the
layouts' graphics, not the slides' — one layout per kind of slide and background the theme names (3.14.0); a slide
with a color of its own (`bg=#RRGGBB`) keeps its logo on the slide; footer and slide number are real placeholders in the master, the layouts and the
slides (`footer=off`, `number=off` leave a slide without them), so Insert → Header & Footer works.
The logo's alternative text is the deck's title in its language («{title} logo», «لوگوی {title}», «شعار {title}»).
The layouts' shapes are named for the Selection Pane: `Logo`, `Logo plate`, `Logo scrim`, `Classification`, `Title`, `Footer`, `Slide Number`; the logo is
one SVG part shared by every layout. Every picture is stored once in the file, however many slides show it (PptxGenJS
stored one copy per slide), and an SVG keeps its drawing with a small PNG beside it for programs without SVG. **To change the logo in PowerPoint:** View → Slide Master, then on each `KELK_`
layout right-click the logo → Change Picture; every slide follows (a slide of its own color: on the slide).

Charts are PptxGenJS's, written in the ECMA-376 schema's order as PowerPoint writes them (3.14.0: two axis ids per
chart group, a line chart's grouping, invertIfNegative in bar series only, a line series' marker before its labels);
`tests/pptx-validate.js` checks them against the schema with no exception. A table's first row is marked as its header
(`firstRow`), as screen readers and PowerPoint's Accessibility Checker expect; pictures, charts and SmartArt carry
alternative text and every slide a title placeholder. A shape with no text of its own (a card's background, a bar, a
dot, a connector) is marked decorative; a diagram's group takes its texts as alternative text, a table its header row.
Every text's color stands out from what is under it by WCAG's ratio — 4.5:1, or 3:1 for large text (18 pt, or 14 pt
bold): a theme color short of it is moved toward black on a light area or toward white on a dark one, by the least
step that reaches it. A designed table keeps its author's colors.

## 7. Direction (BiDi) in PowerPoint

PowerPoint decides direction by run, not by paragraph alone: a neutral character (space, «», brackets,
dashes) inside an English (`en-US`) run is laid out left to right, and digits inside a Persian run are
drawn as Persian digits. So every run is split by script before it is written:

- right-to-left letters → the bidi font, the text's language (`fa-IR`, `ar-SA`, `he-IL`);
- Latin letters, and digits right after them (`GPT-3`, `Windows 11`) → the Latin font, `en-US`;
- other digits (with `. , : /` between them) → `en-US`, so they stay Latin digits;
- neutrals between two letters of one script join them (`Edit Data`, `text-to-image`); elsewhere they
  take the paragraph's side, so «Edit Data», (Histories) and `2012–2017` keep their places.

The classes are decided over the whole paragraph, so a bracket at the end of a bold run sees the
letters of the next one; a neutral piece takes its side's language (the paragraph's on the right-to-left
side). Each run also says its direction as PowerPoint stores it (`<a:rtl val="1"/>`), and each paragraph
keeps one `pPr` (PptxGenJS writes one per run). The theme's complex-script fonts are the bidi font, so
chart text and a new text box are not drawn in Times New Roman.

Speaker notes get the same treatment: each line is a paragraph with its own direction and alignment, in
the deck's fonts. Inline code keeps its text as one left-to-right run. A list keeps one direction — its
items' when they agree, the deck's when they are mixed.

## 8. The preview

`previewHtml(model, { eager: 2 })` draws the first two slides and leaves the others as empty boxes of the
right size (`data-lazy`); `previewSlide(model, i)` draws one when it comes into view (Kelk uses an
IntersectionObserver). `markOverflow(el)` accepts the whole preview or one `.kelk-slide`.

## 9. Limits

- Equations are drawn by PowerPoint (Cambria Math): their width can differ a little from the preview's.
- No animations or transitions; no speaker-notes formatting (plain text).
- The library names fonts; Kelk's export embeds the fonts it ships (§5). A font that is neither installed nor
  embedded is replaced by PowerPoint. The preview uses the page's fonts.
- Picture addresses must be readable by the page: a data URI, a registered name (Kelk's dropped and
  pasted images), or a URL that allows CORS.
- Text that still does not fit at `minScale` overflows — the preview marks it, a warning names it.
- SmartArt is laid out by PowerPoint when it opens the deck: LibreOffice draws it only roughly (chevrons the wrong way,
  pyramids missing, only the first number), Google Slides and Keynote are unchecked — `smartArt: false` for those. In
  Office's own graphics PowerPoint also picks the text's size, so short steps come out large.
- **SmartArt's ids must look random** (3.10.0). The same deck, with the same graphics, opened clean with random GUIDs as
  `modelId` and asked for a repair with GUIDs that counted up (the owner's checks, 2026-12-08: nine decks, one change at
  a time). The schema allows both. `smart-art.js` draws them from a seeded generator, so a deck still gives the same
  file, and the slides suite fails on ids that start alike.
- **`presentation.xml` keeps PptxGenJS's order, not the schema's** (3.9.1). 3.9.0 moved `notesMasterIdLst` before
  `sldIdLst`, as the ECMA-376 schema orders them. The schema check passed, and the decks opened in the PowerPoint
  Kelk was checked with, but on two PCs with Office Professional Plus 2024 one offered a repair («PowerPoint found
  a problem with content…») and the other could not read the deck at all («Sorry, PowerPoint can't read…»), for
  every deck. Found by building the same deck with one change at a time; only putting the order back opened it on
  both. So `dropDefaultLayout` leaves the order alone, `tests/pptx-validate.js` allows that one schema message, and
  the slides suite fails when the schema's order comes back. A valid schema is not proof that PowerPoint opens a
  deck: a change to a deck's package (its parts, their order, its relationships) is checked in PowerPoint before a
  release, on more than one version where possible.

For AI models, Kelk's Settings → Slides → «Copy the PowerPoint prompt» (or «Download …», a .md file: the same text) gives
this convention as one English prompt for models weak and strong (`scripts/slidesprompt.js`, loaded on the first click;
at most 10,000 characters, 3.14.0). It opens with a skill's front matter (`name: kelk-powerpoint`, `description`), so the
same file can be added as a skill; the deck's own front matter is separate. Its first line says what Kelk is, with the
link to its repository (a model need not visit it), as the cover prompt's does. Each form's item count is its SmartArt
layout's, from the catalog (`timeline numbered` 3 to 8, `blocks` 2 to 9, `cards` 2 to 6); a plain list has 3 to 6 bullets;
`<br>` in a table cell is plain GFM and allowed. It holds: the output contract (a .md file when the model can
create files, otherwise only the Markdown, nothing around it), the content patterns and their Markdown, one line per
SmartArt layout from the [catalog](../../tools/smartart/CATALOG.md#kelks-layouts)'s prompt line, the mix and variety
rules, a short complete example deck and a self-check. Text a model writes before the deck (a «Here is your deck:»)
is dropped when it comes into Kelk, and the report of the text coming in says so.

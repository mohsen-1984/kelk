# tests/slides-decks/ — Test decks to open in PowerPoint

Markdown decks of our own text that `tests/slides-files.js` turns into .pptx files, left to right and right to left, for
a check by eye in PowerPoint (`lib/docs/SLIDES.md` §9). CI's *builders* job uploads them, with the three slides
samples, as the artifact `slides-files`: on a pull request, open *Checks* → *builders* → *Summary* → *Artifacts*.

The SmartArt decks (`smartart-named-*`, `smartart-forms-*`) and the samples are built twice, the second time with
SmartArt off (`…-shapes.pptx`), and each must hold every list item's text — its label and its detail — in its slides or
its SmartArt (3.14.1): a lost one fails the run, as a layout drawn as shapes once kept only its center.

| File | What it shows |
|---|---|
| **smartart-auto-ltr.md**, **smartart-auto-rtl.md** | Every graphic Kelk picks from a slide's form (3.14.0): Office's layouts, the text cap at the title's size (short process items), the highlighted dot, Basic Timeline for 10 items. |
| **smartart-style-*.md** | The five SmartArt style presets (front matter `smartart-style:`), the same five graphics in each, right to left: to choose the default. |
| **logo-*kind*-*theme*.md** | The logo's backdrop (3.14.0): five synthetic logos (thin, two-tone, light, dark, mid green) on a light and a dark theme, each on every background (default, soft, light, dark, primary, accent, two colors of the slide's own): a plate under 3:1, a scrim from 3 to 4.5:1 where it helps, nothing above; a slide of its own color keeps its logo on the slide. |
| **smartart-forms-ltr.md**, **smartart-forms-rtl.md** | Venn (two and three items, with and without a shared text), matrix (short and too long details) and icon cards (short, long, six long) as SmartArt (3.14.0); the slides files build each a second time with SmartArt off (`…-shapes.pptx`), to compare with Kelk's shapes. |
| **smartart-all-ltr.md**, **smartart-all-rtl.md** | Every SmartArt layout at its fewest, typical and most items, with long words (3.14.0): no text larger than 24 pt, no word broken; the slides suite checks every text carries a size. |
| **smartart-named-ltr.md**, **smartart-named-rtl.md** | Each of the 30 SmartArt layouts named by its gallery name, with content of its pattern (3.14.0): the tree generated from its definition, pictures in the picture layouts. Pyramid List is read as the pyramid form with its `list` word (marked as colliding in the catalog: the same graphic). |
| **text-ltr.md**, **text-rtl.md** | Line spacing (titles, lists, table cells, code, the quote mark), the Wingdings bullets of both levels, plain lists in the layout's body placeholder (3.14.0). |

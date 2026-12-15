/**
 * Slides test corpus — var SLIDES_CORPUS = [...], run by slides-suite.html through PptxBuilder.
 * Each case: { name, md, config?, expect } — expect may hold:
 *   slides       number of slides
 *   layouts      { index: 'layout' } (the layout chosen; 'timeline' matches 'timeline vertical')
 *   notes        number of slides with speaker notes
 *   warn         warning codes that must appear (anywhere in the deck)
 *   noWarn       true: no warning at all
 *   dir          'rtl' | 'ltr'
 *   charts       number of native charts in the .pptx
 *   hidden       number of hidden slides in the .pptx
 *   text         strings that must be in the .pptx's slide XML
 *   titles       slide titles in order (in title placeholders)
 *   runs         strings that must be whole runs (<a:t>…</a:t>): the script pieces of BiDi text
 *   notesRtl     true: the speaker notes have a right-to-left paragraph
 *   oneParaCells true: every table cell holds one paragraph (its text has no line break of its own)
 *   noXml        regexes that must not match the slides' XML
 *   layoutXml    regexes that must match the layouts' XML (all of them together)
 *   masterXml    regexes that must match the slide master's XML
 *   footers      per slide: whether it has the footer placeholder
 *   numbers      per slide: whether it has the slide number placeholder
 *   bodies       per slide: whether its text is in the body placeholder (3.14.0)
 *   preview      strings that must be in the preview's text
 *   mediaOnce    true: no two pictures in the file hold the same bytes
 *   mediaMax     at most this many pictures in ppt/media/
 *   svg          true: SVG pictures (svgBlip) are in the file; false: none
 *   svgMax       at most this many SVG pictures (one per drawing, wherever it is placed)
 *   pngMaxKB     no PNG in ppt/media/ is larger than this many KB
 *   plates       the number of plates behind a logo (all slides)
 *   scrims       the number of scrims behind a logo (all slides)
 *   logo         a piece of the logo's source that every logo shape has; false: no logo at all
 */
/** A second logo (the page's: Kelk's logo in Settings), for the logo cases. */
var LOGO_B = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDgwIDgwIj48Y2lyY2xlIGN4PSI0MCIgY3k9IjQwIiByPSIzNiIgZmlsbD0iIzFGNEU5OSIvPjwvc3ZnPg==';

var SLIDES_CORPUS = [
    {
        // the logo's alternative text from the deck's title, in its language (3.9.0): «لوگوی …», «… logo»
        name: 'logo-alt-text',
        md: '---\ndir: rtl\n---\n\n# باغ گل\n\n## یک\n\n- الف\n',
        config: { slides: { logoSrc: LOGO_B } },
        expect: { noWarn: true, layoutXml: ['name="Logo" descr="لوگوی باغ گل"'] }
    },
    // the slide master (3.9.0): the logo and the classification badge are the layouts' graphics (on no slide); footer and
    // slide number are real placeholders (ftr idx 11, sldNum idx 12) in the master, the layouts and the slides —
    // Insert → Header & Footer works; footer=off / number=off leave a slide without them
    {
        name: 'slide-master',
        md: '---\nclassification: Internal\nfooter: Garden club\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCAxMjAgNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHJ4PSIxMiIgZmlsbD0iIzFGNEU5OSIvPjwvc3ZnPg==\n---\n\n# Master\n\n## One\n\n- a\n\n## Two\n<!-- slide: footer=off -->\n\n- b\n\n## Three\n<!-- slide: number=off -->\n\n- c\n',
        expect: { slides: 4, noWarn: true, titles: ['Master', 'One', 'Two', 'Three'],
            noXml: ['descr="Master logo"', '<a:t>Internal</a:t>', 'idx="4294967295"'],
            xml: ['name="Title"', '<p:ph type="ftr" sz="quarter" idx="11"/>(?:(?!</p:sp>)[\\s\\S])*<a:t>Garden club</a:t>', '<p:ph type="sldNum" sz="quarter" idx="12"/>'],
            svgMax: 1,
            layoutXml: ['<asvg:svgBlip ', 'name="Title"', '<p:cNvPr id="\\d+" name="Logo" descr="Master logo"', '<p:cNvPr id="\\d+" name="Classification"[^>]*>(?:(?!</p:sp>)[\\s\\S])*prst="roundRect"(?:(?!</p:sp>)[\\s\\S])*<a:t>Internal</a:t>', '<p:ph type="ftr" sz="quarter" idx="11"/>', '<p:ph type="sldNum" sz="quarter" idx="12"/>'],
            masterXml: ['name="Footer"/>', 'name="Slide Number"/>', '<p:ph type="ftr" sz="quarter" idx="3"/>', '<p:ph type="sldNum" sz="quarter" idx="4"/>', '<p:hf hdr="0" dt="0"/>'],
            footers: [false, true, false, true], numbers: [false, true, true, false], preview: ['Garden club', 'Internal'] }
    },
    // a soft plate behind the logo where its outer edge does not stand out (3.9.0): under 4.5:1 against what is under it
    // on that slide; a light plate on a dark area, a dark one on a light area, when it stands out from the slide and keeps
    // 85% of the logo's contrast; never recolored, never for a logo on a tile of its own. A dark blue logo: a plate on the dark title
    // slide only
    {
        name: 'logo-plate-dark-title',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDgwIDgwIj48cGF0aCBkPSJNNDAgNCBDNjQgMjAgNzAgNTIgNDAgNzYgQzEwIDUyIDE2IDIwIDQwIDR6IiBmaWxsPSIjMUY0RTk5Ii8+PC9zdmc+\n---\n\n# Plates\n\n## One\n\n- a\n- b\n\n## Two\n\n- c\n',
        expect: { noWarn: true, plates: 1 }
    },
    {
        // a mid green logo (#2F8F34): 3.3:1 on the dark title slide, 4.2:1 on white — from 3 to 4.5:1 only a scrim, by
        // polarity (3.14.0): a light one on the dark slide and a dark one on white would both lower it, so none
        name: 'logo-plate-mid-green',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDgwIDgwIj48cGF0aCBkPSJNNDAgNCBDNjQgMjAgNzAgNTIgNDAgNzYgQzEwIDUyIDE2IDIwIDQwIDR6IiBmaWxsPSIjMkY4RjM0Ii8+PC9zdmc+\n---\n\n# Plates\n\n## One\n\n- a\n- b\n\n## Two\n\n- c\n',
        expect: { noWarn: true, plates: 0, scrims: 0 }
    },
    {
        // a dark blue logo on a dark theme: a plate on every slide
        name: 'logo-plate-dark-theme',
        md: '# Plates\n\n## One\n\n- a\n- b\n\n## Two\n\n- c\n',
        config: { slides: { theme: 'tech-dark', logoSrc: LOGO_B } },
        expect: { noWarn: true, plates: 3 }
    },
    {
        // a near-white logo on white slides: a dark plate there; none on the dark title slide
        name: 'logo-plate-light-logo',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDgwIDgwIj48Y2lyY2xlIGN4PSI0MCIgY3k9IjQwIiByPSIzNiIgZmlsbD0iI0Y0RjRGNCIvPjwvc3ZnPg==\n---\n\n# Plates\n\n## One\n\n- a\n- b\n\n## Two\n\n- c\n',
        expect: { noWarn: true, plates: 2, layoutXml: ['name="Logo plate"(?:(?!</p:sp>)[\\s\\S])*<a:srgbClr val="17322B"><a:alpha val="88000"/></a:srgbClr>'] }
    },
    {
        // a white logo (3.14.0): 3.6:1 on a slide of its own teal → a dark scrim there (5.3:1), with the logo and the scrim
        // on that slide, not on a layout; 1:1 on white → a dark plate (on the content layout); none on the dark title
        name: 'logo-scrim-own-color',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDgwIDgwIj48cGF0aCBkPSJNNDAgNCBDNjQgMjAgNzAgNTIgNDAgNzYgQzEwIDUyIDE2IDIwIDQwIDR6IiBmaWxsPSIjRkZGRkZGIi8+PC9zdmc+\n---\n\n# Scrim\n\n## Teal\n<!-- slide: bg=#3D8EB9 -->\n\n- a\n\n## Plain\n\n- b\n',
        expect: { noWarn: true, plates: 1, scrims: 1, xml: ['name="Logo scrim"(?:(?!</p:sp>)[\\s\\S])*<a:srgbClr val="000000"><a:alpha val="20000"/></a:srgbClr>', 'name="Logo"'],
            layoutXml: ['name="Logo plate"'] }
    },
    {
        // a logo on an opaque tile of its own (white, the drawing inside): never a plate, on white or dark slides
        name: 'logo-tile-never',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDMyIDMyIj48cmVjdCB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHJ4PSI2IiBmaWxsPSIjZmZmZmZmIi8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNCA0KSByb3RhdGUoNDAgMTIgMTIpIj48cGF0aCBkPSJNNy40IDIuMmg5LjJ2NS42YzAgMS42LS43IDIuOC0xLjUgNC4xTDEyIDIxLjhsLTMuMS05LjljLS44LTEuMy0xLjUtMi41LTEuNS00LjF6IiBmaWxsPSIjMWY2ZjVjIi8+PC9nPjwvc3ZnPg==\n---\n\n# Plates\n\n## One\n\n- a\n- b\n\n## Two\n\n- c\n',
        expect: { noWarn: true, plates: 0 }
    },
    // which logo (3.9.0, slides.logoFrom): the deck's (logo:), else the page's (logoSrc, Kelk: the logo in Settings);
    // a deck logo that cannot be read falls back to the page's, with a warning
    {
        name: 'logo-deck-first',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCAxMjAgNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHJ4PSIxMiIgZmlsbD0iIzJGOEYzNCIvPjwvc3ZnPg==\n---\n\n# Logos\n\n## One\n\n- a\n- b\n',
        config: { slides: { logoSrc: LOGO_B } },
        expect: { noWarn: true, logo: 'PHN2ZyB4bWxucz0iaHR0cDov' }
    },
    {
        name: 'logo-unreadable-falls-back',
        md: '---\nlogo: missing-logo.svg\n---\n\n# Logos\n\n## One\n\n- a\n- b\n',
        config: { slides: { logoSrc: LOGO_B } },
        expect: { warn: ['logo'], logo: 'PHN2ZyB4bWxucz0iaHR0cDov' }
    },
    {
        name: 'logo-page-always',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCAxMjAgNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHJ4PSIxMiIgZmlsbD0iIzJGOEYzNCIvPjwvc3ZnPg==\n---\n\n# Logos\n\n## One\n\n- a\n- b\n',
        config: { slides: { logoSrc: LOGO_B, logoFrom: 'page' } },
        expect: { noWarn: true, logo: 'PHN2ZyB4bWxucz0iaHR0cDov' }
    },
    {
        name: 'logo-deck-only',
        md: '# Logos\n\n## One\n\n- a\n- b\n',
        config: { slides: { logoSrc: LOGO_B, logoFrom: 'deck' } },
        expect: { noWarn: true, logo: false }
    },
    {
        name: 'logo-none',
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCAxMjAgNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHJ4PSIxMiIgZmlsbD0iIzJGOEYzNCIvPjwvc3ZnPg==\n---\n\n# Logos\n\n## One\n\n- a\n- b\n',
        config: { slides: { logoSrc: LOGO_B, logoFrom: 'none' } },
        expect: { noWarn: true, logo: false }
    },
    {
        name: 'designed-table-ltr',
        md: "# Designed\n\n## Plan\n\n<table style=\"width:80%;border:1pt solid #333333\">\n<tr><th style=\"background:#EEEEEE\">Day</th><th colspan=\"2\" style=\"background:#EEEEEE;text-align:center\">Tasks</th><th>Who</th></tr>\n<tr><td>Mon</td><td>Water</td><td>Weed</td><td rowspan=\"2\" style=\"vertical-align:bottom\">Ana</td></tr>\n<tr><td>Tue</td><td colspan=\"2\" style=\"color:#C00000\">Rest</td></tr>\n</table>\n",
        expect: { dir: 'ltr', noWarn: true, runs: ['Tasks', 'Rest', 'Ana'], xml: ['(?:gridSpan="2"[\\s\\S]*){2}', 'rowSpan="2"', 'anchor="b"', '<a:srgbClr val="C00000"/>'], preview: ['Tasks', 'Rest'] }
    },
    {
        // designed tables (3.8.0's HTML tables with styles) as native PowerPoint tables (3.9.0): spans, fills, lines per side,
        // padding, widths, a th, a cell of two lines (Persian, then English), vertical alignment — one model for preview and file
        name: 'designed-table-rtl',
        md: "# جدول طراحی‌شده\n\n## برنامهٔ هفته\n\n<table style=\"width:100%;border:1.5pt solid #1F3864\">\n<tr><th colspan=\"2\" style=\"background:#1F3864;color:#FFFFFF;text-align:center;padding:6pt\">برنامهٔ هفته — Weekly plan</th><th style=\"background:#D9E2F3\">وضعیت</th></tr>\n<tr><td rowspan=\"2\" style=\"width:30%;vertical-align:middle;background:#FFF2CC;border-right:2pt solid #C00000\"><p>آبیاری</p><p>Watering</p></td><td>شنبه و سه‌شنبه</td><td style=\"color:#00B050;font-weight:bold\">انجام شد</td></tr>\n<tr><td style=\"font-style:italic\">هر روز در گرما</td><td style=\"border-bottom:1pt dashed #7F7F7F\">در جریان</td></tr>\n<tr><td style=\"text-align:left\">Mulch</td><td colspan=\"2\" style=\"padding:8pt;font-size:10pt\">یک لایهٔ پنج‌سانتی</td></tr>\n</table>\n",
        expect: { dir: 'rtl', noWarn: true, runs: ['Watering', 'Weekly plan', 'Mulch'],
            xml: ['gridSpan="2"', 'rowSpan="2"', '<a:srgbClr val="FFF2CC"/>', '<a:lnR w="25400"[^>]*>(?:(?!</a:lnR>)[\\s\\S])*?C00000', 'prstDash val="sysDash"', 'anchor="ctr"'],
            preview: ['آبیاری', 'Watering', 'برنامهٔ هفته — Weekly plan'] }
    },
    {
        // a document's cover in a deck: left out, with a warning (the title slide is the deck's cover)
        name: 'designed-cover-left-out',
        md: "<table style=\"width:100%;border:2pt solid #1F3864\"><tr><td style=\"background:#1F3864;color:#FFFFFF;font-size:28pt;text-align:center;padding:20pt\">Handbook cover</td></tr></table>\n\n<div style=\"page-break-after:always\"></div>\n\n# Rain Gardens\n\nA short guide\n\n## One\n\n- a\n\n## Two\n\n- b\n",
        expect: { slides: 3, warn: ['cover'], titles: ['Rain Gardens'], xml: ['^(?![\\s\\S]*Handbook cover)'] }
    },
    {
        // a designed table is never split across slides (a plain one of 12 rows is)
        name: 'designed-not-split',
        md: "# T\n\n## Long designed\n\n<table style=\"border:1pt solid #000000\">\n<tr><td style=\"padding:2pt\">row 1</td><td>value 1</td></tr>\n<tr><td style=\"padding:2pt\">row 2</td><td>value 2</td></tr>\n<tr><td style=\"padding:2pt\">row 3</td><td>value 3</td></tr>\n<tr><td style=\"padding:2pt\">row 4</td><td>value 4</td></tr>\n<tr><td style=\"padding:2pt\">row 5</td><td>value 5</td></tr>\n<tr><td style=\"padding:2pt\">row 6</td><td>value 6</td></tr>\n<tr><td style=\"padding:2pt\">row 7</td><td>value 7</td></tr>\n<tr><td style=\"padding:2pt\">row 8</td><td>value 8</td></tr>\n<tr><td style=\"padding:2pt\">row 9</td><td>value 9</td></tr>\n<tr><td style=\"padding:2pt\">row 10</td><td>value 10</td></tr>\n<tr><td style=\"padding:2pt\">row 11</td><td>value 11</td></tr>\n<tr><td style=\"padding:2pt\">row 12</td><td>value 12</td></tr>\n</table>\n",
        expect: { slides: 2, runs: ['row 12'] }
    },
    {
        // each picture written once (3.9.0): a logo on every slide and the same icon on many cards were stored again each time
        // (Kelk's own icon cards: SmartArt off, as icon cards are SmartArt since 3.14.0)
        name: 'pictures-once',
        config: { slides: { smartArt: false } },
        md: '---\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAgMTYwIj48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMDAiIGhlaWdodD0iMTQwIiByeD0iMTgiIGZpbGw9IiMyRjhGMzQiLz48Y2lyY2xlIGN4PSI2MCIgY3k9IjcwIiByPSIzMCIgZmlsbD0iI0ZGRkZGRiIvPjxwYXRoIGQ9Ik0zMCAxMzBoNjAiIHN0cm9rZT0iI0ZGRkZGRiIgc3Ryb2tlLXdpZHRoPSI4Ii8+PC9zdmc+\n---\n\n# Pictures\n## Slide 1\n\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :rocket: **Two** — b\n- :leaf: **Three** — c\n\n## Slide 2\n\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :rocket: **Two** — b\n- :leaf: **Three** — c\n\n## Slide 3\n\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :rocket: **Two** — b\n- :leaf: **Three** — c\n\n## Slide 4\n\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :rocket: **Two** — b\n- :leaf: **Three** — c\n\n## Slide 5\n\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :rocket: **Two** — b\n- :leaf: **Three** — c\n\n## Slide 6\n\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :rocket: **Two** — b\n- :leaf: **Three** — c\n',
        expect: { slides: 7, mediaOnce: true, mediaMax: 8, svg: true, svgMax: 4, pngMaxKB: 20 }
    },
    {
        // the title slide's subtitle lines (3.9.0): front matter subtitle: first, then a ### under the title, then paragraphs; no
        // warning for the ###; a subtitle a line already says is not repeated
        name: 'subtitle-lines',
        md: '---\nsubtitle: A short guide\n---\n\n# Rain Gardens\n\n### For school grounds\n\nThe water team\n\n## One\n\n- a\n\n## Two\n\n- b\n',
        expect: { slides: 3, noWarn: true, text: ['Rain GardensA short guideFor school groundsThe water team'] }
    },
    {
        name: 'subtitle-once',
        md: '---\nsubtitle: A short guide\n---\n\n# Rain Gardens\n\nA short guide\n\n## One\n\n- a\n',
        expect: { noWarn: true, text: ['Rain GardensA short guide'], xml: ['^(?![\\s\\S]*A short guide[\\s\\S]*A short guide)'] }
    },
    {
        // a timeline's large part (3.9.0): the label's first token holding a digit, else its first word
        name: 'timeline-labels',
        md: '## مسیر\n\n<!-- layout: timeline horizontal -->\n\n- **دهه 1980** — سامانه‌های اطلاعات مدیران\n- **28 آذر** — اتصال منابع\n- **Q3 2025** — release\n- **امروز** — هوش مصنوعی\n',
        config: { slides: { smartArt: false } },      // the shapes' circles
        expect: { layouts: { 0: 'timeline' }, noWarn: true,
            xml: ['<a:rPr[^>]*sz="2000"[^>]*>(?:(?!<a:t>|<a:rPr|<a:endParaRPr)[\\s\\S])*?<a:t>1980</a:t>', '<a:rPr[^>]*sz="900"[^>]*>(?:(?!<a:t>|<a:rPr|<a:endParaRPr)[\\s\\S])*?<a:t>دهه</a:t>',
                '<a:rPr[^>]*sz="2000"[^>]*>(?:(?!<a:t>|<a:rPr|<a:endParaRPr)[\\s\\S])*?<a:t>28</a:t>', '<a:rPr[^>]*sz="2000"[^>]*>(?:(?!<a:t>|<a:rPr|<a:endParaRPr)[\\s\\S])*?<a:t>Q3</a:t>', '<a:rPr[^>]*sz="2000"[^>]*>(?:(?!<a:t>|<a:rPr|<a:endParaRPr)[\\s\\S])*?<a:t>امروز</a:t>'] }
    },
    {
        // Persian and English mixed (3.9.0): Latin terms in brackets, «فارسی — English» cells, digits after Latin, a list
        // mixing labeled and plain items. A cell's English part was a paragraph of its own (PptxGenJS split a cell at a
        // change of a run's alignment) and a plain list lost the « — » between label and detail.
        name: 'mixed-fa',
        md: "---\ntitle: فارسی و انگلیسی در اسلاید\ndir: rtl\n---\n\n# فارسی و انگلیسی در اسلاید\n\nنمونه‌های ما برای جهت متن — Bidi cases\n\n## پرانتز در جمله\n\nسامانهٔ مدیریت فرایند (Business Process Management) در سازمان مستقر شد.\n\n(BPMS) سامانهٔ فرایندها در آغاز سطر.\n\nسامانهٔ فرایندها در پایان سطر (BPMS)\n\nدو اصطلاح (Data Lake) و (Data Warehouse) در یک سطر.\n\n## پرانتز در فهرست\n\n- **حاکمیت داده** — مالکیت (Ownership) و کیفیت (Quality)\n- **هوش تجاری** — ابزار خودخدمت (Self-service BI)\n- سطر ساده با (API) در میان\n\n## ارقام پس از لاتین\n\n- نسخهٔ Windows 11 روی 40 رایانه نصب شد\n- مدل GPT-4o و Claude 3.5 در آزمون\n- استاندارد ISO 27001:2022 در سال 1405\n- نسخهٔ 3.9.0 در ساعت 10:30 و 20% بیشتر\n\n## جدول دو ستونی\n\n| اصطلاح | معنا |\n|---|---|\n| جزیره داده — Data Silo | داده محصور در یک سامانه |\n| لایه معنایی — Semantic Layer | تعریف واحد هر شاخص |\n| شاخص کلیدی عملکرد — KPI | سنجه تحقق یک هدف |\n\n## جدول سه ستونی\n\n| جنبه | حاکمیت بر داده — Data Governance | حکمرانی با داده — Data-Driven Governance |\n|---|---|---|\n| پرسش | چه قاعده‌ای (Rule) حاکم است؟ | داده چگونه مبنای تصمیم (Decision) می‌شود؟ |\n| نمونه | **مالکیت** و Data Quality | شاخص KPI 2026 |\n\n## عنوانی با (Dashboard) در میان\n\nداشبورد «Data Lake» و \"Data Warehouse\" را نشان می‌دهد.\n",
        expect: { dir: 'rtl', oneParaCells: true, noWarn: true,
            runs: ['Business Process Management', 'Data Silo', 'Data-Driven Governance', 'Windows 11', 'ISO 27001:2022', 'Decision'],
            text: ['حاکمیت داده — مالکیت (', 'هوش تجاری — ابزار خودخدمت (', 'جزیره داده — Data Silo', 'داده چگونه مبنای تصمیم (Decision) می‌شود؟'],
            preview: ['حاکمیت داده — مالکیت', 'هوش تجاری — ابزار خودخدمت'] }
    },
    {
        name: 'bidi-pieces',
        md: '## ترکیب Mixed\n\n- در PowerPoint با «Edit Data» ویرایش می‌شود\n- هخامنشی (Achaemenid)، از سرزمین پارس\n- مدل GPT-3 در سال 2020 – با 175 میلیارد پارامتر\n- مدل‌های text-to-image و سال‌های 2012–2017 — یک خط تیرهٔ بلند\n\n<!-- یادداشت فارسی با English و عدد 42 — و خط تیره‌ها: a-b، 2012–2017. -->\n',
        expect: { runs: ['PowerPoint', 'Edit Data', 'Achaemenid', 'GPT-3', 'text-to-image', '2020', '2012', '2017'], notesRtl: true }
    },
    {
        name: 'themes',
        md: '# Dark deck\n\n## Cards\n<!-- layout: cards -->\n\n- :rocket: **One** — a\n- :shield: **Two** — b\n\n## Chart\n<!-- chart: column -->\n\n| a | b |\n|---|---|\n| x | 1 |\n| y | 2 |\n',
        config: { slides: { theme: 'tech-dark' } },
        expect: { slides: 3, charts: 1, noWarn: true, text: ['0F172A'] }
    },
    {
        name: 'theme-old-name',
        md: '---\ntheme: pasargad\n---\n\n## A\n\n- a\n',
        config: { slides: { theme: 'kelk' } },
        expect: { slides: 1, noWarn: true }
    },
    {
        name: 'nested-quote-and-code',
        md: '## Quote\n\n> Outer words\n>\n> > inner words\n>\n> — Someone\n\n## Code in a list\n\n- an item\n\n  ```js\n  let a = 1;\n  ```\n\n## Code with a nested fence\n\n````markdown\n```js\nlet b = 2;\n```\n````\n\n## Code RTL\n\n```text\nنقش (Role): تو معلم هستی.\nقالب (Format): یک جدول A–D.\n```\n',
        expect: { layouts: { 0: 'quote' }, warn: ['list-block'], text: ['inner words', 'let b = 2;', 'معلم'] }
    },
    {
        name: 'basics-rtl',
        md: '# عنوان ارائه\n\nزیرعنوان\n\n## اسلاید یک\n\n- بند اول\n- بند دوم\n  - زیربند\n\n<!-- یادداشت سخنران -->\n\n## اسلاید دو\n\nیک پاراگراف با **پررنگ** و *کج* و `code` و [پیوند](https://example.com).\n\n- مورد\n',
        expect: { slides: 3, layouts: { 0: 'title', 1: 'bullets', 2: 'bullets' }, notes: 1, dir: 'rtl', titles: ['عنوان ارائه', 'اسلاید یک', 'اسلاید دو'], text: ['زیربند', 'پیوند'] }
    },
    {
        name: 'basics-ltr',
        md: '# A deck\n\nThe subtitle\n\n## First slide\n\n- One\n- Two\n\n## Second slide\n\n1. First\n2. Second\n',
        expect: { slides: 3, dir: 'ltr', layouts: { 1: 'bullets', 2: 'bullets' }, noWarn: true }
    },
    {
        name: 'front-matter',
        md: '---\ntitle: Deck title\nfooter: My footer\ndir: rtl\ntheme: ocean\naspect: 4:3\nauthor: Someone\ndate: 2026\n---\n\n# Hello\n\n## Slide\n\nText in English only.\n',
        expect: { slides: 2, dir: 'rtl', text: ['My footer', 'Someone · 2026'], aspect: '4:3' }
    },
    {
        name: 'no-title-slide',
        md: '## Only content\n\n- a\n- b\n\n## Another\n\n- c\n',
        expect: { slides: 2, layouts: { 0: 'bullets' } }
    },
    {
        name: 'statement-and-quote',
        md: '## Statement\n\nOne short sentence that stands alone.\n\n## Quote\n\n> Words worth quoting, said once.\n>\n> — Someone\n',
        expect: { layouts: { 0: 'statement', 1: 'quote' } }
    },
    {
        name: 'columns-two-three',
        md: '## Two\n\n### Left\n\n- a\n\n### Right\n\n- b\n\n## Three\n\n### A\n\ntext\n\n### B\n\ntext\n\n### C\n\ntext\n',
        expect: { layouts: { 0: 'columns', 1: 'columns' } }
    },
    {
        name: 'auto-steps-and-cards',
        md: '## Steps\n\n1. **Plan** — think\n2. **Build** — make\n3. **Check** — test\n\n## Cards\n\n- **One**\n  - a\n- **Two**\n  - b\n- **Three**\n  - c\n\n## Cards by icons\n\n- :rocket: **Fast** — quick\n- :shield: **Safe** — sound\n',
        expect: { layouts: { 0: 'steps', 1: 'cards', 2: 'cards' }, noWarn: true }
    },
    {
        name: 'emoji-icons',
        md: '## Features\n<!-- layout: cards -->\n\n- 🚀 **Fast** — quick\n- 🛡️ **Safe** — sound\n- 🌍 **Open** — for all\n',
        expect: { layouts: { 0: 'cards' }, text: ['🚀'] }
    },
    {
        name: 'unknown-icon',
        md: '## Icons\n<!-- layout: cards -->\n\n- :no-such-icon-here: **A** — a\n- :rocket: **B** — b\n',
        expect: { warn: ['icon'] }
    },
    {
        name: 'stats-row-and-column',
        md: '## Row\n<!-- layout: stats -->\n\n- **42%** — growth\n- **3×** — speed\n- **12** — teams\n\n## Column\n<!-- layout: stats column -->\n\n- **7** — days\n- **Detail** — a note beside\n',
        expect: { layouts: { 0: 'stats', 1: 'stats' } }
    },
    {
        name: 'timeline-horizontal-vertical',
        md: '## H\n<!-- layout: timeline horizontal highlight=2 -->\n\n- **2020** — start\n- **2022** — growth\n- **2024** — today\n\n## V\n<!-- layout: timeline vertical -->\n\n- **2020** — start\n- **2022** — growth\n\n## Auto (long)\n<!-- layout: timeline -->\n\n- **1** — a\n- **2** — b\n- **3** — c\n- **4** — d\n- **5** — e\n- **6** — f\n- **7** — g\n',
        expect: { layouts: { 0: 'timeline horizontal', 1: 'timeline vertical', 2: 'timeline vertical' } }
    },
    {
        name: 'timeline-setting-vertical',
        md: '## T\n<!-- layout: timeline -->\n\n- **A** — a\n- **B** — b\n',
        config: { slides: { timeline: 'vertical' } },
        expect: { layouts: { 0: 'timeline vertical' } }
    },
    {
        name: 'agenda-auto',
        md: '# Deck\n\n## Agenda\n<!-- layout: agenda -->\n\n# Part one\n\n## A\n\ntext\n\n# Part two\n\n## B\n\ntext\n\n# Thanks\n',
        expect: { layouts: { 1: 'agenda', 2: 'section', 6: 'section' }, text: ['Part one', 'Part two', '01', '02'] }
    },
    {
        name: 'diagrams',
        md: '## Process\n<!-- layout: process -->\n\n1. **A** — a\n2. **B** — b\n3. **C** — c\n\n## Process vertical\n<!-- layout: process vertical -->\n\n- **A** — a\n- **B** — b\n\n## Cycle\n<!-- layout: cycle -->\n\n- **A**\n- **B**\n- **C**\n- **D**\n\n## Pyramid\n<!-- layout: pyramid -->\n\n- **Top** — t\n- **Mid** — m\n- **Base** — b\n\n## Funnel\n<!-- layout: funnel -->\n\n- **All**\n- **Some**\n- **Few**\n\n## Tree\n<!-- layout: hierarchy -->\n\n- **Root**\n  - **L**\n    - **LL**\n    - **LR**\n  - **R**\n\n## Matrix\n<!-- layout: matrix -->\n\n- **Q1** — a\n- **Q2** — b\n- **Q3** — c\n- **Q4** — d\n\n## Venn\n<!-- layout: venn -->\n\n- **X** — x\n- **Y** — y\n- **Z** — z\n\nshared\n',
        expect: { layouts: { 0: 'process', 1: 'process', 2: 'cycle', 3: 'pyramid', 4: 'funnel', 5: 'hierarchy', 6: 'matrix', 7: 'venn' }, noWarn: true }
    },
    {
        name: 'charts',
        md: '## Column\n<!-- chart: column labels -->\n\n| Year | Sales | Costs |\n|---|---|---|\n| 2023 | 10 | 7 |\n| 2024 | 14 | 9 |\n\n## Bar stacked\n<!-- chart: bar stacked -->\n\n| Team | A | B |\n|---|---|---|\n| X | 1 | 2 |\n| Y | 3 | 4 |\n\n## Line\n<!-- chart: line -->\n\n| M | V |\n|---|---|\n| Jan | 1 |\n| Feb | 3 |\n\n## Pie\n<!-- chart: pie -->\n\n| Part | Share |\n|---|---|\n| a | 60% |\n| b | 40% |\n\n## Doughnut beside text\n<!-- chart: doughnut -->\n\n| K | V |\n|---|---|\n| a | 1,200 |\n| b | ۳۰۰ |\n\n- **Note** — numbers in any digits\n\n## Area\n<!-- chart: area -->\n\n| X | Y |\n|---|---|\n| 1 | 2 |\n| 2 | 5 |\n',
        expect: { charts: 6, layouts: { 0: 'chart', 4: 'image' }, noWarn: true }
    },
    {
        name: 'chart-errors',
        md: '## No table\n<!-- chart: column -->\n\nJust text.\n\n## Bad type\n<!-- chart: sunburst -->\n\n| a | b |\n|---|---|\n| x | 1 |\n\n## No numbers\n<!-- chart: column -->\n\n| a | b |\n|---|---|\n| x | y |\n',
        expect: { warn: ['chart-table', 'chart-type', 'chart-data'] }
    },
    {
        name: 'table-and-split',
        md: '## Big table\n\n| # | Name |\n|---|---|\n' + Array.from({ length: 14 }, function (_, i) { return '| ' + (i + 1) + ' | Row ' + (i + 1) + ' |'; }).join('\n') +
            '\n\n## Long list\n\n' + Array.from({ length: 12 }, function (_, i) { return '- Item ' + (i + 1); }).join('\n') + '\n',
        expect: { slides: 4, text: ['(continued)', 'Row 14', 'Item 12'] }
    },
    {
        name: 'no-split-setting',
        md: '## Long list\n\n' + Array.from({ length: 12 }, function (_, i) { return '- Item ' + (i + 1); }).join('\n') + '\n',
        config: { slides: { split: false } },
        expect: { slides: 1, warn: ['bullets'] }
    },
    {
        name: 'alerts',
        md: '## Notes\n\n- point\n\n> [!NOTE]\n> a note\n\n## Two\n\n> [!TIP]\n> one\n\n> [!CAUTION]\n> two\n',
        expect: { warn: ['alerts'], text: ['a note'] }
    },
    {
        name: 'directives',
        md: '## Hidden\n<!-- slide: hidden -->\n\ntext\n\n## Dark\n<!-- slide: bg=dark number=off -->\n\ntext\n\n## Typo\n<!-- layot: cards -->\n\n- a\n\n## Unknown layout\n<!-- layout: spiral -->\n\n- a\n',
        expect: { hidden: 1, warn: ['directive', 'layout'] }
    },
    {
        name: 'notes-everywhere',
        md: '<!-- before the first slide -->\n\n## One\n\ntext <!-- inline note --> more\n\n<!--\nmulti\nline\n-->\n\n## Two\n\n- item <!-- in a list -->\n',
        expect: { notes: 2, slides: 2 }
    },
    {
        name: 'image-side-and-full',
        md: '## Side\n\n- a\n- b\n\n![a picture](placeholder)\n\n## Full\n\n![only a picture](placeholder)\n\n## Data image\n\n![dot](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==)\n',
        expect: { layouts: { 0: 'image', 1: 'image', 2: 'image' }, noWarn: true }
    },
    {
        name: 'missing-image',
        md: '## Missing\n\n![nothing](no-such-file-here.png)\n',
        expect: { warn: ['image'] }
    },
    {
        name: 'code-and-math',
        md: '## Code\n\n```js\nconst a = 1;   // a comment\nconsole.log(a);\n```\n\n## Formula\n\n$$E = mc^2$$\n\nAnd inline $a^2$ in text.\n',
        expect: { noWarn: true, text: ['console', 'js'], eqs: 2, xml: ['mc:AlternateContent', 'name="Kelk equation 0"'] }
    },
    {
        name: 'equations-fallback',
        md: '## Chemistry\n\nWater: $\\ce{H2O}$ in text.\n',
        expect: { warn: ['math-inline'], text: ['\\ce{H2O}'] }
    },
    {
        name: 'bidi-parens-dashes',
        md: '## پرانتز و خط تیره\n\n- **یادگیری ماشین (ML)**\n- کِلک (Kelk)\n- فارسی — English\n- فارسی - 2024 و فارسی – 2025\n- English — فارسی\n\n<!-- یادداشت (Notes) — پایان -->\n',
        expect: { notesRtl: true, runs: ['ML', 'Kelk', 'English', '2024', '2025'],
                  xml: ['lang="fa-IR"[^>]*>(?:(?!</a:rPr>)[\\s\\S])*<a:rtl val="1"/></a:rPr><a:t>\\)</a:t>', '<a:rtl val="0"/></a:rPr><a:t>Kelk</a:t>'] }
    },
    {
        name: 'brand-front-matter',
        md: '---\ntagline: Write less, show more\nclassification: Internal\ncontact: hello@example.com\nbullet: check\ndecoration: steps\nlogo: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgODAiPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iODAiIHJ4PSIxNiIgZmlsbD0iIzFmNmY1YyIvPjwvc3ZnPg==\n---\n\n# Deck\n\n## One\n\n- a\n  - b\n\n# Thanks\n',
        // (3.9.0: the classification badge is the layouts', not the slides')
        expect: { slides: 3, noWarn: true, text: ['Write less, show more', 'hello@example.com'], xml: ['<a:buChar char="&#x2713;"/>', 'Segoe UI Symbol'],
                  layoutXml: ['<a:t>Internal</a:t>'] }
    },
    {
        name: 'statement-with-chart',
        md: '## Dashboard\n<!-- layout: statement -->\n\nScores from 1 to 5.\n\n<!-- chart: radar -->\n| a | b |\n|---|---|\n| x | 3 |\n| y | 4 |\n| z | 2 |\n',
        expect: { warn: ['layout-content'], charts: 1 }
    },
    {
        name: 'smartart-rtl',
        md: '## فرایند\n<!-- layout: process -->\n\n- **طرح** — دامنه و PR\n- **ساخت** — کد\n- **انتشار** — tag\n\nیک توضیح زیر نمودار\n\n## ساختار\n<!-- layout: hierarchy -->\n\n- **مرکز**\n  - **زیرساخت** — Infrastructure\n    - شبکه (LAN/WAN)\n  - امنیت\n\n## چرخه\n<!-- layout: cycle -->\n\n- **Plan** — هدف\n- **Do** — اجرا\n- **Check** — سنجش\n',
        expect: { slides: 3, dir: 'rtl', noWarn: true, smartArt: 3, text: ['زیرساخت', 'Infrastructure', '(LAN/WAN)', 'سنجش', 'یک توضیح زیر نمودار'], xml: ['<dgm:dir val="rev"/>', 'uri="http://schemas.openxmlformats.org/drawingml/2006/diagram"'] }
    },
    {
        name: 'smartart-more',               // one slide for each graphic; nothing of the text is lost
        md: '## T1\n<!-- layout: timeline horizontal highlight=2 -->\n\n- **1402** — شروع\n- **1403** — آزمایش\n\nعنوان زیر خط زمان\n\n## T2\n<!-- layout: timeline vertical -->\n\n- **1402** — شروع\n- **1403** — آزمایش\n\n## T3\n<!-- layout: timeline numbered horizontal -->\n\n- **گام یک** — شروع\n- **گام دو** — پایان\n\n## T4\n<!-- layout: timeline numbered vertical -->\n\n- **گام یک** — شروع\n- **گام دو** — پایان\n\n## S\n\n1. **الف** — یک\n2. **ب** — دو\n3. **پ** — سه\n\n## P1\n<!-- layout: pyramid -->\n\n- **راهبرد** — هدف\n- **عملیات** — اجرا\n\n## P2\n<!-- layout: pyramid list -->\n\n- **راهبرد** — هدف\n- **عملیات** — اجرا\n\n## B\n<!-- layout: blocks -->\n\n- **کیفیت** — خوب\n  - زیرمورد\n- **زمان** — کم\n\n## N\n<!-- layout: hierarchy -->\n\n- **مریم** — مدیر\n  - **Ali** — CTO\n  - **سارا** — مالی\n',
        expect: { slides: 9, smartArt: 9, noWarn: true, text: ['عنوان زیر خط زمان', 'آزمایش', 'زیرمورد', 'CTO', 'راهبرد'], xml: ['layout/SmallDotsHorizontal"', 'layout/SmallDotsVertical"', 'layout/NumberedDotsHorizontal"', 'layout/NumberedDotsVertical"', 'layout/pyramid1"', 'layout/pyramid2"', 'layout/default"', 'layout/NameandTitleOrganizationalChart"', '<a:schemeClr val="accent2"/>'], noXml: ['urn:kelk/'] }
    },
    {
        name: 'smartart-ltr-dark',
        md: '---\ntheme: tech-dark\n---\n\n## P\n<!-- layout: process -->\n\n- **A & B** — a < b\n- **C**\n',
        expect: { smartArt: 1, text: ['A & B', 'a < b'], xml: ['<dgm:dir/>', 'val="E2E8F0"'], noXml: ['<dgm:dir val="rev"/>'] }
    },
    {
        name: 'smartart-kept-as-shapes',     // an icon, a link, vertical steps, the word shapes
        md: '## P1\n<!-- layout: process -->\n\n- :box: **A** — a\n- :check: **B** — b\n\n## P2\n<!-- layout: process -->\n\n- **A** — [site](https://example.com)\n- **B** — b\n\n## P3\n<!-- layout: process vertical -->\n\n- **A** — a\n- **B** — b\n\n## P4\n<!-- layout: cycle shapes -->\n\n- **A** — a\n- **B** — b\n- **C** — c\n',
        expect: { smartArt: 0, noWarn: true }
    },
    {
        name: 'smartart-off',                // the option off; the word smartart still asks for it
        md: '## P1\n<!-- layout: process -->\n\n- **A** — a\n- **B** — b\n\n## P2\n<!-- layout: process smartart -->\n\n- **A** — a\n- **B** — b\n',
        config: { slides: { smartArt: false } },
        expect: { smartArt: 1, noWarn: true }
    },
    {
        name: 'front-matter-bare',           // its --- lines left out
        md: 'title: X\ntheme: tech-dark\nfooter: foot\n\n# T\n\n## A\n\n- a\n',
        expect: { slides: 2, noWarn: true, text: ['foot'], xml: ['0F172A'] }
    },
    {
        name: 'front-matter-not',            // a first line with a colon is text, not a key
        md: 'Note: read this first\n\n# T\n\n## A\n\n- a\n',
        expect: { slides: 3, text: ['read this first'] }
    },
    {
        name: 'note-arrows',                 // --> typed as an arrow in a note; code and directives untouched
        md: '## A\n\n- a\n\n<!-- Go from A --> B --> C. -->\n\n## B\n<!-- layout: process -->\n\n- **x** — 1\n- **y** — 2\n\n```html\n<!-- one --> two -->\n```\n',
        expect: { slides: 2, notes: 1, noXml: ['B → C', 'B --&gt; C'] }
    },
    {
        name: 'diagram-groups',              // shapes: one group for each diagram; connectors glued to the boxes
        md: '## H\n<!-- layout: hierarchy -->\n\n- ریشه\n  - یک\n    - الف\n  - دو\n\n## V\n<!-- layout: venn -->\n\n- **A** — a\n- **B** — b\n\nboth\n\n## C\n<!-- layout: cards -->\n\n- **A** — a\n- **B** — b\n',
        config: { slides: { smartArt: false } },
        expect: { slides: 3, noWarn: true, text: ['ریشه', 'both'], xml: ['<p:grpSp><p:nvGrpSpPr><p:cNvPr id="\\d+" name="Hierarchy"', 'name="Venn"', '<a:stCxn id="\\d+" idx="2"/><a:endCxn id="\\d+" idx="0"/>', 'bentConnector3', 'name="Cards 1"'], noXml: ['KelkGroup', '<!--'] }
    },
    {
        name: 'fonts-from-word-settings',
        md: '## فارسی\n\n- متن\n',
        config: { fonts: { bidi: 'B Nazanin', latin: 'Calibri', code: 'Consolas' } },
        expect: { xml: ['typeface="B Nazanin"'] }
    },
    {
        name: 'title-logo-presenter-sections',
        md: '---\npresenter: Kelk\ndate: 2026\n---\n\n# Deck\n\n![Logo](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgODAiPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iODAiIHJ4PSIxNiIgZmlsbD0iIzFmNmY1YyIvPjwvc3ZnPg==)\n\nA subtitle\n\n## One\n\n- a\n\n# Part\n\n## Two\n\n- b\n\n# Thanks\n',
        expect: { slides: 5, noWarn: true, sections: 3, text: ['Presenter: Kelk', '2026'], xml: ['<p:pic>'] }
    },
    {
        name: 'mixed-scripts',
        md: '## مخلوط Mixed\n\n- متن فارسی با English words و 123 عدد\n- English line in an RTL deck\n- خط عربی: مرحبا بالعالم\n\n| ستون | Column |\n|---|---|\n| فارسی | English |\n',
        expect: { dir: 'rtl', text: ['English words', 'مرحبا'] }
    },
    {
        name: 'sizes-and-themes',
        md: '# T\n\n## S\n\n- a\n',
        config: { slides: { theme: 'graphite', size: 'large', titleStyle: 'light', numbers: false, primary: '#aa3300' } },
        expect: { slides: 2, noWarn: true }
    },
    {
        // 3.14.0: the default bullets are Office's Wingdings pair; another bullet keeps Segoe UI Symbol
        name: 'bullets-wingdings',
        md: '## Points\n\n- one\n  - under it\n- two\n\n## Arrows\n<!-- layout: bullets -->\n\n- left\n',
        expect: { slides: 2, xml: ['<a:buFont typeface="Wingdings" panose="05000000000000000000" pitchFamily="2" charset="2"/><a:buChar char="q"/>', '<a:buChar char="§"/>'], noXml: ['&#x2751;', '&#x25AA;'],
            layoutXml: ['<p:ph type="body" idx="1"/>', '<a:noAutofit/>', '<a:spcBef><a:spcPts val="0"/></a:spcBef>'] }
    },
    {
        // 3.14.0: a plain list goes into its layout's body placeholder; cards stay shapes
        name: 'body-placeholder',
        md: '## Plain\n\nA line before.\n\n- one\n- two\n\n## Cards\n<!-- layout: cards -->\n\n- **A** — first\n- **B** — second\n',
        expect: { slides: 2, bodies: [true, false] }
    },
    {
        // 3.14.0: SmartArt sub-items shown as bulleted lines take the deck's second-level bullet (▪ under ❑)
        name: 'smartart-sub-bullets',
        md: '## Process\n<!-- layout: process -->\n\n1. **Plan** — set the goals\n2. **Build** — make it\n3. **Ship** — release it\n',
        expect: { slides: 1, smartArt: 1, xml: ['<a:pPr rtl="0"><a:buFont typeface="Wingdings" panose="05000000000000000000" pitchFamily="2" charset="2"/><a:buChar char="§"/></a:pPr>'], noXml: [] }
    },
    {
        // 3.14.0: a SmartArt layout named by its gallery name (any case), its tree generated from the definition
        name: 'smartart-named',
        md: '## Plan\n<!-- layout: vertical BLOCK list -->\n\n- **Scope** — what is in\n  - the parts\n- **Time** — when it ends\n',
        expect: { slides: 1, smartArt: 1, noWarn: true, xml: ['loTypeId="urn:microsoft.com/office/officeart/2005/8/layout/vList5"', 'presName="parentText"'] }
    },
    {
        // content the named layout cannot hold: the form stays, with a note
        name: 'smartart-named-unfit',
        md: '## Four\n<!-- layout: Basic Matrix -->\n\n- one\n- two\n- three\n',
        expect: { slides: 1, warn: ['smartart'], noXml: ['layout/matrix3'] }
    },
    {
        // a gallery name the catalog marks as colliding keeps the form's reading: pyramid with its list word
        name: 'smartart-form-wins',
        md: '## Levels\n<!-- layout: pyramid list -->\n\n- **Top** — few\n- **Middle** — some\n- **Base** — many\n',
        expect: { slides: 1, smartArt: 1, noWarn: true, xml: ['layout/pyramid2'] }
    },
    {
        // 3.14.0: a deck's SmartArt style preset; short items capped at the title's size; ten dated items: Basic Timeline
        name: 'smartart-preset-cap-long',
        md: '---\nsmartart-style: outline\n---\n\n## Steps\n<!-- layout: process -->\n\n- **Plan**\n- **Do**\n- **Check**\n\n## Years\n<!-- layout: timeline -->\n\n' +
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '- **' + (2000 + i) + '** — event ' + i; }).join('\n') + '\n',
        expect: { slides: 2, smartArt: 2, noWarn: true, xml: ['csTypeId="urn:microsoft.com/office/officeart/2005/8/colors/accent1_1"', 'custT="1"', ' sz="2400"', 'layout/hProcess11"'] }
    },
    {
        // a chevron label too long for 24 pt in its shape gets a smaller size that keeps its words whole; details ≤ 18 pt
        name: 'smartart-chevron-fit',
        md: '## P\n<!-- layout: process -->\n\n- **Pre-training** — predicting the next token\n- **Data** — a vast amount of text\n- **Tuning** — following instructions\n- **Answer** — token by token\n',
        expect: { slides: 1, smartArt: 1, noWarn: true, xml: ['custT="1"', ' b="1" sz="1450"'] }
    },
    {
        name: 'bullets-chosen',
        md: '---\nbullet: arrow\n---\n\n## Points\n\n- one\n',
        expect: { slides: 1, xml: ['typeface="Segoe UI Symbol"'], noXml: ['typeface="Wingdings"'] }
    }
];
if (typeof module !== 'undefined') module.exports = SLIDES_CORPUS;

/**
 * The slides prompt (3.9.0; Kelk.config.libs.slidesprompt: loaded on the first click of Settings → Slides → «Copy the
 * PowerPoint prompt»; it was in scripts/slides.js, at startup): the convention of lib/docs/SLIDES.md as a prompt for AI
 * models, short, English, plain text. At most 6,000 characters (the owner, 2026-12-08), and it names the same themes,
 * layouts, charts and logo forms as lib/docs/SLIDES.md (tests/unit/slidesprompt.test.js checks both; docs/RELEASING.md's
 * checklist too).
 */
(function (global) {
    'use strict';
    global.KelkSlidesPrompt = {
        text: [
            'Write the presentation as GitHub-Flavored Markdown that follows these rules. Plan the deck silently: one idea per slide, and its form. Then output only the Markdown, nothing around it. If no topic or source is given, ask for it first.',
            '',
            'Structure',
            '- Optional front matter at the very top, between two --- lines: title, subtitle, footer, dir (rtl or ltr), theme, presenter, tagline (a short brand line), classification (e.g. Internal), contact (on the closing slide), logo, author, date. Themes: modern-emerald, scholarly-blue, corporate-blue, tech-dark, tech-warm, minimal-mono, ocean-teal, sunset-coral, forest-green, royal-purple. Leave theme out to let the user choose.',
            '- The first # heading is the title slide, the deck\'s cover (a deck has no cover page); the paragraphs under it are its subtitle lines, and an image there (![Logo](url)) is shown as a logo. Each later # heading starts a section (a PowerPoint section too); one with no ## after it closes the deck.',
            '- Logo: omit it, or logo: logo, for the logo set in Kelk; logo: https://… for a picture the user names; logo: data:image/…;base64,… only if the user gives it. Never invent a data URI or a picture address.',
            '- Each ## heading starts a new slide and is its title (at most about 8 words). Do not put --- between slides.',
            '',
            'Choosing the form (from the shape of each slide\'s content; the Markdown for it follows the arrow)',
            '- Several items compared on the same two or more attributes (options, tools, before/after, pros/cons, roles and duties) → a table. Never split such a comparison into cards or bullets.',
            '- Numbers across categories or over time → a chart (<!-- chart: TYPE --> before a table); two to four headline figures → <!-- layout: stats -->.',
            '- Order or flow → a numbered list of labeled items with no sub-items (steps), or <!-- layout: process -->; dated events → <!-- layout: timeline -->; steps along a line → <!-- layout: timeline numbered --> (3 to 5 items, or 3 to 6 with vertical).',
            '- Two to six parallel ideas, each a label and one line → cards: a bulleted list of labeled items with <!-- layout: cards --> above it, or with sub-items or icons on every item and the list alone on the slide. Do not turn such ideas into a plain list. Short facts with no order → <!-- layout: blocks -->.',
            '- Two or three parallel blocks → columns: two or three ### headings.',
            '- A diagram only when its relation is really in the content: hierarchy → hierarchy (people as "- **Name** — title"); a repeating loop → cycle; levels or narrowing stages → pyramid (pyramid list for longer texts) or funnel; two dimensions in four cells → matrix; overlap of two or three things → venn.',
            '- A quoted sentence → a quote; a command or code → a code block; one key message → statement.',
            '- Points that fit none of these → a plain bullet list, 3 to 5 bullets.',
            '- The mix, as a guide for 10 slides or more (the content decides): cards and blocks up to 1/3; plain bullets 1/5 to 1/3; process, timeline and diagrams 1/5 to 1/3; tables and charts 1/6 to 1/4; statement, quote and stats one to three slides in all.',
            '- Vary the forms: avoid the same form on three slides in a row; use at least four forms in 10 slides. Never bend content into a form only to vary it.',
            '- A deck that compares or quantifies anything needs a table or chart, but never invent data, quotes or contacts to fill one.',
            '',
            'Content of a slide',
            '- Table: a header row, 2 to 5 columns, at most 8 rows, cells of a few words; one table per slide, with at most one short sentence before it. Example:',
            '  | Option | Cost | Speed | Risk |',
            '  |---|---|---|---|',
            '  | A | Low | Slow | Low |',
            '  | B | High | Fast | Medium |',
            '- A table may be a designed HTML table instead: inline style="" on <table> and its cells. CSS: text-align, vertical-align, color, background-color, font-size, font-weight, font-style, padding, border, width; colspan and rowspan; widths in %, hex colors.',
            '- Bullet lists: at most 6 items, about 12 words each, and 2 levels. Numbered lists for order. One image as ![description](url), or ![description](placeholder) when there is no picture yet.',
            '- A label and its text: "- **Label** — detail". A Lucide icon name or an emoji may come first ("- :rocket: **Label** — detail"). Icons on every item of a list alone on the slide make cards, otherwise icon rows; use icons only for these.',
            '- A quote is > text, then a line "> — Name, source". Do not nest quotes. Callouts are GitHub alerts: > [!NOTE], [!TIP], [!IMPORTANT], [!WARNING] or [!CAUTION]; at most one per slide.',
            '- Fenced code with a language, at most 12 lines, never inside a list item and without fences nested inside it. Formulas in LaTeX: $$ ... $$ on their own line, or $ ... $ inside a sentence (both become PowerPoint equations).',
            '- Short text in the slide\'s language; English terms may follow in parentheses, or after a dash ("فارسی — English"). Use Latin digits.',
            '',
            'Layout and chart details',
            '- A comment right under the ## heading forces a layout: <!-- layout: NAME --> with NAME one of: cards, stats, timeline, agenda, process, cycle, pyramid, funnel, hierarchy, matrix, venn, columns, statement.',
            '- statement holds one short paragraph and nothing else. timeline: labeled items whose labels are dates; add horizontal or vertical, and highlight=N for the key one. stats: labels that hold a number become big tiles. agenda with no list lists the sections. hierarchy reads a nested list (up to 4 levels). venn: two or three labeled items, then a paragraph with what they share. matrix: four labeled items. process may add vertical.',
            '- Chart TYPE is one of column, bar, line, area, pie, doughnut, radar; add stacked, percent or labels, and title="...". The first column holds the categories, the other columns numbers. A chart may have a short list or one sentence beside it; never put a layout comment on a chart slide.',
            '',
            'Speaker notes',
            '- End every slide with an HTML comment <!-- ... --> holding what the speaker says, in full sentences, with no --> inside. Explanations go there, not onto the slide. No other HTML but a designed table.'
        ].join('\n')
    };
})(typeof window !== 'undefined' ? window : this);

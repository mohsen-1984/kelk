/**
 * The slides prompt (3.9.0; Kelk.config.libs.slidesprompt: loaded on the first click of Settings → Slides → «Copy the
 * PowerPoint prompt»; it was in scripts/slides.js, at startup): the convention of lib/SLIDES.md as a prompt for AI
 * models, short, English, plain text. At most 5,500 characters (the owner, 2026-12-02), and it names the same themes,
 * layouts, charts and logo forms as lib/SLIDES.md (tests/unit/slidesprompt.test.js checks both; docs/RELEASING.md's
 * checklist too).
 */
(function (global) {
    'use strict';
    global.KelkSlidesPrompt = {
        text: [
            'Write the presentation as GitHub-Flavored Markdown that follows these rules. First plan the deck silently: one idea per slide and the form of each slide. Then output only the Markdown, nothing before or after it.',
            '',
            'Structure',
            '- Optional front matter at the very top: title, subtitle, footer, dir (rtl or ltr), theme, presenter, tagline (a short brand line), classification (e.g. Internal), contact (on the closing slide), logo, author, date. Themes: modern-emerald, scholarly-blue, corporate-blue, tech-dark, tech-warm, minimal-mono, ocean-teal, sunset-coral, forest-green, royal-purple. Leave theme out to let the user choose.',
            '- The first # heading is the title slide, the deck\'s cover (a deck has no cover page); the paragraphs under it are its subtitle lines, and an image there (![Logo](url)) is shown as a logo. Each later # heading starts a section (a PowerPoint section too); the last # heading closes the deck.',
            '- Logo: omit it, or logo: logo, for the logo set in Kelk; logo: https://… for a picture the user names; logo: data:image/…;base64,… only if the user gives it. Never invent a data URI or a picture address.',
            '- Each ## heading starts a new slide and is its title (at most about 8 words). Do not put --- between slides.',
            '',
            'Choosing the form (decide for each slide from the shape of its content; the Markdown that produces each form follows the arrow)',
            '- Several items compared on the same two or more attributes (options, tools, before/after, pros/cons, roles and duties) → a table. Never split such a comparison into cards or bullets.',
            '- Numbers across categories or over time → a chart (<!-- chart: TYPE --> before a table); two to four headline figures → <!-- layout: stats -->.',
            '- Order or flow → a numbered list of labeled items with no sub-items (steps), or <!-- layout: process --> or <!-- layout: timeline -->.',
            '- Two to six parallel ideas, each a label and one line → cards: a bulleted list of labeled items with <!-- layout: cards --> above it, or with sub-items or icons on every item and the list alone on the slide. Cards are the right form for such ideas; do not turn them into a plain list.',
            '- Two or three parallel blocks → columns: two or three ### headings.',
            '- Use a diagram only when that relation is really in the content: hierarchy → hierarchy; a repeating loop → cycle; levels or narrowing stages → pyramid or funnel; two dimensions in four cells → matrix; overlap of two or three things → venn.',
            '- A quoted sentence → a quote; a command or code → a code block; one key message → statement.',
            '- Anything else → a plain bullet list.',
            '- Prefer variety, but never change a form only to vary it. Cards usually suit about a quarter to a third of the slides. A deck that compares or quantifies anything should include at least one table or chart, but never invent data to fill one.',
            '',
            'Content of a slide',
            '- Table: a header row, 2 to 5 columns, at most 8 rows, cells of a few words; one table per slide, with at most one short sentence before it. Example:',
            '  | Option | Cost | Speed | Risk |',
            '  |---|---|---|---|',
            '  | A | Low | Slow | Low |',
            '  | B | High | Fast | Medium |',
            '- A table may be a designed HTML table instead: inline style="" on <table> and its cells. CSS: text-align, vertical-align, color, background-color, font-size, font-weight, font-style, padding, border, width; colspan and rowspan; widths in %, hex colors.',
            '- Bullet lists: at most 6 items and 2 levels. Numbered lists for order. One image as ![description](url), or ![description](placeholder) when there is no picture yet.',
            '- A label and its text: "- **Label** — detail". A Lucide icon name or an emoji may come first ("- :rocket: **Label** — detail"). Icons on every item of a list that is alone on the slide make it cards; otherwise icon items become icon rows. Use icons only when you want one of these.',
            '- A quote is > text, then a line "> — Name, source". Do not nest quotes. Callouts are GitHub alerts: > [!NOTE], [!TIP], [!IMPORTANT], [!WARNING] or [!CAUTION]; at most one per slide.',
            '- Fenced code with a language, at most 12 lines, never inside a list item and without fences nested inside it. Formulas in LaTeX: $$ ... $$ on their own line, or $ ... $ inside a sentence (both become PowerPoint equations).',
            '- Keep the text short and in the slide\'s language; English terms may follow in parentheses, or after a dash ("فارسی — English"). Use Latin digits.',
            '',
            'Layout and chart details',
            '- A comment right under the ## heading forces a layout: <!-- layout: NAME --> with NAME one of: cards, stats, timeline, agenda, process, cycle, pyramid, funnel, hierarchy, matrix, venn, columns, statement.',
            '- statement holds one short paragraph and nothing else. timeline: labeled items whose labels are dates; add horizontal or vertical, and highlight=N for the key one. stats: labels that hold a number become big tiles. agenda with no list lists the sections. hierarchy reads a nested list (up to 4 levels). venn: two or three labeled items, then a paragraph with what they share. matrix: four labeled items. process may add vertical.',
            '- Chart TYPE is one of column, bar, line, area, pie, doughnut, radar; add stacked, percent or labels, and title="...". The first column holds the categories, the other columns numbers. A chart may have a short list or one sentence beside it; never put a layout comment on a chart slide.',
            '',
            'Speaker notes',
            '- End every slide with an HTML comment <!-- ... --> holding what the speaker says, in full sentences. Explanations go into the notes, not onto the slide. No other HTML but a designed table.'
        ].join('\n')
    };
})(typeof window !== 'undefined' ? window : this);

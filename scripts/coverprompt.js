/**
 * The cover prompt (3.8.0; Kelk.config.libs.coverprompt: loaded on the first click of Settings → Document → Markdown →
 * «Copy the cover prompt»): the convention of lib/docs/DESIGNED.md as a short prompt for an AI model, in English only.
 * It must say what lib/docs/DESIGNED.md says — its section «The prompt» holds this text word for word
 * (tests/unit/designed.test.js checks it; docs/RELEASING.md's checklist too).
 */
(function (global) {
    'use strict';
    global.KelkCoverPrompt = {
        text: [
            'Kelk (https://github.com/mohsen-1984/kelk) is a free tool that runs in the browser, on the user\'s device, turning Markdown into Word, PDF and PowerPoint; no need to visit it.',
            'Add a cover page to this document, in Markdown for Kelk (it converts Markdown to Word, PDF and HTML).',
            '',
            'Put the cover at the very start: one or more HTML tables with inline style="" on the table and its cells.',
            'Right after the cover, this line on its own:',
            '<div style="page-break-after:always"></div>',
            'Then the rest of the document in GitHub Flavored Markdown (GFM). After the cover, no styled HTML; plain GFM uses such as <br> in a table cell are fine.',
            '',
            'Allowed CSS: text-align, vertical-align, color, background-color, font-size, font-weight, font-style,',
            'padding, border, border-top, border-right, border-bottom, border-left, width.',
            'Ignored: font-family (fonts come from Kelk\'s settings), direction (Kelk decides it), position, url(),',
            'styles on <tr>, and styles of a table nested in another table.',
            '',
            'Rules:',
            '- One <p> per line in a cell. Persian and English go on separate lines.',
            '- colspan and rowspan are allowed.',
            '- Widths in %, colors as hex (#1F3864).',
            '- Pictures as <img src="..." width="96"> with a width.',
            '- Keep the cover within one page (two at most).'
        ].join('\n')
    };
})(typeof window !== 'undefined' ? window : this);

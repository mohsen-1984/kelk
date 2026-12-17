/**
 * The formula prompt (3.15.0; Kelk.config.libs.mathprompt: loaded on the first click of Settings → Formulas → «Copy the
 * formula prompt»): how an AI model should write formulas so Kelk renders them, in English only. The one version: the
 * About Kelk documents (docs/samples/document/about-kelk-and-samples.<lang>.md, their ```prompt block) hold this text word
 * for word (tests/unit/mathprompt.test.js checks it).
 */
(function (global) {
    'use strict';
    global.KelkMathPrompt = {
        text: [
            'When your answer contains mathematical, scientific or chemical formulas, write them in LaTeX so they can be rendered:',
            '- Inline formulas: wrap them in single dollar signs, with no space just inside, e.g. $E = mc^2$',
            '- Display formulas: put $$ alone on the line before and on the line after the formula, e.g.',
            '  $$',
            '  \\int_0^1 x^2\\,dx = \\frac{1}{3}',
            '  $$',
            '- Chemistry: use the mhchem notation, e.g. $\\ce{2H2 + O2 -> 2H2O}$',
            '- Put any non-Latin words (e.g. Persian or Arabic) inside \\text{...}, never directly in math mode, e.g. $\\text{مساحت} = \\pi r^2$',
            '- Never put formulas in code blocks or inline code (no backticks), and do not escape their backslashes.',
            '- Write amounts of money as plain text, e.g. 5 USD, so a dollar sign is never read as a formula.'
        ].join('\n')
    };
})(typeof window !== 'undefined' ? window : this);

/**
 * The text-coming-in fixtures (3.9.0): our own decks and document (tests/incoming/source/) turned into the shapes a
 * text comes in when it is copied from elsewhere — and a few texts that must stay as they are. Deterministic: the
 * same sources give the same files.
 *   node tests/incoming/make-fixtures.js           writes tests/incoming/fixtures/*.md (and lists them)
 *   require('./make-fixtures.js').build()          → { name: text } (the unit tests compare it with the files)
 *
 * The shapes:
 *   *-remark.md     every Markdown sign escaped as remark writes a text it shows as plain lines: \# \- \*\* \| \<,
 *                   `&#x20;` for a line's leading space, `]\(` and `https\:` in links, a backslash ending each line
 *   *-remark-crlf   the same with Windows line ends (as the clipboard has them there)
 *   *-turndown.md   escaped as Turndown writes Markdown shown as plain text (Kelk's own rich paste of it): line-start
 *                   signs, `\*`, `\_`, `\[`, a backslash for each <br>; leading spaces are lost (nested lists flatten)
 *   *-fenced.md     the whole text in one ```markdown fence; *-fenced-bare.md in a ``` fence
 *   *-fenced-escaped the fence wrapper itself escaped (remark)
 * The texts that must stay as they are (keep-*): a document with Kelk's own hard breaks and a few escaped dashes; a
 * guide to escaping with its escapes in code; a whole text in a fence of code; a fenced Markdown snippet that is no
 * document; a deck with a sentence before its fence (not wrapped whole).
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const read = function (f) { return fs.readFileSync(path.join(DIR, 'source', f), 'utf8'); };

/** remark's style: every line a hard break of one paragraph; a blank line a lone backslash. */
function remark(src) {
    const lines = src.replace(/\n$/, '').split('\n').map(function (l) {
        const lead = /^ */.exec(l)[0];
        let t = l.slice(lead.length)
            .replace(/\\/g, '\\\\').replace(/\*/g, '\\*').replace(/_/g, '\\_').replace(/`/g, '\\`')
            .replace(/\|/g, '\\|').replace(/</g, '\\<').replace(/\]\(/g, ']\\(').replace(/(https?):/g, '$1\\:');
        t = t.replace(/^(#{1,6})(?=\s|$)/, '\\$1').replace(/^([-+])(?=\s)/, '\\$1').replace(/^(\d+)\.(?=\s)/, '$1\\.')
            .replace(/^>/, '\\>').replace(/^---/, '\\---').replace(/^~~~/, '\\~~~');
        return (lead ? '&#x20;' + lead.slice(1) : '') + t;
    });
    return lines.map(function (l, i) { return i < lines.length - 1 ? l + '\\' : l; }).join('\n') + '\n';
}

/** Turndown's style: paragraphs (blank-line blocks), each line break a backslash; line starts and inline signs escaped. */
function turndown(src) {
    return src.replace(/\n$/, '').split(/\n{2,}/).map(function (block) {
        const lines = block.split('\n').map(function (l) {
            let t = l.trim()
                .replace(/\\/g, '\\\\').replace(/\*/g, '\\*').replace(/_/g, '\\_').replace(/`/g, '\\`')
                .replace(/\[/g, '\\[').replace(/\]/g, '\\]');
            t = t.replace(/^(#{1,6} )/, '\\$1').replace(/^-/, '\\-').replace(/^\+ /, '\\+ ').replace(/^(=+)/, '\\$1')
                .replace(/^~~~/, '\\~~~').replace(/^>/, '\\>').replace(/^(\d+)\. /, '$1\\. ');
            return t;
        });
        return lines.map(function (l, i) { return i < lines.length - 1 ? l + '\\' : l; }).join('\n');
    }).join('\n\n') + '\n';
}

const KEEP = {
    'keep-kelk-breaks': [
        '# Visit notes', '',
        'Monday at the river\\', 'Tuesday at the hill\\', 'Wednesday in the garden', '',
        '\\- not a list: the dash was in the text', '',
        'The bus leaves at 8\\', 'and comes back at 5', '',
        '## Who came', '',
        '- Ana', '- Omid', ''
    ].join('\n'),
    'keep-escaping-guide': [
        '# Writing a literal hash', '',
        'Type `\\#` to keep a line from becoming a heading, and `\\*` for a star.', '',
        '```markdown', '\\# not a heading', '\\- not a list', '\\*\\*not bold\\*\\*', '\\| not | a | table \\|', '```', '',
        '## Tables', '',
        'A bar inside a cell is written `\\|`.', ''
    ].join('\n'),
    'keep-code-fence': ['```python', '# a comment', 'def f(x):', '    return x * 2', '```', ''].join('\n'),
    'keep-snippet-fence': ['```markdown', 'Some **bold** text and a [link](https://example.org).', '```', ''].join('\n')
};

function build() {
    const out = {};
    ['deck-fa', 'deck-en', 'doc-en'].forEach(function (n) {
        const src = read(n + '.md');
        out[n + '-remark.md'] = remark(src);
        out[n + '-turndown.md'] = turndown(src);
        out[n + '-fenced.md'] = '```markdown\n' + src + '```\n';
    });
    out['deck-fa-remark-crlf.md'] = remark(read('deck-fa.md')).replace(/\n/g, '\r\n');
    out['deck-en-fenced-bare.md'] = '```\n' + read('deck-en.md') + '```\n';
    out['deck-en-fenced-escaped.md'] = remark('```markdown\n' + read('deck-en.md') + '```\n');
    // a model's sentence before its fenced deck: dropped since 3.14.0 (kept in 3.9.0)
    out['deck-en-sentence-before-fence.md'] = 'Here is the deck you asked for:\n\n```markdown\n' + read('deck-en.md') + '```\n';
    Object.keys(KEEP).forEach(function (k) { out[k + '.md'] = KEEP[k]; });
    return out;
}

if (require.main === module) {
    const dir = path.join(DIR, 'fixtures');
    fs.mkdirSync(dir, { recursive: true });
    const all = build();
    Object.keys(all).sort().forEach(function (n) { fs.writeFileSync(path.join(dir, n), all[n]); console.log(n); });
}
module.exports = { build: build, remark: remark, turndown: turndown };

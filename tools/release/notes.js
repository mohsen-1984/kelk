/**
 * The release notes of a version, made from CHANGELOG.md (3.14.1; docs/RELEASING.md, «Release notes format»): what the
 * owner pastes into GitHub's release page.
 *   node tools/release/notes.js x.y.z [--out FILE]      (stdout without --out)
 * GitHub turns every newline of a release's text into a line break, so each paragraph and each list entry is one line
 * here: the CHANGELOG's lines, wrapped at 120 characters, are joined. In order: the opening paragraphs of the version's
 * section (what the release is about; «Checked:» what was measured for it), the library's version when it changed
 * (lib/CHANGELOG.md, «(Kelk x.y.z)»), the sections as they are, the downloads with the lab's PDF count.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const ORDER = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security'];

/** A version's section of a changelog: the text between its heading and the next version's. */
function section(text, version) {
    const lines = text.split('\n'), at = lines.findIndex(function (l) { return l.indexOf('## [' + version + ']') === 0; });
    if (at < 0) return null;
    let end = lines.findIndex(function (l, i) { return i > at && /^## \[/.test(l); });
    if (end < 0) end = lines.length;
    return { heading: lines[at], body: lines.slice(at + 1, end) };
}

/** Lines joined: a paragraph, a list entry with its indented lines, a heading, each on one line. */
function unwrap(lines) {
    const out = [];
    let open = false;                                         // the last line can take more words
    lines.forEach(function (l) {
        if (!l.trim()) { out.push(''); open = false; return; }
        if (/^#{1,6} /.test(l) || /^```/.test(l)) { out.push(l); open = false; return; }
        if (/^\s*([-*+]|\d+\.) /.test(l) && !/^ {2,}/.test(l)) { out.push(l.trim()); open = true; return; }
        if (open) out[out.length - 1] += ' ' + l.trim();
        else { out.push(l.trim()); open = true; }
    });
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** The PDF files of the lab (tests/pdf-lab/pdf/), as the download line counts them. */
function labPdfs() {
    const dir = path.join(ROOT, 'tests', 'pdf-lab', 'pdf');
    let n = 0;
    (function walk(d) {
        fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) {
            if (e.isDirectory()) walk(path.join(d, e.name));
            else if (/\.pdf$/i.test(e.name)) n++;
        });
    })(dir);
    return n;
}

function notes(version, files) {
    files = files || {};
    const changelog = files.changelog != null ? files.changelog : fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
    const libLog = files.lib != null ? files.lib : fs.readFileSync(path.join(ROOT, 'lib', 'CHANGELOG.md'), 'utf8');
    const s = section(changelog, version);
    if (!s) throw new Error('CHANGELOG.md has no section ' + version);
    const first = s.body.findIndex(function (l) { return /^### /.test(l); });
    const intro = unwrap(s.body.slice(0, first < 0 ? s.body.length : first));
    if (!intro) throw new Error('CHANGELOG.md, ' + version + ': no opening sentence before its first section');
    const parts = [intro];
    const lib = libLog.split('\n').find(function (l) { return /^## \[[^\]]+\]/.test(l) && l.indexOf('(Kelk ' + version + ')') >= 0; });
    if (lib) parts.push('The library is ' + /^## \[([^\]]+)\]/.exec(lib)[1] + '.');
    parts.push(unwrap(first < 0 ? [] : s.body.slice(first)));
    parts.push(['Downloads:', '',
        '- kelk_' + version + '.zip — the app: unzip and open index.html',
        '- kelk-with-pdf-lab_' + version + '.zip — the whole repository, the PDF import lab (' + (files.pdfs != null ? files.pdfs : labPdfs()) + ' test PDFs) with it, for development',
        '', 'Full notes: CHANGELOG.md'].join('\n'));
    return parts.filter(Boolean).join('\n\n') + '\n';
}

module.exports = { notes: notes, unwrap: unwrap, section: section, ORDER: ORDER };

if (require.main === module) {
    const a = process.argv.slice(2), v = a.find(function (x) { return /^\d+\.\d+\.\d+$/.test(x); }), i = a.indexOf('--out');
    if (!v) { console.error('usage: node tools/release/notes.js x.y.z [--out FILE]'); process.exit(2); }
    const text = notes(v);
    if (i >= 0) fs.writeFileSync(a[i + 1], text); else process.stdout.write(text);
}

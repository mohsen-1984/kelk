/**
 * Check that every place stating Kelk's version agrees with the single source,
 * K.config.version in scripts/config.js (e.g. '3.8.0', or '3.8.0-rc1' for a release candidate).
 * Run with Node (CI runs it too):  node tools/check/check-version.js   (npm run check:version)
 * One line per check; exit 1 on a mismatch or when a listed string is not found (moved or renamed).
 *
 * Versions are three-part semver from 3.8.0 (major.minor.patch; a fix after a release is a patch, 3.8.1, never a
 * re-upload under the same number). Forms derived from the version '3.8.0-rc1':
 *   full     3.8.0-rc1   the app, the creator written into exports, CHANGELOG's newest heading, package.json
 *   release  3.8.0       lib/ file headers and engine versions, the download zip in README —
 *                        they name the release they belong to, so an rc does not change them
 * A patch changes every form: 3.8.1 is written in every header too.
 * The tags before 3.8.0 (v1.0 … v3.7) are two-part and read as x.y.0; such a version ('3.7') is still read
 * here, with its old forms (semver 3.7.0 in package.json, release 3.7), until the release PR sets 3.8.0.
 * Deliberately not checked: PdfImporter's own version (fixed below: its own numbering — 1.0 from Kelk 2.0,
 * 1.1 from Kelk 3.1, 1.2 from Kelk 3.2 …); "new in 2.0" in docs/samples/document/about-kelk-and-samples.* and TODO.md (history, stays at 2.0);
 * CHANGELOG's older headings and body; o:Version 16.00 (Word) in word-html-template.js,
 * MIME-Version 1.0 in word-html-builder.js; sample data ("Version 1.2" in config.js, sample tables);
 * third-party versions (vendor/, fonts, THIRD-PARTY-NOTICES.md).
 */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const read = function (f) { return fs.readFileSync(path.join(root, f), 'utf8'); };

const src = /^\s*version:\s*'([^']+)'/m.exec(read('scripts/config.js'));
// major.minor.patch[-pre] from 3.8.0; major.minor[-pre] for the versions before it
const parts = src && /^(\d+)\.(\d+)(?:\.(\d+))?(-[0-9A-Za-z.]+)?$/.exec(src[1]);
if (!parts) {
    console.log('MISSING   scripts/config.js: no version: \'<major>.<minor>.<patch>[-pre]\' line');
    process.exit(1);
}
const twoPart = parts[3] === undefined;
const FORMS = twoPart ? {
    full: src[1],
    semver: parts[1] + '.' + parts[2] + '.0' + (parts[4] || ''),
    release: parts[1] + '.' + parts[2]
} : {
    full: src[1],
    semver: src[1],
    release: parts[1] + '.' + parts[2] + '.' + parts[3]
};

// {file, re (group 1 = the version; g = every match is checked), form or fixed, why[, count = matches expected]}
const HEADER = / \* Version: (\S+)$/gm;
const CHECKS = [
    { file: 'package.json', re: /^ {2}"version": "([^"]+)"/m, form: 'semver', why: 'npm package version' },
    { file: 'CHANGELOG.md', re: /^## \[(?!Unreleased\])([^\]]+)\]/m, form: 'full', why: 'newest release heading ([Unreleased] above it is fine)' },
    { file: 'lib/core/builder-base.js', re: /BuilderBase\.version = '([^']+)'/g, form: 'full', why: 'default creator "Kelk <version>" outside the app (Node, lab)' },
    { file: 'lib/README.md', re: /`BuilderBase\.version` \(([^ ]+) now\)/g, form: 'full', why: 'the creator, documented' },
    { file: 'README.md', re: /kelk_([0-9][^/\s)]*?)\.zip/g, form: 'release', why: 'the release download', count: 12 },
    { file: 'lib/core/bidi-core.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/core/bidi-view.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/core/bidi-view.js', re: /var BidiView = \{ version: '([^']+)'/g, form: 'release', why: 'BidiView.version' },
    { file: 'lib/core/builder-base.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/word/docx-builder.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/html/html-builder.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/core/image-core.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/core/markdown-importer.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/core/math-core.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/core/math-core.js', re: /const VERSION = '([^']+)'/g, form: 'release', why: 'MathCore.version' },
    { file: 'lib/word/word-html-template.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/pdf/pdf-builder.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/html/preview-builder.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'lib/word/word-html-builder.js', re: HEADER, form: 'release', why: 'library header' },
    { file: 'tools/labs/bidi-lab.html', re: /<title>BiDi Lab ([^ ]+) /g, form: 'release', why: 'page title' },
    { file: 'tools/labs/bidi-lab.html', re: HEADER, form: 'release', why: 'inlined BidiCore / BidiView headers', count: 2 },
    { file: 'tools/labs/bidi-lab.html', re: /var BidiView = \{ version: '([^']+)'/g, form: 'release', why: 'inlined BidiView.version' },
    { file: 'lib/pdf-import/pdf-importer.js', re: HEADER, fixed: '1.9', why: 'PdfImporter\'s own version, not Kelk\'s (1.0 from Kelk 2.0, 1.1 from 3.1, 1.2 from 3.2, 1.3 from 3.3, 1.4 from 3.4, 1.5 from 3.5, 1.6 from 3.6, 1.7 from 3.7, 1.8 from 3.11.0, 1.9 from 3.12.0: the owner\'s decision, 2026-11-17)' },
    { file: 'lib/pdf-import/pdf-importer.js', re: /PdfImporter\.VERSION = '([^']+)'/g, fixed: '1.9', why: 'PdfImporter.VERSION, as above' }
];

let bad = 0;
console.log('version ' + FORMS.full + ' (scripts/config.js) — semver ' + FORMS.semver + ', release ' + FORMS.release);
CHECKS.forEach(function (c) {
    const text = read(c.file), want = c.fixed || FORMS[c.form];
    const re = new RegExp(c.re.source, c.re.flags.indexOf('g') < 0 ? c.re.flags + 'g' : c.re.flags);
    const first = c.re.flags.indexOf('g') < 0;     // without g only the first match counts (CHANGELOG)
    let m, n = 0;
    while ((m = re.exec(text))) {
        const where = c.file + ':' + (text.slice(0, m.index).split('\n').length);
        if (m[1] === want) console.log('ok        ' + where + '  ' + m[1] + '  — ' + c.why);
        else { console.log('MISMATCH  ' + where + '  found ' + m[1] + ', expected ' + want + '  — ' + c.why); bad++; }
        n++;
        if (first) break;
    }
    if (!n) { console.log('MISSING   ' + c.file + '  ' + c.re + ' not found  — ' + c.why); bad++; }
    else if (c.count && n !== c.count) { console.log('COUNT     ' + c.file + '  ' + n + ' matches, expected ' + c.count + '  — ' + c.why); bad++; }
});
console.log(bad ? bad + ' problem(s)' : 'all ' + CHECKS.length + ' checks agree');
process.exit(bad ? 1 : 0);

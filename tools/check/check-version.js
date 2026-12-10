/**
 * Check that every place stating a version agrees with its single source. Kelk has two versions:
 *   the app      scripts/config.js  K.config.version   (e.g. '3.13.0', or '3.13.0-rc1' for a release candidate)
 *   the library  lib/package.json   "version"           (lib/, used on its own too; its own semver, docs/RELEASING.md)
 * Run with Node (CI runs it too):  node tools/check/check-version.js   (npm run check:version)
 * One line per check; exit 1 on a mismatch or when a listed string is not found (moved or renamed).
 *
 * Both are three-part semver (major.minor.patch, docs/RELEASING.md says when each part changes). Forms of a version
 * with a pre-release part, '3.13.0-rc1':
 *   full     3.13.0-rc1   the app, CHANGELOG's newest heading, package.json
 *   release  3.13.0       the README's download zip — it names the release it belongs to, so an rc does not change it
 * The library has no pre-release form: its version changes in a release PR only.
 * Deliberately not checked: CHANGELOG's older headings and body; "new in 2.0" in the samples and docs/BACKLOG.md (history);
 * o:Version 16.00 (Word) in word-html-template.js, MIME-Version 1.0 in word-html-builder.js; sample data;
 * third-party versions (vendor/, fonts, THIRD-PARTY-NOTICES.md).
 */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const read = function (f) { return fs.readFileSync(path.join(root, f), 'utf8'); };

const src = /^\s*version:\s*'([^']+)'/m.exec(read('scripts/config.js'));
const parts = src && /^(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.]+)?$/.exec(src[1]);
if (!parts) {
    console.log('MISSING   scripts/config.js: no version: \'<major>.<minor>.<patch>[-pre]\' line');
    process.exit(1);
}
let lib = null;
try { lib = JSON.parse(read('lib/package.json')).version; } catch (e) { /* reported below */ }
if (!/^\d+\.\d+\.\d+$/.test(lib || '')) {
    console.log('MISSING   lib/package.json: no "version": "<major>.<minor>.<patch>"');
    process.exit(1);
}
const FORMS = { full: src[1], release: parts[1] + '.' + parts[2] + '.' + parts[3], lib: lib };

// {file, re (group 1 = the version; g = every match is checked), form, why[, count = matches expected]}
const CHECKS = [
    // the app
    { file: 'package.json', re: /^ {2}"version": "([^"]+)"/m, form: 'full', why: 'npm package version (the repository\'s tooling)' },
    { file: 'CHANGELOG.md', re: /^## \[(?!Unreleased\])([^\]]+)\]/m, form: 'full', why: 'newest release heading ([Unreleased] above it is fine)' },
    { file: 'README.md', re: /kelk_([0-9][^/\s)]*?)\.zip/g, form: 'release', why: 'the release download', count: 12 },
    // the library
    { file: 'lib/core/builder-base.js', re: /BuilderBase\.version = '([^']+)'/g, form: 'lib', why: 'BuilderBase.version (the default creator "Kelk <version>" outside the app)' },
    { file: 'lib/README.md', re: /`BuilderBase\.version` \(([^ ]+) now/g, form: 'lib', why: 'the library\'s version, documented' },
    { file: 'lib/core/bidi-view.js', re: /var BidiView = \{ version: '([^']+)'/g, form: 'lib', why: 'BidiView.version' },
    { file: 'lib/core/math-core.js', re: /const VERSION = '([^']+)'/g, form: 'lib', why: 'MathCore.version' },
    { file: 'lib/pdf-import/pdf-importer.js', re: /PdfImporter\.VERSION = '([^']+)'/g, form: 'lib', why: 'PdfImporter.VERSION (also the key of the OCR pages kept per file)' },
    { file: 'lib/pptx/pptx-builder.js', re: /const VERSION = '([^']+)'/g, form: 'lib', why: 'PptxBuilder.VERSION' },
    { file: 'lib/xlsx/xlsx-builder.js', re: /const VERSION = '([^']+)'/g, form: 'lib', why: 'XlsxBuilder.VERSION' },
    { file: 'lib/xlsx/sheet-importer.js', re: /const VERSION = '([^']+)'/g, form: 'lib', why: 'SheetImporter.VERSION' },
    { file: 'tools/labs/bidi-lab.html', re: /<title>BiDi Lab ([^ ]+) /g, form: 'lib', why: 'the BiDi lab\'s title (it inlines BidiCore and BidiView)' },
    { file: 'tools/labs/bidi-lab.html', re: /var BidiView = \{ version: '([^']+)'/g, form: 'lib', why: 'inlined BidiView.version' }
];

let bad = 0;
console.log('app ' + FORMS.full + ' (scripts/config.js; release ' + FORMS.release + ') · library ' + FORMS.lib + ' (lib/package.json)');
CHECKS.forEach(function (c) {
    const text = read(c.file), want = FORMS[c.form];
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

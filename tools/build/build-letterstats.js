/**
 * Build lib/pdf-import/letterstats.js — the letter pairs of our own text, by language, for the PDF importer's judge
 * (lib/pdf-import/trust.js): a font whose text is made of pairs no language of ours writes is not read right.
 *   node tools/build/build-letterstats.js          (`npm run check:fresh` runs it)
 * Sources: the lab's expected Markdown (tests/pdf-lab/corpus/*.md — «-fa», «-ar» in a name is its language, else en),
 * the READMEs and docs/*.md by their language suffix. Per language: every pair of adjacent letters inside a word, seen
 * twice or more — Arabic-script words for fa and ar (letters folded as the importer folds them: forms to letters,
 * ي ك to ی ک, marks and the tatweel dropped), Latin words (a–z, case folded) for en whatever the file's language.
 * Persian also takes the frequent pairs of the Persian language model (tools/lm/lm.json, tools/build/build-lm.js: Kelk's own
 * text frozen on 2026-11-21 and the Leipzig corpora, counts only): those that make LM_SHARE of its pairs or more (3.12.0).
 * Our own text is small: it had never written «انرژی», and a report set in it was judged garbled for its «رژ» and «ژی».
 * Left out: the lab's files in fonts Kelk does not know (MEASURED). Their text is what the approximate reading (3.2)
 * must find and its accuracy is measured on: in the stats, the answer would help pick the letters and flatter the score.
 * 3.3's font files (tests/pdf-lab/scripts/make-cff33.py: the CFF programs, Word's ت, the tatweel ToUnicode) are left out
 * the same way, for good (the owner's decision, 2026-11-21), and so are 3.4's and 3.6's scans and 3.5's decipherment
 * files (tests/pdf-lab/scripts/make-decipher35.py), and 3.12.0's font and table files (tests/pdf-lab/scripts/make-fonts312-rtl.py, make-tables312-rtl.py),
 * and 3.15.0's (make-fonts315-rtl.py, make-tables315-rtl.py, make-forms315.js).
 */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const OUT = path.join(root, 'lib', 'pdf-import', 'letterstats.js');
const AR = /[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/;
const fold = (s) => s.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u064A\u0649]/g, '\u06CC').replace(/\u0643/g, '\u06A9');

const MEASURED = ['glyph-index-fa.md', 'renumbered-en.md', 'unknown-serif-fa.md', 'unknown-serif-en.md', 'unreadable-fa.md',
  'cff-cid-fa.md', 'cff-type1c-fa.md', 'cff-known-fa.md', 'cff-unreadable-fa.md', 'cff-zwnj-fa.md', 'teh-fa.md', 'tatweel-fa.md',
  'scan-plain-fa.md', 'scan-framed-fa.md', 'scan-low-fa.md', 'scan-headings-fa.md', 'scan-columns-fa.md',
  'scan-list-fa.md', 'scan-table-fa.md', 'scan-index-fa.md', 'scan-heads-fa.md', 'scan-picture-fa.md', 'scan-columns2-fa.md', 'scan-specks-fa.md', 'scan-pageframe-fa.md', 'scan-dust-fa.md', 'scan-cover-fa.md', 'scan-labels-fa.md', 'scan-sideways-fa.md',
  'decipher-body-fa.md', 'decipher-cid-fa.md', 'decipher-subsets-fa.md', 'decipher-digits-fa.md', 'decipher-marks-fa.md',
  'decipher-short-fa.md', 'decipher-hollow-fa.md', 'decipher-cyrillic-ru.md', 'decipher-cross-fa.md',
  'decipher-ocr-terms-fa.md', 'decipher-ocr-digits-fa.md',
  'decipher-titr-small-fa.md', 'decipher-titr-large-fa.md',
  'decipher-titr-alone-fa.md',
  'lead-brackets-fa.md', 'cidmap-zwnj-fa.md', 'tracked-spaces-fa.md', 'oo-clusters-fa.md', 'symbol-bullets-fa.md', 'glyph-names-fa.md',
  'cid-layout-fa.md', 'unread-glyphs-fa.md', 'lam-alef-split-fa.md', 'grouped-head-fa.md', 'row-labels-fa.md',
  'symbol-few-fa.md', 'wingdings-bullets-fa.md', 'type3-payslip-fa.md', 'outline-text-fa.md', 'rotated-heads-fa.md', 'footnote-heading-fa.md',
  'decree-fields-fa.md', 'shape-diagram-fa.md', 'wrapped-cells-fa.md', 'slip-tagged-mid-fa.md', 'slip-tagged-top-fa.md', 'slip-plain-mid-fa.md',
  'slip-tagged-even-fa.md', 'invoice-boxes-fa.md', 'insurance-cards-fa.md', 'picture-page-fa.md', 'space-font-fa.md'];
const files = [];
const take = (dir, re, lang) => fs.readdirSync(path.join(root, dir)).filter((f) => re.test(f) && !(dir === 'tests/pdf-lab/corpus' && MEASURED.indexOf(f) >= 0)).sort().forEach((f) => files.push([path.join(root, dir, f), lang(f)]));
const byName = (f) => /[-.]fa\.md$/.test(f) ? 'fa' : /[-.]ar\.md$/.test(f) ? 'ar' : 'en';
take('tests/pdf-lab/corpus', /\.md$/, byName);
// docs/: the release checklist and the samples only (not every document added to docs/ later)
take('docs', /^RELEASING\.md$/, byName);
['document', 'excel', 'slides'].forEach((d) => take('docs/samples/' + d, /\.(fa|ar|en)\.md$/, byName));
take('.', /^README(\.[a-z]+)?\.md$/, byName);

const count = { fa: {}, ar: {}, en: {} };
const add = (lang, word) => { for (let k = 0; k + 1 < word.length; k++) { const p = word[k] + word[k + 1]; count[lang][p] = (count[lang][p] || 0) + 1; } };
files.forEach(([file, lang]) => {
  const text = fold(fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, ' ').replace(/\]\([^)]*\)/g, '] ').replace(/https?:\/\/\S+/g, ' '));
  text.split(/[^A-Za-z\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC\u200C]+/).forEach((w) => {
    w.split('\u200C').forEach((part) => {
      if (part.length < 2) return;
      if (AR.test(part[0])) { if (lang !== 'en' && Array.from(part).every((c) => AR.test(c))) add(lang, part); }
      else if (/^[A-Za-z]+$/.test(part)) add('en', part.toLowerCase());
    });
  });
});
// (the language model's frequent Persian pairs, folded as above: the frozen text's lines of the lab's answers were taken out
// of it before, and no lab file written since is in it — see tools/build/build-lm.js)
const LM_SHARE = 1e-4, lmFa = {};
{
  const c2 = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'lm', 'lm.json'), 'utf8')).c2;
  let total = 0;
  Object.keys(c2).forEach((p) => { const q = fold(p); if (q.length === 2 && AR.test(q[0]) && AR.test(q[1])) { lmFa[q] = (lmFa[q] || 0) + c2[p]; total += c2[p]; } });
  Object.keys(lmFa).forEach((q) => { if (lmFa[q] < LM_SHARE * total) delete lmFa[q]; });
}
const pairs = (lang) => Object.keys(count[lang]).filter((p) => count[lang][p] >= 2).concat(lang === 'fa' ? Object.keys(lmFa) : [])
  .filter((p, i, a) => a.indexOf(p) === i).sort().join('');
const text = '/**\n * Kelk — letter pairs of our own text by language (lib/pdf-import/letterstats.js): generated by\n' +
  ' * tools/build/build-letterstats.js; do not edit by hand. Each string: the pairs of adjacent letters seen inside words, two\n' +
  ' * characters a pair. Read by lib/pdf-import/trust.js (the judge). Load after lib/pdf-import/pdf-importer.js.\n */\n' +
  '(function (global) {\n    const PdfImporter = global.PdfImporter || (typeof require === \'function\' ? require(\'./pdf-importer.js\') : null);\n' +
  '    PdfImporter._letterstats = {\n' + ['fa', 'ar', 'en'].map((l) => '        ' + l + ': ' + JSON.stringify(pairs(l))).join(',\n') + '\n    };\n' +
  '})(typeof window !== \'undefined\' ? window : globalThis);\n';
fs.writeFileSync(OUT, text);
console.log('lib/pdf-import/letterstats.js:', ['fa', 'ar', 'en'].map((l) => l + ' ' + pairs(l).length / 2 + ' pairs').join(', ') + ',', Buffer.byteLength(text), 'bytes,', files.length, 'files');

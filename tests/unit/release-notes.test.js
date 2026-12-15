'use strict';
// The release notes (tools/release/notes.js, docs/RELEASING.md «Release notes format»): made from CHANGELOG.md, one line
// per paragraph and list entry, as GitHub turns every newline of a release's text into a line break (3.14.1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { notes, ORDER } = require('../../tools/release/notes.js');

const ROOT = path.join(__dirname, '..', '..');

test('3.14.0: the opening sentence, Checked, the library, the sections in order, the downloads, nothing wrapped', function () {
  const t = notes('3.14.0', { pdfs: 327 });
  const lines = t.split('\n');
  assert.match(lines[0], /^Kelk 3\.14\.0 makes decks .* allows\.$/);
  assert.match(t, /\n\nChecked: in PowerPoint's Accessibility Checker [^\n]* 8 low-contrast texts\.\n/);
  assert.match(t, /\n\nThe library is 4\.1\.0\.\n/);
  lines.forEach(function (l) { assert.ok(!/^\s+\S/.test(l), 'a wrapped line: ' + l.slice(0, 60)); });
  const heads = lines.filter(function (l) { return /^### /.test(l); }).map(function (l) { return l.slice(4); });
  assert.deepEqual(heads, ORDER.filter(function (h) { return heads.indexOf(h) >= 0; }));
  assert.ok(lines.some(function (l) { return /^- \*\*The PowerPoint prompt, rebuilt\*\* .* in the self-check\.$/.test(l); }));
  assert.match(t, /\n- kelk_3\.14\.0\.zip — the app: unzip and open index\.html\n- kelk-with-pdf-lab_3\.14\.0\.zip — the whole repository, the PDF import lab \(327 test PDFs\) with it, for development\n\nFull notes: CHANGELOG\.md\n$/);
});

test('the version in package.json has its notes: a section with an opening sentence', function () {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
  assert.doesNotThrow(function () { notes(v, { pdfs: 0 }); });
});

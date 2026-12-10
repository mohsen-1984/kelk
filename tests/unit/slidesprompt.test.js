'use strict';
// The slides prompt (scripts/slidesprompt.js, Settings → Slides → «Copy the PowerPoint prompt»): at most 6,000
// characters (the owner, 2026-12-02), and it names the same themes, layouts, charts and logo forms as lib/docs/SLIDES.md
// and lib/pptx/pptx-builder.js (docs/RELEASING.md's checklist).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const PptxBuilder = require(path.join(ROOT, 'lib', 'pptx', 'pptx-builder.js'));
const sandbox = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'scripts', 'slidesprompt.js'), 'utf8'))(sandbox);
const prompt = sandbox.KelkSlidesPrompt.text;
const doc = fs.readFileSync(path.join(ROOT, 'lib', 'docs', 'SLIDES.md'), 'utf8');
const listAfter = function (re) {
  const m = re.exec(prompt);
  assert.ok(m, 'the prompt has ' + re);
  return m[1].split(/,\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
};

test('the slides prompt is at most 6,000 characters', function () {
  assert.ok(prompt.length <= 6000, prompt.length + ' characters');
});

test('the themes: the prompt names every theme, and lib/docs/SLIDES.md too', function () {
  const named = listAfter(/Themes: ([^.]+)\./);
  assert.deepEqual(named.slice().sort(), Object.keys(PptxBuilder.THEMES).sort());
  named.forEach(function (t) { assert.ok(doc.indexOf('`' + t + '`') >= 0, 'lib/docs/SLIDES.md names ' + t); });
});

test('the layouts the prompt offers are the builder\'s, and lib/docs/SLIDES.md names them', function () {
  const named = listAfter(/NAME one of: ([^.]+)\./);
  named.forEach(function (l) {
    assert.ok(PptxBuilder.LAYOUTS.indexOf(l) >= 0, 'a layout of the builder: ' + l);
    assert.ok(doc.indexOf('`' + l + '`') >= 0, 'lib/docs/SLIDES.md names ' + l);
  });
});

test('the charts the prompt offers are the builder\'s, and lib/docs/SLIDES.md names them', function () {
  const named = listAfter(/Chart TYPE is one of ([^;]+);/);
  named.forEach(function (c) {
    assert.ok(PptxBuilder.CHARTS.indexOf(c) >= 0, 'a chart of the builder: ' + c);
    assert.ok(doc.indexOf(c) >= 0, 'lib/docs/SLIDES.md names ' + c);
  });
  // scatter draws as a line chart until numeric X (docs/BACKLOG.md): left out of the prompt
  assert.deepEqual(PptxBuilder.CHARTS.filter(function (c) { return named.indexOf(c) < 0; }), ['scatter']);
});

test('the logo forms: logo: logo, an https address, a data URI — in the prompt and in lib/docs/SLIDES.md', function () {
  ['logo: logo', 'logo: https://', 'logo: data:image/'].forEach(function (f) { assert.ok(prompt.indexOf(f) >= 0, 'the prompt: ' + f); });
  assert.match(prompt, /Never invent a data URI or a picture address\./);
  assert.match(doc, /logo: logo \(the page's logo\), https:\/\/… or a data URI/);
});

test('a deck has no cover page, and a table may be a designed HTML table — in the prompt and in lib/docs/SLIDES.md', function () {
  assert.match(prompt, /the deck's cover \(a deck has no cover page\)/);
  assert.match(prompt, /designed HTML table/);
  assert.match(doc, /cover/i);
  assert.match(doc, /designed table/i);
});

test('the layout words the prompt offers are in lib/docs/SLIDES.md: timeline numbered, pyramid list, blocks, names and titles', function () {
  ['timeline numbered', 'pyramid list', 'blocks'].forEach(function (w) {
    assert.ok(prompt.indexOf(w) >= 0, 'the prompt: ' + w);
    assert.ok(doc.indexOf('`' + w + '`') >= 0, 'lib/docs/SLIDES.md: ' + w);
  });
  assert.ok(prompt.indexOf('**Name** — title') >= 0);
});

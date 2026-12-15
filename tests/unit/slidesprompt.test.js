'use strict';
// The slides prompt (scripts/slidesprompt.js, Settings → Slides → «Copy the PowerPoint prompt» or «Download …»): at
// most 10,000 characters with its skill front matter (the owner, 2026-12-11), and it names the same themes, layouts,
// charts and logo forms as lib/docs/SLIDES.md and lib/pptx/pptx-builder.js, and every SmartArt layout of the catalog
// with its prompt line (docs/RELEASING.md's checklist).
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

test('the slides prompt is at most 10,000 characters, its skill front matter included', function () {
  assert.ok(prompt.length <= 10000, prompt.length + ' characters');
});

test('it opens with a skill front matter (name, description) and says the deck has its own', function () {
  assert.match(prompt, /^---\nname: [a-z-]+\ndescription: .+\n---\n/);
  assert.match(prompt, /the deck has its own front matter/);
});

test('the output contract, the example deck and the self-check are there', function () {
  assert.match(prompt, /If you can create files, write the deck to one \.md file; otherwise output only the Markdown/);
  assert.match(prompt, /\nExample \(/);
  assert.match(prompt, /\nSelf-check before you answer\n/);
});

test('every SmartArt layout of the catalog, with its pattern, item count and prompt line', function () {
  const parts = require(path.join(ROOT, 'lib', 'pptx', 'smart-art-parts.js'));
  parts.LAYOUTS.forEach(function (d) {
    const line = '- ' + d.name + ' (' + d.pattern + ', ' + (d.min === d.max ? d.min : d.min + '-' + d.max) + '): ' + d.prompt;
    assert.ok(prompt.indexOf(line + '\n') >= 0, 'the prompt has: ' + line);
  });
  const named = (prompt.match(/<!-- layout: ([A-Z][a-z][^>]*?) -->/g) || []).map(function (m) { return /layout: (.*) -->/.exec(m)[1]; });
  named.forEach(function (n) { assert.ok(parts.get(n), 'a catalog layout: ' + n); });
});

test('Copy and Download give the same text (scripts/main.js), and lib/docs/SLIDES.md says so and links the catalog', function () {
  const main = fs.readFileSync(path.join(ROOT, 'scripts', 'main.js'), 'utf8');
  assert.match(main, /navigator\.clipboard\.writeText\(m\.text\)/);
  assert.match(main, /K\.ui\.download\(m\.text, /);
  assert.match(doc, /at most 10,000 characters/);
  assert.match(doc, /tools\/smartart\/CATALOG\.md#kelks-layouts/);
  assert.match(doc, /dropped when it comes into Kelk/);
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

test('the skill is kelk-powerpoint, and both prompts open by saying what Kelk is, with its link', function () {
  assert.match(prompt, /^---\nname: kelk-powerpoint\n/);
  const line = /\nKelk \(https:\/\/github\.com\/mohsen-1984\/kelk\) is a free tool that runs in the browser[^\n]*\n/;
  assert.match(prompt, line);
  const cover = {};
  new Function('window', fs.readFileSync(path.join(ROOT, 'scripts', 'coverprompt.js'), 'utf8'))(cover);
  assert.match('\n' + cover.KelkCoverPrompt.text, line);
});

test('one number per thing: a form\'s item count is its SmartArt layout\'s, and the mix is in the self-check', function () {
  const parts = require(path.join(ROOT, 'lib', 'pptx', 'smart-art-parts.js'));
  const range = function (n) { const d = parts.get(n); return d.min + ' to ' + d.max; };
  assert.ok(prompt.indexOf('<!-- layout: timeline numbered --> (' + range('Numbered Dots Horizontal') + ' items)') >= 0, 'timeline numbered');
  assert.equal(range('Numbered Dots Horizontal'), range('Numbered Dots Vertical'));
  assert.ok(prompt.indexOf('Short facts with no order (' + range('Basic Block List') + ')') >= 0, 'blocks');
  assert.equal(range('Icon Circle Label List'), '2 to 6');
  assert.match(prompt, /Two to six parallel ideas/);
  assert.match(prompt, /a plain list of 3 to 6 bullets/);
  assert.match(prompt, /Bullet lists: at most 6 items/);
  assert.doesNotMatch(prompt, /3 to 5/);
  assert.match(prompt, /<br> in a table cell is fine/);
  assert.match(prompt, /Two sides that share no attributes → Opposing Ideas/);
  assert.match(prompt.slice(prompt.indexOf('Self-check')), /At least four forms in 10 slides; no form three times in a row/);
});

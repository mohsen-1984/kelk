/**
 * Text coming in (scripts/incoming.js, 3.9.0): escaped Markdown and a whole text in one fence are repaired back to
 * their source; texts that only look a little like them stay as they are; the clipboard's plain text wins over its
 * HTML only when it is the Markdown that HTML shows rendered. And which texts are decks strong enough to switch to
 * Slides (scripts/slidecheck.js deckLike). The fixtures are ours: tests/incoming/make-fixtures.js.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
/** a sample's Markdown: docs/samples/<view>/<name>.<lang>.md (document, slides, excel) */
const sampleFile = (s, l) => path.join(__dirname, '..', '..', 'docs', 'samples', /^slides/.test(s) ? 'slides' : /^excel/.test(s) ? 'excel' : 'document', s + '.' + l + '.md');
const { repair, preferPlain } = require('../../scripts/incoming.js');
const { deckLike, check } = require('../../scripts/slidecheck.js');
const fixtures = require('../incoming/make-fixtures.js');

const DIR = path.join(__dirname, '..', 'incoming');
const source = (n) => fs.readFileSync(path.join(DIR, 'source', n + '.md'), 'utf8');
const built = fixtures.build();

test('the fixture files are up to date (node tests/incoming/make-fixtures.js)', function () {
  const files = fs.readdirSync(path.join(DIR, 'fixtures')).sort();
  assert.deepEqual(files, Object.keys(built).sort());
  files.forEach(function (f) { assert.equal(fs.readFileSync(path.join(DIR, 'fixtures', f), 'utf8'), built[f], f); });
});

test('remark-style escapes come back to the source exactly (CRLF too)', function () {
  ['deck-fa', 'deck-en', 'doc-en'].forEach(function (n) {
    const r = repair(built[n + '-remark.md']);
    assert.deepEqual(r.fixes, ['escapes'], n);
    assert.equal(r.text, source(n), n);
  });
  assert.equal(repair(built['deck-fa-remark-crlf.md']).text, source('deck-fa'));
});

test('Turndown-style escapes come back to the source, nested lists flat (Turndown drops leading spaces)', function () {
  ['deck-fa', 'deck-en', 'doc-en'].forEach(function (n) {
    const r = repair(built[n + '-turndown.md']);
    assert.deepEqual(r.fixes, ['escapes'], n);
    const flat = (s) => s.split('\n').map((l) => l.trim()).join('\n');
    assert.equal(flat(r.text), flat(source(n)), n);
  });
});

test('a whole text in one fence is taken out of it — ```markdown, ```, and an escaped wrapper', function () {
  ['deck-fa-fenced', 'deck-en-fenced', 'doc-en-fenced', 'deck-en-fenced-bare'].forEach(function (n) {
    const r = repair(built[n + '.md']);
    assert.deepEqual(r.fixes, ['fence'], n);
    assert.equal(r.text, source(n.replace(/-fenced.*$/, '')), n);
  });
  const r = repair(built['deck-en-fenced-escaped.md']);
  assert.deepEqual(r.fixes, ['escapes', 'fence']);
  assert.equal(r.text, source('deck-en'));
  // a model's sentence before the fence (3.14.0): dropped, then the fence
  const s = repair(built['deck-en-sentence-before-fence.md']);
  assert.deepEqual(s.fixes, ['lead', 'fence']);
  assert.equal(s.text, source('deck-en'));
  assert.equal(s.counts.lead, 'Here is the deck you asked for:');
});

test('texts that only look a little escaped or fenced stay exactly as they are', function () {
  Object.keys(built).filter((n) => /^keep-/.test(n)).forEach(function (n) {
    const r = repair(built[n]);
    assert.deepEqual(r.fixes, [], n);
    assert.equal(r.text, built[n], n);
  });
  // our own decks and the samples are no escaped text
  ['deck-fa', 'deck-en', 'doc-en'].forEach((n) => assert.deepEqual(repair(source(n)).fixes, [], n));
  ['fa', 'en', 'ar'].forEach(function (l) {
    ['slides-sample', 'about-kelk-and-samples', 'excel-sample'].forEach(function (s) {
      const t = fs.readFileSync(sampleFile(s, l), 'utf8');
      assert.deepEqual(repair(t).fixes, [], s + '.' + l);
    });
  });
});

test('escapes inside a real fenced block or a code span are the code\'s own', function () {
  const md = '# T\n\n```text\n\\# keep\n```\n\nsee `\\*` here\n';
  assert.equal(repair(md).text, md);
});

test('the plain text wins over HTML only when it is the Markdown that HTML shows rendered', function () {
  const md = source('deck-en');
  const html = '<h1>Rain Gardens</h1><p>A short guide</p><h2>Why a rain garden</h2><ul><li>one</li><li>two</li></ul>';
  assert.equal(preferPlain(html, md), true, 'a model\'s copy button');
  // a browser's own copy of a page: its plain text has no Markdown
  assert.equal(preferPlain(html, 'Rain Gardens\nA short guide\nWhy a rain garden\none\ntwo'), false);
  // Word's HTML never
  assert.equal(preferPlain('<html xmlns:o="urn:schemas-microsoft-com:office:office"><h1>x</h1></html>', md), false);
  // Markdown in the plain text that the HTML does not render (a code viewer)
  assert.equal(preferPlain('<div><span># Rain</span></div>', md), false);
  assert.equal(preferPlain('', md), false);
});

test('a deck with strong signs switches to Slides; a document or a weak deck does not', function () {
  ['deck-fa', 'deck-en'].forEach((n) => assert.equal(deckLike(source(n)), true, n));
  assert.equal(deckLike(source('doc-en')), false);
  ['fa', 'en', 'ar'].forEach(function (l) {
    const t = (s) => fs.readFileSync(sampleFile(s, l), 'utf8');
    assert.equal(deckLike(t('slides-sample')), true, 'slides sample ' + l);
    assert.equal(deckLike(t('about-kelk-and-samples')), false, 'about ' + l);
  });
  // short ## slides and a passing check, but no strong sign (front matter only title / author / dir / footer)
  const plain = '---\ntitle: T\nauthor: A\ndir: ltr\nfooter: F\n---\n# T\n\n## One\n\n- a\n\n## Two\n\n- b\n\n## Three\n\n- c\n';
  assert.ok(check(plain).ok);
  assert.equal(deckLike(plain), false);
  // a strong sign, but only two slides
  assert.equal(deckLike('---\ntheme: ocean-teal\n---\n# T\n\n## One\n\n- a\n\n## Two\n\n- b\n'), false);
  // a slides comment only inside fenced code is no sign
  assert.equal(deckLike('# T\n\n```md\n<!-- layout: cards -->\n```\n\n## One\n\n- a\n\n## Two\n\n- b\n\n## Three\n\n- c\n'), false);
  // a layout comment counts
  assert.equal(deckLike('# T\n\n## One\n\n<!-- layout: cards -->\n- **a** — b\n\n## Two\n\n- b\n\n## Three\n\n- c\n'), true);
});

test('a model\'s words before a deck are dropped and reported (3.14.0); a document\'s first paragraph stays', function () {
  const front = repair('Here is your presentation:\n\n---\ntitle: X\n---\n\n# X\n\n## One\n\n- a\n');
  assert.deepEqual(front.fixes, ['lead']);
  assert.equal(front.counts.lead, 'Here is your presentation:');
  assert.match(front.text, /^---\ntitle: X/);
  const fenced = repair('Sure! Here is the deck.\n\n```markdown\n# X\n\n## One\n\n- a\n\n<!-- note -->\n```\n');
  assert.deepEqual(fenced.fixes, ['lead', 'fence']);
  assert.match(fenced.text, /^# X\n/);
  const plain = repair('Here:\n\n# X\n\n## One\n\n- a\n\n<!-- note -->\n');
  assert.deepEqual(plain.fixes, ['lead']);
  // a document: a paragraph and a heading, no slides or notes; four lines of words; a list before: all stay
  ['Intro paragraph of a document.\n\n# Heading\n\nText.\n', 'One.\nTwo.\nThree.\nFour.\n\n# X\n\n## A\n<!-- n -->\n',
    '- a list\n\n# X\n\n## A\n<!-- n -->\n'].forEach(function (t) { assert.deepEqual(repair(t).fixes, [], t); });
  // the samples start with their deck: nothing dropped
  ['fa', 'en', 'ar'].forEach(function (l) { assert.ok(repair(fs.readFileSync(sampleFile('slides-sample', l), 'utf8')).fixes.indexOf('lead') < 0, l); });
});

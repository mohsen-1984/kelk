/**
 * 3.8.0: Kelk's CSS subset (BidiCore.cssSubset), designed tables and page breaks (BidiCore.designHtml), and the
 * planner's rule for the lines inside a table cell (BidiCore.planDirections).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { ROOT } = require('./helpers');

const BidiCore = require(path.join(ROOT, 'lib', 'core', 'bidi-core.js'));

function dom(html) {
  const d = new JSDOM('<div id="r">' + html + '</div>', { runScripts: 'outside-only' });
  d.window.eval(fs.readFileSync(path.join(ROOT, 'lib', 'core', 'bidi-core.js'), 'utf8'));
  return { w: d.window, root: d.window.document.getElementById('r') };
}
function design(html, o) {
  const { w, root } = dom(html);
  w.BidiCore.designHtml(root, o);
  return root;
}

test('cssSubset keeps the subset, byte for byte when nothing goes', function () {
  assert.equal(BidiCore.cssSubset('text-align: center;color:#1F3864'), 'text-align: center;color:#1F3864');
  assert.equal(BidiCore.cssSubset('font-family:Tahoma;color:red'), 'color:red');
  assert.equal(BidiCore.cssSubset('direction:rtl;position:absolute;display:none'), '');
  assert.equal(BidiCore.cssSubset('background:url(x.png) red;color:#fff'), 'color:#fff');
  assert.equal(BidiCore.cssSubset('background:var(--x)'), '');
  assert.equal(BidiCore.cssSubset('page-break-after:always'), 'page-break-after:always');
  assert.equal(BidiCore.cssSubset('page-break-after:always', { breaks: false }), '');
  assert.equal(BidiCore.cssSubset('break-before:auto'), '');
  const once = BidiCore.cssSubset('color:red; font-family:X; padding:4pt');
  assert.equal(BidiCore.cssSubset(once), once);
});

test('designHtml: the subset on every element, page breaks on top-level blocks only', function () {
  const root = design('<p><span style="font-family:Tahoma;color:red">a</span></p>' +
    '<div style="page-break-after:always"></div>' +
    '<blockquote><p style="break-before:page;color:blue">b</p></blockquote>');
  assert.equal(root.querySelector('span').getAttribute('style'), 'color:red');
  assert.equal(root.querySelector('div').getAttribute('style'), 'page-break-after:always');
  assert.equal(root.querySelector('blockquote p').getAttribute('style'), 'color:blue');
  assert.deepEqual(BidiCore.breakOf(root.querySelector('div')), { before: false, after: true });
});

test('designHtml: a designed table, its div lines, a nested table and row styles', function () {
  const html = '<table style="width:100%"><tr style="background:red"><td style="background:#DEEAF6">' +
    '<div>خط یکم</div><div>Second line</div>' +
    '<table style="border:1pt solid red"><tr><td style="color:red">in</td></tr></table></td></tr></table>' +
    '<table><tr><td align="right">gfm</td></tr></table>';
  const root = design(html);
  const [outer, inner, gfm] = root.querySelectorAll('table');
  assert.ok(BidiCore.isDesigned(outer));
  assert.ok(!BidiCore.isDesigned(inner) && !inner.hasAttribute('style') && !inner.querySelector('td').hasAttribute('style'));
  assert.ok(!gfm.hasAttribute('class') && !gfm.hasAttribute('style'));
  assert.ok(!outer.querySelector('tr').hasAttribute('style'));
  const cell = outer.rows[0].cells[0];
  assert.equal(cell.querySelectorAll(':scope > p').length, 2);
  assert.equal(cell.querySelectorAll('div').length, 0);
  const again = root.innerHTML;
  const { w } = dom('');
  w.BidiCore.designHtml(root);
  assert.equal(root.innerHTML, again, 'idempotent');
});

test('designHtml: designedTables false — tables like GFM, no page breaks but the library\'s own', function () {
  const root = design('<table style="width:100%"><tr><td style="background:red"><span style="color:red">x</span></td></tr></table>' +
    '<div style="page-break-after:always"></div><div data-kelk-break="api" style="page-break-before:always"></div>',
  { designedTables: false });
  const t = root.querySelector('table');
  assert.ok(!BidiCore.isDesigned(t) && !t.hasAttribute('style') && !t.querySelector('td').hasAttribute('style'));
  assert.equal(t.querySelector('span').getAttribute('style'), 'color:red');
  const divs = root.querySelectorAll('div');
  assert.ok(!divs[0].hasAttribute('style'));
  assert.equal(divs[1].getAttribute('style'), 'page-break-before:always');
});

test('planner: an English line in a Persian cell is LTR, a Persian line in an English cell RTL', function () {
  const { w, root } = dom('<table><tr><td><p>کتاب نمونه</p><p>The Sample Book</p></td>' +
    '<td><p>An English cell</p><p>با یک خط فارسی</p></td></tr></table>');
  const plan = w.BidiCore.planToMaps(w.BidiCore.planDirections(root, true));
  const ps = root.querySelectorAll('p');
  assert.equal(plan.dir.get(ps[0]), undefined, 'the Persian line keeps the cell\'s direction');
  assert.equal(plan.dir.get(ps[1]), 'ltr');
  assert.equal(plan.dir.get(ps[3]), 'rtl');
});

test('the cover prompt and lib/docs/DESIGNED.md say the same: the prompt word for word in its section «The prompt»', function () {
  const sandbox = {};
  new Function('window', fs.readFileSync(path.join(ROOT, 'scripts', 'coverprompt.js'), 'utf8'))(sandbox);
  const text = sandbox.KelkCoverPrompt.text;
  const doc = fs.readFileSync(path.join(ROOT, 'lib', 'docs', 'DESIGNED.md'), 'utf8');
  const m = /## The prompt[\s\S]*?```text\n([\s\S]*?)\n```/.exec(doc);
  assert.ok(m, 'lib/docs/DESIGNED.md has a «The prompt» section with a text block');
  assert.equal(m[1], text);
});

test('coverOf: a designed table, then a page break before any other content', function () {
  const cover = '<table style="width:100%"><tr><td style="background:#eee">جلد</td></tr></table>';
  let root = design(cover + '<div style="page-break-after:always"></div><h1>Body</h1>');
  assert.equal(root.querySelector('table').getAttribute('data-kelk-cover'), 'end');
  root = design(cover + '<table style="width:50%"><tr><td>second</td></tr></table><h1 style="page-break-before:always">Body</h1>');
  assert.equal(root.querySelectorAll('[data-kelk-cover]').length, 1);
  assert.equal(root.querySelectorAll('table')[1].getAttribute('data-kelk-cover'), 'end', 'two cover tables, the break before the body');
  assert.equal(design(cover + '<p>text</p><div style="page-break-after:always"></div>').querySelector('[data-kelk-cover]'), null, 'content before the break');
  assert.equal(design('<p>x</p>' + cover + '<div style="page-break-after:always"></div>').querySelector('[data-kelk-cover]'), null, 'not at the start');
  assert.equal(design(cover + '<h1>Body</h1>').querySelector('[data-kelk-cover]'), null, 'no break');
  assert.equal(design(cover + '<div style="page-break-after:always"></div>', { coverSection: false }).querySelector('[data-kelk-cover]'), null, 'off');
  assert.equal(design(cover + '<div style="page-break-after:always"></div>', { designedTables: false }).querySelector('[data-kelk-cover]'), null, 'no designed tables');
});

test('hfLine: the planner\'s direction, a line with no strong letter keeps its container\'s, the side does not move', function () {
  const L = BidiCore.hfLine;
  assert.deepEqual(L('Kelk Handbook', null, undefined, 'rtl'), { dir: 'ltr', side: 'right' });
  assert.deepEqual(L('ISO 2000 Report گزارش', null, undefined, 'rtl'), { dir: 'ltr', side: 'right' });
  assert.deepEqual(L('گزارش ماهانه', null, undefined, 'rtl'), { dir: 'rtl', side: 'right' });
  assert.deepEqual(L('1 / 3', null, undefined, 'rtl'), { dir: 'rtl', side: 'right' }, 'page numbers keep the header/footer\'s');
  assert.deepEqual(L('1405/09/10', '1405/09/10', undefined, 'rtl'), { dir: 'rtl', side: 'right' }, 'a date cell');
  assert.deepEqual(L('2026', '2026 Annual', undefined, 'rtl'), { dir: 'ltr', side: 'right' }, 'its cell\'s direction');
  assert.deepEqual(L('Kelk', null, 'center', 'rtl'), { dir: 'ltr', side: 'center' }, 'its own alignment');
  assert.deepEqual(L('کلک', null, undefined, 'ltr'), { dir: 'rtl', side: 'left' }, 'an LTR header\'s start side');
});

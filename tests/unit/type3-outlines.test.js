/**
 * A Type 3 glyph's content stream read as an outline (lib/pdf-import/trust.js t3Path, 3.15.0): the paths a PostScript
 * driver writes into each CharProc, scaled to 1000 units an em, for the shapes (shape.js fromOutlines) and the
 * decipherment (glyphfeat.js's face).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const PdfImporter = require('../../lib/pdf-import/pdf-importer.js');
require('../../lib/pdf-import/thresholds.js');
require('../../lib/pdf-import/calibration.js');
require('../../lib/pdf-import/trust.js');
require('../../lib/pdf-import/fontprint.js');
require('../../lib/pdf-import/shape.js');

const t3Path = PdfImporter._trust.t3Path;

test('t3Path: lines, a curve and a rectangle, scaled', function () {
  const r = t3Path('1 0 -10 -10 10 10 d1\n0 0 m\n0.5 0 l\n0.5 0.25 0.25 0.5 0 0.5 c\nh\nf\n0.6 0 0.1 0.1 re\nf', 1000, 1000);
  assert.deepEqual(r.cmds.map(function (c) { return c.c; }), ['M', 'L', 'C', 'Z', 'M', 'L', 'L', 'L', 'Z']);
  assert.deepEqual([r.cmds[1].x, r.cmds[1].y], [500, 0]);
  assert.equal(r.polys.length, 2);
  assert.equal(r.polys[0].length, 2 + 8, 'the curve cut into eight lines');
});

test('t3Path: a bitmap glyph (an inline image) gives no outline', function () {
  const r = t3Path('10 0 0 0 10 10 d1 q 10 0 0 10 0 0 cm BI /W 10 /H 10 /IM true ID xxxx EI Q', 1000, 1000);
  assert.equal(r.cmds.length, 0);
});

test('shape fromOutlines: one shape a code, its box in the body', function () {
  const o = t3Path('0 0 m 0.4 0 l 0.4 0.6 l 0 0.6 l h f', 1000, 1000);
  const S = PdfImporter._shape, out = S.fromOutlines({ polys: function () { return o.polys; }, adv: function () { return 500; } }, { 7: 1 });
  assert.ok(out[7] && out[7].grid.length === S.G * S.G);
  assert.ok(Math.abs(out[7].geo[1] - 1) < 1e-9, 'the one glyph is the body');
});

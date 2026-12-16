/**
 * Numbers in right-to-left text (3.15.0): a signed number shown as written (lib/core/bidi-core.js), a measure's unit after
 * its number and a number's dash in text (lib/pdf-import/lines.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const BidiCore = require('../../lib/core/bidi-core.js');
const PdfImporter = require('../../lib/pdf-import/pdf-importer.js');
require('../../lib/pdf-import/thresholds.js');
require('../../lib/pdf-import/lines.js');

const imp = PdfImporter.create();
const gl = function (t) { return Array.from(t).map(function (c) { return c === ' ' ? { ch: ' ', space: true } : { ch: c }; }); };
const text = function (out) { return out.map(function (g) { return g.ch; }).join(''); };

test('findIsolateRanges: a signed number in right-to-left text is one left-to-right isolate', function () {
  assert.deepEqual(BidiCore.findIsolateRanges('-14.5', 'rtl'), [[0, 5]]);
  assert.deepEqual(BidiCore.findIsolateRanges('دما -3 درجه', 'rtl'), [[4, 6]]);
  assert.deepEqual(BidiCore.findIsolateRanges('مجموع: -12%', 'rtl'), [[7, 11]]);
  assert.deepEqual(BidiCore.findIsolateRanges('از 10 تا 20', 'rtl'), []);                 // (no sign)
  assert.deepEqual(BidiCore.findIsolateRanges('طبقه 3- پلاک', 'rtl'), []);               // (a dash after its number)
  assert.deepEqual(BidiCore.findIsolateRanges('-14.5', 'ltr'), []);                       // (left to right: as it is)
});

test('_unitAfterNumber: a known unit read before its number goes after it', function () {
  let out = gl('<mg/l 15'); imp._unitAfterNumber(out); assert.equal(text(out), '<15 mg/l');
  out = gl('cm 84'); imp._unitAfterNumber(out); assert.equal(text(out), '84 cm');
  out = gl('pH 7.4'); imp._unitAfterNumber(out); assert.equal(text(out), 'pH 7.4');       // (pH leads its number)
  out = gl('Room 12'); imp._unitAfterNumber(out); assert.equal(text(out), 'Room 12');     // (no unit)
});

test('_dashAfterNumber: in text, a dash read before a number goes after it', function () {
  let out = gl('طبقه -3 پلاک'); imp._dashAfterNumber(out); assert.equal(text(out), 'طبقه 3- پلاک');
  out = gl('-12'); imp._dashAfterNumber(out); assert.equal(text(out), '12-');
  out = gl('10-3'); imp._dashAfterNumber(out); assert.equal(text(out), '10-3');           // (a range: left alone)
  out = gl('-3.5 درجه'); imp._dashAfterNumber(out); assert.equal(text(out), '-3.5 درجه'); // (a decimal: no item's number)
});

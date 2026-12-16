/**
 * A right-to-left line's number and its superscript mark, in logical order (lib/pdf-import/lines.js, 3.15.0): a heading number
 * drawn as one left-to-right run with its period at its right (OpenOffice) and a footnote mark set inside a word.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const PdfImporter = require('../../lib/pdf-import/pdf-importer.js');
require('../../lib/pdf-import/thresholds.js');
require('../../lib/pdf-import/lines.js');

const imp = PdfImporter.create();
const gl = function (t) { return Array.from(t).map(function (c) { return c === ' ' ? { ch: ' ', space: true } : { ch: c }; }); };
const text = function (out) { return out.map(function (g) { return g.ch; }).join(''); };

test('_leadNumberDot: the period read first goes after the number', function () {
  let out = gl('.4.2.1 نرم‌افزار:'); imp._leadNumberDot(out); assert.equal(text(out), '4.2.1. نرم‌افزار:');
  out = gl('.4.2.1'); imp._leadNumberDot(out); assert.equal(text(out), '4.2.1.');         // (the number alone on its line)
  out = gl('.۳ بند'); imp._leadNumberDot(out); assert.equal(text(out), '۳. بند');
  out = gl('.5درصد'); imp._leadNumberDot(out); assert.equal(text(out), '.5درصد');         // (no space after it: left alone)
  out = gl('سال .1404'); imp._leadNumberDot(out); assert.equal(text(out), 'سال .1404');   // (not at the start)
});

test('_supInWord: a mark between two letters of a word goes to its end', function () {
  let out = gl('مجوز⁶ها و مالکیت'); imp._supInWord(out); assert.equal(text(out), 'مجوزها⁶ و مالکیت');
  out = gl('مجوزها⁶ و'); imp._supInWord(out); assert.equal(text(out), 'مجوزها⁶ و');      // (at the end already)
  out = gl('x²y'); imp._supInWord(out); assert.equal(text(out), 'x²y');                    // (Latin: a power, left alone)
});

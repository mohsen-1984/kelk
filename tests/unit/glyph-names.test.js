/**
 * A glyph's name → the character it names (lib/pdf-import/pdf-importer.js glyphNameText, 3.12.0): the font arbiter reads a font with no
 * ToUnicode by its glyphs' names (lib/docs/PDFIMPORT.md §5, «The font arbiter»).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const PdfImporter = require('../../lib/pdf-import/pdf-importer.js');
const name = PdfImporter._internal.glyphNameText;

test('glyphNameText: standard Macintosh names by number, uni / u names', function () {
  assert.equal(name(3), ' ');
  assert.equal(name(16), '-');
  assert.equal(name(135), '•');                       // a Symbol subset's «bullet» (code 0xB7 read as Mac Roman is «∑»)
  assert.equal(name(0), '');
  assert.equal(name('uniFEEE'), 'ﻮ');
  assert.equal(name('u0627.alt'), 'ا');
  assert.equal(name('uni0000'), '');
});

test('glyphNameText: Arabic names by letter and form, signs and digits', function () {
  assert.equal(name('wawfinal'), 'ﻮ');
  assert.equal(name('behinitial'), 'ﺑ');
  assert.equal(name('kehehmedial'), 'ﮑ');
  assert.equal(name('alefwithmaddaaboveisolated'), 'ﺁ');
  assert.equal(name('lamwithaleffinal'), 'ﻼ');
  assert.equal(name('yehwithhamzaaboveinitial'), 'ﺋ');
  assert.equal(name('alefinitial'), '');               // (alef has no initial form)
  assert.equal(name('extendedarabicindicdigitseven'), '۷');
  assert.equal(name('arabicindicdigittwo'), '٢');
  assert.equal(name('afii57394'), '٢');
  assert.equal(name('afii57441'), 'ف');
  assert.equal(name('tatweel'), 'ـ');
  assert.equal(name('arabiccomma'), '،');
  assert.equal(name('hyphenminus'), '-');
  assert.equal(name('glyph12'), '');
});

test('glyphNameText: Wingdings names only in a Wingdings font', function () {
  assert.equal(name('checkbld', true), '✔');
  assert.equal(name('square4', true), '■', 'a list bullet Jaws names so (3.15.0)');
  assert.equal(name('budleafsw', true), '❦');
  assert.equal(name('arrowdbldown', true), '', 'a name Kelk does not know');
  assert.equal(name('checkbld'), '');
});

test('glyphNameText: a standard Macintosh name written as a string (3.15.0)', function () {
  assert.equal(name('bullet'), '•', 'pdfFactory\'s Symbol subset writes «bullet» out');
  assert.equal(name('periodcentered'), '·');
  assert.equal(name(135), '•', 'and by its number, as before');
  assert.equal(name('.notdef'), '');
  assert.equal(name('nonmarkingreturn'), '');
});

/**
 * One verdict per font in the import report (lib/pdf-import/trust.js, _fontNote and _fontVerdicts, 3.12.0): a font named
 * in several notes stays in its most cautious one; a note left with no font goes; the two notes of a font read right are
 * one level, and so are a font not readable and the offer to read it with OCR (3.15.0).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const PdfImporter = require('../../lib/pdf-import/pdf-importer.js');
require('../../lib/pdf-import/thresholds.js');
require('../../lib/pdf-import/calibration.js');
require('../../lib/pdf-import/trust.js');

function fresh() {
    const x = PdfImporter.create();
    x._fire = function () {};
    x.notes = []; x.messages = []; x._notePages = {};
    return x;
}
const say = function (what) { return function (ns) { return what + ': ' + ns.join(', '); }; };

test('a font named in several notes stays in its most cautious one', function () {
    const x = fresh();
    x._fontNote('cidLayout', ['SerifA', 'TitleBold'], say('layout'));
    x._fontNote('fontOcr', ['DisplayBold', 'TitleBold'], say('ocr'), [2, 3], function (ns) { return ns.indexOf('TitleBold') >= 0 ? [2, 3] : [3]; });
    x._fontNote('fontApprox', ['DisplayBold', 'HeadRegular'], say('approx'), [3, 4], function (ns) { return ns.map(function (n) { return n === 'HeadRegular' ? 4 : 3; }); });
    x._fontNote('garbledText', ['Symbols', 'TitleBold'], say('garbled'), [5]);
    x._approx = { fonts: ['HeadRegular', 'DisplayBold'] };
    x._fontVerdicts();
    assert.deepEqual(x.messages, ['layout: SerifA', 'ocr: DisplayBold, TitleBold', 'approx: HeadRegular', 'garbled: Symbols, TitleBold']);
    assert.deepEqual(Array.from(x._notePages.fontOcr), [2, 3], 'not readable and the offer to read it with OCR are one level (3.15.0)');
    assert.deepEqual(Array.from(x._notePages.fontApprox), [4]);
    assert.deepEqual(x._approx.fonts, ['HeadRegular']);
});

test('a note left with no font goes; the read notes are one level', function () {
    const x = fresh();
    x._fontNote('fontprintRead', ['BodyBold'], say('outlines'));
    x._fontNote('cidLayout', ['BodyBold', 'NoteBold'], say('layout'));
    x._fontNote('fontApprox', ['ABCDEF+NoteBold'], say('approx'), [7]);
    x._fontVerdicts();
    assert.deepEqual(x.notes, ['fontprintRead', 'cidLayout', 'fontApprox'], 'both read notes stay: a subset prefix is no other font');
    assert.deepEqual(x.messages, ['outlines: BodyBold', 'layout: BodyBold', 'approx: ABCDEF+NoteBold']);
    const y = fresh();
    y._fontNote('cidLayout', ['CaptionBold'], say('layout'));
    y._fontNote('garbledText', ['CaptionBold'], say('garbled'), [9]);
    y._fontVerdicts();
    assert.deepEqual(y.notes, ['garbledText']);
    assert.deepEqual(y.messages, ['garbled: CaptionBold']);
});

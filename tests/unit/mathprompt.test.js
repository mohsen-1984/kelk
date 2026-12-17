/**
 * The formula prompt is one text (3.15.0): scripts/mathprompt.js, and the ```prompt block of every About Kelk document,
 * word for word.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const sandbox = {};
new Function('window', fs.readFileSync(path.join(__dirname, '../../scripts/mathprompt.js'), 'utf8'))(sandbox);
const text = sandbox.KelkMathPrompt.text;

test('the formula prompt asks for \\text{} around non-Latin words', function () {
  assert.match(text, /inside \\text\{\.\.\.\}, never directly in math mode/);
  assert.ok(!/\r/.test(text));
});

['en', 'fa', 'ar'].forEach(function (lang) {
  test('About Kelk (' + lang + ') holds the same formula prompt', function () {
    const md = fs.readFileSync(path.join(__dirname, '../../docs/samples/document/about-kelk-and-samples.' + lang + '.md'), 'utf8');
    const m = md.match(/```prompt\n([\s\S]*?)\n```/);
    assert.ok(m, 'a ```prompt block');
    assert.equal(m[1], text);
  });
});

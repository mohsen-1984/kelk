/**
 * The lab scorer's dup (tests/pdf-lab/scripts/score.js, 3.15.0): the share of the source's words the output gives
 * more often than the source does — text read twice, told from garbage (words the source never has).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { score } = require('../pdf-lab/scripts/score.js');

const SRC = '# عنوان\n\n- نام: سارا\n- شماره: 4127\n\nمتن پایانی برگه\n';

test('score: the same text gives no dup', function () {
  assert.equal(score(SRC, SRC).dup, 0);
});

test('score: fields given twice are counted as dup', function () {
  const got = '# عنوان\n\nنام: سارا شماره: 4127\n\n- نام: سارا\n- شماره: 4127\n\nمتن پایانی برگه\n';
  const r = score(SRC, got);
  assert.ok(r.dup > 0.4, 'dup ' + r.dup);
  assert.equal(r.recall, 1);
});

test('score: words the source never has are no dup', function () {
  const got = SRC + '\nƾƫŚƘţ ƶưſŚŝ æèíê\n';
  assert.equal(score(SRC, got).dup, 0);
});

test('score: a word the source has twice, given twice, is no dup', function () {
  const src = 'جمع کل و جمع کسور\n', got = 'جمع کل\n\nو جمع کسور\n';
  assert.equal(score(src, got).dup, 0);
});

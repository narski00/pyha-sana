// node --test mockup/test_numbers.js: a text's own chapter and verse where its numbering differs (faults of 27 Dec 2026)
const test = require('node:test'), assert = require('node:assert/strict'), R = require('./ref.js');
const big = (rows, c) => [...R.ownStarts(rows, c)];
test('the large numeral stands only at the text’s own verse 1', () => {
  assert.deepEqual(big([[1, '3:19'], [2, '3:20'], [3, '3:21']], 4), []);                        // Malachi 4 in KR 92 and the Hebrew: no large 4
  assert.deepEqual(big([[1, '4:14'], [2, '1'], [3, '2']], 5), [[1, 5]]);                        // Micah 5 in KR 1933/38
  assert.deepEqual(big([[27, '27'], [28, '3:1'], [29, '3:2']], 2), [[1, 3]]);                   // Joel 2:28 is 3:1 in the Hebrew
  assert.deepEqual(big([[1, '4:1'], [2, '4:2']], 3), [[0, 4]]);                                 // and Joel 3 is its chapter 4
  assert.deepEqual(big([[1, '1'], [2, '2']], 7), [[0, 7]]); assert.deepEqual(big([[1, '1–2'], [3, '3']], 7), [[0, 7]]); assert.deepEqual(big([], 1), []);
  assert.deepEqual(big([[1, '1'], [1, '2'], [2, '3']], 51), [[0, 51]]);                         // a psalm whose title is counted
  assert.deepEqual(big([[1, '2'], [2, '3']], 9), [[0, 9]]);                                     // a text without its verse 1: the chapter’s beginning is still seen
});
test('a place by the printed numbers, the chapter said once', () => {
  assert.equal(R.placeOf([[4, '3:19']]), '3:19'); assert.equal(R.placeOf([[4, '1']]), '4:1');
  assert.equal(R.placeOf([[4, '3:19'], [4, '3:20'], [4, '3:21']]), '3:19–21'); assert.equal(R.placeOf([[3, '17'], [3, '18'], [4, '3:19']]), '3:17–19');
  assert.equal(R.placeOf([[5, '4:14'], [5, '1']]), '4:14–5:1'); assert.equal(R.placeOf([[52, '13'], [53, '12']]), '52:13–53:12'); assert.equal(R.placeOf([[3, '1–2'], [3, '3']]), '3:1–3'); assert.equal(R.placeOf([[3, '1–2']]), '3:1–2');
});
test('words with their parsing become plain text', () => {
  assert.equal(R.plainOf([['οὗτος', 'G3778', 'x', 'this', ' '], ['ὁ', 'G3588', 'x', 'the', '. ']]), 'οὗτος ὁ.'); assert.equal(R.plainOf('Autuas se mies '), 'Autuas se mies');
});

// node --test app/test/own.test.mjs      The Greek New Testament from the reader's own file (app/own.js), with a file made up here
import test from 'node:test'; import assert from 'node:assert/strict'; import { gzipSync } from 'node:zlib'; import { head, ownBook, wordsOf } from '../own.js';
const SBL = { 1: [[1, '1', [['Ἐν', 'G1722', 'PREP', 'In', ' '], ['ἀρχῇ', 'G0746', 'N-DSF', '[the] beginning', ' '], ['ἀλλὰ', 'G0235', 'CONJ', 'but', ' '], ['γίνεται', 'G1096', 'V-PNI-3S', 'is made', '. ']]], [2, '2', [['ὁ', 'G3588', 'T-NSM', 'the', ' '], ['ὅ', 'G3739', 'R-NSN', 'what', ' ']]]] };
const file = rows => { const z = gzipSync(JSON.stringify(rows)); let size = 0, h; for (;;) { h = Buffer.from(JSON.stringify({ herm: 1, id: 'thgnt', size, files: { 'data/bible/thgnt.txt': [0, z.length] } })); if (size === 4 + h.length + z.length) break; size = 4 + h.length + z.length; } const n = Buffer.alloc(4); n.writeUInt32LE(h.length); return Buffer.concat([n, h, z]); };
const from = u => async (o, n) => o + n <= u.length ? new Uint8Array(u.subarray(o, o + n)) : null;
test('words get the grammar and gloss of the SBL text: elided, spelt otherwise, missing', () => {
  const w = wordsOf(SBL, [['1', '1', 'ἐν ἀρχῇ, ἀλλ᾽ γείνεται (ξένον).']])[1][0]; assert.deepEqual(w[2].map(x => x[1]), ['G1722', 'G0746', 'G0235', 'G1096', '']);
  assert.equal(w[2].map(x => x[0] + x[4]).join('').trim(), 'ἐν ἀρχῇ, ἀλλ᾽ γείνεται (ξένον).');
});
test('the print\'s ¶ is not shown', () => assert.equal(wordsOf(SBL, [['1', '1', 'Ἐν ἀρχῇ.¶ ἀλλὰ¶']])[1][0][2].map(x => x[0] + x[4]).join(''), 'Ἐν ἀρχῇ. ἀλλὰ '));
test('an elided word is found whichever apostrophe SBL uses, and not taken for one that sounds like it', () => {
  const sbl = { 1: [[1, '1', [['διὰ', 'G1223', '', '', ' ']]], [2, '2', [['δεῖ', 'G1163', '', '', ' '], ['δι\u02bc', 'G1223', '', '', ' ']]]] };
  assert.equal(wordsOf(sbl, [['1', '1', 'δι\u1fbd']])[1][0][2][0][1], 'G1223');
});
test('a reading of its own takes its tags from the table, by the accent too', () => {
  const sbl = { 1: [[1, '1', [['μενεῖ', 'G3306', 'V-FAI-3S', '', ' ']]]] }, tags = { 1.1: [['μένει', 'G3306', 'V-PAI-3S', 'remains'], ['συνζητεῖν', 'G4802', 'V-PAN', '']] };
  assert.deepEqual(wordsOf(sbl, [['1', '1', 'μένει συνζητεῖν μενεῖ']], null, tags)[1][0][2].map(x => x[2]), ['V-PAI-3S', 'V-PAN', 'V-FAI-3S']);
});
test('a word twice in a verse takes each its own, and the same word accented otherwise is looked for elsewhere', () => {
  const sbl = { 1: [[1, '1', [['τοῦ', 'G3588', 'T-GSM', '', ' '], ['τοῦ', 'G3588', 'T-GSN', '', ' '], ['μενεῖ', 'G3306', 'V-FAI-3S', '', ' ']]], [2, '2', [['μένει', 'G3306', 'V-PAI-3S', '', ' ']]]] };
  assert.deepEqual(wordsOf(sbl, [['1', '1', 'τοῦ τοῦ μένει']])[1][0][2].map(x => x[2]), ['T-GSM', 'T-GSN', 'V-PAI-3S']);
});
test('a word the sources write apart is known', () => {
  assert.deepEqual(wordsOf(SBL, [['1', '1', 'τουτέστιν']])[1][0][2].map(x => x.slice(1, 3)), [['G5123', 'CONJ']]);
});
test('the accent decides between words alike', () => assert.deepEqual(wordsOf(SBL, [['1', '2', 'ὅ ὁ']])[1][0][2].map(x => x[1]), ['G3739', 'G3588']));
test('no file, a file cut short, a whole file', async () => {
  const u = file([['John.1.1', 'Ἐν ἀρχῇ']]); assert.equal(await head(async () => null), null); assert.equal(await head(from(u.subarray(0, u.length - 1))), null); assert.ok(await head(from(u)));
  assert.equal((await ownBook('John', SBL, from(u)))[1][0][2].length, 2); assert.equal(await ownBook('Gen', null, from(u)), null);
});
test('signs and notes: the text gives its own words, a verse of another length gets none', () => {
  const rows = [['1', '1', '(Ἐν ἀρχῇ, ἀλλ᾽ γίνεται.']], unit = [[0, 1, 'CT', '–', 'Byz'], [1, 3, 'Tyn! 𝔓⁶⁶*', 'ἀρχῇ δὲ', 'SBL'], [2, 4, 'CT', '–', 'TR']];
  const [, , w, m] = wordsOf(SBL, rows, { 1.1: [4, ...unit] })[1][0]; assert.deepEqual(m.map(x => x.slice(0, 4)), [[0, '⸀', -1, ''], [1, '⸂', 2, '⸃'], [2, '⸄', 3, '⸅']]);
  assert.deepEqual(m[0][4], ['Ἐν', 'CT', '–', 'Byz']); assert.deepEqual(m[1][4], ['ἀρχῇ ἀλλ᾽', 'Tyn! 𝔓⁶⁶*', 'ἀρχῇ δὲ', 'SBL']); assert.equal(w.length, 4);
  assert.deepEqual(wordsOf(SBL, rows, { 1.1: [5, ...unit] })[1][0][3], []); assert.equal(wordsOf(SBL, rows)[1][0].length, 3);
});

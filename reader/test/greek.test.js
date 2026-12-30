import test from 'node:test'; import assert from 'node:assert/strict'; import { entryKey, morphOf, formKey, headKey } from '../src/greek.js';
test('Packard’s codes become those of the New Testament', () => {
  for (const [a, w, b] of [['packard:VBI-AAI3S', 'εἶπεν', 'V-AAI-3S'], ['packard:V9-PAPAPM', 'ὄντας', 'V-PAP-APM'], ['packard:VA-AAN', 'ποιῆσαι', 'V-AAN'], ['packard:VA-AAD2P', 'x', 'V-AAM-2P'], ['packard:VX-XAI3S', 'x', 'V-RAI-3S'], ['packard:N2-NSM', 'θεὸς', 'N-NSM'], ['packard:N-GSM', 'Δαυιδ', 'N-GSM-P'], ['packard:RD-DSM', 'τούτῳ', 'D-DSM'],
    ['packard:RA-NSM', 'ὁ', 'T-NSM'], ['packard:C+RPNS', 'κἀγὼ', 'CONJ'], ['packard:A1-GSF', 'x', 'A-GSF'], ['robinson:V-AAI-3S', 'x', 'V-AAI-3S'], ['packard:M', 'δύο', 'NUM']]) assert.equal(morphOf(a, w), b, a);
});
test('the entry of a word without a number of its own', () => {
  const X = { alias: { G4675: 'G4771' }, forms: { [formKey('εἶπεν')]: 'G2036', [formKey('ἄρα')]: ['G0142', 'G0687'] } };
  assert.equal(entryKey(X, 'G4675', 'σου', ''), 'G4771'); assert.equal(entryKey(X, 'G2316', 'θεὸς', ''), 'G2316'); assert.equal(entryKey(X, '', 'Εἶπεν', 'V-AAI-3S'), 'G2036');
  assert.equal(entryKey(X, '', 'ἄρα', 'V-AAI-3S'), 'G0142'); assert.equal(entryKey(X, '', 'ἄρα', 'PRT'), 'G0687'); assert.equal(entryKey(X, '', 'ξξξ', ''), ''); assert.equal(entryKey(null, 'G1', 'x', ''), 'G1');
  assert.equal(formKey('ἀλλὰ'), formKey('ἀλλά')); assert.equal(formKey('ἀλλ᾽'), formKey('ἀλλ’')); assert.equal(headKey('ἀγάπη, -ης'), 'αγαπη');
});

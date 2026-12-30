'use strict';
// node --test mockup/test_card.js: the Anki card made of a word (card.js)
const test = require('node:test'), assert = require('node:assert/strict'), C = require('./card.js');
const ws = s => s.split(' ').map(w => { const m = w.match(/^(.*?)([.,·;׃]*)$/); return [m[1], 'G1', '', '', m[2] + ' ']; });

test('the card has the sentence of the word, across verses, with the word in bold', () => {
  const t = ws('ἦν φῶς. ἐν ἀρχῇ ἦν ὁ λόγος, καὶ θεὸς ἦν ὁ λόγος. οὗτος ἦν');
  assert.equal(C.sentence(t, 6), 'ἐν ἀρχῇ ἦν ὁ <b>λόγος</b>, καὶ θεὸς ἦν ὁ λόγος.');
  assert.equal(C.sentence(t, 0), '<b>ἦν</b> φῶς.');
  assert.equal(C.sentence(t, t.length - 1), 'οὗτος <b>ἦν</b>');
});
test('a very long sentence is cut at a comma, never in the middle of a clause', () => {
  const t = ws(Array.from({ length: 30 }, (_, i) => `α${i} β${i} γ${i},`).join(' ') + ' τέλος.'), [a, b] = C.range(t, 44);
  assert.ok(a <= 44 && b >= 44 && b - a < 45 && b - a > 30); assert.equal(a % 3, 0); assert.equal(b % 3, 2);
});
test('in Hebrew the verse', () => {
  const t = ws('ברא אלהים׃ והארץ היתה תהו׃ ויאמר'); assert.equal(C.sentence(t, 3, 'hbo'), 'והארץ <b>היתה</b> תהו׃');
});
test('Latin from running text: the sentence ends at a full stop or a question mark, not at a semicolon', () => {
  const t = C.words('1 Dixit; et factum est. Quid est veritas? Et cum '); assert.equal(C.sentence(t, 1, 'la'), 'Dixit; <b>et</b> factum est.'); assert.equal(C.sentence(t, 5, 'la'), 'Quid <b>est</b> veritas?');
  const c = C.make({ form: 'est', parse: 'x', lemma: 'sum', gloss: 'to be' }, t, 5, 'la', 'Joh. 18:38'); assert.deepEqual([c.deck, c.tags[0]], ['Reading::Latin', 'latin']);
});
test('fields, deck and tag are those of Hermeneus; the first of two headwords; text is escaped', () => {
  const c = C.make({ form: 'Μωϋσῆς', parse: 'nom. sg.', lemma: 'Μωϋσῆς, Μωσῆς', gloss: 'Moses <b>', dict: 'Abbott-Smith', entry: '<b>x</b>' }, ws('Μωϋσῆς εἶπεν.'), 0, 'grc', 'Joh. 1:17');
  assert.deepEqual(Object.keys(c.fields).sort(), ['Definition', 'Gloss', 'Lemma', 'Sentence', 'Source']);
  assert.deepEqual([c.deck, c.tags[0], c.fields.Lemma, c.fields.Gloss], ['Reading::Greek', 'greek', 'Μωϋσῆς', 'Moses &lt;b&gt;']);
  assert.equal(C.headword('Ἕλλην=Ἕλλην'), 'Ἕλλην'); assert.match(c.fields.Definition, /Abbott-Smith<\/div><b>x<\/b>$/);
});

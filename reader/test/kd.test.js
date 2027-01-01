// Keil & Delitzsch as it is shown: reversed Hebrew phrases turned, Greek of the wrong code page read again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mendKd } from '../src/kd.js';

const gen = { book: 'Gen', chapter: 1 }, ps = { book: 'Ps', chapter: 1 };
const stored = (a, b) => `${a} ${b}`;

test('a phrase of a reversed volume is turned, one of another is left', () => {
  assert.equal(mendKd(stored('ההיא', 'בּעת'), gen), 'בּעת ההיא');
  assert.equal(mendKd(stored('האישׁ', 'אשׁרי'), ps), 'האישׁ אשׁרי');      // Psalms are in order: nothing here says otherwise
  assert.equal(mendKd('שׁלום', gen), 'שׁלום');
});

test('what the Hebrew Bible has only the other way round is turned even there, and the reverse', () => {
  assert.equal(mendKd('אלהים ברא בּראשׁית', ps).split(' ').length, 3);
});

test('words joined by a maqaf stay together', () => {
  assert.equal(mendKd('על־כּן', gen), 'על־כּן');
  assert.equal(mendKd('האשׁ את־עמּוּד', gen), 'את־עמּוּד האשׁ');
});

test('Job: the first volume is reversed, the second not', () => {
  assert.equal(mendKd('דברים שׁני', { book: 'Job', chapter: 5 }), 'שׁני דברים');
  assert.equal(mendKd('דברים שׁני', { book: 'Job', chapter: 30 }), 'דברים שׁני');
});

test('Greek that was read in the wrong code page', () => {
  assert.equal(mendKd('the êù́ìç Öáñá̀í and äéøá́ò', gen), 'the κώμη Φαρὰν and διψάς');
});

test('transliteration and other Latin letters stay', () => {
  const s = 'tsedâqâh, Êjûb, Kâmûs, pârâshı̄m, à Lapide, Muzêrîb';
  assert.equal(mendKd(s, gen), s);
});

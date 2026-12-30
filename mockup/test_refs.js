'use strict';
// node --test mockup/test_refs.js: the cross-references (refs.js) and their data (app/refs)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), R = require('./refs.js');
const LIST = ['Eph.5.26 K4 B3 O1.6', 'Mark.16.16 O3', 'Heb.10.22 K4', 'Gen.6.1-8 C3f', 'Ps.22.18 U3p =22:19'];
const at = l => l.map(x => x.b + ' ' + R.refPlace(x));

test('a link is read whole', () => {
  assert.deepEqual(R.readRef('Gen.6.1-7.3 K4 C3f =6:2–7:3'), { b: 'Gen', c: 6, v: 1, c2: 7, v2: 3, src: { K: [4, ''], C: [3, 'f'] }, kr: '6:2–7:3' });
  assert.deepEqual(R.readRef('1John.5.9 O0.5'), { b: '1John', c: 5, v: 9, c2: 5, v2: 9, src: { O: [.5, ''] }, kr: '' });
});
test('KR 1933/38 and Biblia 1776 are on until the reader chooses', () => {
  assert.deepEqual(at(R.chooseRefs(LIST, {})), ['Eph 5:26', 'Heb 10:22']);
  assert.deepEqual(R.chooseRefs(LIST, {})[0].sources, ['K', 'B']);
});
test('each source can be turned off, and all of them', () => {
  assert.deepEqual(at(R.chooseRefs(LIST, { K: false })), ['Eph 5:26']);
  assert.deepEqual(R.chooseRefs(LIST, { K: false })[0].sources, ['B']);
  assert.deepEqual(R.chooseRefs(LIST, { K: false, B: false }), []);
});
test('what is on decides the order and the kind', () => {
  assert.deepEqual(at(R.chooseRefs(LIST, { O: true, C: true, U: true })), ['Eph 5:26', 'Heb 10:22', 'Mark 16:16', 'Gen 6:1–8', 'Ps 22:18']);
  assert.equal(R.chooseRefs(LIST, { C: true }).at(-1).kind, 'f');
});
test('places in the common and in KR 1933/38’s numbering', () => {
  const x = R.readRef('Ps.22.18 K4 =22:19'); assert.equal(R.refPlace(x), '22:18'); assert.equal(R.refPlace(x, true), '22:19');
  assert.equal(R.refPlace(R.readRef('Gen.6.1-7.3 K4'), true), '6:1–7:3');
  assert.deepEqual([[5, 9], [6, 1], [6, 40], [7, 3], [7, 4]].map(([c, v]) => R.refSide(R.readRef('Gen.6.1-7.3 K4'), c, v)), [-1, 0, 0, 0, 1]);
});
test('a passage: two from each verse, or one when there are more than five; a link once, none into the passage', () => {
  const vs = l => l.map((list, i) => ({ c: 3, v: 21 + i, list })), A = ['Rom.3.22 K4 B3', 'Gen.15.6 K4', 'Jer.23.6 K4 O2', 'Isa.53.11 K4 B3'], B = ['Isa.53.11 K4 B3', 'Gal.3.28 K4'];
  const l = R.passageRefs('Rom', vs([A, undefined, B]), {});
  assert.deepEqual(l.map(x => [x.v, at(x.few), at(x.rest)]), [[21, ['Isa 53:11', 'Jer 23:6'], ['Gen 15:6']], [22, [], []], [23, ['Gal 3:28'], []]]);      // Jer before Gen: OpenBible knows it too, though it is off
  assert.deepEqual(R.passageRefs('Rom', vs([A, [], [], [], [], B]), {}).map(x => at(x.few)), [['Isa 53:11'], [], [], [], [], ['Gal 3:28']]);
  assert.deepEqual(at(R.passageRefs('Gal', vs([A]), {})[0].few), ['Rom 3:22', 'Isa 53:11']);
});
const DATA = path.join(__dirname, '../app/refs');
test('the app’s data', () => {
  const n = {}, books = fs.readdirSync(DATA); assert.equal(books.length, 66);
  for (const f of books) for (const [c, d] of Object.entries(JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')))) for (const [v, l] of Object.entries(d)) for (const x of l.map(R.readRef)) {
    assert.ok(books.includes(x.b + '.json') && Object.keys(x.src).length, `${f} ${c}:${v}`); assert.ok(x.b + '.json' !== f || R.refSide(x, +c, +v), `${f} ${c}:${v} points to itself`);
    for (const k in x.src) n[k] = (n[k] ?? 0) + 1;
  }
  assert.ok(n.K > 30000 && n.B > 26000 && n.O > 80000 && n.C > 8000 && n.U > 11000, JSON.stringify(n));
});

test('places named in a dictionary entry become links', () => {
  const at = h => [...R.linkPlaces(h).matchAll(/data-at="([^"]+)"/g)].map(m => m[1]).join(' ');
  assert.equal(at('to one another, Jhn.13:35; <b>x</b> Act.17:28, Rom.5:8'), 'John.13.35 Acts.17.28 Rom.5.8');
  assert.equal(at('Jhn.1:1, 8:58, 17:5 (al)'), 'John.1.1 John.8.58 John.17.5'); assert.equal(at('II Tim 4:8, 10; and 3 times'), '2Tim.4.8 2Tim.4.10');
  assert.equal(at('Mat.5:43, ib. 44; to Christ'), 'Matt.5.43 Matt.5.44'); assert.equal(at('Psa.29 (30):4 96(97):12'), 'Ps.30.4 Ps.97.12'); assert.equal(at('4Ki.2:3 1Ki.17:4'), '2Kgs.2.3 1Sam.17.4');
  assert.equal(at('Luk.9:23, 2Ti.2:13, Jhn.6:53,54,56'), 'Luke.9.23 2Tim.2.13 John.6.53 John.6.54 John.6.56'); assert.equal(at('3 Luk 1:5'), 'Luke.1.5'); assert.equal(at('LAE 18:4, 70:2, Cremer 13, 593'), ''); const h = 'Mat.5:43, 44 <i>al.</i>'; assert.equal(R.linkPlaces(h).replace(/<\/?a[^>]*>/g, ''), h);
});

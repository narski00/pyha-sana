import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { detectNumbering, memoryFiles, openModule, plainText, unzip } from '../src/index.js';
import { mendBook, rejoin } from '../src/mends.js';

// made-up text only: the Bibles these mends are for may not be copied, here either
const T = text => ({ type: 'text', text }), N = (chapter, verse) => ({ type: 'number', text: '', chapter, verse });
const book = l => l.map(([c, v, ...items]) => { items = items.map(x => typeof x === 'string' ? T(x) : x); return { from: { chapter: c, verse: v }, to: { chapter: c, verse: v }, items, text: plainText(items) }; });
const told = l => l.map(e => `${e.from.chapter}:${e.from.verse} ${e.text.trim()}`);

test('mends: scraps of headings and stray signs go, the verse itself stays', () => {
  assert.deepEqual(told(mendBook({ scrap: ['Hos 1:1', 'Hos 1:2'], sign: ['Hos 1:3'] }, 'Hos', book([[1, 1, 'Red apples fell. A new'], [1, 2, 'All of it stands.'], [1, 3, '. Blue hills }rose.']]))), ['1:1 Red apples fell.', '1:2 All of it stands.', '1:3 Blue hills rose.']);
});
test('mends: two verses in one are parted and the rest moved to its own number', () => {
  assert.deepEqual(told(mendBook({ part: [['Mic 5:2', /  /, '5:1', '5:2']], move: [['Mic 5:1', '4:14']] }, 'Mic', book([[5, 1, 'One.'], [5, 2, 'Two.  Three.'], [5, 3, 'Four.']]))), ['4:14 One.', '5:1 Two.', '5:2 Three.', '5:3 Four.']);
});
test('mends: a place that does not look as expected is left alone', () => {
  const l = () => book([[5, 2, 'Only one here.']]); assert.deepEqual(told(mendBook({ part: [['Mic 5:2', /  /, '5:1', '5:2'], ['Mic 9:9', /  /, '1:1', '1:2']], scrap: ['Mic 7:7'], back: ['Mic 5:2'] }, 'Mic', l())), told(l()));
});
test('mends: the end of a verse goes back over the heading', () => {
  const [a, b] = mendBook({ back: ['Gen 2:5'] }, 'Gen', book([[2, 4, 'The day was long '], [2, 5, 'and warm.', { type: 'title', items: [T('Heading')] }, 'Then it rained.']]));
  assert.equal(a.text.trim(), 'The day was long and warm.'); assert.deepEqual(b.items.map(i => i.type), ['title', 'text']); assert.equal(b.items[1].text, 'Then it rained.');
});

test('mends: a lost end is put back once, and only where the verse breaks off', () => {
  const M = { end: [['Gen 1:1', 'the sea.'], ['Gen 1:2', 'the sky.']] }, l = mendBook(M, 'Gen', book([[1, 1, 'Ships sailed over '], [1, 2, 'Birds flew. ']])); assert.deepEqual(told(l), ['1:1 Ships sailed over the sea.', '1:2 Birds flew.']); assert.deepEqual(told(mendBook(M, 'Gen', l)), ['1:1 Ships sailed over the sea.', '1:2 Birds flew.']);
});
test('mends: words parted at the end of a line are joined, hyphens of their own stay', () => {
  for (const [a, b] of [['kissa- nsa istui', 'kissansa istui'], ['maito- ja leipäkauppa', 'maito- ja leipäkauppa'], ['Bet- Semes', 'Bet-Semes'], ['linja- autossa', 'linja-autossa'], ['Pekka- niminen', 'Pekka-niminen'], ['eefa- mitta', 'eefa-mitta'], ['jalan- jälki', 'jalanjälki'], ['sana -- toinen', 'sana -- toinen']]) assert.equal(rejoin(a), b);
});

const OURS = new URL('../../external/commentaries/_zips/FinBiblia.zip', import.meta.url);
test('Biblia 1776 of ours: every verse with its own number', { skip: !fs.existsSync(OURS) }, async () => {
  const m = await unzip(new Uint8Array(fs.readFileSync(OURS))), mod = await openModule(m.get('mods.d/finbiblia.conf'), memoryFiles(m));
  const at = async (b, c, v) => (await mod.chapter(b, c)).find(e => e.from.verse === v), numbers = e => e.items.filter(i => i.type === 'number').map(i => `${i.chapter}:${i.verse}`).join(' ');
  assert.equal(numbers(await at('John', 1, 38)), '1:39'); assert.equal(numbers(await at('John', 1, 51)), '1:52'); assert.equal(numbers(await at('1Kgs', 22, 53)), '22:54'); assert.equal(numbers(await at('1Sam', 23, 29)), '24:1'); assert.equal(numbers(await at('Jdt', 13, 20)).split(' ').at(-1), '13:31');
  assert.match((await at('1Sam', 23, 29)).text, /^\s*Ja David meni/); assert.match((await at('Tob', 12, 15)).text, /Raphael/);
  const num = await detectNumbering(mod); assert.deepEqual(['Jdt', 'Wis', 'Tob', 'Sir', 'Bar', '1Macc', '2Macc'].filter(b => num.choices['Apo.' + b] !== 'luther'), []);      // else its Apocrypha stand beside the wrong verses
  assert.match((await at('Ezek', 40, 3)).text, /mittanuora/);
  const bar = await mod.chapter('Bar', 3); assert.equal(new Set(bar.map(e => e.text)).size, bar.length);
});
const KR = new URL('../../app/data/KR38/', import.meta.url), kr = b => JSON.parse(fs.readFileSync(new URL(b + '.json', KR)));
test('KR 1933/38: verses beside the numbers of the print', { skip: !fs.existsSync(KR) }, () => {
  assert.deepEqual(kr('Mic')[5].slice(0, 3).map(r => r[1]), ['4:14', '1', '2']);
  for (const [b, c, n] of [['Deut', 29, 29], ['2Sam', 19, 43], ['Neh', 10, 39], ['Eccl', 7, 29], ['Song', 7, 13], ['Jer', 9, 26], ['Hos', 2, 23]]) assert.deepEqual(kr(b)[c].map(r => r[1]), Array.from({ length: n }, (_, i) => String(i + 1)), b);      // not the Hebrew number in brackets
  for (const b of ['Mic', 'Hos', 'Dan', 'Jonah', 'Joel']) for (const [c, l] of Object.entries(kr(b))) { let was = 0; for (const [slot, label] of l) { assert.match(label, /^(\d+:)?\d+$/, `${b} ${c}:${slot}`); const [cc, v] = label.includes(':') ? label.split(':').map(Number) : [+c, +label], n = cc * 1000 + v; assert.ok(n > was, `${b} ${c}:${slot} ${label}`); was = n; } }
});

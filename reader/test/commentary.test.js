// A whole chapter of a commentary at once (commentary.js), on small made-up modules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openModule, memoryFiles, versification } from '../src/index.js';
import { chapterNotes, comment, introEnd, coverage, authors } from '../src/commentary.js';

const enc = s => new TextEncoder().encode(s), v11n = versification('KJV');
/** A raw commentary module; equal texts in neighbouring slots are one linked entry */
function com(entries, extra = '') {
  const slots = entries.map(([c, v, s]) => [v11n.slot('Gen', c, v), s]).sort((a, b) => a[0] - b[0]), index = Buffer.alloc((slots.at(-1)[0] + 1) * 8);
  let text = Buffer.alloc(0), prev = null, at = 0;
  for (const [slot, s] of slots) { const b = Buffer.from(enc(s)); if (s !== prev) { at = text.length; text = Buffer.concat([text, b]); prev = s; } index.writeUInt32LE(at, slot * 8); index.writeUInt32LE(b.length, slot * 8 + 4); }
  return openModule(`[X]\nDataPath=./modules/x/\nModDrv=RawCom4\nEncoding=UTF-8\n${extra}`, memoryFiles(new Map([['modules/x/ot.vss', new Uint8Array(index)], ['modules/x/ot', new Uint8Array(text)]])));
}
const short = l => l.map(n => [n.c, n.v, n.v2, n.h.replace(/<[^>]+>/g, '')]);

test('every entry once, at its first verse and in order; a linked one says how far it goes', async () => {
  const mod = await com([[1, 0, 'On chapter one'], [1, 1, 'first'], [1, 3, 'linked'], [1, 4, 'linked'], [1, 5, 'linked'], [1, 9, '9-11. a passage'], [1, 26, 'late'], [2, 1, 'other chapter']]);
  const l = await chapterNotes(mod, 'Gen', 1);
  assert.deepEqual(short(l).slice(0, 4), [[1, 0, undefined, 'On chapter one'], [1, 1, 1, 'first'], [1, 3, 5, 'linked'], [1, 9, 11, '9-11. a passage']]);
  assert.equal(l.at(-1).v, 26); assert.equal(l.length, 5);
  assert.deepEqual(await chapterNotes(mod, 'Gen', 3), []);
});

test('a module’s own "nothing here" text is nothing', async () => {
  const mod = await com([[1, 1, 'No Commentary on these verses is yet included in this module'], [1, 2, 'real']]);
  assert.deepEqual((await chapterNotes(mod, 'Gen', 1)).map(n => n.v), [2]);
});

test('a long introduction stored with verse 1 is cut off where the first section begins', async () => {
  const intro = '<title type="x-ms">The Book</title> ' + 'preface '.repeat(700), section = '<title type="x-s">The Creation - Genesis 1:1</title> In the beginning';
  assert.equal(introEnd(intro + section, 'Gen'), intro.length);
  assert.equal(introEnd(intro, 'Gen'), intro.length);      // all of it
  assert.equal(introEnd('<title type="x-s">A section</title> short', 'Gen'), 0);
  const mod = await com([[1, 1, intro + section]], 'SourceType=OSIS\n'), l = await chapterNotes(mod, 'Gen', 1);
  assert.deepEqual(l.map(n => [n.c, n.v]), [[0, 0], [1, 1]]);
  assert.match(l[1].h, /In the beginning/); assert.doesNotMatch(l[1].h, /preface/);
});

const own = (...l) => l.map(([meta, h]) => `\x1e${JSON.stringify(meta)}\n${h}`).join('');
test('our own commentaries: all authors of a chapter, narrow entries first; only the chosen ones when asked', async () => {
  const mod = await com([[1, 1, own([{ a: 'Basil', y: 370, v2: 3 }, 'passage'], [{ a: 'Augustine', y: 400 }, 'verse'])], [1, 2, own([{ a: 'Basil', y: 370 }, 'two'])]], 'Entries=1\n');
  assert.deepEqual((await chapterNotes(mod, 'Gen', 1)).map(n => [n.a, n.v, n.h]), [['Augustine', 1, 'verse'], ['Basil', 1, 'passage'], ['Basil', 2, 'two']]);
  assert.deepEqual((await chapterNotes(mod, 'Gen', 1, ['Augustine'])).map(n => n.a), ['Augustine']);
  assert.equal((await comment(mod, 'Gen', 1, 2)).length, 2);      // on verse 2: the passage around it and its own
  assert.deepEqual(await authors(mod, 'Gen'), { Basil: { n: 2, y: 370 }, Augustine: { n: 1, y: 400 } });
});

test('coverage says whether a commentary deserves a box by itself', async () => {
  const mod = await com([[1, 1, 'x'.repeat(100)]]), c = await coverage(mod);
  assert.equal(c['#'].box, false); assert.equal(c['#'].pct.OT, 0);
});

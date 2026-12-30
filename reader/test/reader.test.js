// Small made-up files only, so the tests run without any downloaded module. Whole modules: tools/compare.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { openModule, memoryFiles, parseConf, unzip, versification, parseMarkup, plainText, allText, Numbering, detectNumbering, entriesOf, booksOf, mendPrinted } from '../src/index.js';
import { inflateRaw, unlzss } from '../src/inflate.js';
import { decodeText } from '../src/conf.js';
import { safePath } from '../src/zip.js';

const enc = s => new TextEncoder().encode(s);

/** Builds a module in memory from { slot: text }; equal texts in neighbouring slots become linked entries. */
function build(driver, slots, extra = '') {
  const zipped = driver[0] === 'z', wide = driver.endsWith('4'), rec = zipped ? (wide ? 12 : 10) : (wide ? 8 : 6);
  const index = Buffer.alloc((Math.max(...Object.keys(slots)) + 1) * rec);
  let text = Buffer.alloc(0), prev = null, at = 0;
  for (const [slot, s] of Object.entries(slots)) {
    const b = Buffer.from(s);
    if (s !== prev) { at = text.length; text = Buffer.concat([text, b]); prev = s; }
    const o = slot * rec + (zipped ? 4 : 0);
    index.writeUInt32LE(at, o);
    if (wide) index.writeUInt32LE(b.length, o + 4); else index.writeUInt16LE(b.length, o + 4);
  }
  const files = new Map(), dir = 'modules/x/';
  if (zipped) {
    const z = zlib.deflateSync(text), blocks = Buffer.alloc(12);
    blocks.writeUInt32LE(0, 0); blocks.writeUInt32LE(z.length, 4); blocks.writeUInt32LE(text.length, 8);
    files.set(dir + 'ot.bzv', new Uint8Array(index)).set(dir + 'ot.bzs', new Uint8Array(blocks)).set(dir + 'ot.bzz', new Uint8Array(z));
  } else files.set(dir + 'ot.vss', new Uint8Array(index)).set(dir + 'ot', new Uint8Array(text));
  return [`[X]\nDataPath=./modules/x/\nModDrv=${driver}\nSourceType=OSIS\nEncoding=UTF-8\nCompressType=ZIP\nBlockType=BOOK\n${extra}`, memoryFiles(files)];
}

test('conf: continued lines, repeated keys, Latin-1', () => {
  const c = parseConf(new Uint8Array([...enc('[Abc]\nAbout=one\\\ntwo\nFeature=A\nFeature=B\nDescription=P'), 0xE4, ...enc('iv\n')]));
  assert.equal(c.name, 'Abc');
  assert.equal(c.get('about'), 'one\ntwo');
  assert.deepEqual(c.all('Feature'), ['A', 'B']);
  assert.equal(c.get('Description'), 'Päiv');
});

test('text with a few bytes that are not UTF-8 keeps the rest', () => {
  assert.equal(decodeText(new Uint8Array([...enc('ä'), 0xE4, 0x20, ...enc('א')]), true), 'ää א');
});

for (const driver of ['zText', 'zText4', 'zCom', 'zCom4', 'RawText', 'RawText4', 'RawCom', 'RawCom4']) {
  test(`${driver}: verses, introductions and linked entries`, async () => {
    const v = versification('KJV'), s = (b, c, n) => v.slot(b, c, n);
    const [conf, files] = build(driver, { [s('Gen', 1, 0)]: 'intro', [s('Gen', 1, 1)]: 'Alussa ä', [s('Gen', 1, 2)]: 'linked', [s('Gen', 1, 3)]: 'linked', [s('Gen', 2, 1)]: 'toinen' });
    const m = await openModule(conf, files), ch = await m.chapter('Gen', 1);
    assert.deepEqual(ch.map(e => [e.from.verse, e.to.verse, e.text]), [[0, 0, 'intro'], [1, 1, 'Alussa ä'], [2, 3, 'linked']]);
    assert.equal((await m.entry('Gen', 1, 3)).from.verse, 2);
    assert.equal(await m.entry('Gen', 1, 4), null);
    assert.equal(await m.raw('Gen', 2, 1), 'toinen');
    assert.deepEqual(m.books().map(b => b.osis), ['Gen']);
    assert.deepEqual(await m.chapter('Gen', 51), []);
    assert.deepEqual(await m.chapter('Tob', 1), []);
  });
}

test('unsupported or locked modules are refused with a reason', async () => {
  await assert.rejects(openModule('[X]\nModDrv=zLD\n', {}), /not supported/);
  await assert.rejects(openModule('[X]\nModDrv=zText\nCipherKey=\n', {}), /locked/);
  await assert.rejects(openModule('[X]\nModDrv=zText\nVersification=Nope\n', {}), /Unknown versification/);
});

test('versifications: slots and references agree both ways', () => {
  for (const name of ['KJV', 'NRSVA', 'German', 'Vulg', 'MT', 'Leningrad', 'Synodal', 'Luther', 'LXX', 'Catholic', 'Calvin']) {
    const v = versification(name);
    for (const b of v.books) b.chapters.forEach((n, c) => {
      for (const verse of [0, 1, n]) assert.deepEqual(v.ref(b.testament, v.slot(b.osis, c + 1, verse)), { book: b.osis, chapter: c + 1, verse });
      assert.equal(v.slot(b.osis, c + 1, n + 1), null);
    });
  }
  assert.equal(versification('German').byName.get('Joel').chapters.length, 4);
});

test('own inflate gives the same as zlib', () => {
  const text = Buffer.from(Array.from({ length: 4000 }, (_, i) => 'sana' + (i * 7919) % 997).join(' '));
  for (const level of [0, 1, 9]) assert.deepEqual(Buffer.from(inflateRaw(new Uint8Array(zlib.deflateRawSync(text, { level })))), text);
  assert.deepEqual(Buffer.from(inflateRaw(new Uint8Array(zlib.deflateRawSync('abc', { strategy: zlib.constants.Z_FIXED })))), Buffer.from('abc'));
  assert.throws(() => inflateRaw(new Uint8Array(zlib.deflateRawSync(text)).subarray(0, 50)), /too early/);
});

test('LZSS: literals and a match', () => {
  // flags 0b00000111: three literals, then a match at ring position 4078 (0xFEE), length 6
  assert.equal(new TextDecoder().decode(unlzss(new Uint8Array([7, 97, 98, 99, 0xEE, 0xF3]), 9)), 'abcabcabc');
});

test('zip: reads entries, refuses paths that leave the folder', async () => {
  for (const p of ['../x', 'a/../../x', '/etc/x', 'C:/x', '..\\x']) assert.throws(() => safePath(p), /Unsafe/);
  assert.equal(safePath('./modules/a'), 'modules/a');
  await assert.rejects(unzip(new Uint8Array(100)), /Not a zip/);
});

test('OSIS: words, titles, notes, poetry, words of Jesus over several verses', () => {
  const carry = {};
  const a = parseMarkup('<title canonical="true" type="psalm">A Psalm</title><w lemma="strong:H07225" morph="strongMorph:TH8804">In</w> <transChange type="added">the</transChange> x<note n="1">or <hi type="italic">y</hi></note><l level="2" sID="a"/>&amp; z', 'OSIS', carry);
  assert.equal(a.text, 'In the x & z');
  assert.deepEqual(a.items[0], { type: 'title', kind: 'psalm', canonical: true, items: [{ type: 'text', text: 'A Psalm' }] });
  assert.deepEqual(a.items[1].word, { strong: ['H7225'], morph: 'strongMorph:TH8804' });
  assert.deepEqual(a.items.find(i => i.type === 'break'), { type: 'break', kind: 'line', level: 2 });
  assert.equal(allText(a.items), 'A PsalmIn the xor y& z');
  parseMarkup('<q who="Jesus" sID="q1" marker=""/>one', 'OSIS', carry);
  const b = parseMarkup('two<q who="Jesus" eID="q1" marker=""/> three', 'OSIS', carry);
  assert.deepEqual(b.items.map(i => [i.text, i.style?.[0]]), [['two', 'jesus'], [' three', undefined]]);
});

test('damaged or unknown markup loses no text', () => {
  const unknown = new Map();
  assert.equal(allText(parseMarkup('a <zzz>b</zzz> </note> 1 < 2 <a href="#x>c</a> <note>open', 'OSIS', {}, unknown).items), 'a b  1 < 2 c open');
  assert.deepEqual([...unknown], [['zzz', 1]]);
});

test('printed verse numbers inside a verse', () => {
  const { text, items } = parseMarkup('Virsi,{51:2} kun {51:3} Jumala', 'OSIS');
  assert.equal(text, 'Virsi, kun Jumala');
  assert.deepEqual(items.filter(i => i.type === 'number').map(i => [i.chapter, i.verse]), [[51, 2], [51, 3]]);
});

test('GBF and ThML', () => {
  const g = parseMarkup('God<WH0430> said<RF>note<Rf> <FI>it<Fi>', 'GBF');
  assert.equal(g.text, 'God said it');
  assert.deepEqual(g.items[0].word, { strong: ['H430'] });
  assert.equal(parseMarkup('f&uuml;r <scripRef passage="Mt 1:1">Mt 1</scripRef>', 'ThML').items[1].ref, 'Mt 1:1');
});

test('numbering: Hebrew to English and back', () => {
  const n = new Numbering({ 'Gen.31:55--32:32': 'hebrew', 'Psa.51:1-51:19': 'hebrew', 'Jol.2:28--3:21': 'hebrew', 'Mal.4:1-4:6': 'hebrew' }, versification('KJV'));
  const to = (...r) => n.toStandard(...r).map(x => `${x.chapter}:${x.verse}`).join(), from = (...r) => n.fromStandard(...r).map(x => `${x.chapter}:${x.verse}`).join();
  assert.equal(to('Gen', 32, 1), '31:55');
  assert.equal(to('Ps', 51, 2), '51:0');
  assert.equal(from('Ps', 51, 1), '51:3');
  assert.equal(from('Ps', 51, 19), '51:19'); // 51:21 does not fit a KJV index: its text is in the last verse
  assert.equal(to('Joel', 4, 1), '3:1');
  assert.equal(from('Mal', 4, 6), '3:18'); // KJV index has only 18 verses there
  assert.equal(to('John', 3, 16), '3:16');
});

test('two texts of one verse: one is the text, the other stands beside it', async () => {
  const v = versification('LXX'), s = (b, c, n) => v.slot(b, c, n), two = (a, b) => `<seg subType="x-1" type="x-variant">${a}</seg><seg subType="x-2" type="x-variant">${b}</seg>`;
  const [conf, files] = build('zText', { [s('Judg', 1, 1)]: two('alfa', 'beeta'), [s('Bel', 1, 1)]: two('alfa', 'beeta'), [s('Bel', 1, 2)]: two('alfa', ''), [s('Bel', 1, 3)]: 'yksi' }, 'Versification=LXX\n');
  const m = await openModule(conf, files), of = async (b, n) => { const e = await m.entry(b, 1, n); return [e.text, e.alt && plainText(e.alt)]; };
  assert.deepEqual(await of('Judg', 1), ['alfa', 'beeta']);
  assert.deepEqual(await of('Bel', 1), ['beeta', 'alfa']);      // Theodotion, as in KR 1933/38
  assert.deepEqual(await of('Bel', 2), ['alfa', undefined]);
  assert.deepEqual(await of('Bel', 3), ['yksi', undefined]);
});

test('Apocrypha: found where a module has them, under the numbers of KR 1933/38', async () => {
  const v = versification('Vulg'), slots = {}; for (let n = 1; n <= 98; n++) slots[v.slot('Dan', 3, n)] = 'd' + n; slots[v.slot('Dan', 13, 65)] = 'kuningas'; slots[v.slot('Dan', 14, 17)] = 'ovet'; slots[v.slot('Dan', 13, 20)] = 'puutarha';
  const [conf, files] = build('zText', slots, 'Versification=Vulg\n'), m = await openModule(conf, files), at = async (b, c, n) => (await entriesOf(m, b)).filter(x => x.at?.[0] === c && x.at[1] === n).map(x => x.entry.text);
  assert.deepEqual(await at('Bel', 1, 1), ['kuningas']); assert.deepEqual(await at('Bel', 1, 18), ['ovet']); assert.deepEqual(await at('Sus', 1, 20), ['puutarha']);
  assert.deepEqual(await at('PrAzar', 1, 1), ['d24']); assert.deepEqual(await at('PrAzar', 1, 63), ['d88']); assert.deepEqual(await at('Dan', 3, 24), ['d91']);
  assert.deepEqual((await booksOf(m)).sort(), ['Bel', 'Dan', 'PrAzar', 'Sus']);
  const n = new Numbering({ 'Apo.Bel': 'luther', 'Apo.Sir': 'luther' }, versification('Luther')), to = (...r) => n.toStandard(...r).map(x => `${x.chapter}:${x.verse}`).join();
  assert.equal(to('Bel', 1, 17), '1:18');      // Biblia 1776 is one verse behind
  assert.equal(to('Sir', 24, 17), '24:13');
});

test('printed numbers that a module gives only in part are made whole', () => {
  const go = (c, ...l) => { const p = l.map(x => !Array.isArray(x) ? { slot: true, c, v: x } : { bare: x[0] === null, c: x[0] ?? c, v: x[1] }); mendPrinted(p, c); return p.map(x => (x.c === c ? '' : x.c + ':') + x.v).join(' '); };
  assert.equal(go(51, 1, [51, 2], [51, 3], 2, 3, 4), '1 2 3 4 5 6');            // Psalm 51 in Biblia 1776
  assert.equal(go(54, 1, [54, 2], [52, 3], 2, 3), '1 2 3 4 5');                  // a slip in the module: (H52:3)
  assert.equal(go(5, [null, 14], [null, '1v'], [null, 2]), '4:14 1 2');          // Micah 5
  assert.equal(go(12, 14, 15, [null, 1]), '14 15 13:1');                          // Numbers 12
  assert.equal(go(13, [null, 2], [null, 3]), '2 3'); assert.equal(go(3, 1, 2, 3), '1 2 3'); assert.equal(go(9, 1, [9, 2], '2–3', 4), '1 2 3–4 5');
  assert.equal(go(4, 5, [null, '6a'], 6, [null, '6b']), '5 6a 6 6b');      // a letter is no partial number
});
test('a module that tells its own numbering is believed', async () => {
  const m = await openModule(...build('zText', { 1: 'x' }, 'Numbering={"Psa.57:1-57:11":"hebrew"}\n')), n = await detectNumbering(m);
  assert.deepEqual(n.choices, { 'Psa.57:1-57:11': 'hebrew' }); assert.deepEqual(n.toStandard('Ps', 57, 6).map(x => x.verse), [5]);
});

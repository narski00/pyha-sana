// The Apocrypha stand in different places in different Bibles: the Prayer of Azariah inside Daniel 3, Susanna as Daniel 13, the Prayer of Manasseh among the Odes.
// Here they are found wherever a module has them, under the books and numbers of KR 1933/38 (its Greek numbering is the common one); numbering.js does the rest.

// KR's numbers of the song in Daniel 3:24-90 of the Septuagint and the Vulgate: it leaves two verses together and turns two pairs round
const azariah = v => { const n = v - 23; return { 31: 32, 32: 31, 35: 36, 36: 35 }[n] ?? (n < 45 ? n : n === 45 ? 44 : n - 2); };
const PLACES = {
  // [book of the module, its chapters, chapter and verse -> KR's [chapter, verse], true: the number is printed as it is there]
  Sus: [['Dan', [13], (c, v) => v < 65 ? [1, v] : null]],
  Bel: [['Dan', [13, 14], (c, v, late) => c === 13 ? v === 65 ? [1, 1] : null : late ? v < 42 ? [1, v + 1] : null : [1, v]]],
  PrAzar: [['Dan', [3], (c, v) => v > 23 && v < 91 ? [1, azariah(v)] : null, true]],
  PrMan: [['Odes', [12], (c, v) => [1, v]]],
  Bar: [['EpJer', [1], (c, v) => [6, v]]],                     // the Letter of Jeremiah is Baruch 6
  AddPs: [['Ps', [151], (c, v) => [1, v]]],
  EsthAp: [['EsthGr', null], ['AddEsth', null], ['Esth', null]],      // chapters 10-16 as in the Vulgate; turned into KR's by numbering.js
};
const inEsther = e => e.from.chapter > 10 || e.from.chapter === 10 && e.from.verse > 3, some = l => l.filter(e => e.from.verse && /\p{L}/u.test(e.text));
const NOT_ESTHER = 'EsthGr AddEsth'.split(' ');

/** The entries of a book: [{ entry, at: [chapter, verse] or null (its own, to be numbered by numbering.js), own: print the module's own number }] by chapter as the module has them */
export async function entriesOf(mod, book) {
  const all = async (b, chapters) => { const x = mod.v11n.byName.get(b), out = []; for (const c of x ? chapters ?? x.chapters.map((_, i) => i + 1) : []) out.push(...await mod.chapter(b, c)); return out; };
  if (book === 'EsthAp') {
    for (const [b] of PLACES.EsthAp) { const l = some(await all(b)).filter(inEsther); if (l.some(e => e.from.chapter === 13) && l.some(e => e.from.chapter === 14)) return l.map(entry => ({ entry, at: null, own: true })); }
    return [];
  }
  const own = await all(book), song = l => l.filter(e => e.from.chapter === 3 && e.from.verse > 23 && e.from.verse < 91).length > 59;
  // the song inside Daniel 3 stands after verse 23, and the story goes on at 24
  const inDaniel = (c, v) => c !== 3 || v < 24 ? null : v < 91 ? [3, 23] : v < 98 ? [3, v - 67] : [4, v - 97], out = own.map(entry => ({ entry, at: null }));
  if (book === 'Dan' && song(some(own))) for (const x of out) if (x.at = inDaniel(x.entry.from.chapter, x.entry.from.verse)) x.own = true;
  for (const [b, chapters, to, print] of PLACES[book] ?? []) {
    if (some(own).some(e => book !== 'Bar' || e.from.chapter === 6)) continue;
    const l = some(await all(b, chapters)), late = l.some(e => e.from.chapter === 13 && e.from.verse === 65); if (book === 'PrAzar' && !song(l)) continue;      // late: Bel begins as the last verse of Daniel 13, as in the Vulgate
    for (const entry of l) { const at = to(entry.from.chapter, entry.from.verse, late); if (at) out.push({ entry, at, own: print }); }
  }
  return out;
}
/** The books of a module by the names of the app */
export async function booksOf(mod) {
  const have = new Set(mod.books().map(b => b.osis)), out = new Set(have);
  for (const [book, places] of Object.entries(PLACES)) if (book !== 'Bar' && (book === 'EsthAp' || !have.has(book)) && places.some(p => have.has(p[0])) && some((await entriesOf(mod, book)).map(x => x.entry)).length) out.add(book);
  if (have.has('EpJer')) out.add('Bar'); for (const b of [...NOT_ESTHER, 'EpJer']) out.delete(b); return [...out];
}

// Places where a module CrossWire gives out is itself at fault: verses under another number than in the printed Bible, the end of a verse at the start of the next, scraps of headings.
// These Bibles may not be given out changed, so they are put right as they are read, and no text of theirs stands here: only where, and what kind of fault.
// One exception: the lost ends of four verses of KR 92 (`end`), some 18 words, and four smaller gaps (`word`: Deut 32:30, Judg 12:6, Job 6:1, Isa 66:24), eight words and a letter. Nothing is added to it without asking.
// Each list holds for one version of a module; a newer one is read as it is. Found and checked 26 Dec 2026: KR 92 against raamattu.fi and a printed copy, the others by their own signs.
import { plainText } from './markup.js';
import { mendKd } from './kd.js';

const words = s => s.trim().split(/\s*;\s*/).filter(Boolean);
export const MENDS = {
  FinPR92: { version: '1.2',
    hyphen: true,
    end: [['Lev 27:34', 'antoi Moosekselle israelilaisten noudatettaviksi.'], ['1Kgs 22:53', 'Jumalan, aivan samoin kuin hänen isänsä oli tehnyt.'], ['2Kgs 25:30', 'loppuun asti.'], ['Jer 52:34', 'ajan aina kuolinpäiväänsä asti.']],
    // a scrap of another place's heading, or the next chapter's number, after the end of the verse
    scrap: words(`Exod 12:51; Lev 24:9; Num 14:45; Num 20:13; Num 21:9; Deut 12:28; Deut 24:5; Josh 9:27; Josh 10:43; 1Sam 13:23; 2Kgs 20:11; 2Kgs 24:7; 2Kgs 25:7; 1Chr 12:41; 1Chr 28:21; 2Chr 36:10; Ezra 6:18; Isa 21:17; Isa 26:6;
      Isa 38:22; Isa 50:3; Isa 51:16; Jer 24:10; Jer 51:46; Jer 51:64; Jer 52:11; Dan 6:28; Dan 9:19; Matt 9:17; Matt 9:38; Matt 16:4; Matt 17:27; Matt 22:46; Mark 12:44; Luke 8:39; Luke 9:17; Luke 9:62; Luke 14:35; 2Kgs 9:13; Jer 29:23; Jer 43:7; Zech 6:15`),
    sign: words('Isa 40:14; Mark 9:44; Mark 9:46'), word: [['Acts 18:7', ' - ', '-'],
      ['Deut 32:30', /^(\s*)voisi yksi/, '$1Kuinka voisi yksi'], ['Judg 12:6', / ?(?<!\p{L})ibbolet/u, 'šibbolet'], ['Job 6:1', /^(\s*)Job puhui/, '$1Nyt Job puhui'],
      ['Isa 66:24', /ei sammu\.(?!\s*Ne)/, 'ei sammu. Ne ovat kauhistava varoitus koko ihmissuvulle.']],
    // The module was numbered as in English and moved to the numbers of KR 92, but not here. Two verses stand in one: parted where two spaces are, or after the first sentence, or at a word
    part: [['1Sam 21:1', /(?<=\.) /, '21:1', '21:2'], ['1Kgs 22:51', /  /, '22:51', '22:52'], ['2Chr 2:2', /  /, '2:1', '2:2'], ['2Chr 14:2', /  /, '14:1', '14:2'], ['Eccl 5:2', /  /, '5:1', '5:2'],
      ['Dan 5:30', /(?<=,) /, '5:30', '6:1', 2], ['Hos 2:9', /  /, '2:9', '2:10'], ['Jonah 2:3', /  /, '2:3', '2:4'], ['Mic 5:2', /  /, '5:1', '5:2']],
    move: [['1Sam 21:2-15', '21:3'], ['1Kgs 22:52-53', '22:53'], ['2Chr 2:1', '1:18'], ['2Chr 14:1', '13:23'], ['Eccl 5:1', '4:17'], ['Dan 6:1-28', '6:2'], ['Mic 5:1', '4:14']],
    // Zechariah 4 stands in another order in KR 92, with 6 and 10 in two parts: the parts beside the verses they are of (13 is marked 9 in the module)
    piece: [['Zech 4:6', '4:10'], ['Zech 4:12', '4:13', 1], ['Zech 4:14', '4:6']] },
  // a heading stands inside the verse, and what comes before it there has gone to the start of the next one: up to where a space is missing, or up to the references
  FinRK: { version: '1.8.3', back: words('Gen 2:5; Gen 39:7; 1Sam 4:2; 2Sam 19:10; 1Kgs 7:41; 1Kgs 11:28; 1Chr 9:2; Luke 9:44; John 18:39; Acts 9:20'), space: ['Josh 13:23'],
    sign: words('Judg 2:1; 1Kgs 5:15; Ps 127:1; Jer 7:13; Ezek 5:8; Ezek 42:15; Dan 3:13; Joel 4:1; Amos 2:9; Obad 1:3; Nah 2:1') },
  FinSTLK2017: { version: '1.3.1', sign: words('Exod 20:17; Deut 3:28; Deut 5:21; Mic 7:8; Matt 26:2; Mark 11:31; Luke 9:19; John 8:38; John 16:28; 1Tim 2:8; Heb 7:11'), scrap: ['Hos 12:10'] },
  // the end of the verse once more in Finnish; letters broken in the conversion
  Norsk: { version: '2.0', scrap: ['Hos 12:10', 'Mic 5:7', 'Neh 13:22'], number: [['Hos 12:7', '8']], word: [['Joel 2:2', '213480 ', ''], ['Hos 5:13', 'lÃ¦gt', 'lægt'], ['Hos 10:14', 'Ã¸dela', 'ødela']] },
};

const isText = i => i.type === 'text', flat = l => l.filter(isText).map(i => i.text).join('');
/** The text from a to b taken out, notes and headings kept */
function without(items, a, b) { let at = 0; return items.map(i => { if (!isText(i)) return i; const s = at; at += i.text.length; return s >= b || at <= a ? i : { ...i, text: i.text.slice(0, Math.max(0, a - s)) + i.text.slice(Math.max(0, b - s)) }; }).filter(i => !isText(i) || i.text); }
/** In two at a place of the text; what is not text goes with the words before it */
function halves(items, at) { let n = 0; const a = [], b = []; for (const i of items) { if (!isText(i)) { (n > at || b.length ? b : a).push(i); continue; } const k = at - n; n += i.text.length; if (k > 0) a.push({ ...i, text: i.text.slice(0, k) }); if (k < i.text.length) b.push({ ...i, text: i.text.slice(Math.max(0, k)) }); } return [a, b]; }
const put = (e, items) => { e.items = items; e.text = plainText(items); }, spaced = l => [...l, { type: 'text', text: ' ' }];

/** Words parted by a hyphen and a space where a line of the print ended: in one again. A hyphen of the word's own stays (Bet-Semes, esi-isä, eefa-mitta), and so does "ruoka- ja juomauhri" */
export const rejoin = s => s.replace(/(\p{L}+)-\s+(?!(?:ja|tai|eli|sekä|eikä|että|kuin)(?!\p{L}))(\p{L}+)/gu, (_, a, b) => {
  const own = /^\p{Lu}/u.test(b) || a.at(-1).toLowerCase() === b[0] && /[aeiouyäö]/.test(b[0]) || /^(omer|homer|eefa|bat|hin|asera)$/i.test(a) || /^nimi/.test(b); return a + (own ? '-' : '') + b;
});

/** entries of a whole book -> the same with the faults mended; throws nothing: a place that does not look as expected is left alone */
export function mendBook(M, book, list) {
  const at = new Map(list.map(e => [`${e.from.chapter}:${e.from.verse}`, e])), of = l => (l ?? []).map(x => Array.isArray(x) ? x : [x]).filter(x => x[0].startsWith(book + ' ')).map(([r, ...x]) => [r.slice(book.length + 1), ...x]);
  const named = (e, r) => { const [chapter, verse] = r.split(':').map(Number); e.from = { ...e.from, chapter, verse }; e.to = { ...e.from }; };
  for (const [r] of of(M.scrap)) { const e = at.get(r), t = e && flat(e.items), m = t && (t.match(/^([^]*[.!?]["'”’)]*)\s+\S[^.!?]*$/) ?? t.match(/^([^]*[.!?]["'”’)]*)\s+\p{Ll}[^.!?]*[.?]\s*$/u)); if (m) put(e, spaced(without(e.items, m[1].length, t.length))); }
  for (const [r, words] of of(M.end)) { const e = at.get(r); if (e && !/[.!?]["'”’»)]*\s*$/.test(flat(e.items))) { const n = e.items.findLastIndex(i => isText(i) && i.text.trim()); if (n >= 0) put(e, e.items.map((i, k) => k === n ? { ...i, text: i.text.trimEnd() + ' ' + words + ' ' } : i)); } }
  for (const [r] of of(M.sign)) { const e = at.get(r); if (!e) continue; for (const re of [/^\s*[.,:] ?/, /\s+[.:]\s*$/, /\}/]) { const m = flat(e.items).match(re); if (m) put(e, without(e.items, m.index, m.index + m[0].length)); } }
  for (const [r, a, b] of of(M.word)) { const e = at.get(r); if (e) put(e, e.items.map(i => isText(i) ? { ...i, text: i.text.replace(a, b) } : i)); }
  for (const [r, v] of of(M.number)) { const e = at.get(r); if (e) e.items = e.items.map((i, n, l) => i.type === 'number' && l.findIndex(x => x.type === 'number') === n ? { ...i, verse: v } : i); }
  const GLUE = /(?<=\p{L}[.,:;!?])(?=[”"]?\p{L})/u;
  for (const [r] of of(M.space)) { const e = at.get(r), m = e && flat(e.items).match(GLUE); if (m) { const [a, b] = halves(e.items, m.index); put(e, [...spaced(a), ...b]); } }
  for (const [r] of of(M.back)) {
    const [c, v] = r.split(':'), e = at.get(r), to = at.get(`${c}:${v - 1}`); if (!e || !to) continue;
    const i = flat(e.items).match(GLUE)?.index, n = e.items.findIndex(x => x.type === 'note'), k = i ?? (n > 0 ? flat(e.items.slice(0, n)).length : 0); if (!k) continue;
    const [a, b] = halves(e.items, k), head = a.filter(x => x.type === 'title'); put(to, spaced([...to.items, ...a.filter(x => x.type !== 'title')])); put(e, [...head, ...b]);
  }
  for (const [r, re, one, two, nth = 0] of of(M.part)) {
    const e = at.get(r), m = e && [...flat(e.items).matchAll(new RegExp(re, 'g'))][nth]; if (!m) continue;
    const [a, b] = halves(e.items, m.index), next = { ...e }; put(next, b.map((x, i) => i ? x : { ...x, text: x.text.trimStart() })); put(e, spaced(a)); list.splice(list.indexOf(e) + 1, 0, next); named(e, one); named(next, two);
  }
  const pieces = of(M.piece).map(([r, to, bare]) => { const e = at.get(r), n = e ? e.items.findIndex(i => i.type === 'number') : -1; if (n < 0) return null; const p = e.items.slice(n); put(e, e.items.slice(0, n)); return [e, to, bare ? p.slice(1) : p]; });
  for (const x of pieces) if (x) { const [e, to, p] = x, there = at.get(to); if (there) put(there, spaced([...there.items, ...p])); else { const next = { ...e }; put(next, p); named(next, to); list.splice(list.indexOf(e) + 1, 0, next); } }
  for (const [r, to] of of(M.move)) { const [c, vs] = r.split(':'), [a, z = a] = vs.split('-').map(Number), [tc, tv] = to.split(':').map(Number); for (let v = a; v <= z; v++) { const e = at.get(`${c}:${v}`); if (e) named(e, `${tc}:${tv + v - a}`); } }
  return list;
}
/** From now on the module gives its chapters mended */
export function mended(mod) {
  if (mod.name === 'KD' && mod.conf.get('Version') === '2.0') { const stored = mod.rawSlot.bind(mod); mod.rawSlot = async (t, slot) => mendKd(await stored(t, slot), mod.v11n.ref(t, slot)); return mod; }
  const M = MENDS[mod.name]; if (!M || mod.conf.get('Version') !== M.version) return mod;
  const books = new Set(Object.values(M).filter(Array.isArray).flat().map(x => (Array.isArray(x) ? x[0] : x).split(' ')[0])), kept = new Map(), read = mod.chapter.bind(mod);
  const joined = l => l.map(e => { const go = x => x.map(i => isText(i) ? { ...i, text: rejoin(i.text) } : i.items ? { ...i, items: go(i.items) } : i), items = go(e.items); return { ...e, items, text: plainText(items) }; });
  const raw = M.hyphen ? async (b, c) => joined(await read(b, c)) : read;
  const whole = async book => { const l = []; for (let c = 1; c <= mod.v11n.byName.get(book).chapters.length; c++) l.push(...await raw(book, c)); return mendBook(M, book, l); };
  mod.chapter = async (book, c) => { if (!books.has(book) || !mod.v11n.byName.has(book)) return raw(book, c); if (!kept.has(book)) { kept.clear(); kept.set(book, whole(book)); } return (await kept.get(book)).filter(e => e.from.chapter === c); };
  return mod;
}

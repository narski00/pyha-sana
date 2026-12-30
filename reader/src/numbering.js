// Which verse of one Bible belongs beside which verse of another.
//
// The versification a module declares is not enough: many CrossWire modules put a Bible with its own (often Hebrew) numbering
// into a KJV or NRSVA index and join what does not fit to the last verse of the chapter (Norsk, Swe1917). So for each passage
// where the traditions differ, the module's verse lengths are compared with those of a pivot text, and the best fit wins.
import { PASSAGES } from './mapping-data.js';
import { PIVOT as BSB } from './pivot-lengths.js';
import { APOCRYPHA, LENGTHS } from './apocrypha-data.js';
import { entriesOf } from './apocrypha.js';

/** One more when a module already on a phone has to be looked at again */
export const NUMBERING_V = 4;
const PIVOT = { ...BSB, ...LENGTHS };

export const isApocrypha = book => book in LENGTHS;

const key = (c, v) => c * 1000 + v;

/** Verse length of the pivot text (in units of 4 characters); verse 0 is the psalm title. */
const pivotLength = (book, c, v) => { const n = PIVOT[book]?.[c - 1]?.charCodeAt(v); return n ? n - 35 : 0; };

/** [[book, c, v, stdC, stdV, count], ...] -> Map of verse key -> [standard verse keys] */
function expand(runs) {
  const map = new Map();
  for (const [, c, v, sc, sv, n] of runs) for (let i = 0; i < n; i++) {
    const k = key(c, v + i);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(key(sc, sv + i));
  }
  return map;
}
const passages = PASSAGES.map(([name, maps]) => {
  // Own 69 of Nehemiah 7 beside the common 70, and nowhere else: 68 is a verse the Hebrew Bible of today leaves out
  const all = Object.entries(maps).map(([tradition, runs]) => ({ tradition, map: expand(runs.filter(r => !(r[0] === 'Neh' && r[2] === 69 && r[4] === 68))) }));
  const book = Object.values(maps)[0][0][0], psalm = name.match(/^Psa\.(\d+):/)?.[1];
  // Some Bibles in English numbering have the psalm's title inside verse 1 (FinPR, FinBiblia).
  const merged = psalm ? [{ tradition: 'english', map: new Map([[key(+psalm, 1), [key(+psalm, 0), key(+psalm, 1)]]]) }] : [];
  return { name, book, candidates: [{ tradition: 'english', map: new Map() }, ...merged, ...all] };
});
// Many Bibles end 2 Corinthians with 13:13, for "all the saints" is in 12 with them: their 13 is the common 14. Chosen where the chapter has no 14, not by lengths
passages.push({ name: '2Cor.13', book: '2Cor', ends: 13, candidates: [{ tradition: 'thirteen', map: new Map([[key(13, 13), [key(13, 14)]]]) }] });
// The Apocrypha: a whole book is one passage, and KR 1933/38 the pivot. The additions to Esther have only one numbering besides KR's
for (const [book, maps] of Object.entries(APOCRYPHA)) passages.push({ name: 'Apo.' + book, book, apo: true, candidates: [...book === 'EsthAp' ? [] : [{ tradition: 'english', map: new Map() }], ...Object.entries(maps).map(([tradition, runs]) => ({ tradition, map: expand(runs.map(r => [book, ...r])) }))] });

/** How unevenly the verse lengths follow the pivot's in one numbering (0: perfectly) */
function evenness(p, map, rows) {
  const ratios = rows.map(([k, len]) => {
    const std = map.get(k) ?? [k];
    return Math.log((len + 4) / (std.reduce((s, x) => s + pivotLength(p.book, Math.floor(x / 1000), x % 1000), 0) + 4));
  });
  const median = [...ratios].sort((a, b) => a - b)[ratios.length >> 1];
  return ratios.reduce((s, r) => s + Math.min(Math.abs(r - median), 2), 0) / ratios.length;
}

/**
 * Works out the numbering of an open module; reads the affected chapters once, so keep the result (`choices` is plain data).
 * -> Numbering with toStandard / fromStandard
 */
export async function detectNumbering(mod) {
  const last = mod.v11n?.byName.has('2Cor') ? (await mod.chapter('2Cor', 13)).filter(e => e.text.trim()).map(e => e.from.verse) : [], ended = last.length > 1 && Math.max(...last) === 13 ? { '2Cor.13': 'thirteen' } : {};
  const told = mod.conf?.get('Numbering'); if (told) return new Numbering({ ...JSON.parse(told), ...ended }, mod.v11n);      // our own modules say it themselves (tools/agricola.mjs)
  const lengths = new Map();
  let moved = 0;
  const chapterLengths = async (book, c) => {
    const k = book + c;
    if (!lengths.has(k)) {
      const m = new Map();
      for (const e of await mod.chapter(book, c)) if (e.from.verse && e.from.chapter === c) {
        m.set(e.from.verse, e.text.length / 4);
        moved += e.items.filter(i => i.type === 'number' && i.text && (i.chapter !== c || i.verse !== e.from.verse)).length;
      }
      lengths.set(k, m);
    }
    return lengths.get(k);
  };
  const scored = [];
  for (const p of passages) {
    if (p.ends) continue;
    if (p.apo) {
      const rows = (await entriesOf(mod, p.book)).filter(x => !x.at && x.entry.from.verse && x.entry.text).flatMap(({ entry: e }) => {
        const l = [[key(e.from.chapter, e.from.verse), 0]]; for (const i of e.items) if (i.type === 'number' && i.chapter && +i.verse) l.push([key(i.chapter, +i.verse), 0]); else if (i.type === 'text') l.at(-1)[1] += i.text.length / 4;      // several verses in one place, each with its number
        return l.length > 1 ? l.filter(x => x[1] > 1) : [[l[0][0], e.text.length / 4]]; });
      if (rows.length > 2) scored.push({ name: p.name, group: 'apocrypha', scores: Object.fromEntries(p.candidates.map(x => [x.tradition, evenness(p, x.map, rows)])) }); continue;
    }
    const chapters = new Set(p.candidates.flatMap(x => [...x.map].flatMap(([k, std]) => [k, ...std]).map(k => Math.floor(k / 1000))));
    const rows = [];
    for (const c of chapters) for (const [v, len] of await chapterLengths(p.book, c)) rows.push([key(c, v), len]);
    if (rows.length < 3) continue;
    const scores = {}; // tradition -> how unevenly its verse lengths follow the pivot's (0 = perfectly)
    for (const { tradition, map } of p.candidates) {
      const spread = evenness(p, map, rows);
      scores[tradition] = Math.min(spread, scores[tradition] ?? Infinity);
    }
    scored.push({ name: p.name, group: p.name.startsWith('Psa') ? 'psalms' : mod.v11n.byName.get(p.book)?.testament, scores });
  }
  // A module that prints other numbers inside its verses (FinPR, FinBiblia) has already been moved to English numbering.
  const choices = { ...ended };
  // the numbering most books of the Apocrypha follow decides where the lengths say little (Judith, which Luther translated from another text)
  { const own = scored.filter(x => x.group === 'apocrypha' && 'latin' in x.scores), best = (x, usual) => { const of = t => x.scores[t] * (t === usual ? .75 : 1) * (t === 'english' ? .97 : 1); return Object.keys(x.scores).reduce((a, b) => of(b) < of(a) ? b : a); }, votes = own.map(x => best(x)), many = t => votes.filter(x => x === t).length;
    const usual = ['english', 'luther', 'latin'].reduce((a, b) => many(b) > many(a) ? b : a); for (const x of scored.filter(x => x.group === 'apocrypha')) { const t = best(x, usual); if (t !== 'english') choices[x.name] = t; } }
  // Such a module may have missed a passage (Psalm 13 in FinPR and FinBiblia): there the lengths tell plainly
  if (moved > 20) { for (const x of scored) if (x.group !== 'apocrypha' && x.scores.hebrew < x.scores.english * .8) choices[x.name] = 'hebrew'; return new Numbering(choices, mod.v11n); }
  for (const group of ['ot', 'nt', 'psalms']) {
    const own = scored.filter(x => x.group === group), of = (x, t) => x.scores[t] ?? x.scores.english;
    // The best tradition for a passage; `usual` wins unless another one is clearly better.
    const pick = (x, usual) => traditions.reduce((a, b) => of(x, b) * (b === usual ? 0.75 : 1) < of(x, a) * (a === usual ? 0.75 : 1) ? b : a, usual);
    let traditions = ['english', 'hebrew', 'latin', 'greek'];
    // Latin and Greek Bibles join Psalms 9 and 10, which moves all the following numbers: that is one choice for the whole book.
    if (group === 'psalms') {
      const best = (a, b) => own.reduce((s, x) => s + Math.min(of(x, a), of(x, b)), 0);
      traditions = best('latin', 'greek') < best('english', 'hebrew') ? ['latin', 'greek'] : ['english', 'hebrew'];
    }
    // What most passages of the group follow decides where the lengths of a single passage do not say much.
    // Only passages that tell the traditions apart are counted, and a tradition gets a point where it fits as well as the best.
    const telling = own.map(x => traditions.map(t => of(x, t))).filter(s => Math.max(...s) > 1.33 * Math.min(...s));
    const count = t => telling.filter(s => s[traditions.indexOf(t)] < 1.05 * Math.min(...s)).length;
    const usual = traditions.reduce((a, b) => count(b) > count(a) ? b : a);
    for (const x of own) {
      const t = pick(x, usual);
      if (t !== 'english' && x.scores[t] !== undefined) choices[x.name] = t;
    }
  }
  return new Numbering(choices, mod.v11n);
}

/**
 * The numbers a module prints inside its verses are not always whole: Biblia 1776 tells where the first verses of a psalm begin and leaves the rest
 * to the slots, which fall back (1, 2, 3, 2, 3 ...), and where the chapters are divided elsewhere it gives the verse without its chapter.
 * parts: the verses of one chapter c of the module in order, { c, v, slot: numbered by its place, bare: a number without a chapter }; mended in place.
 */
export function mendPrinted(parts, c) {
  if (!parts.some(p => !p.slot)) return;
  parts = parts.filter(p => p.slot || !/^\d+[ab]$/.test(p.v));      // "6b", a part of a verse, is right as it is and says nothing of the others
  for (const p of parts) if (!p.slot) p.v = parseInt(p.v) || p.v;      // "1v"
  const one = parts.findIndex((p, i) => p.bare && p.v === 1 && i > 0 && parts[i - 1].v > 1);
  if (one > 0) { if (!parts[0].slot && parts[0].v > 5) for (const p of parts.slice(0, one)) p.c = c - 1; else for (const p of parts.slice(one)) p.c = c + 1; }
  let last = 0, shift = 0;
  for (const p of parts) {
    if (!p.slot) { if (p.c !== c && !p.bare && p.v === last + 1 && last) p.c = c; if (p.c === c) last = p.v; continue; }      // (H52:3) in the middle of Psalm 54
    const [a, z = a] = String(p.v).split('–').map(Number); if (!shift && a <= last) shift = last + 1 - a;
    if (shift) p.v = z > a ? `${a + shift}–${z + shift}` : a + shift; last = z + shift;
  }
}

export class Numbering {
  /** @param choices { passage name: tradition }, as in `numbering.choices`; v11n: the module's versification */
  constructor(choices = {}, v11n = null) {
    this.choices = choices;
    this.v11n = v11n;
    this.to = new Map();   // book -> Map(verse -> standard verses)
    this.back = new Map(); // book -> Map(standard verse -> verses)
    const link = (m, book, k, x) => {
      if (!m.has(book)) m.set(book, new Map());
      const b = m.get(book);
      if (!b.has(k)) b.set(k, []);
      if (!b.get(k).includes(x)) b.get(k).push(x);
    };
    for (const p of passages) {
      const map = p.candidates.find(x => x.tradition === choices[p.name] && x.tradition !== 'english')?.map;
      for (const [k, std] of map ?? []) for (const s of std) { link(this.to, p.book, k, s); link(this.back, p.book, s, k); }
    }
  }
  /** Verse of this module -> verses in the common (English) numbering, as [{ chapter, verse }]; verse 0 = psalm title. */
  toStandard(book, chapter, verse) { return look(this.to, book, chapter, verse); }
  /** Verse in the common numbering -> verses of this module. Verses that did not fit its index are in the chapter's last verse. */
  fromStandard(book, chapter, verse) {
    const last = c => this.v11n?.byName.get(book)?.chapters[c - 1] ?? Infinity, seen = new Set();
    return look(this.back, book, chapter, verse).map(r => ({ chapter: r.chapter, verse: Math.min(r.verse, last(r.chapter)) }))
      .filter(r => !seen.has(key(r.chapter, r.verse)) && seen.add(key(r.chapter, r.verse)));
  }
}
const look = (m, book, c, v) => (m.get(book)?.get(key(c, v)) ?? [key(c, v)]).map(k => ({ chapter: Math.floor(k / 1000), verse: k % 1000 }));

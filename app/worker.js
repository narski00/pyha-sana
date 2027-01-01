// Reads the modules in the background: boot.js asks, this answers.
import { OWN, ownBook } from './own.js';
import { openModule, memoryFiles, unzip, detectNumbering, Numbering, entriesOf, booksOf, mendPrinted, isApocrypha } from './reader/index.js';
import { openLatin } from './reader/latin.js';
import './search.js';
import { entryKey, morphOf, openGreek } from './reader/greek.js';
import { article, coverage, comment, chapterNotes, authors, sections, bare } from './reader/commentary.js';

/** One book as the screen wants it: { chapter: [[verse in the common numbering, printed number, text or words, the other text of the verse where there are two], ...] } */
async function bookRows(mod, num, book, words) {
  const X = words && mod.v11n && /^grc/.test(words) ? await greek() : null;
  const out = {}, told = [], text = l => words ? wordList(l, X) : l.map(i => i.text).join('').replace(/\s+/g, ' ').trim(); let title = [], was = 0;
  {
    for (const { entry: e, at, own } of await entriesOf(mod, book)) {
      if (e.from.chapter !== was) { title = []; was = e.from.chapter; }
      if (e.from.verse === 0) { collect(e.items, title, true); continue; }
      const parts = [{ slot: true, c: at && !own ? at[0] : e.from.chapter, v: e.to.verse > e.from.verse ? `${e.from.verse}–${e.to.verse}` : e.from.verse, x: title }]; title = [];
      split(e.items, parts); if (own && !at) for (const p of parts) if (p.bare) p.v = e.from.verse;      // in the additions to Esther 1776 counts each piece from 1
      const s = at ? { chapter: at[0], verse: at[1] } : num.toStandard(book, e.from.chapter, e.from.verse)[0], sc = s.chapter, sv = Math.max(1, s.verse), other = [];
      if (e.alt) collect(e.alt, other);
      for (const p of parts) { const x = text(p.x); if (!x.length) continue; let [c, v] = [sc, sv];
        if (!at && !p.slot && !p.bare && isApocrypha(book) && !mod.conf.get('Numbering')) { const n = num.toStandard(book, p.c, p.v)[0]; [c, v] = [n.chapter, n.verse]; }      // more verses in one place of the module (Biblia 1776): each beside its own verse of the other texts. Our Biblia 1642 has every verse in its place already
        const row = [v, '', x, ...e.alt && p === parts[0] ? [text(other)] : []]; (out[c] ??= []).push(row); told.push({ p, row, sc: c, of: at ? 0 : e.from.chapter }); }
    }
    for (const c of new Set(told.map(x => x.of))) if (c) mendPrinted(told.filter(x => x.of === c).map(x => x.p), c);
    for (const { p, row, sc } of told) row[1] = p.c === sc ? String(p.v) : `${p.c}:${p.v}`;
  }
  for (const c in out) out[c].sort((a, z) => a[0] - z[0]);
  return out;
}
const SPACE = { type: 'text', text: ' ' };
function collect(items, to, titlesOnly) { for (const i of items) if (i.type === 'title') { if (i.canonical) { collect(i.items, to); to.push(SPACE); } } else if (titlesOnly) continue; else if (i.type === 'text') to.push(i); else if (i.type === 'break') to.push(SPACE); }
function split(items, parts) { for (const i of items) if (i.type === 'number') parts.push({ c: i.chapter ?? parts.at(-1).c, v: i.verse, bare: i.chapter === undefined, x: [] }); else collect([i], parts.at(-1).x); }
// Greek and Hebrew: [word, Strong's number, form, gloss, what follows it]
let GREEK = null; const greek = () => GREEK ??= fetch('data/lexX.json').then(r => r.ok ? r.json() : null).catch(() => null);
function wordList(items, X) {
  const out = [];
  for (const i of items) {
    const s = i.word?.strong?.map(x => x.match(/^([GH])0*(\d+)/)).find(Boolean), k = s ? s[1] + s[2].padStart(4, '0') : '', m = i.word?.morph ?? '';
    if (k || m && !/\S\s+\S/.test(i.text) && /\p{L}/u.test(i.text)) { const w = i.text.trim(), g = X && k[0] !== 'H', c = morphOf(m, w); out.push([w, g ? entryKey(X, k, w, c) : k, c, '', /\s$/.test(i.text) ? ' ' : '']); continue; }
    for (const t of i.text.match(/\s+|\S+/g) ?? []) if (/\p{L}/u.test(t)) out.push([t, X ? entryKey(X, '', t.replace(/[^\p{L}\p{M}’ʼ'᾽]/gu, ''), '') : '', '', '', '']); else if (out.length) out.at(-1)[4] = (out.at(-1)[4] + t).replace(/\s+/g, ' ');
  }
  if (out.length && !/\s$|־$/.test(out.at(-1)[4])) out.at(-1)[4] += ' ';
  return out;
}

// ---------- questions from boot.js ----------
const OPEN = new Map(); // name -> { mod, num }
const TEXT = /\/(ot|nt)(\.[bcv]zz)?$/i;      // a testament's text itself: unpacked when something in it is read
async function read(bytes, quick) {
  const files = await unzip(bytes, quick ? n => TEXT.test(n) : undefined), conf = [...files].find(([k]) => /(^|\/)mods\.d\/.+\.conf$/i.test(k));
  if (!conf) throw new Error('no .conf in the zip');
  const text = typeof conf[1] === 'string' ? conf[1] : new TextDecoder().decode(conf[1]);
  if (/^Articles=1/m.test(text)) return { articles: JSON.parse(new TextDecoder().decode([...files].find(([k]) => k.endsWith('articles.json'))[1])), books: () => [] };      // a work by topic
  if (/^Dictionary=la/m.test(text)) return { latin: openLatin(files), books: () => [] };      // our Latin dictionary
  if (/^Dictionary=grc/m.test(text)) return { lsj: openGreek(files), books: () => [] };      // Liddell–Scott–Jones
  const mod = await openModule(conf[1], memoryFiles(files)), part = n => [...files].find(([k]) => k.endsWith('/' + n))?.[1], w = part('works.json');
  if (w) { mod.works = JSON.parse(new TextDecoder().decode(w)); mod.works.data = part('works.dat'); }      // whole works to read on from an excerpt
  return mod;
}
const OPS = {
  /** A newly downloaded module: can it be read, and which verse numbering does it follow (slow, so only once) */
  async prepare(bytes, bible) { const mod = await read(bytes); if (mod.latin || mod.lsj) return { choices: {} }; return bible ? { choices: (await detectNumbering(mod)).choices, books: await booksOf(mod) } : { cover: await coverage(mod) }; },
  /** For a commentary downloaded before the app asked for this */
  async cover(bytes) { return coverage(await read(bytes)); },
  async open(name, bytes, choices, books) { const mod = await read(bytes, true); OPEN.set(name, { mod, num: mod.articles || mod.latin || mod.lsj ? null : new Numbering(choices, mod.v11n) }); return { books: books ?? (mod.v11n && !mod.commentary ? await booksOf(mod) : mod.books().map(b => b.osis)) }; },
  book(name, book, words) { const { mod, num } = OPEN.get(name); return bookRows(mod, num, book, words); },
  /** What a search needs of a whole text (search.js): of a module, or without bytes of a text that came with the app */
  async index(bytes, choices, text, l, books) {
    const words = l === 'grc' || l === 'hbo' ? l : '', json = async f => { const r = await fetch('data/' + f + '.json'); return r.ok ? r.json() : null; }; let load = text === OWN ? b => ownBook(b, json('SBL/' + b)) : b => json(text + '/' + b);
    if (bytes) { const mod = await read(bytes), num = new Numbering(choices, mod.v11n), has = new Set(await booksOf(mod)); load = b => has.has(b) ? bookRows(mod, num, b, words) : null; }
    return SEARCH.buildIndex(l, books, load, l === 'grc' ? { ...(await greek())?.words, ...await json('lexG') } : words ? await json('lexH') : null);
  },
  /** What the commentary has on a verse: a list of notes (reader/commentary.js) */
  comment(name, b, c, v) { return comment(OPEN.get(name).mod, b, c, v); },
  /** The same for a whole chapter, each entry once, at its first verse. only: the church fathers chosen */
  chapter(name, b, c, only) { return chapterNotes(OPEN.get(name).mod, b, c, only); },
  /** Who has written on a book, for the list of church fathers: { name: { n, y } } */
  authors(name, b) { return authors(OPEN.get(name).mod, b); },
  /** A chunk of a whole work, by section number or chunk number, with what the screen needs to go on in both directions */
  async work(name, i, n, chunk) { const { mod } = OPEN.get(name), w = mod.works.list[i], k = chunk ?? (n / mod.works.chunk | 0); return { a: w.a, t: w.t, tr: mod.works.tr?.[w.q], chunk: k, chunks: w.parts.length, before: w.parts[k - 1]?.[3], ...await sections(mod, i, k) }; },
  /** Works by topic: the articles whose name begins with what was typed, then those with a later word beginning so: [[number, title]] */
  topics(name, typed) { const A = OPEN.get(name).mod.articles, q = bare(typed); return !q ? [] : A.list.map(([t], i) => [i, t, bare(t)]).filter(x => x[2].startsWith(q) || x[2].includes(' ' + q)).sort((p, r) => (p[2] !== q) - (r[2] !== q) || !p[2].startsWith(q) - !r[2].startsWith(q) || p[2].length - r[2].length).slice(0, 6).map(x => x.slice(0, 2)); },
  article(name, i) { return article(OPEN.get(name).mod.articles, i); },
  latin(name, word) { return OPEN.get(name).mod.latin.lookup(word); },
  lsj(name, key, head) { return OPEN.get(name).mod.lsj.entry(key, head); },
  latinEntry(name, n) { return OPEN.get(name).mod.latin.entry(n); },
  close(name) { OPEN.delete(name); },
};
onmessage = async ({ data: { id, op, args } }) => { try { postMessage({ id, result: await OPS[op](...args) }); } catch (e) { postMessage({ id, error: String(e?.message ?? e) }); } };

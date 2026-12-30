// What a commentary module says on a verse or on a whole chapter, as the screen wants it: lists of notes { h: html, c, v, c2, v2, ... }.
// v 0: on the whole chapter or, with c 0, the book. No screen in here: used by app/worker.js, tested with reader/test.
import { unzlib } from './inflate.js';
import { parseMarkup } from './markup.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const html = items => items.map(i => i.type === 'text' ? (i.style?.includes('bold') ? `<b>${esc(i.text)}</b>` : i.style?.some(s => /ital|added/.test(s)) ? `<i>${esc(i.text)}</i>` : esc(i.text))
  : i.type === 'title' ? `<b class="ct">${html(i.items)}</b>` : i.type === 'break' ? (i.kind === 'para' || i.kind === 'stanza' ? '<br><br>' : i.kind === 'cell' ? ' ' : '<br>') : i.type === 'note' ? ` <span class="mut">[${html(i.items)}]</span>` : i.type === 'number' ? '' : '').join('')
  .replace(/^(\s|<br>)+|(\s|<br>)+$/g, '').replace(/(\s*<br>\s*){3,}/g, '<br><br>');

// Our own commentaries (Entries=1, made by tools/commentaries/zcom.mjs) hold a list of notes in each slot: \x1e + JSON + \n + HTML.
const list = raw => raw.split('\x1e').slice(1).map(x => { const i = x.indexOf('\n'); return { ...JSON.parse(x.slice(0, i)), h: x.slice(i + 1) }; });
/** The notes that concern a verse: those on it or on a passage around it, narrow ones first. What concerns a whole chapter or book stands at its first verse. */
async function notes(mod, b, c, v) {
  const at = async (k, i) => list(await mod.raw(b, k, i)), out = [], heads = [];
  for (const x of await at(c, 0)) if (x.p) { const y = (await at(x.p[0], x.p[1])).filter(n => !n.p)[x.p[2]]; if (y && (y.c2 > c || y.v2 >= v)) out.push({ ...y, c: x.p[0], v: x.p[1], far: 1 }); } else if (v === 1) heads.push({ ...x, c, v: 0 });
  for (let i = 1; i <= v; i++) for (const x of await at(c, i)) if (i === v || x.c2 > c || x.v2 >= v) out.push({ ...x, c, v: i });
  const size = n => n.far || n.c2 > n.c ? 999 : (n.v2 ?? n.v) - n.v, own = out.map((n, i) => [n, i]).sort((p, q) => size(p[0]) - size(q[0]) || p[1] - q[1]).map(p => p[0]);
  const intro = c === 1 && v === 1 ? (await at(0, 0)).map(x => ({ ...x, c: 0, v: 0 })) : [];
  return [...heads, ...own, ...intro].map(n => ({ ...n, h: html(parseMarkup(n.h, 'ThML').items) }));
}

// ---------- other commentaries: one entry in each slot, sometimes the same one linked to several verses ----------
/** What is stored at a verse, in short: { id: same for the same text, head: how it begins }, or null when it is empty. Looked up once for each stored text: one long text may be linked to a thousand verses */
async function brief(mod, b, c, v) {
  const slot = mod.v11n.slot(b, c, v), t = mod.v11n.byName.get(b)?.testament, at = slot === null ? null : mod.locate(t, slot); if (!at) return null;
  const key = t + at.join(), memo = mod.briefs ??= new Map(); if (memo.has(key)) return memo.get(key);
  const raw = await mod.raw(b, c, v), plain = raw.replace(/<[^>]+>/g, ' ').trim(), x = plain.length > 1 && !plain.includes('No Commentary on these verses is yet included') ? { id: raw.length + ':' + plain.slice(0, 200) + plain.slice(-100), head: plain.slice(0, 80), length: plain.length } : null;
  memo.set(key, x); return x;
}
/** An entry stored only at its first verse often says itself how far it goes: "16-18. ...", "Verses 9, 10. ...". The last verse, or the first when it says nothing */
const reach = (x, i) => +([...x.head.matchAll(/(\d+)\s*[-–,]\s*(\d+)/g)].find(r => +r[1] === i && +r[2] > i)?.[2] ?? i);
/** Entries linked to every verse of a book that has nothing else (Luther's preface to Romans): they belong to its beginning. Map of id -> where one stands */
function general(mod, b) {
  return ((mod.general ??= {})[b] ??= (async () => {
    const n = mod.v11n.byName.get(b)?.chapters ?? [], first = new Map(), out = new Map(); if (n.length < 2) return out;
    for (const at of [[0, 0], [1, 0], [1, 1]]) { const x = await brief(mod, b, ...at); if (x) first.set(x.id, at); }
    for (let v = 1; v <= n.at(-1); v++) { const x = await brief(mod, b, n.length, v); if (x && first.has(x.id)) out.set(x.id, first.get(x.id)); }
    return out;
  })());
}
/** The entry that concerns a verse: [the verse where it is stored, the last verse it names], or null */
async function entryAt(mod, b, c, v) {
  const G = await general(mod, b);
  for (let i = v; i > 0; i--) { const x = await brief(mod, b, c, i); if (!x || G.has(x.id)) continue; const to = reach(x, i); return i === v || to >= v ? [i, to] : null; }
  return null;
}
/** What stands at the beginning of a chapter or book besides the entry on verse 1: [[0 for the book or the chapter's number, verse slot], ...] */
const openings = async (mod, b, c) => [[c, 0], ...(c === 1 ? [[0, 0], ...(await general(mod, b)).values()] : [])];
async function entries(mod, b, c, v) {
  const at = await entryAt(mod, b, c, v), out = [], seen = new Set();
  if (at) { const e = await mod.entry(b, c, at[0]); seen.add((await brief(mod, b, c, at[0])).id); out.push({ h: html(e.items), c: e.from.chapter || 1, v: e.from.verse || 1, c2: e.to.chapter, v2: e.to.chapter === c ? Math.max(e.to.verse, at[1]) : e.to.verse }); }
  if (v === 1) for (const [k, i] of await openings(mod, b, c)) { const x = await brief(mod, b, k, i); if (x && !seen.has(x.id)) { seen.add(x.id); out.push({ h: html(parseMarkup(await mod.raw(b, k, i), mod.markup).items), c: i ? 0 : k, v: 0 }); } }
  return out.filter(x => x.h);
}

// The sets a commentary is measured on, to say whether it gets a box by itself (PLAN.md): something on at least 90 % of the chapters of one of them,
// and there on average 100 characters a verse, about as much as the Bible itself.
const OT = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split(' ');
const NT = 'Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ');
const SETS = { OT, NT, G: NT.slice(0, 4), Ps: ['Ps'] };
export function measure(v11n, cover, chars) {
  const pct = {}; let box = false;
  for (const [name, books] of Object.entries(SETS)) {
    let all = 0, has = 0, verses = 0, text = 0;
    for (const b of books) { const size = v11n.byName.get(b)?.chapters ?? []; all += size.length; has += size.filter((n, i) => /[^0]/.test(cover[b]?.[i] ?? '')).length; verses += size.reduce((x, y) => x + y, 0); text += chars[b] ?? 0; }
    pct[name] = all ? Math.round(100 * has / all) : 0;
    if (all && has / all >= .9 && text / verses >= 100) box = true;
  }
  return { box, pct };
}

/** On which verses a commentary has something, so that it is offered only there: { book: [for each chapter a string, six verses to a character], '#': { box, pct } (measure) }. The same rules as above. */
export async function coverage(mod) {
  const out = {}, own = {}, chars = {}, pack = a => { let s = ''; for (let i = 0; i < a.length; i += 6) { let n = 0; for (let j = 0; j < 6; j++) if (a[i + j]) n |= 1 << j; s += String.fromCharCode(48 + n); } return s; };
  if (mod.articles) { for (const k in mod.articles.at) { const [b, c, v] = k.split('.'); ((out[b] ??= [])[c - 1] ??= [])[v - 1] = 1; } for (const b in out) out[b] = Array.from(out[b], a => pack(a ?? [])); out['#'] = { box: false, pct: {} }; return out; }
  const ours = mod.conf.get('Entries'), books = new Set([...mod.books().map(b => b.osis), ...(mod.works?.list ?? []).flatMap(w => Object.keys(w.verses))]);
  for (const b of books) {
    const size = mod.v11n.byName.get(b)?.chapters ?? [], seen = new Set(); out[b] = []; own[b] = []; chars[b] = 0;
    for (let c = 1; c <= size.length; c++) {
      const n = size[c - 1], a = Array(n).fill(0), mark = (i, j) => a.fill(1, i - 1, Math.min(j, n));
      let real = false;      // something on a verse, not only an introduction to the book or chapter
      if (ours) {
        if (c === 1 && (await mod.raw(b, 0, 0))) mark(1, 1);
        for (let i = 0; i <= n; i++) for (const x of list(await mod.raw(b, c, i))) if (!x.p) { chars[b] += x.h.length; real ||= i > 0; mark(i || 1, i ? x.c2 > c ? n : Math.max(i, x.v2 ?? i) : 1); } else { const y = heads(await mod.raw(b, x.p[0], x.p[1])).filter(z => !z.p)[x.p[2]]; if (y) { real = true; mark(1, y.c2 > c ? n : y.v2 ?? 0); } }
        for (const w of mod.works?.list ?? []) for (const x of w.verses[b]?.[c] ?? []) { real = true; mark(Math.max(1, x[0]), x[1]); }
      } else for (let v = 1; v <= n; v++) {
        const x = await brief(mod, b, c, v); if (x && !seen.has(x.id)) { seen.add(x.id); chars[b] += x.length; }
        const at = await entryAt(mod, b, c, v); real ||= !!at;
        if (at || v === 1 && (await Promise.all((await openings(mod, b, c)).map(o => brief(mod, b, ...o)))).some(Boolean)) mark(v, v);
      }
      out[b].push(pack(a)); own[b].push(real ? '1' : '0');
    }
  }
  out['#'] = measure(mod.v11n, own, chars);
  return out;
}
const heads = raw => raw.split('\x1e').slice(1).map(x => JSON.parse(x.slice(0, x.indexOf('\n'))));

// A work by topic: { at: verse -> numbers, list: [[title, html]] }. "See X" becomes a link where there is an article X.
export const bare = s => s.normalize('NFD').replace(/[^\p{L}\p{N} ]/gu, '').toLowerCase().trim();
export function article(A, i) {
  A.byName ??= new Map(A.list.map(([t], n) => [bare(t), n]));
  const see = s => s.split(/(;\s*(?:and\s+)?)/).map(p => { const n = A.byName.get(bare(p)) ?? A.byName.get(bare(p.replace(/\([^)]*\)/g, ''))); return n === undefined || n === i || !bare(p) ? p : `<button class="see" data-top="${n}">${p}</button>`; }).join('');
  return { t: A.list[i][0], h: html(parseMarkup(A.list[i][1], 'ThML').items).replace(/(<i>See(?: also)?<\/i>\s*)([^<.]+)/g, (m, a, s) => a + see(s)) };
}


/** Where the whole works treat a verse: [[number of the work, number of the section]] */
const wholes = (mod, b, c, v) => (mod.works?.list ?? []).map((w, i) => [i, w.verses[b]?.[c]?.filter(x => x[0] <= v && v <= x[1]).sort((p, q) => (p[1] - p[0]) - (q[1] - q[0]) || p[2] - q[2])[0]?.[2]]).filter(x => x[1] !== undefined);
/** Does an excerpt come from this work? "Homily on 1 Corinthians 5" from "Homilies on 1 Corinthians", but "Ten Homilies on 1 John" not from "Tractates on the Gospel of John" */
const words = s => ` ${(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
function from(src, title) {
  const s = words(src), t = words(title.replace(/ \(.*|, books.*/, '')); if (/ harmony | catena /.test(s)) return false; if (/ sermons on the gospels /.test(t)) return / sermons on selected lessons /.test(s);
  const core = t.trim().replace(/^(homilies|homily|commentary|tractates|expositions|sermons|metaphrase|morals|on the lord s) (on|of)? ?(the )?/, '').replace(/^(gospel|book) of /, '').replace(/^psalms$/, 'psalm');
  return new RegExp(`(?<! [123]) ${core}s? `).test(s);
}
/** Sections of a work, a chunk at a time: { from, s: [[heading of the homily or book, html]] } */
export async function sections(mod, i, chunk) {
  const W = mod.works, [at, z, size] = W.list[i].parts[chunk], l = JSON.parse(new TextDecoder().decode(await unzlib(W.data.subarray(at, at + z), size)));
  return { from: chunk * W.chunk, s: l.map(([p, h]) => [p, html(parseMarkup(h, 'ThML').items)]) };
}

const notesHtml = n => ({ ...n, h: n.lazy ? '' : html(parseMarkup(n.h, 'ThML').items) });
// narrow ones first, as on a verse
const size = n => n.c2 > n.c ? 999 : (n.v2 ?? n.v) - n.v;

/** What a commentary has on a verse, as the verse sheet shows it */
export async function comment(mod, b, c, v) {
  if (mod.articles) return (mod.articles.at[`${b}.${c}.${v}`] ?? []).map(i => ({ ...article(mod.articles, i), c, v }));
  if (!mod.conf.get('Entries')) return entries(mod, b, c, v);
  const l = await notes(mod, b, c, v), tr = mod.works?.tr; if (tr) for (const x of l) if (x.q !== undefined) x.tr = tr[x.q];      // [translator, year, edition]
  for (const [i, n] of wholes(mod, b, c, v)) {      // the author's excerpts lead on to the whole work; without an excerpt, its own passage on the verse stands there
    const w = mod.works.list[i], his = l.filter(x => x.a === w.a), link = [i, n, w.t];
    // under the excerpt that comes from this work; if none does, after his last one
    if (his.length) { const own = his.filter(x => from(x.src, w.t)).at(-1); if (own) (own.whole ??= []).push(link); else (his.at(-1).other ??= []).push(link); } else { const k = n / mod.works.chunk | 0, s = (await sections(mod, i, k)).s[n % mod.works.chunk], x = { a: w.a, y: w.y, tr: tr?.[w.q], src: w.t + ', ' + s[0], h: s[1], c, v, whole: [link] }, j = l.findIndex(o => (o.y ?? 9999) > w.y); l.splice(j < 0 ? l.length : j, 0, x); }
  }
  return l;
}

/** Where a long introduction ends that is stored in the same entry as the book's first verse (Keil & Delitzsch: 91,000 characters before Gen 1:1): at the last
 *  section heading, else at the paragraph that names the verse, else it is all introduction. 0: there is none. */
export function introEnd(raw, b) {
  if (raw.length < 4000 || !/<title type="x-ms">|<title[^>]*>[^<]*introduction/i.test(raw.slice(0, 600))) return 0;
  const head = [...raw.matchAll(/<title type="x-s">((?:(?!<\/title>).)*)<\/title>/g)].filter(m => m.index > 500 && !/introduction/i.test(m[1])).at(-1);
  if (head) return head.index;
  return [...raw.matchAll(new RegExp(`<div sID="[^"]*" type="x-p"/> <reference osisRef="${b}\\.1\\.1(?:-[^"]*)?">`, 'g'))].at(-1)?.index ?? raw.length;
}

/** All a commentary has on a chapter, for the window beside the text: each entry once, at its first verse, in order; v 0 first. An entry's verses are v..v2.
 *  only: the church fathers chosen. A whole work's passage that no excerpt leads to is a row without its text (lazy: [work, section]). */
export async function chapterNotes(mod, b, c, only) {
  if (mod.articles) {
    const out = [], seen = new Set();
    for (const [v, l] of Object.entries(mod.articles.at).filter(([k]) => k.startsWith(`${b}.${c}.`)).map(([k, l]) => [+k.split('.')[2], l]).sort((p, q) => p[0] - q[0])) for (const i of l) if (!seen.has(i)) { seen.add(i); out.push({ ...article(mod.articles, i), c, v, v2: v }); }
    return out;
  }
  const n = mod.v11n.byName.get(b)?.chapters[c - 1]; if (!n) return [];
  return mod.conf.get('Entries') ? ownChapter(mod, b, c, n, only) : otherChapter(mod, b, c, n);
}

async function ownChapter(mod, b, c, n, only) {
  const at = async (k, i) => list(await mod.raw(b, k, i)).filter(x => !x.p && (!only || only.includes(x.a))), out = [];
  if (c === 1) out.push(...(await at(0, 0)).map(x => ({ ...x, c: 0, v: 0 })));
  out.push(...(await at(c, 0)).map(x => ({ ...x, c, v: 0 })));
  for (let v = 1; v <= n; v++) out.push(...(await at(c, v)).map(x => ({ ...x, c, v })).sort((p, q) => size(p) - size(q)));
  const tr = mod.works?.tr; if (tr) for (const x of out) if (x.q !== undefined) x.tr = tr[x.q];
  const works = mod.works?.list ?? [], done = new Set();
  if (works.length) for (let v = 1; v <= n; v++) for (const [i, sec] of wholes(mod, b, c, v)) {
    const w = works[i], key = i + ':' + sec; if (done.has(key) || only && !only.includes(w.a)) continue; done.add(key);
    const link = [i, sec, w.t], his = out.filter(x => x.a === w.a && x.v && x.v <= v && (x.c2 > c || (x.v2 ?? x.v) >= v));
    if (his.length) { const own = his.filter(x => from(x.src, w.t)).at(-1); if (own) (own.whole ??= []).push(link); else (his.at(-1).other ??= []).push(link); continue; }
    const to = w.verses[b][c].find(x => x[2] === sec)?.[1] ?? v, x = { a: w.a, y: w.y, tr: tr?.[w.q], src: w.t, lazy: [i, sec], h: '', c, v, v2: to, whole: [link] };
    let j = out.findIndex(o => o.v > v || o.v === v && (o.y ?? 9999) > w.y); out.splice(j < 0 ? out.length : j, 0, x);
  }
  return out.map(notesHtml);
}

async function otherChapter(mod, b, c, n) {
  const G = await general(mod, b), out = [], seen = new Map(), first = [];
  for (let v = 1; v <= n; v++) {
    const x = await brief(mod, b, c, v); if (!x || G.has(x.id)) continue;
    const had = seen.get(x.id); if (had) { had.v2 = Math.max(had.v2, v); continue; }
    const e = await mod.entry(b, c, v), o = { c, v, v2: e.to.chapter === c ? Math.max(e.to.verse, reach(x, v)) : n }; seen.set(x.id, o);
    const raw = c === 1 && v === 1 ? await mod.raw(b, 1, 1) : '', cut = raw ? introEnd(raw, b) : 0, part = s => html(parseMarkup(s, mod.markup).items);
    if (cut) { first.push({ c: 0, v: 0, h: part(raw.slice(0, cut)) }); if (cut < raw.length) out.push({ ...o, h: part(raw.slice(cut)) }); } else out.push({ ...o, h: html(e.items) });
  }
  for (const [k, i] of await openings(mod, b, c)) { const x = await brief(mod, b, k, i); if (x && !seen.has(x.id)) { seen.set(x.id, { v2: 0 }); first.push({ h: html(parseMarkup(await mod.raw(b, k, i), mod.markup).items), c: i ? 0 : k, v: 0 }); } }
  return [...first, ...out].filter(x => x.h);
}

/** Who has written on a book: { name: { n: excerpts, y: year } }. Those with only a whole work on it are there with none. */
export async function authors(mod, b) {
  const out = {}, add = (a, y, n) => { (out[a] ??= { n: 0, y }).n += n; };
  for (const [i, n] of (mod.v11n.byName.get(b)?.chapters ?? []).entries()) for (let v = 0; v <= n; v++) for (const x of heads(await mod.raw(b, i + 1, v))) if (!x.p && x.a) add(x.a, x.y, 1);
  for (const w of mod.works?.list ?? []) if (w.verses[b]) add(w.a, w.y, 0);
  return out;
}

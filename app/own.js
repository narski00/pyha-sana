// The Tyndale House Greek New Testament, when the reader has added it to Hermeneus on this phone as a file of their own (library/thgnt there; its site/own-text.js says what is in the file).
// It is read from there each time and nothing of it is in this app: the text may not be handed on. Grammar and glosses come from our words of the SBL text, which is nearly the same.
export const OWN = 'THGNT';
const FILE = '_herm/_lib/thgnt', part = async (o, n) => { const r = await fetch(`${FILE}?o=${o}&n=${n}`, { cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) throw new Error('THGNT: ' + r.status); return new Uint8Array(await r.arrayBuffer()); };
/** What the file has and where, or null without a whole file */
export async function head(get = part) {
  const a = await get(0, 4); if (!a) return null; const n = new DataView(a.buffer, a.byteOffset).getUint32(0, true); if (n < 20 || n > 1e5) return null;
  const b = await get(4, n), h = b && JSON.parse(new TextDecoder().decode(b)), f = h?.herm === 1 && h.id === 'thgnt' && h.files?.['data/bible/thgnt.txt']; return f && await get(h.size - 1, 1) ? { at: 4 + n + f[0], size: f[1] } : null;
}
let all = null;
const text = get => all ??= (async () => {
  const h = await head(get), u = h && await get(h.at, h.size); if (!u) throw new Error('THGNT'); const m = new Map();
  for (const [r, t] of JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text())) { const [b, c, v] = r.split('.'); (m.get(b) ?? m.set(b, []).get(b)).push([c, v, t]); } return m;
})().catch(e => { all = null; throw e; });

const bare = w => w.toLowerCase().normalize('NFD').replace(/[^\p{L}]/gu, '').replace(/ς/g, 'σ'), loose = k => k.replace(/ει/g, 'ι').replace(/ν(?=[γκχξ])/g, 'γ').replace(/ν(?=[πβφμ])/g, 'μ');
const CUT = { αλλ: 'αλλα', δι: 'δια', επ: 'επι', εφ: 'επι', μετ: 'μετα', μεθ: 'μετα', απ: 'απο', αφ: 'απο', κατ: 'κατα', καθ: 'κατα', παρ: 'παρα', υπ: 'υπο', υφ: 'υπο', δ: 'δε', ουδ: 'ουδε', μηδ: 'μηδε', τουτ: 'τουτο', αντ: 'αντι', ανθ: 'αντι', τ: 'τε', ουτ: 'ουτε', μητ: 'μητε' };
/** The notes of a verse (tools/thgnt_apparatus.py) as signs for signed() in app.js: [word, sign, last word or -1, closing sign, [the text's words, their witnesses, reading, its witnesses, ...]]. The text's own words are not in the notes but come from here.
 *  None where the verse has not as many words as the notes were made for: another edition of the file. */
export function marksOf(words, [n, ...units]) {
  if (n !== words.length) return []; let end = 0, was = ''; const say = l => (l.length > 6 ? [l[0], l[1], '…', ...l.slice(-2)] : l).join(' ');
  return units.map(([i, j, wit, ...readings]) => {
    const note = [say(words.slice(i, j).map(w => w[0].replace(/^[^\p{L}]+/u, ''))), wit, ...readings]; if (j - i < 2) return [i, '⸀', -1, '', note];
    const s = i < end && was === '⸂' ? '⸄' : '⸂'; was = s; end = Math.max(end, j); return [i, s, j - 1, s === '⸂' ? '⸃' : '⸅', note];
  });
}
/** Our rows of the SBL text for a book { chapter: [[verse, number, words]] } → the same with the words of the other text: [word, number of the lexicon, grammar, gloss, what comes after it]; a verse with notes has its signs as a fourth member */
export function wordsOf(sbl, rows, notes) {
  const out = {}, place = new Map(), seen = new Map(), put = (m, w) => { for (const k of [bare(w[0]), loose(bare(w[0]))]) (m.get(k) ?? m.set(k, []).get(k)).push(w); };
  for (const c in sbl) for (const x of sbl[c]) { const [p, q] = String(x[1]).includes(':') ? x[1].split(':') : [c, x[1]]; place.set(p + ':' + q, [c, x]); for (const w of x[2]) if (Array.isArray(w)) put(seen, w); }
  for (const [c, v, t] of rows) {
    const [to, row] = place.get(c + ':' + v) ?? [c, [+v, v, []]], mine = new Map(), words = []; for (const w of row[2]) if (Array.isArray(w)) put(mine, w);
    for (const s of t.replace(/[¶¬]/g, ' ').split(/\s+/).filter(Boolean)) {      // the print's paragraphs and broken lines; the app makes its own
      const [, pre, w, post] = s.match(/^([^\p{L}]*)(.*?)([^\p{L}\p{M}᾽’ʼ']*)$/u); if (!w) { if (words.length) words.at(-1)[4] += s + ' '; continue; } if (pre && words.length) words.at(-1)[4] += pre;
      const k = bare(w), keys = [k, /[᾽’ʼ']$/.test(w) ? CUT[k] : null, loose(k)].filter(Boolean); let hit = null;
      for (const m of [mine, seen]) for (const q of keys) if (!hit && m.has(q)) { const l = m.get(q); hit = l.find(x => x[0].normalize('NFC').toLowerCase() === w.normalize('NFC').toLowerCase()) ?? l[0]; if (m === mine && l.length > 1) l.splice(l.indexOf(hit), 1); }
      words.push([(pre && !words.length ? pre : '') + w, hit?.[1] ?? '', hit?.[2] ?? '', hit?.[3] ?? '', post + ' ']);
    }
    const ns = notes?.[c + '.' + v]; (out[to] ??= []).push(ns ? [row[0], row[1], words, marksOf(words, ns)] : [row[0], row[1], words]);
  }
  for (const c in out) out[c].sort((a, b) => a[0] - b[0]); return out;
}
export async function ownBook(book, sbl, get = part, notes = null) { const rows = (await text(get)).get(book); return rows ? wordsOf(await sbl, rows, (await notes)?.[book]) : null; }

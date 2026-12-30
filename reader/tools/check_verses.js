// Verse numbers and damaged text in a Bible, as the app shows it.   node reader/tools/check_verses.js KR38 | <path to a module's zip> ... [-v]
// Numbers: every chapter should count 1, 2, 3 ... to a total that some known numbering has. Text: verses cut off, empty, doubled, with stray signs, or much longer or shorter than in the pivot text.
import fs from 'node:fs'; import path from 'node:path';
import * as I from '../src/index.js'; import { PIVOT } from '../src/pivot-lengths.js';
const ROOT = path.join(import.meta.dirname, '../..'), src = fs.readFileSync(path.join(ROOT, 'app/worker.js'), 'utf8');
const bookRows = new Function(...Object.keys(I), src.slice(src.indexOf('async function bookRows'), src.indexOf('// Greek and Hebrew: [word')) + ';return bookRows')(...Object.values(I));
const TOTALS = ['KJV', 'German', 'Luther', 'Leningrad', 'Vulg', 'LXX', 'Synodal', 'NRSV', 'MT'].map(n => { try { return I.versification(n); } catch { return null; } }).filter(Boolean);
export async function rowsOf(what) {
  if (!/\.zip$/.test(what)) { const d = path.join(ROOT, 'app/data', what); return Object.fromEntries(fs.readdirSync(d).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(d, f)))])); }
  const files = await I.unzip(new Uint8Array(fs.readFileSync(what))), mod = await I.openModule([...files].find(([k]) => /mods\.d\/.+\.conf$/.test(k))[1], I.memoryFiles(files)), num = await I.detectNumbering(mod), out = {};
  for (const b of await I.booksOf(mod)) out[b] = await bookRows(mod, num, b, ''); return out;
}
export function check(T) {
  const numbers = [], text = [];
  for (const b in T) {
    const own = new Map(); for (const c in T[b]) for (const [slot, l, t] of T[b][c]) { const p = String(l).split(':'), ch = p.length > 1 ? +p[0] : +c, [a, z = a] = p.at(-1).split('–').map(x => parseInt(x)); (own.get(ch) ?? own.set(ch, []).get(ch)).push({ a, z, l, slot: +c * 1000 + slot, t: Array.isArray(t) ? t.map(w => w[0]).join(' ') : String(t) }); }
    for (const [ch, l] of [...own].sort((x, y) => x[0] - y[0])) {
      l.sort((x, y) => x.slot - y.slot); let last = 0; const at = `${b} ${ch}`;
      for (const v of l) { if (v.a !== last + 1) numbers.push(`${at}: ${last}→${v.l}`); last = v.z; }
      const totals = new Set(TOTALS.map(V => V.byName.get(b)?.chapters[ch - 1]).filter(Boolean)); if (totals.size && !totals.has(last)) numbers.push(`${at} ends at ${last}, elsewhere ${[...totals].join('/')}`);
      const ratio = l.map(v => { const s = v.slot % 1000, sc = Math.floor(v.slot / 1000), n = PIVOT[b]?.[sc - 1]?.charCodeAt(s); return n > 35 ? Math.log((v.t.length / 4 + 4) / (n - 35 + 4)) : null; }), ok = ratio.filter(x => x !== null).sort((x, y) => x - y), mid = ok[ok.length >> 1] ?? 0;
      l.forEach((v, i) => {
        const w = v.t.trim(), n = `${at}:${v.a}`, why = [];
        if (ratio[i] !== null && Math.abs(ratio[i] - mid) > .85) why.push((ratio[i] > mid ? 'long ×' : 'short ×') + Math.exp(ratio[i] - mid).toFixed(1));
        if (/[^\p{L}\p{M}\s\d.,:;?!()[\]"'’‘”“„»«‹›–—\-…·/־׀׃׆⸂⸃⸀⸁⸄⸅*]/u.test(w)) why.push('sign ' + w.match(/[^\p{L}\p{M}\s\d.,:;?!()[\]"'’‘”“„»«‹›–—\-…·/־׀׃׆⸂⸃⸀⸁⸄⸅*]/u)[0]);
        if (/\d/.test(w)) why.push('digit'); if (!/[.,:;?!)\]"'’”»–—\-…·׃]$/.test(w)) why.push('no end'); if (w.length < 8) why.push('tiny');
        if (/(?<![\p{L}\p{M}])([\p{L}\p{M}]{4,}(?: [\p{L}\p{M}]+){2,}) \1(?![\p{L}\p{M}])/u.test(w)) why.push('repeated');
        if (i && w.length > 40 && w === l[i - 1].t.trim()) why.push('same as before'); if (/ [,.;:?!](?!\.)/.test(w)) why.push('space before sign'); if (/[.?!][\p{Lu}]/u.test(w)) why.push('no space');
        if (why.length) text.push({ n, why, w });
      });
    }
  }
  return { numbers, text };
}
if (process.argv[1] && import.meta.filename === process.argv[1]) for (const f of process.argv.slice(2).filter(x => x !== '-v')) {
  const { numbers, text } = check(await rowsOf(f)), by = {}; for (const x of text) for (const y of x.why) (by[y.split(' ×')[0]] ??= []).push(x.n);
  console.log(`\n## ${path.basename(f)}: numbers ${numbers.length}\n${numbers.join(' | ')}\ntext: ${Object.entries(by).map(([k, l]) => `${k} ${l.length}`).join(', ')}`);
  if (process.argv.includes('-v')) for (const x of text) console.log(x.n, x.why.join(', '), '|', x.w.length > 90 ? x.w.slice(0, 45) + ' … ' + x.w.slice(-40) : x.w);
}

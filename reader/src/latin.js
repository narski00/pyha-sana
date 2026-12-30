// Our own Latin dictionary (tools/latin.mjs): every form with its parsing, a short gloss for each lemma, and Lewis & Short. No screen in here: used by
// app/worker.js, tested with reader/test. The pieces are compressed one by one, so that only what is looked up gets unpacked.
import { unzlib } from './inflate.js';

/** A word as the dictionary's keys have it: no length marks, i for j and u for v */
export const latinKey = w => w.replace(/æ/gi, 'ae').replace(/œ/gi, 'oe').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/j/g, 'i').replace(/v/g, 'u');

export function openLatin(files) {
  const get = n => [...files].find(([k]) => k.endsWith('/' + n))?.[1], meta = JSON.parse(new TextDecoder().decode(get('meta.json'))), memo = new Map();
  const read = n => memo.get(n) ?? memo.set(n, unzlib(get(n + '.z'), meta.size[n]).then(b => JSON.parse(new TextDecoder().decode(b)))).get(n);
  /** The shard that would hold a key: the last one whose first key is not after it */
  const shard = k => { let l = 0, h = meta.first.length; while (h - l > 1) { const m = (l + h) >> 1; if (meta.first[m] <= k) l = m; else h = m; } return l; };
  const found = async k => (await read('f' + shard(k)))[k];
  return {
    /** What a word may be: [{ l: lemma, pos, g: [glosses], p: [parses], e: number of its entry or -1 }], the likeliest first; an enclitic that was taken off
     *  is in q. null: not a word the dictionary knows */
    async lookup(word) {
      const k = latinKey(word); let v = await found(k), q = '';
      if (!v) for (const end of ['que', 'ne', 'ue']) if (k.length > end.length + 1 && k.endsWith(end) && (v = await found(k.slice(0, -end.length)))) { q = '-' + (end === 'ue' ? 've' : end); break; }
      if (!v) return null;
      const lemmas = await read('lemmas'), codes = await read('codes');
      const list = v.split(';').map(x => { const [n, c] = x.split(':'), [l, pos, g, e] = lemmas[n]; return { l, pos, g, e, p: c ? c.split(',').map(i => codes[i]) : [] }; });
      const poor = x => !x.g.length && x.e < 0; // a lemma that neither dictionary knows goes last
      // Jesus and Iesus, sacerdos and the name Sacerdos: the same meanings once, the parsings together
      const once = new Map();
      for (const x of list.sort((a, b) => poor(a) - poor(b))) { const i = x.g.length ? latinKey(x.l) + '|' + x.g[0] : x, y = once.get(i); if (y) y.p = [...new Set([...y.p, ...x.p])]; else once.set(i, x); }
      return { q, list: [...once.values()] };
    },
    async entry(n) { return (await read('e' + (n / meta.per | 0)))[n % meta.per]; },
  };
}

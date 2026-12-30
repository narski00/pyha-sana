/* Bible search. BibleSearch.parse(text) -> query; BibleSearch.run(query, T, test) -> the verses of one text.
   What can be written (shown to the reader in index.html, "How to search"):
     πιστεύω θεός        both words, in any form, anywhere in one verse (a + or "and" between them changes nothing)
     "ἐν ἀρχῇ"           exactly these words, next to each other
     πιστεύω ... θεός    in this order, at most GAP words between
     πιστεύω 3 θεός      at most 3 words between, in either order
     πιστεύω ...2 θεός   in this order, at most 2 words between
     πιστεύω 1v θεός     in the same verse or the next one or the one before (v or j, jae); 0v: in the same verse
     πιστεύω 0c θεός     in the same chapter (c, l for luku, k for kapitel); 1c: or in a neighbouring one. ...1v: in this order
     πιστεύω / ἐλπίζω    one or the other ("or")
     -θεός               verses without it ("not")
     πιστ*               words that begin like this
   query = { groups: [{ not, items: [[term, ...alternatives]], links: [{ n, ordered, unit }] }], terms: [term] }, term = { words: [w], exact }; unit: v (verses), c (chapters), none: words
   T = { n (verses), off (first word of every verse, n + 1 long), word (Uint8Array: 0 = a sign without letters), part (see run) }
   test(term, i) -> Uint8Array over all words of T: 1 where the term's word i stands */
(function (root) {
  const GAP = 5;
  function parse(s) {
    s = s.normalize('NFC').replace(/[“”„‟«»״]/g, '"').replace(/…|\.{2,}/g, ' … ').replace(/[–—−]/g, '-').replace(/[|/]/g, ' / ').replace(/[+&]/g, ' ');
    if ((s.match(/"/g) || []).length % 2) s += '"';                                     // a quotation still open
    const toks = s.match(/-?\s*"[^"]*"|[^\s"]+/g) || [], groups = [], terms = [];
    let link = null, or = false, not = false;
    for (let t of toks) {
      t = t.trim();
      if (t === '/' || (groups.length && /^or$/i.test(t))) { or = groups.length > 0; continue; }      // a first "or" is a word (אור)
      if (groups.length && /^and$/i.test(t)) continue;
      if (t === '-' || /^not$/i.test(t)) { not = true; continue; }
      if (t === '…') { if (groups.length) link = { n: GAP, ordered: true }; continue; }
      if (/^\d+$/.test(t)) { if (groups.length) link = { n: +t, ordered: !!link && link.ordered }; continue; }
      const far = groups.length && /^(\d+)([jvlck])$/i.exec(t); if (far) { link = { n: +far[1], ordered: !!link && link.ordered, unit: /[jv]/i.test(far[2]) ? 'v' : 'c' }; continue; }
      if (/^-/.test(t)) { not = true; t = t.slice(1).trim(); }
      const exact = t[0] === '"', words = t.replace(/"/g, ' ').replace(/…/g, ' ').split(/\s+/).map(w => w.replace(/[^\p{L}\p{M}*'`’ʼ᾽$()]/gu, '')).filter(w => /\p{L}/u.test(w));
      if (!words.length) continue;
      const term = { words, exact: exact || t.includes('*') }, last = groups[groups.length - 1];
      terms.push(term);
      if (or) last.items[last.items.length - 1].push(term);
      else if (link && !not) { last.items.push([term]); last.links.push(link); }
      else groups.push({ not, items: [[term]], links: [] });
      link = null; or = false; not = false;
    }
    return { groups, terms };
  }
  // -> [[verse, [places of the words found, counted from the verse's beginning]], ...]
  // T.part (the book of every verse, as numbers), if given: words with a number or ... between them may also stand on both sides of a verse border within one book.
  // Such a hit has a third part, the verses after the first: [verse, places, [[verse, places], ...]]
  // Verses or chapters between the words need T.part and T.c (the chapter of every verse): see apart().
  function run(q, T, test) {
    const wide = q.groups.find(g => !g.not && g.links.some(l => l.unit)), up = (list, x) => { let l = 0, h = list.length; while (l < h) { const m = (l + h) >> 1; if (list[m] <= x) l = m + 1; else h = m; } return l; }, verseOf = j => up(T.off, j) - 1;
    let chap = null; if (q.groups.some(g => g.links.some(l => l.unit))) { chap = new Uint32Array(T.n); for (let v = 1; v < T.n; v++) chap[v] = chap[v - 1] + (T.part[v] !== T.part[v - 1] || T.c[v] !== T.c[v - 1] ? 1 : 0); }
    // are two verses near enough for a link counted in verses or chapters? never from book to book
    const nearBy = (l, x, y) => T.part[x] === T.part[y] && Math.abs(l.unit === 'v' ? x - y : chap[x] - chap[y]) <= l.n;
    const marks = new Map(q.terms.map(t => [t, t.words.map((_, i) => test(t, i))])), out = [];
    if (!q.groups.some(g => !g.not)) return out;
    const at = [];                                                                     // places of the real words of a verse, or of several
    const words = (a, b) => { at.length = 0; for (let j = a; j < b; j++) if (T.word[j]) at.push(j); };
    const spans = t => {                                                                // a term's places: [[index in at, ...], ...]
      const m = marks.get(t), r = [];
      for (let i = 0; i + m.length <= at.length; i++) { let k = 0; while (k < m.length && m[k][at[i + k]]) k++; if (k === m.length) r.push(m.map((_, j) => i + j)); }
      return r;
    };
    const chainsOf = g => {
      let chains = g.items[0].flatMap(spans).map(s => ({ all: s, last: s }));
      for (let i = 1; i < g.items.length && chains.length; i++) {
        const { n, ordered, unit } = g.links[i - 1], next = g.items[i].flatMap(spans), grown = [];
        for (const c of chains) for (const s of next) {
          const after = s[0] - c.last[c.last.length - 1] - 1, before = c.last[0] - s[s.length - 1] - 1;
          if (unit) { if ((after >= 0 || !ordered && before >= 0) && nearBy(g.links[i - 1], verseOf(at[c.last[0]]), verseOf(at[s[0]]))) grown.push({ all: [...new Set([...c.all, ...s])], last: s }); }
          else if ((after >= 0 && after <= n) || (!ordered && before >= 0 && before <= n)) grown.push({ all: [...new Set([...c.all, ...s])], last: s });
        }
        chains = grown.slice(0, 400);
      }
      return chains;
    };
    // the words found among those in at, or null when some group is not there (or one with - is)
    const match = groups => { const hit = new Set(); for (const g of groups) { const l = chainsOf(g); if (!!l.length === g.not) return null; if (!g.not) for (const c of l) for (const i of c.all) hit.add(at[i]); } return [...hit].sort((x, y) => x - y); };
    // the first word of every alternative decides quickly whether a verse can match
    const quickOf = groups => groups.filter(g => !g.not).flatMap(g => g.items.map(it => it.map(t => marks.get(t)[0]))), quick = quickOf(q.groups);
    const may = (list, a, b) => list.every(ms => { for (let j = a; j < b; j++) for (const m of ms) if (m[j]) return true; return false; });
    if (wide) return apart();
    for (let v = 0; v < T.n; v++) {
      const a = T.off[v], b = T.off[v + 1]; if (!may(quick, a, b)) continue;
      words(a, b); const hit = match(q.groups); if (hit) out.push([v, hit.map(j => j - a)]);
    }
    const linked = q.groups.find(g => !g.not && g.links.length); if (!T.part || !linked) return out;
    const inside = new Set(out.map(h => h[0])), near = quickOf([linked]), others = q.groups.filter(g => g !== linked);
    const reach = linked.links.reduce((s, l) => s + l.n, 0) + linked.items.reduce((s, it) => s + Math.max(...it.map(t => t.words.length)), 0);
    for (let v = 0; v + 1 < T.n; v++) {
      if (inside.has(v) || T.part[v + 1] !== T.part[v]) continue;
      const a = T.off[v], b = T.off[v + 1]; let end = v + 1; while (end < T.n && T.part[end] === T.part[v] && T.off[end] < b + reach) end++;
      const from = Math.max(a, b - reach), to = Math.min(T.off[end], b + reach); if (!may(near, from, to)) continue;
      words(from, to); const mine = at.filter(j => j < b).length; let best = null;
      for (const c of chainsOf(linked)) { const all = c.all.map(i => at[i]), last = Math.max(...all); if (Math.min(...c.all) < mine && last >= b && (!best || last < Math.max(...best))) best = all; }
      if (!best) continue; let w = v + 1; while (T.off[w + 1] <= Math.max(...best)) w++;
      let own = false; for (let x = v; x <= w; x++) own ||= inside.has(x); if (own) continue;
      words(a, T.off[w + 1]); const rest = others.length ? match(others) : []; if (!rest) continue;
      const all = [...new Set([...best, ...rest])].sort((x, y) => x - y), of = x => all.filter(j => j >= T.off[x] && j < T.off[x + 1]).map(j => j - T.off[x]);
      out.push([v, of(v), Array.from({ length: w - v }, (_, i) => [v + 1 + i, of(v + 1 + i)])]);
    }
    return out.sort((x, y) => x[0] - y[0]);

    // Words with verses or chapters between them. Every place of the first word and of the last is joined to the nearest places of the others; of two hits, one of
    // which lies wholly inside the other, only the inner one counts. The third part of a hit holds only the verses with words found. With chapters there is one hit
    // for each chapter, the closest one, and its fourth part holds the others there: [verse, places, more, others].
    function apart() {
      const chapters = wide.links.some(l => l.unit === 'c'), rank = new Uint32Array(T.word.length + 1); for (let j = 0; j < T.word.length; j++) rank[j + 1] = rank[j] + (T.word[j] ? 1 : 0);
      const items = wide.items.map(it => {
        const r = []; for (let v = 0; v < T.n; v++) { const a = T.off[v], b = T.off[v + 1]; let some = false; for (const t of it) { const m = marks.get(t)[0]; for (let j = a; j < b && !some; j++) if (m[j]) some = true; } if (!some) continue;
          words(a, b); for (const s of it.flatMap(spans)) r.push({ v, a: at[s[0]], z: at[s[s.length - 1]], all: s.map(i => at[i]) }); }
        return r.sort((x, y) => x.a - y.a);
      });
      // chains from the first item to the last; back: the other way round
      const chains = back => {
        const its = back ? [...items].reverse() : items, ls = back ? [...wide.links].reverse() : wide.links; let now = its[0].map(o => ({ o, cost: 0, was: null }));
        for (let i = 1; i < its.length; i++) {
          const l = ls[i - 1], next = [], key = o => l.unit === 'v' ? o.v : l.unit === 'c' ? chap[o.v] : rank[o.a], reach = l.n + (l.unit ? 0 : 40); let mid = 0;
          for (const o of its[i]) {
            while (mid < now.length && now[mid].o.a <= o.a) mid++; let best = null, least = Infinity;
            // outwards from this place, until it is too far or nothing nearer can come
            for (const [k0, d] of [[mid - 1, -1], [mid, 1]]) for (let k = k0; k >= 0 && k < now.length && Math.abs(key(now[k].o) - key(o)) <= reach; k += d) {
              const p = now[k].o, far = Math.abs(chap[p.v] - chap[o.v]) * 1e9 + (p.v !== o.v ? 1e5 : 0); if (far + Math.abs(rank[p.a] - rank[o.a]) - 40 > least) break;
              const after = p.z < o.a, before = o.z < p.a; if (!after && !before || l.ordered && (back ? after : before) || T.part[p.v] !== T.part[o.v]) continue;
              const gap = after ? rank[o.a] - rank[p.z] - 1 : rank[p.a] - rank[o.z] - 1; if (!l.unit && gap > l.n) continue;
              const cost = now[k].cost + far + gap; if (cost < least) { least = cost; best = now[k]; }
            }
            if (best) next.push({ o, cost: least, was: best });
          }
          now = next;
        }
        return now.map(c => { const all = new Set(); let from = Infinity, to = -1; for (let x = c; x; x = x.was) { x.o.all.forEach(j => all.add(j)); from = Math.min(from, x.o.v); to = Math.max(to, x.o.v); } return { from, to, cost: c.cost, all }; });
      };
      // the same span: one hit; a span with another inside it: dropped, but kept (all) among the hits of one chapter, so that every place in it can be seen
      const spare = (list, a, b, all) => {
        const M = new Map(); for (const h of list) { const k = a(h) + '-' + b(h), m = M.get(k); if (!m) M.set(k, { ...h, all: new Set(h.all), first: h }); else { h.all.forEach(j => m.all.add(j)); if (h.cost < m.cost) { m.cost = h.cost; m.first = h; } } }
        const l = [...M.values()].sort((x, y) => a(x) - a(y) || b(y) - b(x)), keep = []; if (all) return l; let end = Infinity; for (let i = l.length; i--;) if (b(l[i]) < end) { keep.push(l[i]); end = b(l[i]); }
        return keep.reverse();
      };
      const found = spare([...chains(false), ...chains(true)], h => h.from, h => h.to, chapters), others = q.groups.filter(g => g !== wide), byVerse = (all, inside) => {
        const V = new Map(); for (const j of [...all].sort((x, y) => x - y)) { const v = verseOf(j); if (!inside || v >= inside[0] && v <= inside[1]) (V.get(v) ?? V.set(v, []).get(v)).push(j - T.off[v]); } return [...V];
      };
      const hit = (all, h) => { const [f, ...more] = byVerse(all, h && [h.from, h.to]); return [f[0], f[1], more]; };
      const rest = (a, b) => { if (!others.length) return []; words(T.off[a], T.off[b + 1]); return match(others); };
      if (!chapters) return found.flatMap(h => { const r = rest(h.from, h.to); return r ? [hit([...new Set([...h.all, ...r])])] : []; }).sort((x, y) => x[0] - y[0]);
      const first = [], last = []; for (let v = 0; v < T.n; v++) { first[chap[v]] ??= v; last[chap[v]] = v; }
      const by = new Map(); for (const h of found) { const k = chap[h.from] + '-' + chap[h.to]; (by.get(k) ?? by.set(k, []).get(k)).push(h); }
      return spare(found, h => chap[h.from], h => chap[h.to]).flatMap(C => {
        const x = chap[C.from], y = chap[C.to], r = rest(first[x], last[y]); if (!r) return [];
        const here = by.get(x + '-' + y), best = here.reduce((m, h) => h.cost < m.cost ? h : m), of = h => hit([...new Set([...h.all, ...r])], h);
        return [[...of(best), here.filter(h => h !== best).map(of)]];
      }).sort((x, y) => x[0] - y[0]);
    }
  }
  root.BibleSearch = { parse, run, GAP };
})(typeof window !== 'undefined' ? window : globalThis);

/* Bible search. BibleSearch.parse(text) -> query; BibleSearch.run(query, T, test) -> the verses of one text; BibleSearch.say(query) -> the query in words.
   What can be written (shown to the reader in index.html, "How to search"):
     πιστεύω θεός        both words, in any form, anywhere in one verse (a + or "and" between them changes nothing)
     "ἐν ἀρχῇ"           exactly these words, next to each other
     πιστεύω ... θεός    in this order, at most GAP words between
     πιστεύω 3 θεός      at most 3 words between, in either order
     πιστεύω ...2 θεός   in this order, at most 2 words between
     πιστεύω 1v θεός     in the same verse, the next or the one before (v or j); 0v: in the same verse. ...1v: in this order
     πιστεύω 0c θεός     in the same chapter (c, l or k); 1c: or in a neighbouring one. Never from book to book
     πιστεύω / ἐλπίζω    one or the other ("or")
     -θεός               verses without it ("not")
     πιστ*               words that begin like this
     (πιστεύω / ἐλπίζω) 2 θεός   brackets keep together what belongs together
   What binds first: numbers and ..., then /, then the space.
     a 1 b / c ... d     (a 1 b) or (c ... d)              a b / c    a, and b or c              a -b / c   a, and neither b nor c
     a 1 (b / c)         a distance to a bracket counts for each alternative in it
     a 1 (b c)           a bracket with a space in it counts as one stretch of text, from its first word found to its last: a stands
                         at most 1 word before or after a stretch with both b and c (not between them); (b 2 c) is a stretch likewise
     a 2 b 3 c           the distance is counted from the word (or bracket) just before: b to c
     a 1 (-b), a 1 -b    nothing can stand near a missing word: the distance is dropped (a, without b). A - straight after / does nothing.
   A bracket not closed ends with the query; one never opened is ignored. Inside quotation marks brackets are not signs
   (nor are they needed for Hebrew in Latin letters: ' and ` do for א and ע there).

   query = { groups, terms: [term], positive }: groups must all hold in the verse; positive = false: nothing to find (no word, or only words to leave out)
   group = { not, any: [chain, ...alternatives] }, chain = { items: [term or { groups } (a bracket)], links: [{ n, ordered, unit }] }, term = { words: [w], exact }
   T = { n (verses), off (first word of every verse, n + 1 long), word (Uint8Array: 0 = a sign without letters),
         part (the book of every verse, as numbers), c (its chapter), vno (the number of every verse, where some are left out) }: the last three may be missing.
         With part, words with a number or ... between them may also stand on both sides of a verse border; verses or chapters between them (1v, 0c) need part and c
   test(term, i) -> Uint8Array over all words of T: 1 where the term's word i stands */
(function (root) {
  const GAP = 5;
  function parse(s) {
    s = s.normalize('NFC').replace(/[“”„‟«»״]/g, '"').replace(/…|\.{2,}/g, ' … ').replace(/[–—−]/g, '-').replace(/[|/]/g, ' / ').replace(/[+&]/g, ' ');
    if ((s.match(/"/g) || []).length % 2) s += '"';                                     // a quotation still open
    const toks = s.match(/-?\s*"[^"]*"|[()]|[^\s"()]+/g) || [], terms = []; let p = 0;
    // the groups up to the closing bracket (or the end)
    function level(inner) {
      const groups = []; let link = null, or = false, not = false;
      const add = atom => {
        const last = groups[groups.length - 1], fresh = () => ({ items: [atom], links: [] });
        // only words to leave out: no distance to them
        const none = x => !!x.groups && x.groups.every(g => g.not);
        if (link && !or && last.any[last.any.length - 1].items.some(none)) link = null;
        if (link && !or && !not && none(atom)) groups.push(...atom.groups);
        else if (or) last.any.push(fresh());
        else if (link && !not) { const c = last.any[last.any.length - 1]; c.items.push(atom); c.links.push(link); }
        else groups.push({ not, any: [fresh()] });
        link = null; or = false; not = false;
      };
      while (p < toks.length) {
        let t = toks[p++].trim();
        if (t === ')') { if (inner) break; continue; }
        if (t === '(') { const g = level(true); if (g.length) add({ groups: g }); continue; }
        if (t === '/' || (groups.length && /^or$/i.test(t))) { or = groups.length > 0; continue; }      // a first "or" is a word (אור)
        if (groups.length && /^and$/i.test(t)) continue;
        if (t === '-' || /^not$/i.test(t)) { not = true; continue; }
        if (t === '…') { if (groups.length) link = { n: GAP, ordered: true }; continue; }
        if (/^\d+$/.test(t)) { if (groups.length) link = { n: +t, ordered: !!link && link.ordered }; continue; }
        const far = groups.length && /^(\d+)([jvlck])$/i.exec(t); if (far) { link = { n: +far[1], ordered: !!link && link.ordered, unit: /[jv]/i.test(far[2]) ? 'v' : 'c' }; continue; }
        if (/^-/.test(t)) { not = true; t = t.slice(1).trim(); }
        const exact = t[0] === '"', words = t.replace(/"/g, ' ').replace(/…/g, ' ').split(/\s+/).map(w => w.replace(/[^\p{L}\p{M}*'`’ʼ᾽$()⁰¹²³⁴-⁹־]/gu, '')).filter(w => /\p{L}/u.test(w));
        if (!words.length) continue;
        const term = { words, exact: exact || t.includes('*') };
        terms.push(term); add(term);
      }
      return tidy(groups);
    }
    const groups = level(false);
    return { groups, terms, positive: groups.length > 0 && !blank(groups) };
  }
  // brackets that change nothing are taken away: (a), (a 1 b) c, a / (b / c), (a b) c, -(-a)
  function tidy(groups) {
    return groups.flatMap(g => {
      const any = g.any.flatMap(c => {
        const items = c.items.map(x => { const o = x.groups && x.groups.length === 1 && !x.groups[0].not && x.groups[0].any; return o && o.length === 1 && o[0].items.length === 1 ? o[0].items[0] : x; });
        const o = items.length === 1 && items[0].groups;
        return o && o.length === 1 && !o[0].not ? o[0].any : [{ items, links: c.links }];
      });
      const b = any.length === 1 && any[0].items.length === 1 && any[0].items[0].groups;
      if (b && !g.not) return b;
      if (b && b.length === 1) return [{ not: !b[0].not, any: b[0].any }];
      return [{ not: g.not, any }];
    });
  }
  // would a verse with none of the words do?
  const blank = groups => groups.every(g => g.not !== g.any.some(c => c.items.length === 1 && !!c.items[0].groups && blank(c.items[0].groups)));

  // units: is something counted in verses or chapters?
  const chainsIn = groups => groups.flatMap(g => g.any), units = groups => chainsIn(groups).some(c => c.links.some(l => l.unit) || c.items.some(x => x.groups && units(x.groups)));
  const byChapter = q => { const deep = gs => chainsIn(gs).some(c => c.links.some(l => l.unit === 'c') || c.items.some(x => x.groups && deep(x.groups))); return deep(q.groups); };
  // -> [[verse, [places of the words found, counted from the verse's beginning]], ...]. A hit over several verses has a third part, the verses with words found
  // after the first: [verse, places, [[verse, places], ...]]. With chapters there is one hit for each chapter, the closest, and a fourth part, the others there.
  function run(q, T, test) {
    const out = []; if (!q.positive) return out;
    const part = T.part || new Uint8Array(T.n), no = v => T.vno ? T.vno[v] : v;
    const verseOf = j => { let l = 0, h = T.off.length; while (l < h) { const m = (l + h) >> 1; if (T.off[m] <= j) l = m + 1; else h = m; } return l - 1; };
    let chap = null; if (units(q.groups)) { chap = new Uint32Array(T.n); for (let v = 1; v < T.n; v++) chap[v] = chap[v - 1] + (part[v] !== part[v - 1] || T.c && T.c[v] !== T.c[v - 1] ? 1 : 0); }
    // are two verses near enough for a link counted in verses or chapters? never from book to book
    const nearBy = (l, x, y) => part[x] === part[y] && Math.abs(l.unit === 'v' ? no(x) - no(y) : chap[x] - chap[y]) <= l.n;
    const marks = new Map(q.terms.map(t => [t, t.words.map((_, i) => test(t, i))])), at = [];      // at: places of the real words of a verse, or of several
    const words = (a, b) => { at.length = 0; for (let j = a; j < b; j++) if (T.word[j]) at.push(j); };
    const spans = t => {                                                                // a term's places: [{ lo, hi, all: [index in at, ...] }, ...]
      const m = marks.get(t), r = [];
      for (let i = 0; i + m.length <= at.length; i++) { let k = 0; while (k < m.length && m[k][at[i + k]]) k++; if (k === m.length) r.push({ lo: i, hi: i + k - 1, all: m.map((_, j) => i + j) }); }
      return r;
    };
    // does it hold in this verse? -> the words found (a Set, empty if only a missing word was asked for), or null
    const both = (a, b) => { for (const i of b) a.add(i); return a; };
    const holds = groups => { const r = new Set(); for (const g of groups) { const f = either(g.any); if (!f !== g.not) return null; if (f && !g.not) both(r, f); } return r; };
    const either = any => { let r = null; for (const c of any) { const f = chain(c); if (f) r = r ? both(r, f) : f; } return r; };
    const chain = c => {
      if (c.items.length === 1 && c.items[0].groups) return holds(c.items[0].groups);
      const ps = places(c, false); return ps.length ? ps.reduce((r, p) => both(r, p.all), new Set()) : null;
    };
    // the stretches of the verse where a chain or a bracket stands. Those with the same ends are one, with the words of all of them
    const stretches = () => { const m = new Map(); return { m, put(k, x, a, b) { const o = m.get(k); if (o) both(both(o.all, a), b); else m.set(k, { ...x, all: both(new Set(a), b) }); } }; };
    const item = x => x.groups ? stretch(x.groups) : spans(x);
    const places = (c, ends) => {                                                       // ends: the whole chain's ends matter, not only its last item
      let now = item(c.items[0]).map(s => ({ ...s, l: s.lo, h: s.hi }));                // l, h: the item reached; lo, hi: the chain so far
      for (let i = 1; i < c.items.length && now.length; i++) {
        const { n, ordered, unit } = c.links[i - 1], next = item(c.items[i]), { m, put } = stretches();
        for (const a of now) for (const s of next) {
          const after = s.lo - a.h - 1, before = a.l - s.hi - 1;
          if (unit ? !((after >= 0 || (!ordered && before >= 0)) && nearBy(c.links[i - 1], verseOf(at[a.l]), verseOf(at[s.lo]))) : !((after >= 0 && after <= n) || (!ordered && before >= 0 && before <= n))) continue;
          const lo = Math.min(a.lo, s.lo), hi = Math.max(a.hi, s.hi);
          put(ends ? `${s.lo} ${s.hi} ${lo} ${hi}` : `${s.lo} ${s.hi}`, { l: s.lo, h: s.hi, lo, hi }, a.all, s.all);
        }
        now = [...m.values()];
      }
      return now;
    };
    const stretch = groups => {
      if (groups.some(g => g.not && either(g.any))) return [];
      let now = null;
      for (const g of groups) if (!g.not) {
        const next = g.any.flatMap(c => places(c, true)); if (!now) { now = next; continue; }
        const { m, put } = stretches();
        for (const a of now) for (const s of next) { const lo = Math.min(a.lo, s.lo), hi = Math.max(a.hi, s.hi); put(`${lo} ${hi}`, { lo, hi }, a.all, s.all); }
        now = [...m.values()];
      }
      return now || [];
    };
    // what every verse found must have: lists of marks, one mark of each list. The first word of a term is enough to decide quickly
    const need = x => x.groups ? x.groups.filter(g => !g.not).flatMap(g => needAny(g.any)) : [[marks.get(x)[0]]];
    const needAny = any => {
      const a = any.map(c => c.items.flatMap(need)); if (a.some(x => !x.length)) return [];
      // (a and b) or (c and d): a or c, and b or d
      return Array.from({ length: Math.max(...a.map(x => x.length)) }, (_, i) => [...new Set(a.flatMap(x => x[i % x.length]))]);
    };
    const may = (list, a, b) => list.every(ms => { for (let j = a; j < b; j++) for (const m of ms) if (m[j]) return true; return false; });
    const sorted = set => [...set].map(i => at[i]).sort((x, y) => x - y), linkedIn = g => !g.not && g.any.some(c => c.links.length);
    const wide = q.groups.find(g => !g.not && g.any.some(c => c.links.some(l => l.unit))); if (wide) return apart();
    const quick = need(q);
    for (let v = 0; v < T.n; v++) {
      const a = T.off[v], b = T.off[v + 1];
      if (!may(quick, a, b)) continue;
      words(a, b);
      const hit = holds(q.groups); if (!hit) continue;
      if (!hit.size) for (const t of q.terms) for (const s of spans(t)) both(hit, s.all);      // found through a double "not"
      out.push([v, sorted(hit).map(j => j - a)]);
    }
    // the same over a verse border, within one book. A bracket with a space in it has no length: it stays within its verse
    const linked = T.part && q.groups.find(linkedIn); if (!linked) return out;
    const long = x => !x.groups ? x.words.length : x.groups.length > 1 || x.groups[0].not ? Infinity : Math.max(...x.groups[0].any.map(far)), far = c => c.links.reduce((s, l) => s + l.n, 0) + c.items.reduce((s, x) => s + long(x), 0);
    const over = linked.any.filter(c => c.links.length && far(c) < Infinity); if (!over.length) return out;
    const inside = new Set(out.map(h => h[0])), near = needAny(over), others = q.groups.filter(g => g !== linked), reach = Math.max(...over.map(far));
    for (let v = 0; v + 1 < T.n; v++) {
      if (inside.has(v) || part[v + 1] !== part[v]) continue;
      const a = T.off[v], b = T.off[v + 1]; let end = v + 1; while (end < T.n && part[end] === part[v] && T.off[end] < b + reach) end++;
      const from = Math.max(a, b - reach), to = Math.min(T.off[end], b + reach); if (!may(near, from, to)) continue;
      words(from, to); let best = null;
      for (const c of over) for (const p of places(c, true)) if (at[p.lo] < b && at[p.hi] >= b && (!best || at[p.hi] < best.last)) best = { last: at[p.hi], all: sorted(p.all) };
      if (!best) continue; const w = verseOf(best.last);
      let own = false; for (let x = v; x <= w; x++) own ||= inside.has(x); if (own) continue;
      words(a, T.off[w + 1]); const rest = others.length ? holds(others) : new Set(); if (!rest) continue;
      const all = [...new Set([...best.all, ...sorted(rest)])].sort((x, y) => x - y), of = x => all.filter(j => j >= T.off[x] && j < T.off[x + 1]).map(j => j - T.off[x]);
      out.push([v, of(v), Array.from({ length: w - v }, (_, i) => [v + 1 + i, of(v + 1 + i)])]);
    }
    return out.sort((x, y) => x[0] - y[0]);

    // Words with verses or chapters between them (as in the Bible reader). Every place of the first word and of the last is joined to the nearest places of the
    // others; of two hits, one of which lies wholly inside the other, only the inner one counts.
    function apart() {
      const chapters = wide.any.some(c => c.links.some(l => l.unit === 'c')), rank = new Uint32Array(T.word.length + 1); for (let j = 0; j < T.word.length; j++) rank[j + 1] = rank[j] + (T.word[j] ? 1 : 0);
      const known = new Map(), placesOf = x => {                                        // all places of a word or bracket in the text
        if (known.has(x)) return known.get(x); const r = [], ms = need(x);
        for (let v = 0; v < T.n; v++) { const a = T.off[v], b = T.off[v + 1]; if (!may(ms, a, b)) continue; words(a, b); for (const s of item(x)) r.push({ v, a: at[s.lo], z: at[s.hi], all: sorted(s.all) }); }
        r.sort((x, y) => x.a - y.a); known.set(x, r); return r;
      };
      // chains from the first item to the last; back: the other way round
      const chains = (c, back) => {
        const its = c.items.map(placesOf), ls = [...c.links]; if (back) { its.reverse(); ls.reverse(); } let now = its[0].map(o => ({ o, cost: 0, was: null }));
        for (let i = 1; i < its.length; i++) {
          const l = ls[i - 1], next = [], key = o => l.unit === 'v' ? no(o.v) : l.unit === 'c' ? chap[o.v] : rank[o.a], reach = l.n + (l.unit ? 0 : 40); let mid = 0;
          for (const o of its[i]) {
            while (mid < now.length && now[mid].o.a <= o.a) mid++; let best = null, least = Infinity;
            // outwards from this place, until it is too far or nothing nearer can come
            for (const [k0, d] of [[mid - 1, -1], [mid, 1]]) for (let k = k0; k >= 0 && k < now.length && Math.abs(key(now[k].o) - key(o)) <= reach; k += d) {
              const p = now[k].o, far = Math.abs(chap[p.v] - chap[o.v]) * 1e9 + (p.v !== o.v ? 1e5 : 0); if (far + Math.abs(rank[p.a] - rank[o.a]) - 40 > least) break;
              const after = p.z < o.a, before = o.z < p.a; if (!after && !before || l.ordered && (back ? after : before) || part[p.v] !== part[o.v]) continue;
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
        const M = new Map(); for (const h of list) { const k = a(h) + '-' + b(h), m = M.get(k); if (!m) M.set(k, { ...h, all: new Set(h.all) }); else { h.all.forEach(j => m.all.add(j)); m.cost = Math.min(m.cost, h.cost); } }
        const l = [...M.values()].sort((x, y) => a(x) - a(y) || b(y) - b(x)), keep = []; if (all) return l; let end = Infinity; for (let i = l.length; i--;) if (b(l[i]) < end) { keep.push(l[i]); end = b(l[i]); }
        return keep.reverse();
      };
      const found = spare(wide.any.flatMap(c => [...chains(c, false), ...chains(c, true)]), h => h.from, h => h.to, chapters), others = q.groups.filter(g => g !== wide);
      const hit = (all, h) => {
        const V = new Map(); for (const j of [...all].sort((x, y) => x - y)) { const v = verseOf(j); if (v >= h.from && v <= h.to) { if (!V.has(v)) V.set(v, []); V.get(v).push(j - T.off[v]); } }
        const [f, ...more] = V; return [f[0], f[1], more];
      };
      const rest = (a, b) => { if (!others.length) return []; words(T.off[a], T.off[b + 1]); const r = holds(others); return r && sorted(r); };
      if (!chapters) return found.flatMap(h => { const r = rest(h.from, h.to); return r ? [hit(new Set([...h.all, ...r]), h)] : []; }).sort((x, y) => x[0] - y[0]);
      const first = [], last = []; for (let v = 0; v < T.n; v++) { first[chap[v]] ??= v; last[chap[v]] = v; }
      const by = new Map(); for (const h of found) { const k = chap[h.from] + '-' + chap[h.to]; if (!by.has(k)) by.set(k, []); by.get(k).push(h); }
      return spare(found, h => chap[h.from], h => chap[h.to]).flatMap(C => {
        const x = chap[C.from], y = chap[C.to], r = rest(first[x], last[y]); if (!r) return [];
        const here = by.get(x + '-' + y), best = here.reduce((m, h) => h.cost < m.cost ? h : m), of = h => hit(new Set([...h.all, ...r]), h);
        return [[...of(best), here.filter(h => h !== best).map(of)]];
      }).sort((x, y) => x[0] - y[0]);
    }
  }

  // the query as an English sentence; fmt.term(t) -> the words for one term (may be HTML)
  function say(q, fmt) {
    const term = fmt && fmt.term || (t => t.exact ? `"${t.words.join(' ')}"` : t.words.join(' '));
    const words = n => `${n} ${n === 1 ? 'word' : 'words'}`;
    const link = ({ n, ordered, unit }) => unit ? (w => ordered ? `followed in the same ${w}${n ? ` or the next ${n > 1 ? n + ' ' + w + 's' : 'one'}` : ''} by` : n ? `within ${n} ${w}${n > 1 ? 's' : ''} of` : `in the same ${w} as`)(unit === 'v' ? 'verse' : 'chapter') : ordered ? (n ? `followed within ${words(n)} by` : 'directly followed by') : n ? `at most ${words(n)} from` : 'next to';
    const single = c => c.items.length === 1 && !c.items[0].groups, list = (a, w) => a.length < 3 ? a.join(` ${w} `) : `${a.slice(0, -1).join(', ')} ${w} ${a[a.length - 1]}`;
    // one side of a distance
    const side = x => {
      if (!x.groups) return term(x);
      if (x.groups.length > 1) return `a stretch with ${all(x.groups)}`;
      const { any } = x.groups[0]; return any.every(single) ? `either ${any.map(alone).join(' or ')}` : `(${any.map(alone).join(', or ')})`;
    };
    const alone = c => c.items.length === 1 && c.items[0].groups ? all(c.items[0].groups) : c.items.map((x, i) => (i ? ` ${link(c.links[i - 1])} ` : '') + side(x)).join('');
    // a bracket with a space in it, inside something else
    const part = g => g.any.length === 1 ? alone(g.any[0]) : g.any.every(single) ? `either ${g.any.map(alone).join(' or ')}` : `(${g.any.map(alone).join(', or ')})`;
    const all = groups => {
      const yes = groups.filter(g => !g.not).map(part), no = groups.filter(g => g.not).map(part);
      return (yes.length ? (yes.length === 2 ? 'both ' : yes.length > 2 ? 'all of ' : '') + list(yes, 'and') : 'a verse') + (no.length ? ` without ${list(no, 'or')}` : '');
    };
    const many = q.groups.length > 1, whole = g => {
      if (g.any.length === 1 || g.any.every(single)) {
        const b = g.not && g.any.length === 1 && g.any[0].items.length === 1 && g.any[0].items[0].groups;
        return (g.not ? 'without ' : '') + g.any.map(alone).join(' or ') + (b && b.filter(x => !x.not).length > 1 ? ' together' : '');
      }
      return g.not ? `with neither ${g.any.map(alone).join(', nor ')}` : (many ? 'either ' : '') + g.any.map(alone).join(', or ');
    };
    const wide = groups => groups.length > 1 || groups.some(g => g.any.some(c => c.items.some(x => x.groups && wide(x.groups))));
    const s = [...q.groups].sort((x, y) => x.not - y.not).map((g, i) => (i && !g.not ? 'and ' : '') + whole(g)).join(', ');
    return s && s[0].toUpperCase() + s.slice(1) + (!wide(q.groups) ? '' : units(q.groups) ? ', in one passage' : ', in one verse') + '.';
  }
  root.BibleSearch = { parse, run, say, units: q => units(q.groups), byChapter, GAP };
})(typeof window !== 'undefined' ? window : globalThis);

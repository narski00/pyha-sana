'use strict';
/* node mockup/test_search_tags.js [WLC|SBL] [part/of]: the search in Hebrew and Greek against the tags of the text itself (app/data). Every word of the dictionary that the text has is searched as it is
   written there, pointed and bare; every form of the text as it stands there. A search must find every place of the word, and only places of a word that is written so. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), data = f => JSON.parse(read('../app/data/' + f + '.json')), t = process.argv[2] ?? 'WLC', [part, of] = (process.argv[3] ?? '0/1').split('/').map(Number), l = t === 'WLC' ? 'hbo' : 'grc';
const D_ = {}, books = fs.readdirSync(path.join(__dirname, '../app/data', t)).map(f => f.slice(0, -5)); for (const b of books) D_[b] = data(t + '/' + b); const lex = l === 'hbo' ? data('lexH') : { ...data('lexX').words, ...data('lexG') };
const box = vm.createContext({ TEXTS: { [t]: { l } }, esc: s => s, has: (_, b) => b in D_, load: async p => { const [, b] = p.split('/'); return b ? D_[b] : lex; } });
box.window = box; vm.runInContext(['ref.js', 'bible-search.js', 'hebrew-latin.js', 'search.js'].map(read).join('\n') + '\n;globalThis.S = { index, search, dictWords, kin, fold, spelled, joinNames, fromLatin };', box); const S = box.S;
(async () => {
  let bad = 0; const fail = (...x) => { if (++bad <= 40) console.log('FAILED', ...x); };
  const D = await S.index(t), verses = new Map(), forms = new Map(), name = r => r[0].slice(0, 3).join('.');
  for (const b of books) for (const c in D_[b]) for (const [v, , ws] of D_[b][c]) for (const w of ws) if (w[1]) { const at = [b, c, v].join('.'); (verses.get(w[1]) ?? verses.set(w[1], new Set()).get(w[1])).add(at); const s = S.spelled(w[0]); if (!forms.has(s)) forms.set(s, [w[1], w[0]]); }
  const head = new Map(); for (const [k, h] of D.heads) (head.get(k) ?? head.set(k, []).get(k)).push(h);
  // the numbers a typed word may lead to: headwords written so, the same with a preposition before it, and the commonest word with such a form
  const bareOf = x => x.normalize('NFD').replace(/ʼ|\p{M}|[^\p{L}]/gu, '').toLowerCase().replace(/ς/g, 'σ').replace(/[ךםןףץ]/g, c => String.fromCharCode(c.charCodeAt(0) + 1)), pointed = x => /\p{M}/u.test(x.normalize('NFD'));
  const written = {}, forms_ = {}; for (const [k, e] of Object.entries(lex)) if (verses.has(k)) for (const h of e[0].replace(/\[.*?\]/g, '').split(/[,=]/).flatMap(h => [h.replace(/\(.*?\)/g, ''), h.replace(/[()]/g, '')])) if (bareOf(h)) { (written[k] ??= new Set()).add(bareOf(h)); for (const s of [bareOf(h), S.spelled(h)]) (forms_[s] ??= { heads: new Set(), n: {} }).heads.add(k); }
  for (const d of Object.values(D_)) for (const c in d) for (const v of d[c]) for (const w of v[2]) if (w[1]) for (const s of new Set([bareOf(w[0]), S.spelled(w[0])])) { const o = (forms_[s] ??= { heads: new Set(), n: {} }).n; o[w[1]] = (o[w[1]] ?? 0) + 1; }
  const plene = new Map(); if (l === 'hbo') for (const [s, o] of Object.entries(forms_)) if (!pointed(s)) { const p = s.replace(/[וי]/g, ''), m = plene.get(p) ?? plene.set(p, {}).get(p); for (const [k, n] of Object.entries(o.n)) m[k] = (m[k] ?? 0) + n; }
  const all_ = new Map(); for (const d of Object.values(D_)) for (const c in d) for (const v of d[c]) for (const w of v[2]) if (w[1]) all_.set(w[1], (all_.get(w[1]) ?? 0) + 1);
  const thin = x => x.replace(/[וי]/g, ''), allowed = typed => { const o = forms_[pointed(typed) ? S.spelled(typed) : bareOf(typed)] ?? { heads: [], n: {} }, r = new Set(o.heads), most = Math.max(0, ...Object.values(o.n)); for (const [k, n] of Object.entries(o.n)) if (n === most) r.add(k);      // equally common: all of them
    // a name in -ia is found under its shorter and its longer form
    const y = bareOf(typed), other = /..יהו?$/.test(y) && (y.endsWith('ו') ? y.slice(0, -1) : y + 'ו'); if (other) for (const k of forms_[other]?.heads ?? []) if (/י[\u05bc]*\u05b8[\u05bc]*ה(ו\u05bc)?$/.test(lex[k][0].normalize('NFD').replace(/[\u0591-\u05af]/g, ''))) r.add(k);
    // a word with forms of the same letters but for ו and י, if it is commoner than those written so (רועה: רֹעֶה). Whether the vowels allow it is not asked here: the known answers see to that
    if (l === 'hbo' && y.length > 3) { const own = Math.max(0, ...[...r].map(k => o.n[k] ?? 0)); for (const [k, n] of Object.entries(plene.get(thin(y)) ?? {})) if (n > own) r.add(k);
      const often = k => all_.get(k) ?? 0, most = Math.max(0, ...[...r].filter(k => written[k]?.has(y)).map(often)); if (most) for (const k in written) if (often(k) > most && [...written[k]].some(x => x.length < y.length && thin(x) === thin(y))) r.add(k); }      // and a commoner dictionary word with fewer letters (עולה: עֹלָה)
    if (l === 'hbo') for (const k of [...r]) for (const x of Object.keys(written)) if (x.slice(0, 5) === k.slice(0, 5)) for (const m of written[k] ?? []) for (const c of written[x]) if (thin(c) === thin(m) || /^[במכל]/.test(c) && thin(c.slice(1)) === thin(m)) r.add(x); return r; };
  // a name of two words is found also where the same words stand side by side and are tagged each by itself (מָגוֹר מִסָּבִיב, "terror on every side")
  const beside = (ws, i, typed) => { const p = typed.split(/[ ־]+/).map(bareOf).filter(Boolean); return p.length > 1 && p.some((_, j) => i >= j && p.every((x, n) => ws[i - j + n] && bareOf(ws[i - j + n][0]) === x)); };
  // known answers, counted in the tags or in the printed concordances' way: verses
  const known = { WLC: { 'כי אם': 324, 'כי על כן': 84, 'אַל': 573, 'אֶל': 4207, 'ירושלים': 625, 'ירושלם': 625, 'שוער': 38, 'מיטה': 29, 'שולחן': 62, 'חודש': 225, 'ישעיה': 39, 'צדקיה': 62, 'רועה': 148, 'רוֹעֶה': 148, 'רופא': 62, 'בוחן': 29, 'פקיד': 13, 'ספיר': 11, 'נְקֵבָה': 22, 'נקבה': 22, 'בית לחם': 39, 'באר שבע': 33, 'ki im': 282, 'beer sheva': 33, 'bet-lechem': 39, yerushalayim: 625, mitzvah: 177, ruah: 359, torah: 214, shalom: 209, dabar: 1290 }, SBL: { 'ἐγώ': 1893, theos: 1148, qeos: 1148, agape: 106, logos: 318, psyche: 92, 'εἷς': 287 } };
  for (const [w, n] of Object.entries(known[t] ?? {})) { const r = await S.search(t, /[a-z]/.test(w) ? await S.fromLatin(t, w) : w); if (r.length !== n) fail('known answer', w, r.length, 'instead of', n); }
  let words = 0, wide = 0; const keys = [...verses.keys()].filter((_, i) => i % of === part);
  for (const k of keys) {
    if (!head.has(k)) { fail(k, 'has no headword'); continue; }
    for (const h of head.get(k)) for (const typed of new Set([h, S.fold(h, l)])) {
      words++; const hits = await S.search(t, typed), got = new Set(hits.map(name)), miss = [...verses.get(k)].filter(v => !got.has(v)); if (miss.length) { fail(typed, k, miss.length, 'of', verses.get(k).size, 'places missing', miss[0]); continue; }
      // what may be found, worked out here from the tags, never by asking the search what it chose (that hid כי אם and אַל, 27 Dec 2026)
      const may = allowed(typed); let more = 0, first; for (const [r, at] of hits) { const ws = D_[r[0]][r[1]][r[4]][2]; for (const i of at) if (!may.has(ws[i][1]) && !beside(ws, i, typed)) { more++; first ??= r.slice(0, 3).join('.') + ' ' + ws[i][0]; } } if (more) fail(typed, k, more, 'words too many', first);
      if (got.size > verses.get(k).size) wide++;
    }
  }
  // a form of the text leads to its own word
  let n = 0, other = 0; for (const [s, [k, w]] of [...forms].filter((_, i) => i % of === part)) { n++; if (!S.dictWords(D, w).has(k) && ![...S.dictWords(D, w)].some(x => D.raw.get(s)?.has(x))) { const K = D.raw.get(s); if (D.heads.some(x => x[3] === s) || (K.get(k) ?? 0) < .03 * [...K.values()].reduce((a, x) => a + x, 0)) other++; else fail('form', w, k); } }
  console.log(`${t}: ${keys.length} words of the text, ${words} searches (${wide} found words written alike too), ${n} forms (${other} are spelled like a dictionary word, which is what is searched)`); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exitCode = bad ? 1 : 0;
})();

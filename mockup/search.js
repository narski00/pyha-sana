'use strict';
/* Search in any text: which words of the text a typed word means. The signs ("..." ... / - *) come from Hermeneus: bible-search.js.
   Greek and Hebrew: any form through the lexicon number of every word. Finnish: rules, with the text itself as the dictionary. Other
   languages: light rules that cut endings; good enough for a mock-up. In the app the forms should come from real morphology (Finnish: Voikko or ready-made lemmas). */
const fold = (s, l) => { s = s.toLowerCase(); return l === 'hbo' ? s.normalize('NFD').replace(/[^\u05d0-\u05ea]/g, '') : l === 'grc' ? s.normalize('NFD').replace(/[\p{M}ʼ]/gu, '').replace(/ς/g, 'σ').replace(/[^\p{L}]/gu, '') : s.normalize('NFC').replace(/’/g, "'"); };
const { STEM, finnish, irregular, alike } = (() => {
/* Finnish. An ending tells what kind of stem stands before it, a stem which dictionary stems it can come from (hengen: henge-, henke-).
   Every form of the text votes for all its possible stems, and each form then goes to the stem with the most votes, so the text itself is
   the dictionary. A stem is the strong vowel stem: henke- (henki), kuninkaa- (kuningas), ihmise- (ihminen), usko- (both usko and uskoa). */
const FI_IRR = Object.entries({                                                             // $: the word ends here, but for -kin, -ko ...
  mies: 'mie(s|he|hi)', sydän: 'sydä(n|m)', lapsi: 'laps(i|e)|las(ta|te)', poika: 'poi(ka|ki)(?!nen)|poj[ai]', veli: 'velje|velji|veli$', elämä: 'eläm(ä|i(?!n))', kuolema: 'kuolem(a|i(?!n))', voima: 'voim(a|i)(?!kk|lli)', saatana: 'saatana',
  tehdä: 'teh(kää|köö|dä|ty|tä|ne|ny|den|dessä)|(teke|teki(?!n$))(?!j)|te(en|et|emme|ette|e)$|te(in|it|imme|itte)$', nähdä: 'näh(kää|köö|dä|ty|tä|ne|ny|den|dessä)|(näke|näki)(?!j)|nä(en|et|emme|ette|e|it|imme|itte)$',
  lihava: 'lihav', vetä: 'vet(i|in|it|ivät)$', yksi: 'yksi$|yhtä$|yh[dt]e(n|nä|en|stä|llä|ltä|lle|ksi)$', kaksi: 'kaksi$|kahta$|kah[dt]e(n|na|en|ssa|sta|lla|lta|lle|ksi)$', tuhat: 'tuha(t|nt|nn|ns)',
  herätä: 'herä(j|ä|si|nn|tk|tess|ten)|herätä$', kunnioittaa: 'kunnioi(ta$|tt)', päällä: 'pää(llä|lle|ltä)(n|ni|si|nsä|mme|nne|än|en)?$', että: 'että$|ettei', pelastus: 'pelastu(s|ks)', ilmestys: 'ilmesty(s|ks)', 'tuli (fire)': 'tul(ta|essa|ella|eksi|esta|ena|een|elle|elta|ensa|ien|ia|issa|illa)(nsa|mme|nne|ni|si|an)?$',
  iloitse: 'iloi(ta$|ts|tk|nn)', tie: 'tietä$', vastaan: 'vastaan$', syö: 'söi(n|t|mme|tte|vät)?$', juo: 'joi(n|t|mme|tte|vat)?$', tuo: 'toi(n|t|mme|tte|vat)?$', luo: 'loi(n|t|mme|tte|vat)?$', lyö: 'löi(n|t|mme|tte|vät)?$', vie: 'vei(n|t|mme|tte|vät)?$', käy: 'kävi', saa: 'sai(n|t|mme|tte|vat)?$', jää: 'jäi(n|t|mme|tte|vät)?$', alas: 'alas$',
  hän: 'hän$|häne|hänt', minä: 'minä$|minu', sinä: 'sinä$|sinu', me: 'me$|mei(d|t|l|s|h)', te: 'te(?!ko$)$|tei(dä|tä$|tt|l|s|h)', se: '(se(?!kaan$)|sen|sitä|siitä|siinä|siihen|sille|siltä|sillä|siksi)$',
  tämä: 'tä(mä|män|tä|ssä|stä|hän|llä|ltä|lle|ksi|nä)$|nä(mä|iden|itä|issä|istä|ihin|illä|iltä|ille|iksi|inä)$', joka: 'jo(ka|kin|ku|nka|ta|ssa|sta|hon|lla|lta|lle|ksi|na|tka|iden|ita|issa|ista|ihin|illa|ilta|ille|iksi|ina)$', mikä: 'mi(kä|nkä|tä|ssä|stä|hin|ksi|llä|ltä|lle|tkä)(än)?$',
}).map(([k, r]) => [k, RegExp('^(' + r.replace(/\$/g, '(kin|kaan|kään|ko|kö|han|hän|pa|pä)?$') + ')')]);
const irregular = w => { if (/^(mi|syd|te|ti|tä|nä|la|al|sai|jäi|po|ve|tu|toi|el|kuo|voi|saat|her|lih|yks|yh|ka[kh]|tuh|kun|pää|hän|si|se|me|jo|ett|pel|ilm|ilo|vas|vei|söi|loi|löi|käv)/.test(w)) for (const [k, r] of FI_IRR) if (r.test(w)) return k; };
// forms of one stem fall in one group, by their first letters (apu, avun; käsi, käden): only the group of a searched word has to be worked out
const alike = w => { const n = /^[^aeiouyäö]/.test(w) ? 2 : 1, c = w[n] || ''; return w.slice(0, n) + (/[ds]/.test(c) ? 't' : c === 'v' ? 'p' : /[jkaeiouyäö]/.test(c) ? 'i' : c); };
const VOW = /[aeiouyäö]$/, back = s => s.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/y/g, 'u');
const FI_END = {}; {                                                                       // endings as a tree read from the end of the word
  const add = (s, types) => { for (const c of ['', 'kin', 'kaan', 'ko', 'han', 'pa']) { let o = FI_END; for (const x of [...s + c].reverse()) o = o[x] ??= {}; o.T = [...new Set([...o.T || [], ...types])]; } };
  const each = (list, f) => list.split(' ').forEach(f), poss = (s, t) => each('ni si nsa mme nne', p => add(s + p, t));
  // an ending with * takes possessive suffixes (-ssani, -ssaan)
  const put = (list, t, pre = '') => each(list, e => { const s = pre + e.replace('*', ''); add(s.replace('_', ''), t); if (e.endsWith('*')) { const q = s.replace(/ksi$/, 'kse').replace('_', ''); poss(q, t); add(q + q.slice(-1) + 'n', t); } });
  const WEAK = 'n t ssa* sta* lla* lta* lle* ksi* tta*', PLUR = 'ssa* sta* lla* lta* lle* ksi* tta* na* ne* hin';
  put(WEAK, 'w'); put('a* na* seen han hon hun hin hen', 's'); poss('', 's'); poss('see', 's'); put('_', 'n'); put('ta* ten', 'c'); poss('te', 'c');
  each('a e i o u', v => { add(v + 'n', ['I']); poss(v, 'I'); });
  put('issa* ista* illa* ilta* ille* iksi* itta* in', 'P'); put('ia* ja* ien jen ina* ine* ihin iin isiin ita* iden itten in', 'p'); each('ie je ihi ii isii ide itte i ine', s => poss(s, 'p'));
  put('n t mme tte _', 'v'); put('a* akse* da* vat en essa* kaa kaatte koon koot isi isin isit isimme isitte isivat', 'V'); poss('akse', 'V'); add('', ['D']);
  put('i ivat', 'T'); put('in it imme itte', 't');
  put('la* ra* na* ta* len ren nen ten lessa* ressa* nessa* tessa* kaa kaatte koon koot taan laan raan naan tiin isi isin isit isimme isitte isivat', 'k');
  put('ta* ten tessa* tkaa tkaatte tkoon tkoot ttiin taan si sin sit simme sitte sivat', 'a'); put('ttiin ttaisiin ttako ttakoon ttaessa* taan ta', 'e');
  // participles and verbal nouns are declined like nouns: [singular, plural, bare form]
  const decl = (a, b, bare, t) => { put(bare, t); put(WEAK + ' na* seen', t, a); poss(a, t); put(a.at(-1) === 'e' ? 'n' : 'a* ' + a.at(-1) + 'n', t, a); put(PLUR, t, b); put('a* en ta* den tten n', t, b); };
  decl('va', 'vi', 'va', 'V'); decl('ma', 'mi', 'ma', 'V'); decl('mise', 'misi', 'minen mista misten', 'V'); decl('nee', 'nei', 'nut', 'Vk'); decl('nnee', 'nnei', 'nnut', 'a');
  for (const c of 'lrs') decl(c + 'ee', c + 'ei', c + 'ut', 'k');
  for (const [x, t] of [['t', 'ae'], ['', 'k']]) { decl(x + 'tu', x + 'tui', x + 'tu', t); decl(x + 'tava', x + 'tavi', x + 'tava', t); } put('tu tua tun tut tuja tuun ' + WEAK.replace(/\w+/g, 'tu$&').replace(/\*/g, ''), 'ae');
}
const GRADE = { d: 't', nn: 'nt', mm: 'mp', ng: 'nk', ll: 'lt', rr: 'rt', k: 'kk', p: 'pp', t: 'tt', v: 'p', lj: 'lk', rj: 'rk', hj: 'hk' };
// what the weak grade can come from: henge- henke-, joe- joke-, aja- aika-
function strong(x) {
  const v = x.slice(-1), y = x.slice(0, -1), a = y.slice(-1), b = y.slice(-2), r = [x]; if (!VOW.test(v)) return r;
  if (GRADE[b]) r.push(y.slice(0, -2) + GRADE[b] + v); else if (GRADE[a]) r.push(y.slice(0, -1) + GRADE[a] + v);
  if (VOW.test(a) && a !== v || /[lrh]$/.test(y)) r.push(y + 'k' + v); else if (a === 'j') r.push(y.slice(0, -1) + 'ik' + v);
  return r;
}
// the lexicon of one text: vote(form) for every form first, then stem(form)
function finnish() {
  const nouns = new Map(), verbs = new Map(); let r, r0, A;                                       // r: the possible stems of this form; A: a or ä
  const to = M => x => { if (x.length < (M === verbs ? 4 : 3) && !(M === verbs ? /^(saa|jää|voi|juo|tuo|luo|syö|lyö|vie|myy|suo|käy|soi|elä|aja|ano|asu)$/ : /^[aeiouyäö]+$/).test(x)) return; let e = M.get(x); if (!e) M.set(x, e = { x, n: 0, v: M === verbs }); if (!r.includes(e)) r.push(e); }, N = to(nouns), V = to(verbs), cut = (x, n) => x.slice(0, -n);
  const nom = (x, n) => {                                                                          // dictionary form of a noun
    const v = x.slice(-1), y = cut(x, 1), u = y.slice(-1);
    if (x.endsWith('nen')) N(cut(x, 3) + 'se');
    else if (v === 's') { N(y + 'kse'); if (/[aäiey]/.test(u)) for (const s of strong(y)) N(s + u); if (/[uy]/.test(u)) N(y + 'te'); }
    else if (v === 'n') { if (u === 'i') { N(y + 'me'); N(y + 'mp' + A); } if (/t[oö]n$/.test(x)) N(cut(x, 2) + 't' + u + 'm' + A); N(x + 'e'); N(x + 'i'); }
    else if (v === 't') { N(y + 'e'); N(x + 'i'); } else if (!VOW.test(v)) { if (VOW.test(u) && !(n && /[kp]/.test(v))) { N(x + 'i'); N(x + 'e'); } }
    else { N(x); if (v === 'i') { N(y + 'e'); if (u === 's') N(cut(x, 2) + 'te'); if (x.endsWith('mpi')) N(y + A); } if (v === 'e') for (const s of strong(x)) N(s + 'e'); }
  };
  const many = (y, weak, f, past) => {                                                        // before the i of the plural or the past
    const u = y.slice(-1), g = weak ? s => strong(s).forEach(f) : f, z = cut(y, 1);
    if (u === 'o' || u === 'ö') { g(y); g(z + (u === 'o' ? 'a' : 'ä')); }
    else if (u === 'e') { if (past) return; g(z + 'i'); f(y + 'e'); f(y + A); }
    else if (u === 'a' || u === 'ä') { if (past) return; f(y + u); f(y); }
    else if (VOW.test(u)) { g(y); if (u === 'i') f(y + 'i'); }
    else { g(y + A); g(y + 'e'); if (past) g(y + 'i'); if (u === 's') { if (past) f(z + 't' + A); else f((z.endsWith('k') ? cut(z, 1) : z) + 'te'); } }
  };
  const stems = w => {
    r = []; r0 = 0; const W = back(w); A = /[aou]/.test(w) ? 'a' : 'ä';
    for (let n = 0, o = FI_END; n <= W.length - 2; n++) {
      const c = W[W.length - n]; if (n && !(o = o[c])) break; if (!o.T) continue;             // c: first letter of the ending
      if (n === 1) r0 = r.length;
      const x = w.slice(0, w.length - n), u = x.slice(-1), vow = VOW.test(u);
      for (const t of o.T) if (t === 'n') nom(x, n); else if (t === 'P' || t === 'p') { if (c !== 'j' || /[oöuye]$/.test(x)) many(x, t === 'P', N); if (t === 'p' && !vow && /^ie/.test(W.slice(-n))) N(x + 'i'); } else if (t === 'T' || t === 't') many(x, t === 't', V, true);
        else if (vow) switch (t) {
          case 'w': strong(x).forEach(N); break;
          case 's': case 'c': N(x); break;
          case 'I': if (back(u) === c) N(x); break;
          case 'v': strong(x).forEach(V); break;
          case 'V': V(x); break;
          case 'D': if (u === x.slice(-2, -1)) V(cut(x, 1)); break;
          case 'a': if (x.length > 3 || /[aeiouyäö].+[aeiouyäö]/.test(x)) { for (const s of strong(x)) { V(s + A); if (u === 'e') V(s + 'ne'); } if (u === 'i') V(x + 'tse'); } break;
          case 'e': strong(u === 'e' ? cut(x, 1) + A : x).forEach(V); if (u === 'e') strong(x).forEach(V);
        }
        else if (t === 'c') { if (u === 't') { N(x + 'e'); N(cut(x, 1) + x.slice(-2, -1)); N(cut(x, 1) + 'e'); } else if (/[slrn]/.test(u)) { N(x + 'e'); nom(x); } }
        else if (t === 'V') { if (c === 'i') V(x + 'e'); }
        else if (t === 'k' && /[lrns]/.test(u) && (!/[lrns]/.test(c) || c === u)) { V(x + 'e'); if (u === 's') V(cut(x, 1) + 'kse'); }
    }
    return r;
  };
  return {
    vote: w => { stems(w); r.forEach((e, i) => { if (!e.v || !r.includes(nouns.get(e.x))) e.n += i < r0 ? 3 : 1; }); return r; },
    stem: (w, r) => {
      let best = w, n = 0; for (const e of r || stems(w)) if (e.n > n) { n = e.n; best = e.x; } return best;
    },
  };
}
// strong verbs and plurals: "base form form ..."; = after the base keeps it apart from a word it would otherwise fall together with
const irr = s => new Map(s.split(';').flatMap(x => { const [b, ...f] = x.trim().split(' '); return [...f, b.replace('=', '')].map(y => [y, b]); }));
const ends = (list, n = 3) => { const r = RegExp(`(?<=.{${n}})(${list})$`); return w => w.replace(r, ''); };
const IRR = {
  en: irr(`come came camest; go goeth goest goes going went wentest gone; give gave gavest given; say said saidst; know knew knewest known; see saw sawest seen; make made madest; speak spake spakest spoken; man men; woman women; child children;
    die died dieth diest dying; take took tookest taken; eat ate eaten; bring brought broughtest; do did didst done doeth doest doth dost; have had hath hast hadst having; hear heard heardest; find found; send sent; bear bare born borne; rise rose risen; stand stood;
    sit sat; tell told; think thought; write wrote written; begin began begun; keep kept; hold held; foot feet; choose chose chosen; brother brethren; evening= evenings; goods=`),
  sv: irr(`komma kommo kommit; giva gav gavs gåvo givit; säga sade sades sagt; veta vet visste; se ser såg sågo sett; gå går gick gingo gått; göra gör gjorde gjort; dö dör dog dogo dött; taga tog togo; bedja bad bådo; bliva blev blevo; bära bar buro; man mannen män männen männens;
    hand händer händerna; fader fäder fäderna fädernas; son söner sönerna sönernas; broder bröder bröderna; himmel himlar himlarna himlarnas; stad städer städerna; natt nätter; bok böcker; rike= riket riken rikena rikets; jordan= jordans; satan= satans`),
  nb: irr(`komme kom; gi gir gav gitt givet; si sier sa sagt; vite vet visste; gå går gikk gått; gjøre gjør gjorde gjort; dø dør døde; ta tar tok tatt; be ber bad bedt; bli blir blev blitt; mann menn mennene; hånd hender hendene; far= fedre fedrene faren; bror brødre brødrene;
    himmel himler himlene; by byer byen byene; tro tror trodde troen; stå står stod; natt netter; bok bøker; fot føtter; rike= riket riker rikene rikets; gave= gaver gaven gavene`),
  de: irr(`kommen kam kamst kamen käme kämen gekommen; geben gab gabst gaben gibt gibst gib gäbe gäben gegeben; sagen gesagt; sprechen spricht sprich sprach sprachst sprachen spräche gesprochen; wissen weiß weißt wußte wußten wußtest gewußt; sehen sieht siehet sah sahen sahst gesehen;
    gehen ging gingen gegangen; lieben geliebt geliebet; glauben geglaubt geglaubet; leben gelebt gelebet; sterben stirbt starb starben gestorben; nehmen nimm nimmt nahm nahmen genommen; tun tut tue tat taten getan; haben hat hast hatte hatten gehabt;
    stehen stand standen gestanden; segnen gesegnet; machen macht machte machten gemacht; finden fand fanden gefunden; rufen rief riefen gerufen; hören gehört gehöret; bitten bat baten gebeten; herr herrn`),
};
const EN = ends('ing|edst|eth|est|ed|es|(?<![su])s'), SV = ends('arnas?|ernas?|ornas?|andes?|ades?|ens?|ets?|ars?|ers?|ors?|an|as|at|ad|it|a|e|t|s|erns?|(?<=[oåäöy])ns?'), NB = ends('enes?|endes?|edes?|ets?|ers?|ens?|as?|es?|(?<=[lnksp])te?|s'),
  DE1 = ends('erns?|ems?|ens?|ers?|es|et|e|(?<![su])s|(?<=e[lr])n|(?<=[bglm])t(e|en|est|et)?'), DE2 = ends('(?<!ch)(st|t)|e', 4);
const STEM = {
  fi: w => { const k = irregular(w), L = finnish(); if (k) return k; L.vote(w); return L.stem(w); },                             // without a text only a guess; search uses the text's own lexicon
  en: w => { w = w.replace(/'s$|s'$/, ''); w = IRR.en.get(w) || w; return EN(w).replace(/(?<=.{2})e$/, '').replace(/(?<=[^aeiou].*|^.)(?<![aeiou])y$/, 'i').replace(/(?<=..)([bdfgklmnprt])\1$/, '$1'); },
  de: w => DE2(DE1((IRR.de.get(w = w.replace(/'s$/, '')) || w).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss'))),
  sv: w => SV(IRR.sv.get(w) || IRR.sv.get(w.replace(/s$/, '')) || w).replace(/([mn])\1$/, '$1'),
  nb: w => NB(IRR.nb.get(w) || IRR.nb.get(w.replace(/s$/, '')) || w).replace(/mm$/, 'm'),
};
return { STEM: new Proxy(STEM, { get: (o, l) => o[l] ?? (w => w) }), finnish, irregular, alike };      // other languages: the word as it stands
})();
const TOKEN = /[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu, INDEX = {}, INDEX_V = 6;      // INDEX_V: one more when what buildIndex gives changes
// Greek and Hebrew as spelled, with accents and points but without cantillation: tells εἰς from εἷς when it is typed so
const spelled = w => w.replace(/ʼ/g, '').toLowerCase().normalize('NFD').replace(/\u0300/g, '\u0301').replace(/\u05c7/g, '\u05b8').replace(/[^\p{L}\u0301\u0308\u0313\u0314\u0342\u0345\u05b0-\u05bc\u05c1\u05c2\u05c7]/gu, '');
/** What a search needs of a text, worked out once and kept (boot.js, worker.js): only lists of numbers and long strings, quick to store and to read back.
 *  books: ids in order, load(id) -> { chapter: [[verse, label, text or words], ...] }, lex: the lexicon of an original language.
 *  { books, part (which book each verse is of), c, v, row (its place in the chapter), lab (labels that are not the plain number), off, form (number of the form of every word), forms, keys (stem or lexicon number of each form), raw, heads } */
async function buildIndex(l, books, load, lex) {
  const part = [], cs = [], vs = [], row = [], lab = {}, off = [0], form = [], forms = [], keys = [], ids = new Map(), orig = l === 'grc' || l === 'hbo', seen = new Map(), raw = new Map(), have = [];
  const add = (f, k) => { const id = orig ? f + '|' + k : f; let i = ids.get(id); if (i === undefined) { ids.set(id, i = forms.length); forms.push(f); keys.push(k ?? (l === 'fi' ? irregular(f) ?? '' : STEM[l](f))); } return i; };
  for (const b of books) { const d = await load(b); if (!d) continue; have.push(b); for (const c in d) d[c].forEach(([v, label, x], n) => {
    if (orig) for (const w of x) { const n = w[1]; form.push(add(fold(w[0], l), n)); const s = spelled(w[0]), K = raw.get(s); if (K) K.set(n, (K.get(n) ?? 0) + 1); else raw.set(s, new Map([[n, 1]])); }   // the number of the dictionary word, with its letter: H7451 רַע, H7451C רָעָה
    else for (const s of x.split(' ')) { let a = seen.get(s); if (!a) seen.set(s, a = (s.match(TOKEN) || []).map(w => add(fold(w, l)))); for (const i of a) form.push(i); }   // the same piece of text is cut only once
    if (label !== String(v)) lab[part.length] = label; part.push(have.length - 1); cs.push(+c); vs.push(v); row.push(n); off.push(form.length);
  }); }
  if (!part.length) return null;
  const heads = orig && lex ? Object.entries(lex).map(([k, e]) => k + ' ' + e[0]).join('\n') : '';
  return { l, books: have, part: Uint8Array.from(part), c: Uint8Array.from(cs), v: Uint8Array.from(vs), row: Uint16Array.from(row), lab, off: Uint32Array.from(off), form: Uint32Array.from(form), forms: forms.join('\n'), keys: keys.join('\n'), raw: [...raw].map(([s, K]) => s + ' ' + [...K].map(x => x.join(':')).join(' ')).join('\n'), heads };
}
// Made ready for searching. Finnish keys are filled in by fill(word) at the first search for a word of that group: all of them at once would take most of a second
function openIndex(X) {
  if (!X) return null; const { l, off, form } = X, orig = l === 'grc' || l === 'hbo', forms = X.forms.split('\n'), keys = X.keys.split('\n'), groups = new Map(), lines = s => s ? s.split('\n').map(x => x.split(' ')) : [];
  if (l === 'fi') forms.forEach((f, i) => { if (keys[i]) return; const k = alike(f), g = groups.get(k); if (g) g.push(i); else groups.set(k, [i]); });
  const fill = w => {
    const k = alike(w); let g = groups.get(k); if (!g) groups.set(k, g = []); if (g.lex) return g.lex;
    g.lex = finnish(); g.map(i => [i, g.lex.vote(forms[i])]).forEach(([i, r]) => keys[i] = g.lex.stem(forms[i], r)); return g.lex;
  };
  const stem = w => { const k = irregular(w); return k ? (fill(k), k) : fill(w).stem(w); };
  return { stem, l, orig, off, form, forms, keys, c: X.c, v: X.v, n: X.part.length, part: X.part, word: new Uint8Array(form.length).fill(1), raw: new Map(lines(X.raw).map(([s, ...k]) => [s, new Map(k.map(x => [x.slice(0, x.lastIndexOf(':')), +x.slice(x.lastIndexOf(':') + 1)]))])),
    heads: X.heads ? headwords(X.heads.split('\n').map(x => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)]), l, new Set(keys)) : [], kin: new Map(), ref: i => [X.books[X.part[i]], X.c[i], X.v[i], X.lab[i] ?? String(X.v[i]), X.row[i]] };
}
// The headwords of the words that the text has, [number, headword, its letters, the same with points or accents]: אֲבִיגַיִל, אֲבִיגַל are two of them, a part in round brackets may be left out.
// What stands in square ones is other words beside it: כִּי [אם] is כִּי where אִם follows
const headwords = (H, l, has) => H.filter(([k]) => has.has(k)).flatMap(([k, h]) => h.replace(/\[[^\]]*\]/g, '').split(/[,=]\s*/).flatMap(x => /\(/.test(x) ? [x.replace(/\([^)]*\)/g, ''), x.replace(/[()]/g, '')] : [x]).map(x => [k, x.replace(/^\/|־$/g, '').trim()]).filter(x => x[1]).map(([k, h]) => [k, h, fold(h, l), spelled(h)]));
// Numbers that differ only by their letter are one word if the headword is the same but for ו and י or a preposition before it: רַע H7451 and H7451B, with אֲשֶׁר also כַּאֲשֶׁר (not the other way round), but not רָעָה H7451C
function kin(D, k) {
  if (!D.byNo) { D.byNo = new Map(); for (const [k, , f] of D.heads) { const n = k.slice(0, 5), c = f.replace(/[וי]/g, ''), l = D.byNo.get(n); if (l) l.push([k, c]); else D.byNo.set(n, [[k, c]]); } }
  if (D.l !== 'hbo') return [k]; const l = D.byNo.get(k.slice(0, 5)) ?? [], mine = l.filter(x => x[0] === k).map(x => x[1]);
  return [k, ...l.filter(([, c]) => mine.some(m => c === m || c.length > 1 && m.length > 1 && /^[במכל]/.test(c) && c.slice(1) === m)).map(x => x[0])];
}
const dictCount = (D, times) => D.many = D.keys.reduce((m, k, i) => m.set(k, (m.get(k) ?? 0) + times[i]), new Map());      // how often each dictionary word is in the text
const thinned = f => f[0] + f.slice(1, -1).replace(/[וי]/g, '') + f.slice(-1);
// The words of the pointed forms that may be written as w, with more or fewer ו and י, and how often: רועה is רֹעֶה, "shepherd"
function ample(D, w) {
  const N = new Map(); if (D.l !== 'hbo' || w.length < 4) return N; if (!D.thin) { D.thin = new Map(); for (const [s, K] of D.raw) { const f = fold(s, 'hbo'), t = f && thinned(f), l = D.thin.get(t); if (l) l.push([s, K]); else D.thin.set(t, [[s, K]]); } }
  for (const [s, K] of D.thin.get(thinned(w)) ?? []) if (HebLatin.full(s).test(w)) for (const [k, n] of K) if (k && k !== 'undefined') N.set(k, (N.get(k) ?? 0) + n); return N;
}
/** The dictionary words that a typed word can be: those written so in the dictionary, and the commonest one whose form it is in the text, if that is commoner (בנו: "his son", not only the name Beno).
 *  Not in the dictionary: all whose form it is, but for slips of the tags (under 3 %); and the word spelled with ו and י otherwise, if it is commoner (ירושלים, ירושלם): one whose vowels allow it (שוער: שֹׁעֵר), or a form's (רועה: רֹעֶה), if that is commoner. A spelling that is in the dictionary means that word (פקיד, not also פָּקַד), and beside it only a commoner one that is so written with one letter more (עולה: עֹלָה). A name in -ia stands under both its forms (צדקיה, צדקיהו) */
function dictWords(D, typed) {
  const w = fold(typed, D.l), s = spelled(typed), exact = /\p{M}/u.test(s), name = D.l === 'hbo' && /..יהו?$/.test(w) ? w.endsWith('ו') ? w.slice(0, -1) : w + 'ו' : null, same = exact ? x => x[3] === s : x => x[2] === w, n = new Map(), times = D.times ??= D.form.reduce((a, f) => (a[f]++, a), new Uint32Array(D.forms.length));
  D.forms.forEach((f, i) => { if (f === w && D.keys[i]) n.set(D.keys[i], (n.get(D.keys[i]) ?? 0) + times[i]); });
  const own = D.heads.filter(same), stem = x => HebLatin.nameStem(x[1]), kins = name ? D.heads.filter(x => x[2] === name && stem(x) && (!own.length || own.some(y => stem(y) === stem(x)))) : [], heads = new Set([...own, ...kins].map(x => x[0])), forms = [...exact ? D.raw.get(s) ?? [] : n].filter(x => x[0]).sort((a, b) => b[1] - a[1]), all = forms.reduce((a, x) => a + x[1], 0), found = l => new Set([...l].flatMap(k => kin(D, k)));
  const wide = exact ? new Map() : ample(D, w), most = Math.max(0, ...wide.values()), usual = [...wide].filter(x => x[1] === most).map(x => x[0]);
  if (!heads.size && !forms.length) {
    if (exact) return dictWords(D, w); if (D.l !== 'hbo' || w.length < 4) return heads;
  }
  if (!heads.size && !exact && D.l === 'hbo' && w.length > 3) {
    const thin = thinned, t = thin(w), far = f => Math.abs(f.length - w.length), near = (l, f) => { const m = Math.min(...l.map(x => far(f(x)))); return l.filter(x => far(f(x)) === m); };
    const many = D.many ?? dictCount(D, times), like = D.heads.filter(x => thin(x[2]) === t), said = like.filter(x => HebLatin.full(x[1]).test(w)), H = near(said.length ? said : like, x => x[2]).map(x => x[0]).filter(k => (many.get(k) ?? 0) > all);
    if (most > Math.max(all, ...said.map(x => wide.get(x[0]) ?? 0))) return found([...usual, ...said.length ? H : [], ...forms.slice(0, 1).map(x => x[0])]);
    if (H.length) return found([...H, ...forms.slice(0, 1).map(x => x[0])]);
    if (!forms.length) return found(near(D.forms.map((f, i) => [f, D.keys[i]]).filter(x => x[0] && x[1] && thin(x[0]) === t), x => x[0]).map(x => x[1]));
  }
  // a dictionary word that is written so with a ו or י more, if it is commoner than those that must be (עולה: עַוְלָה 32, עֹלָה 286)
  if (D.l === 'hbo' && !exact && heads.size && w.length > 3) { if (!D.many) dictCount(D, times); const own = Math.max(0, ...[...heads].map(k => D.many.get(k) ?? 0)), t = thinned(w); for (const x of D.heads) if (x[2].length < w.length && thinned(x[2]) === t && (D.many.get(x[0]) ?? 0) > own && HebLatin.full(x[1], true).test(w)) heads.add(x[0]); }
  const top = Math.max(0, ...forms.filter(x => heads.has(x[0])).map(x => x[1]));
  return found([...heads, ...heads.size ? forms.filter(x => x[1] > top && x[1] === forms[0][1]).map(x => x[0]) : forms.filter(x => x[1] >= all * .03).map(x => x[0])]);
}
// Hebrew (or Greek) words typed one after another that are one name in the dictionary (בית לחם) are searched as that too, beside the words side by side; other words with a maqqef between them stand side by side
function joinNames(raw, D) {
  if (!D.orig) return raw; const M = D.names ??= new Set(D.heads.filter(x => /\S[ ־]\S/.test(x[1])).map(x => x[2])), H = D.l === 'hbo' ? '[\u0590-\u05ff]' : '[\\p{Script=Greek}\u0300-\u036f]', side = l => `"${l.join(' ')}"`;
  return raw.split('"').map((s, i) => i % 2 ? s.replace(/־/g, ' ') : s.replace(RegExp(`${H}+(?: +${H}+)*`, 'gu'), run => {
    const w = run.split(/[ ־]+/).filter(Boolean), tie = new Set(); let k = 0; for (const m of run.matchAll(/[^ ־]+([ ־]*)/g)) if (m[1].includes('־')) tie.add(k++); else k++;
    const out = []; for (let a = 0; a < w.length;) {
      let b = Math.min(w.length, a + 4); while (b > a + 1 && !M.has(fold(w.slice(a, b).join(''), D.l))) b--;
      if (b > a + 1) out.push(`(${side(w.slice(a, b))} / ${w.slice(a, b).join('')})`); else { while (b < w.length && tie.has(b - 1)) b++; out.push(b > a + 1 ? `(${w.slice(a, b).join(' ...0 ')})` : w[a]); } a = b;
    } return out.join(' ');
  })).join('"');
}
// Greek in Latin letters: beta code (qeos) if the text has such a word, else as it is usually written (theos, agape, psyche, hodos), where e and o may be short or long
function greekWord(D, w) {
  const t = w.toLowerCase(), beta = t.replace(/[a-z]/g, c => BETA[c] ?? c).replace(/σ$/, 'ς'), known = x => dictWords(D, x).size > 0; if (!/^[a-z]{3,}$/.test(t) || known(beta)) return beta;
  const s = t.replace(/^h/, '').replace(/rh/g, 'r').replace(/th/g, 'θ').replace(/ph/g, 'φ').replace(/[ck]h/g, 'χ').replace(/ps/g, 'ψ').replace(/n(?=[gkxcχ])/g, 'γ'); if (s.includes('h')) return beta; const at = { x: 'ξ', c: 'κ', y: 'υ', u: 'υ', w: 'ω', f: 'φ', q: 'κ', j: 'ι', v: 'β' };
  let V = ['']; for (const c of s) { const o = c === 'e' ? 'εη' : c === 'o' ? 'οω' : at[c] ?? BETA[c] ?? c; V = V.flatMap(v => [...o].map(x => v + x)); if (V.length > 256) return beta; }
  const many = x => [...dictWords(D, x)].reduce((n, k) => n + D.keys.reduce((a, y, i) => a + (y === k ? D.times[i] : 0), 0), 0), L = V.map(x => x.replace(/σ$/, 'ς')).filter(known), own = L.filter(x => D.heads.some(h => h[2] === fold(x, 'grc')));
  return (own.length ? own : L).map(x => [many(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1] ?? beta;
}
/** The index of a text: the one kept, else worked out now */
const index = t => INDEX[t] ??= (async () => {
  const l = TEXTS[t].l, lex = l === 'grc' ? 'lexG' : l === 'hbo' ? 'lexH' : '';
  const D = openIndex(window.SRC?.index ? await SRC.index(t) : await buildIndex(l, BOOKS.map(b => b.id).filter(b => has(t, b)), b => load(t + '/' + b), lex && await load(lex))); if (!D) delete INDEX[t]; return D;
})().catch(e => { delete INDEX[t]; throw e; });
// Latin letters for Greek (beta code, as in Hermeneus) and Hebrew (as it sounds: hebrew-latin.js). The signs of the search stay; null: cannot be meant so
const BETA = { a: 'α', b: 'β', g: 'γ', d: 'δ', e: 'ε', z: 'ζ', h: 'η', q: 'θ', i: 'ι', k: 'κ', l: 'λ', m: 'μ', n: 'ν', c: 'ξ', o: 'ο', p: 'π', r: 'ρ', s: 'σ', t: 'τ', u: 'υ', f: 'φ', x: 'χ', y: 'ψ', w: 'ω' };
async function fromLatin(t, text, close) {
  const l = TEXTS[t].l; if (!/[a-z]/i.test(text) || /[^\x00-\x7f“”„»«…–—]/.test(text)) return null; const D = await index(t); if (!D) return null; let lost = false;
  const word = w => {
    if (/^\d/.test(w)) return w;      // 1v, 0c: a distance
    if (/^(and|or|not)$/i.test(w)) return w; if (l === 'grc') return greekWord(D, w); if (!/[a-z]/i.test(w)) return w;
    if (!D.sounds) {      // every pointed form of the text with the rank of its commonest word, and the headwords
      const many = new Map(), bare = f => fold(f, 'hbo').replace(/[ךםןףץ]/g, c => String.fromCharCode(c.charCodeAt(0) + 1)), n = new Uint32Array(D.keys.length); for (const f of D.form) n[f]++; D.keys.forEach((k, f) => many.set(k, (many.get(k) || 0) + n[f]));
      const base = new Map(); for (const [k, c] of many) base.set(k.slice(0, 5), (base.get(k.slice(0, 5)) ?? 0) + c); const rank = new Map([...many].sort((a, b) => base.get(b[0].slice(0, 5)) - base.get(a[0].slice(0, 5)) || b[1] - a[1]).map(([k], i) => [k, i + 1])), head = new Map(D.heads), L = [];
      for (const [k, h] of D.heads) if (rank.has(k)) L.push([bare(h), h, rank.get(k), h]); for (const [s, K] of D.raw) { const k = [...K.keys()].sort((a, b) => (rank.get(a) || 9999) - (rank.get(b) || 9999))[0]; if (k) L.push([bare(s), s, rank.get(k), head.get(k) || '']); }
      D.sounds = HebLatin.index(L); D.nameSounds = HebLatin.index(L.filter(x => x[1] === x[3] && /\S[ ־]\S/.test(x[1])));
    }
    const g = HebLatin.guess(D.sounds, w)[0]; if (!g || close && HebLatin.apart(w, g) > (w.length > 5 ? 1 : 0)) lost = true; /* one letter off in a long word: a sheva heard or not, b(e)reshit */  return g ?? w;
  };
  // a breathing typed as in beta code (e)n, ei)mi) is not a bracket
  if (l === 'grc') text = text.replace(/(?<=[a-z])[()](?=[a-z])/gi, '');
  // names of two words (beer sheva, bet-lechem); ve-ahavta is one word
  if (l === 'hbo') { word('a'); lost = false; text = text.replace(/\b(ve|va|u|ha|ba|be|la|le|li|mi|me|ka|ke|she)-(?=[a-z])/gi, '$1').replace(/[a-z'`]+(?:[ -]+[a-z'`]+)+/gi, run => {
    const w = run.split(/[ -]+/), out = []; for (let a = 0; a < w.length;) { let b = Math.min(w.length, a + 4), f; for (; b > a + 1; b--) { const t = w.slice(a, b).join(''); f = HebLatin.guess(D.nameSounds, t)[0]; if (f && HebLatin.apart(t, f) <= 1) break; } out.push(b > a + 1 ? f.replace(/־/g, ' ') : w[a]); a = Math.max(b, a + 1); } return out.join(' ');
  }); }
  const r = text.split(/((?<![^\s.…])\d+[jvlck](?=\s|$)|[a-z'`$]+)/i).map((w, i) => i % 2 ? word(w) : w).join(''); return lost ? null : r;
}
/** The verses of a text that fit: [[[book, chapter, verse, label, place in the chapter], places of the words, the verses after it that belong to the hit, other hits of the same chapter], ...] */
async function search(t, text, only) {      // only: in Greek and Hebrew, the dictionary word the words found must be ("this form" of one word: ἐν, not also ἕν)
  const D = await index(t); if (!D) return []; const q = BibleSearch.parse(joinNames(text, D).split('"').map((s, i) => s.replace(/[\p{L}\p{M}'’]+(-[\p{L}\p{M}'’]+)+/gu, w => i % 2 ? w.replace(/-/g, ' ') : '"' + w.replace(/-/g, ' ') + '"')).join('"'));   // Beer-Seba: two words side by side
  if (!D || !q.terms.length) return [];
  const same = only && D.orig && new Set(kin(D, only));      // with its numbered variants (אִם: H0518, H0518B); a word without a number cannot be told apart, so it stays
  const test = (term, i) => {
    const w = fold(term.words[i].replace(/\*/g, ''), D.l), star = term.words[i].includes('*'); let ok;
    if (star) ok = f => D.forms[f].startsWith(w); else if (term.exact) ok = f => D.forms[f] === w;
    else if (D.orig) { const K = dictWords(D, term.words[i]); ok = f => K.has(D.keys[f]) || !D.keys[f] && D.forms[f] === w; }
    else { const k = D.l === 'fi' ? D.stem(w) : STEM[D.l](w); ok = f => D.keys[f] === k; }
    const F = D.form, r = new Uint8Array(F.length), good = new Uint8Array(D.forms.length); if (w) for (let f = 0; f < good.length; f++) good[f] = ok(f) && (!same || same.has(D.keys[f]) || !D.keys[f]) ? 1 : 0;
    for (let j = 0; j < r.length; j++) r[j] = good[F[j]]; return r;
  };
  const out = ([v, at, more, others]) => [D.ref(v), at, (more ?? []).map(([w, a]) => [D.ref(w), a]), (others ?? []).map(out)];
  return BibleSearch.run(q, D, test).map(out);
}
// How often: [occurrences, verses] in the hits of a search for one word
const tally = found => { let n = 0, v = 0; for (const h of found.flatMap(h => [h, ...h[3]])) for (const a of [h[1], ...h[2].map(x => x[1])]) if (a.length) { n += a.length; v++; } return [n, v]; };
/** Search results as a table for Excel: it wants a mark at the beginning to see that the text is UTF-8, and a semicolon where the comma is the decimal sign */
const csvOf = (rows, sep = (1.5).toLocaleString().includes(',') ? ';' : ',') => '\ufeff' + rows.map(r => r.map(x => /[";,\r\n]/.test(x) ? `"${String(x).replace(/"/g, '""')}"` : x).join(sep)).join('\r\n') + '\r\n';
/** The words of a verse found */
const textAt = async (t, r) => (await load(t + '/' + r[0]))?.[r[1]]?.[r[4]]?.[2] ?? '';
function marked(x, at, apart) {
  let i = -1; const on = new Set(at); if (typeof x !== 'string') return x.map((w, j) => { const m = on.has(j) ? `<mark>${esc(w[0])}</mark>` : esc(w[0]); return (apart ? `<span data-wi="${j}">${m}</span>` : m) + esc(w[4]); }).join('');
  let h = '', p = 0; for (const m of x.matchAll(TOKEN)) { i++; h += esc(x.slice(p, m.index)) + (on.has(i) ? `<mark>${esc(m[0])}</mark>` : esc(m[0])); p = m.index + m[0].length; } return h + esc(x.slice(p));
}
/** Only the words found with a few around them, … between: for a hit of several verses. n: how many words to show on each side */
function snippet(x, at, n) {
  const str = typeof x === 'string', W = str ? [...x.matchAll(TOKEN)] : x, on = new Set(at), parts = [];
  for (const i of [...at].sort((a, b) => a - b)) { const a = Math.max(0, i - n), b = Math.min(W.length - 1, i + n), p = parts.at(-1); if (p && a <= p[1] + 3) p[1] = b; else parts.push([a, b]); }
  const word = i => { const t = str ? W[i][0] : W[i][0], end = str ? (i + 1 < W.length ? x.slice(W[i].index + t.length, W[i + 1].index) : x.slice(W[i].index + t.length)) : W[i][4]; return (on.has(i) ? `<mark>${esc(t)}</mark>` : esc(t)) + esc(end); };
  return parts.map(([a, b], k) => (a && !k ? '… ' : '') + Array.from({ length: b - a + 1 }, (_, j) => word(a + j)).join('').trimEnd() + (b < W.length - 1 ? ' …' : '')).join(' ');
}
if (typeof document === 'undefined') globalThis.SEARCH = { buildIndex, openIndex, INDEX_V };      // for worker.js

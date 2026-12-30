/* Hebrew typed in Latin letters "as it sounds": HebLatin.index(forms) once, then HebLatin.guess(index, "dabar") -> pointed forms, best first.
   forms = [[key (consonants, no final letters), pointed form, frequency rank of its lemma or 0, lemma], ...] */
(function (root) {
  // typed letters -> [possible consonants, plain letter]; the longer spellings first
  const IN = [['sh', 'ש', '$'], ['tz', 'צ', 'c'], ['ts', 'צ', 'c'], ['ch', 'חכ', 'h'], ['kh', 'כח', 'k'], ['th', 'ת', 't'], ['ph', 'פ', 'p'], ['$', 'ש', '$'], ["'", 'אע', ''], ['`', 'ע', ''], [')', 'א', ''], ['(', 'ע', ''],
    ['b', 'ב', 'b'], ['v', 'בו', 'v'], ['g', 'ג', 'g'], ['d', 'ד', 'd'], ['h', 'הח', 'h'], ['w', 'ו', 'w'], ['z', 'ז', 'z'], ['x', 'ח', 'h'], ['t', 'תט', 't'], ['y', 'י', 'y'], ['j', 'י', 'y'], ['k', 'כק', 'k'], ['l', 'ל', 'l'],
    ['m', 'מ', 'm'], ['n', 'נ', 'n'], ['s', 'סשצ', 's'], ['p', 'פ', 'p'], ['f', 'פ', 'p'], ['c', 'צכק', 'c'], ['q', 'ק', 'k'], ['r', 'ר', 'r']];
  const OUT = { א: '', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'w', ז: 'z', ח: 'h', ט: 't', י: 'y', כ: 'k', ל: 'l', מ: 'm', נ: 'n', ס: 's', ע: '', פ: 'p', צ: 'c', ק: 'k', ר: 'r', ש: '$', ת: 't' };
  const VOW = { '\u05b1': 'e', '\u05b2': 'a', '\u05b3': 'o', '\u05b4': 'i', '\u05b5': 'e', '\u05b6': 'e', '\u05b7': 'a', '\u05b8': 'a', '\u05b9': 'o', '\u05ba': 'o', '\u05bb': 'u', '\u05c7': 'o' };
  const FIN = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

  // how a pointed form sounds, in the plain letters: דָּבָר -> dabar
  function sound(f) {
    const cs = []; let vowels = false;
    for (const ch of f.normalize('NFD')) {
      const c = FIN[ch] || ch;
      if (c in OUT) cs.push({ c, v: '', dag: false, sin: false });
      else if (cs.length) { const x = cs[cs.length - 1]; if (VOW[ch]) { x.v += VOW[ch]; vowels = true; } else if (ch === '\u05bc') x.dag = true; else if (ch === '\u05c2') x.sin = true; }
    }
    let s = '';
    cs.forEach((x, i) => {
      const prev = s[s.length - 1], last = i === cs.length - 1;
      if (x.c === 'ו' && !x.v && x.dag) s += 'u';
      else if (x.c === 'ו' && x.v === 'o' && !/[aeiou]$/.test(s)) s += 'o';
      else if (x.c === 'י' && !x.v && /[ie]/.test(prev || '')) return;
      else if (x.c === 'ה' && !x.v && last && !x.dag) return;
      else if (last && x.v === 'a' && /[עח]/.test(x.c) && /[eiou]$/.test(s)) s += 'a' + OUT[x.c];     // רוּחַ
      else s += (x.sin ? 's' : OUT[x.c]) + x.v;
    });
    return { s, vowels };
  }
  const index = forms => forms.map(([k, f, r, lem]) => ({ k, f, r, own: soft(f) === soft(lem || ''), snd: null }));
  // without the dagesh of the first letter, which a vowel before it takes away
  const soft = f => f.normalize('NFD').replace(/^([\u05d0-\u05ea][^\u05d0-\u05ea]*?)\u05bc/, '$1');

  function read(t) {
    t = t.toLowerCase().replace(/[’ʼ]/g, "'");
    let re = '^', s = '', long, vow = false, start = true;
    for (let i = 0; i < t.length;) {
      const m = t.slice(i).match(/^[aeiou]+/);
      if (m) {
        vow = true; re += start ? '[אע]' : ''; s += m[0].replace(/aa+/, 'a').replace(/ee+/, 'e').replace(/oo+/, 'o').replace(/ii+/, 'i').replace(/uu+/, 'u'); i += m[0].length;
        re += i === t.length ? '[אהעוי]{0,2}' : '[אהעוי]{0,2}?'; start = false; continue;
      }
      const x = IN.find(x => t.startsWith(x[0], i)); if (!x) return null;
      i += x[0].length; if (x[2] && t.startsWith(x[0], i)) i += x[0].length;      // a doubled letter
      if (x[0] === 'y' && /[aeiou]$/.test(s) && t[i] === 'i') { re += 'י?'; s += 'y'; continue; }      // yerushalayim: ירושלם
      re += `[${x[1]}]` + (vow || i === t.length ? '' : '[וי]?'); s += x[2]; start = false;
    }
    if (/h$/.test(t) && /[aeiou]h$/.test(t)) { re = re.replace(/\[הח\]$/, '[הח]?'); long = s; s = s.replace(/h$/, ''); }
    return { re: new RegExp(re + '$'), s, long, vow };      // long: with the h, which is heard in ruah, not in torah
  }
  function lev(a, b) {
    let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1] && !(a[i - 1] === 'v' && /[bw]/.test(b[j - 1])))); p = q; }
    return p[b.length];
  }
  // begin: dictionary forms that begin like this (for the list under the search field)
  function guess(ix, t, max = 12, begin = false) {
    const q = read(t); if (!q) return [];
    const re = begin ? new RegExp(q.re.source.replace(/(\{0,2\})?\$$/, '')) : q.re;
    const hits = [];
    for (const x of ix) if ((!begin || x.own) && re.test(x.k)) {
      x.snd = x.snd || sound(x.f); if (!x.snd.vowels && x.k.length > 1) continue;                       // the written text without vowels
      let s = q.vow ? x.snd.s : x.snd.s.replace(/[aeiou]/g, ''); if (begin) s = s.slice(0, q.s.length);
      // a sheva under the first letter is heard or not: shema, shma
      const d = Math.min(lev(q.s, s), q.long && !begin ? lev(q.long, s) : 99, /^\S[\u05c1\u05c2\u05bc]*\u05b0/.test(x.f.normalize('NFD').replace(/^(\S)(\u05b0)([\u05c1\u05c2\u05bc]+)/, '$1$3$2')) && q.vow ? lev(q.s, s.slice(0, 1) + 'e' + s.slice(1)) : 99);
      hits.push([d * 2.2 - (x.own ? 0.8 : 0) - (/^.[^\u05d0-\u05ea]*\u05bc/.test(x.f.normalize('NFD')) === /^[בגדכפת]/.test(x.f) ? 0.05 : 0) + Math.log2(2 + (x.r || 9000)) * 0.35 + Math.abs(x.k.length - q.s.replace(/[aeiou]/g, '').length) * 0.3, x.f]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    const best = hits.length ? hits[0][0] : 0;
    const seen = new Set(), out = [];
    for (const [c, f] of hits) { if (c > best + 4.5 || out.length >= max) break; if (!seen.has(soft(f))) { seen.add(soft(f)); out.push(f); } }
    return out;
  }
  // how far typed letters are from how a pointed form sounds
  const apart = (t, f) => { const q = read(t); return q ? lev(q.s, sound(f).s) : 99; };
  // may bare consonants be a pointed word written with more or fewer vowel letters? An o or u may have a ו and an i or e a י (שוער is שֹׁעֵר, not שֵׂעִיר)
  // strict: no י for a long e, which more often makes another word (סַפִּיר, not סֹפֵר)
  const full = (f, strict) => {
    const l = [...f.normalize('NFD').matchAll(/([\u05d0-\u05ea])([^\u05d0-\u05ea]*)/g)].map(m => [m[1], m[2]]); let r = '', was = 'x';      // was: the points of the letter before
    l.forEach(([c, p], i) => {
      const vowel = /[\u05b0-\u05bb\u05c7]/.test(was), mater = i && (c === 'ו' ? !vowel && /^[^\u05b0-\u05b8\u05bb\u05c7]*[\u05b9\u05ba\u05bc]/.test(p) : c === 'י' && /[\u05b4-\u05b6]/.test(was) && !/[\u05b0-\u05bc\u05c7]/.test(p));
      r += mater ? c + '?' : c + (/[\u05b9\u05ba\u05bb]/.test(p) ? 'ו?' : (strict ? /\u05b4/ : /[\u05b4\u05b5]/).test(p) ? 'י?' : ''); if (!mater || c === 'ו') was = p;
    });
    return new RegExp('^' + r.replace(/[ךםןףץ]/g, c => `[${c}${String.fromCharCode(c.charCodeAt(0) + 1)}]`) + '$');      // the searches write כ for ך
  };
  // a name in -ia without its end: the same for its shorter and its longer form (יְשַׁעְיָה, יְשַׁעְיָהוּ), '' for other words (אֱלִיהוּ)
  const nameStem = f => /^(.+י\u05b8)ה(?:ו\u05bc)?$/u.exec(f.normalize('NFD').replace(/[^\u05d0-\u05ea\u05b0-\u05bc\u05c1\u05c2\u05c7]/g, '').replace(/י\u05bc\u05b8/g, 'י\u05b8').replace(/י\u05b8\u05bc/g, 'י\u05b8'))?.[1] ?? '';
  root.HebLatin = { index, guess, sound, read, apart, full, nameStem };
})(typeof window !== 'undefined' ? window : globalThis);

'use strict';
// Cross-references at a verse: which links the reader's chosen sources give, in which order, and how a place is written.
// The data (app/refs/<book>.json, in the app data/refs) is made by tools/references.py, which also explains how a link is written; the look is in app.js (verse, openRef) and index.html.
const REF_SOURCES = ['K', 'B', 'O', 'C', 'U'], REF_ON = { K: true, B: true, O: false, C: false, U: false };      // in the settings' order; on until the reader chooses
const REF_NAMES = { K: 'KR 1933/38', B: 'Biblia 1776', O: 'OpenBible', C: 'Catena', U: 'UBS' };
const REF_FEW = 8;      // so many are shown, the rest behind "+N"
/** "Gen.6.1-7.3 K4 C3f =6:2–7:3" → { b, c, v, c2, v2, src: { K: [4, ''], C: [3, 'f'] }, kr } */
function readRef(s) {
  const [at, ...rest] = s.split(' '), [, b, c, v, , c2, v2] = at.match(/^(\w+)\.(\d+)\.(\d+)(-(?:(\d+)\.)?(\d+))?$/), src = {}; let kr = '';
  for (const x of rest) if (x[0] === '=') kr = x.slice(1); else { const [, k, n, kind] = x.match(/^([A-Z])([\d.]+)([a-z]?)$/); src[k] = [+n, kind]; }
  return { b, c: +c, v: +v, c2: +(c2 ?? c), v2: +(v2 ?? v), src, kr };
}
/** The links that the sources which are on give, the strongest first; sources: those that gave it, kind: q quotation, f type, p parallel account */
function chooseRefs(list, on) {
  const is = k => on[k] ?? REF_ON[k];
  return (list ?? []).map(readRef).map(x => { const l = REF_SOURCES.filter(k => is(k) && x.src[k]); return { ...x, sources: l, kind: l.map(k => x.src[k][1]).find(Boolean) ?? '', w: l.reduce((n, k) => n + x.src[k][0], 0) }; }).filter(x => x.sources.length).sort((a, z) => z.w - a.w);
}
/** For a passage: from each verse the strongest link or two (few), and the others (rest); a link only once, none into the passage itself. Of links equally strong, the one that more sources know, also those that are off.
 *  vs: [{ c, v, list }]; five verses or fewer give two each, more give one */
function passageRefs(b, vs, on) {
  const few = vs.length > 5 ? 1 : 2, seen = new Set(), all = x => Object.values(x.src).reduce((n, [w]) => n + w, 0), once = x => { const k = [x.b, x.c, x.v, x.c2, x.v2].join('.'); return !seen.has(k) && !!seen.add(k); };
  const l = vs.map(({ c, v, list }) => ({ c, v, l: chooseRefs(list, on).filter(x => x.b !== b || !vs.some(y => !refSide(x, y.c, y.v))).sort((a, z) => z.w - a.w || all(z) - all(a)) }));
  for (const x of l) { x.few = []; for (const y of x.l) if (x.few.length < few && once(y)) x.few.push(y); }
  return l.map(({ c, v, l, few }) => ({ c, v, few, rest: l.filter(once) }));
}
/** Chapter and verse. kr: as KR 1933/38 prints them */
const refPlace = (x, kr) => kr && x.kr ? x.kr : `${x.c}:${x.v}${x.c2 > x.c ? `–${x.c2}:${x.v2}` : x.v2 > x.v ? `–${x.v2}` : ''}`;
/** -1 before the place, 0 in it, 1 after it */
const refSide = (x, c, v) => c < x.c || c === x.c && v < x.v ? -1 : c > x.c2 || c === x.c2 && v > x.v2 ? 1 : 0;
// Places named in a dictionary entry (Abbott-Smith in STEPBible's text) become links: "Jhn.1:1, 8:58", "II Tim 4:8, 10", "ib. 44", "Psa.29 (30):4" (the number in brackets is ours).
// Its 1-4 Kings are our 1-2 Samuel and 1-2 Kings.
const ENTRY_BOOKS = Object.fromEntries(('Gen=Gen,Ge Exod=Exo,Ex Lev=Lev,Le Num=Num,Nu Deut=Deu,De Josh=Jos,Joshua Judg=Jdg,Jg Ruth=Rut,Ru 1Sam=1Ki,1Sa 2Sam=2Ki,2Sa 1Kgs=3Ki 2Kgs=4Ki 1Chr=1Ch 2Chr=2Ch Neh=Neh,Ne Esth=Est,Es Job=Job,Jb Ps=Psa,Ps Prov=Pro,Pr Eccl=Ecc,Ec ' +
  'Song=Sng,Sol,Ca Isa=Isa,Is Jer=Jer,Je Lam=Lam,La Ezek=Eze,Ez Dan=Dan,Da Hos=Hos,Ho Joel=Jol,Joel,Jl Amos=Amo,Am,Amos Obad=Oba,Ob Jonah=Jon Mic=Mic,Mi Nah=Nam,Na Hab=Hab,Hb Zeph=Zep,Ze Hag=Hag,Hg Zech=Zec,Za Mal=Mal,Ma Matt=Mat,Mt Mark=Mrk,Mk Luke=Luk,Lk ' +
  'John=Jhn,Jn,Jo,John Acts=Act,Ac,Acts Rom=Rom,Ro 1Cor=1Co,1Cor 2Cor=2Co,2Cor Gal=Gal,Ga Eph=Eph Phil=Php,Phl Col=Col 1Thess=1Th 2Thess=2Th 1Tim=1Ti,1Tim 2Tim=2Ti,2Tim Titus=Tit Phlm=Phm Heb=Heb,He Jas=Jas,Ja 1Pet=1Pe,1Pet 2Pet=2Pe,2Pet 1John=1Jn,1Jo,1Jhn ' +
  '2John=2Jn,2Jo,2Jhn 3John=3Jn,3Jo,3Jhn Jude=Jud Rev=Rev,Re Jdt=Jdth,Jth Wis=Wis,Wi Tob=Tob,To Sir=Sir,Si Bar=Bar,Ba 1Macc=1Ma,1Mac,1Macc 2Macc=2Ma,2Mac,2Macc').split(' ').flatMap(x => { const [b, l] = x.split('='); return l.split(',').map(a => [a, b]); }));
function linkPlaces(html) {
  let b = '', c = 0; const START = /(?<![\p{L}\d])(?:((?:(?:I{1,3}|IV|[1-4]) ?)?)([A-Z][A-Za-z]{1,5})(?:\. ?| )(?=\d)|(ib)\. (?=\d))/uy, MORE = /([,;] ?| )(?=\d)/y, AT = /(\d+)(?: ?\((\d+)\))?:(\d+)(?![\d:])/y, VERSE = /(\d+)(?![\d:(\p{L}]| \(| [IV]*[A-Z][a-z]+\.?\d| (?:Co|Th|Ti|Pe|Jn|Ma|Ch|Ki|Es)\b)/uy;
  const a = (v, t) => `<a class="vr" role="button" tabindex="0" data-at="${b}.${c}.${v}">${t}</a>`;
  return html.split(/(<[^>]*>)/).map(t => {
    if (t[0] === '<') return t; let out = '', i = 0, on = false;      // on: just after a place, where the next may do without a book
    const take = (r, f) => { r.lastIndex = i; const m = r.exec(t); if (!m) return null; i = r.lastIndex; if (f) out += f(m); return m; };
    while (i < t.length) {
      const from = i; let m;
      if (on && (m = take(MORE))) { if (m[1] !== ' ' || /\d+(?: ?\(\d+\))?:/y.test(t.slice(i))) { out += m[0]; if (take(AT, m => { c = +(m[2] ?? m[1]); return a(m[3], m[0]); }) || m[1][0] === ',' && take(VERSE, m => a(m[1], m[0]))) continue; out = out.slice(0, -m[0].length); } i = from; on = false; }
      if (m = take(START)) {
        const r = (m[1] ?? '').trim(), n = { I: 1, II: 2, III: 3, IV: 4 }[r] ?? r, k = m[3] ? b : ENTRY_BOOKS[n + m[2]] ?? ENTRY_BOOKS[m[2]];
        if (k) { const was = [b, c]; b = k; if (take(AT, x => { c = +(x[2] ?? x[1]); return a(x[3], m[0] + x[0]); }) || m[3] && c && take(VERSE, x => a(x[1], m[0] + x[0]))) { on = true; continue; } [b, c] = was; }
        i = from; }
      out += t[i++]; on = false;
    }
    return out;
  }).join('');
}
if (typeof module !== 'undefined') module.exports = { linkPlaces, REF_SOURCES, REF_ON, REF_NAMES, REF_FEW, readRef, chooseRefs, passageRefs, refPlace, refSide };

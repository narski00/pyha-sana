// Books and typed references ("lk 1 25", "1. Moos 12", "Gn12", "Joh. 3,16"). Aliases from Hermeneus (classics-reading-tools).
// id | Finnish name | Finnish short | English name | English short | further abbreviations
const BOOKS = `Gen|1. Mooseksen kirja|1. Moos|Genesis|Gen|gn ge 1mos 1moos genesis
Exod|2. Mooseksen kirja|2. Moos|Exodus|Exod|ex exo 2mos 2moos exodus
Lev|3. Mooseksen kirja|3. Moos|Leviticus|Lev|lv le 3mos 3moos leviticus
Num|4. Mooseksen kirja|4. Moos|Numbers|Num|nm nu 4mos 4moos numeri
Deut|5. Mooseksen kirja|5. Moos|Deuteronomy|Deut|dt de 5mos 5moos deuteronomium
Josh|Joosua|Joos|Joshua|Josh|jos jsh iosue
Judg|Tuomarien kirja|Tuom|Judges|Judg|jdg jg tuomarit iudicum
Ruth|Ruut|Ruut|Ruth|Ruth|ru rt
1Sam|1. Samuelin kirja|1. Sam|1 Samuel|1 Sam|1sa 1sm 1s
2Sam|2. Samuelin kirja|2. Sam|2 Samuel|2 Sam|2sa 2sm 2s
1Kgs|1. Kuninkaiden kirja|1. Kun|1 Kings|1 Kgs|1ki 1kg 1k
2Kgs|2. Kuninkaiden kirja|2. Kun|2 Kings|2 Kgs|2ki 2kg 2k
1Chr|1. Aikakirja|1. Aik|1 Chronicles|1 Chr|1ch 1paral
2Chr|2. Aikakirja|2. Aik|2 Chronicles|2 Chr|2ch 2paral
Ezra|Esra|Esra|Ezra|Ezra|ezr esdras
Neh|Nehemia|Neh|Nehemiah|Neh|ne
Esth|Ester|Est|Esther|Esth|es
Job|Job|Job|Job|Job|jb hiob iob
Ps|Psalmi|Ps|Psalm|Ps|psa pss psalmit psalms psalter
Prov|Sananlaskut|Snl|Proverbs|Prov|pr prv sananl
Eccl|Saarnaaja|Saarn|Ecclesiastes|Eccl|ec ecc qoh
Song|Laulujen laulu|Laul|Song of Songs|Song|so sg cant ct ksl laull korkeaveisu kv
Isa|Jesaja|Jes|Isaiah|Isa|is
Jer|Jeremia|Jer|Jeremiah|Jer|je jr
Lam|Valitusvirret|Valit|Lamentations|Lam|la
Ezek|Hesekiel|Hes|Ezekiel|Ezek|eze ezk ezechiel
Dan|Daniel|Dan|Daniel|Dan|da dn
Hos|Hoosea|Hoos|Hosea|Hos|ho osee
Joel|Jooel|Jooel|Joel|Joel|jl ioel
Amos|Aamos|Aam|Amos|Amos|am
Obad|Obadja|Ob|Obadiah|Obad|obd abdias
Jonah|Joona|Joona|Jonah|Jonah|jon
Mic|Miika|Miika|Micah|Mic|mi
Nah|Nahum|Nah|Nahum|Nah|na
Hab|Habakuk|Hab|Habakkuk|Hab|hb
Zeph|Sefanja|Sef|Zephaniah|Zeph|zep sophonias
Hag|Haggai|Hagg|Haggai|Hag|hg
Zech|Sakarja|Sak|Zechariah|Zech|zec
Mal|Malakia|Mal|Malachi|Mal|ml
Matt|Matteus|Matt|Matthew|Matt|mt mat matth
Mark|Markus|Mark|Mark|Mark|mk mr mrk marcus
Luke|Luukas|Luuk|Luke|Luke|lk lu lukas
John|Johannes|Joh|John|John|jn jhn jh
Acts|Apostolien teot|Ap.t|Acts|Acts|ac act apt
Rom|Roomalaiskirje|Room|Romans|Rom|ro rm roomalaisille
1Cor|1. Korinttilaiskirje|1. Kor|1 Corinthians|1 Cor|1co
2Cor|2. Korinttilaiskirje|2. Kor|2 Corinthians|2 Cor|2co
Gal|Galatalaiskirje|Gal|Galatians|Gal|ga
Eph|Efesolaiskirje|Ef|Ephesians|Eph|ep
Phil|Filippiläiskirje|Fil|Philippians|Phil|php pp
Col|Kolossalaiskirje|Kol|Colossians|Col|cl
1Thess|1. Tessalonikalaiskirje|1. Tess|1 Thessalonians|1 Thess|1th 1tes
2Thess|2. Tessalonikalaiskirje|2. Tess|2 Thessalonians|2 Thess|2th 2tes
1Tim|1. Timoteuskirje|1. Tim|1 Timothy|1 Tim|1ti 1tm
2Tim|2. Timoteuskirje|2. Tim|2 Timothy|2 Tim|2ti 2tm
Titus|Tituksen kirje|Tit|Titus|Titus|ti
Phlm|Filemonin kirje|Filem|Philemon|Phlm|phm flm
Heb|Heprealaiskirje|Hepr|Hebrews|Heb|hb
Jas|Jaakobin kirje|Jaak|James|Jas|jm jak
1Pet|1. Pietarin kirje|1. Piet|1 Peter|1 Pet|1pe 1pt
2Pet|2. Pietarin kirje|2. Piet|2 Peter|2 Pet|2pe 2pt
1John|1. Johanneksen kirje|1. Joh|1 John|1 John|1jn 1jo
2John|2. Johanneksen kirje|2. Joh|2 John|2 John|2jn 2jo
3John|3. Johanneksen kirje|3. Joh|3 John|3 John|3jn 3jo
Jude|Juudaksen kirje|Juud|Jude|Jude|jud
Rev|Ilmestyskirja|Ilm|Revelation|Rev|re rv apc apk
Jdt|Juuditin kirja|Juudit|Judith|Jdt|judit jdth
Wis|Viisauden kirja|Viis|Wisdom of Solomon|Wis|ws salomonviisaus sap
Tob|Tobian kirja|Tob|Tobit|Tob|tb tobias toobit toobia
Sir|Jeesus Siirakin kirja|Siir|Sirach|Sir|siirakin sirak sirakin ecclesiasticus ecclus
Bar|Baarukin kirja|Baar|Baruch|Bar|baruk baarukin
1Macc|1. Makkabealaiskirja|1. Makk|1 Maccabees|1 Macc|1mak 1mc 1makkabilaiskirja
2Macc|2. Makkabealaiskirja|2. Makk|2 Maccabees|2 Macc|2mak 2mc 2makkabilaiskirja
EsthAp|Kappaleet Esterin kirjasta|Est. lis|Additions to Esther|Add Esth|esterinlisaykset lisest gkest
Sus|Susanna|Sus|Susanna|Sus|historiasusannasta
Bel|Beel ja lohikäärme|Beel|Bel and the Dragon|Bel|belja
PrAzar|Asarian rukous ja kolmen miehen kiitosvirsi|Asar|Prayer of Azariah|Pr Azar|asarja asarjanrukous kiitosvirsi
PrMan|Manassen rukous|Man|Prayer of Manasseh|Pr Man|manasse orman
1Esd|1. Esdras (kreikkalainen Esra)|1. Esdr|1 Esdras|1 Esd|1es 1esr 3esr 3esra 3esdras kreikkalainenesra greekezra
3Macc|3. Makkabealaiskirja|3. Makk|3 Maccabees|3 Macc|3mak 3mc 3makkabilaiskirja
4Macc|4. Makkabealaiskirja|4. Makk|4 Maccabees|4 Macc|4mak 4mc 4makkabilaiskirja
AddPs|Psalmi 151|Ps 151|Psalm 151|Ps 151|ps151
PssSol|Salomon psalmit|Ps. Sal|Psalms of Solomon|Ps Sol|psalmisalomonin salomoninpsalmit salps pssal psalmssolomon
Odes|Oodit|Oodit|Odes|Odes|od ode`.split('\n').map((l, i) => { const [id, fi, fis, en, ens, al] = l.split('|'); return { id, fi, fis, en, ens, i, al: al.split(' ') }; });
// Swedish: name | short, in the same order
const SWEDISH = `1 Mosebok|1 Mos,2 Mosebok|2 Mos,3 Mosebok|3 Mos,4 Mosebok|4 Mos,5 Mosebok|5 Mos,Josua|Jos,Domarboken|Dom,Rut|Rut,1 Samuelsboken|1 Sam,2 Samuelsboken|2 Sam,1 Kungaboken|1 Kung,2 Kungaboken|2 Kung,1 Krönikeboken|1 Krön,2 Krönikeboken|2 Krön,Esra|Esra,Nehemja|Neh,Ester|Est,Job|Job,Psaltaren|Ps,Ordspråksboken|Ords,Predikaren|Pred,Höga Visan|Höga V,Jesaja|Jes,Jeremia|Jer,Klagovisorna|Klag,Hesekiel|Hes,Daniel|Dan,Hosea|Hos,Joel|Joel,Amos|Am,Obadja|Ob,Jona|Jona,Mika|Mika,Nahum|Nah,Habackuk|Hab,Sefanja|Sef,Haggai|Hagg,Sakarja|Sak,Malaki|Mal,Matteus|Matt,Markus|Mark,Lukas|Luk,Johannes|Joh,Apostlagärningarna|Apg,Romarbrevet|Rom,1 Korintierbrevet|1 Kor,2 Korintierbrevet|2 Kor,Galaterbrevet|Gal,Efesierbrevet|Ef,Filipperbrevet|Fil,Kolosserbrevet|Kol,1 Tessalonikerbrevet|1 Tess,2 Tessalonikerbrevet|2 Tess,1 Timoteusbrevet|1 Tim,2 Timoteusbrevet|2 Tim,Titusbrevet|Tit,Filemonbrevet|Filem,Hebreerbrevet|Hebr,Jakobsbrevet|Jak,1 Petrusbrevet|1 Petr,2 Petrusbrevet|2 Petr,1 Johannesbrevet|1 Joh,2 Johannesbrevet|2 Joh,3 Johannesbrevet|3 Joh,Judasbrevet|Jud,Uppenbarelseboken|Upp,Judit|Judit,Salomos vishet|Vish,Tobit|Tob,Jesus Syraks vishet|Syr,Baruk|Bar,1 Mackabeerboken|1 Mack,2 Mackabeerboken|2 Mack,Tilläggen till Ester|Till Est,Susanna|Sus,Bel och draken|Bel,Asarjas bön|Asar,Manasses bön|Man,1 Esdras (grekiska Esra)|1 Esd,3 Mackabeerboken|3 Mack,4 Mackabeerboken|4 Mack,Psalm 151|Ps 151,Salomos psalmer|Sal ps,Odernas bok|Oder`.split(',').map(x => x.split('|'));
BOOKS.forEach((b, i) => { [b.sv, b.svs] = SWEDISH[i]; });
const BOOK = Object.fromEntries(BOOKS.map(b => [b.id, b]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(iii|ii|i)(?=[\s.])/, m => String(m.length)).replace(/[\s.]+/g, '');
for (const b of BOOKS) b.keys = [...new Set([b.id, b.fi, b.fis, b.en, b.ens, b.sv, b.svs, ...b.al].map(norm))];
const NT = 39, AP = 66, RARE = 78; // where the New Testament and the Apocrypha begin, and the books of the Septuagint that KR 1933/38 does not have
// best books for what is typed: exact abbreviation first, then beginnings, the New Testament before the Old, the Apocrypha last
function booksFor(s) {
  const k = norm(s); if (!/[a-z]/.test(k)) return /^[1-5]$/.test(k) ? BOOKS.filter(b => b.keys.some(x => x.startsWith(k))) : [];
  const r = [];
  for (const b of BOOKS) { const s = b.keys.includes(k) ? 0 : b.keys.some(x => x.startsWith(k)) ? 1 : 9; if (s < 9) r.push([s, b.i < NT ? 1 : b.i < AP ? 0 : 2, b.i, b]); }
  return r.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]).map(x => x[3]);
}
// -> {books, c, v}: c and v may be missing while typing
function parseRef(raw) {
  const m = raw.trim().match(/^((?:[1-5]|iii|ii|i)?[\s.]*[^\d\s:,.][^\d]*?)[\s.]*(?:(\d+)(?:\s*[:.,\s]\s*(\d+)?(?:\s*[-–]\s*\d*)?)?)?$/i);
  if (!m) return { books: booksFor(raw) }; const b = norm(m[1]);
  // two books that stand inside others: Psalm 151 has its own place, the Letter of Jeremiah is Baruch 6
  if (/^(ps\w*|psaltaren)$/.test(b) && m[2] === '151') return { books: [BOOK.AddPs], c: 1, v: m[3] ? +m[3] : 0 };
  if (/^(jeremiank|jeremiasb|epjer|letterofj|epistleofj|jeremiankirje)/.test(b)) return { books: [BOOK.Bar], c: 6, v: +(m[3] ?? m[2] ?? 0) };
  return { books: booksFor(m[1]), c: m[2] ? +m[2] : 0, v: m[3] ? +m[3] : 0 };
}
// "xgen 1:1": the passage in a window of its own. Only when what follows the x is a passage, so that a word beginning with x can still be searched
function typed(raw) {
  const R = parseRef(raw); if (R.books.length || !/^\s*x/i.test(raw)) return { ...R, own: false, rest: raw };
  const rest = raw.replace(/^\s*x\s*/i, ''), Q = parseRef(rest); return Q.books.length ? { ...Q, own: true, rest } : { ...R, own: false, rest: raw };
}
// ---------- a text's own numbers. A printed number is "5", or "3:19" where the chapter too is another than the common one ----------
const ownNumber = (l, c) => { const [, k, v] = /^(?:(\d+):)?(.*)$/.exec(String(l)); return { c: +(k ?? c), v }; };
/** Where a text's own chapters begin among the rows of a common one: Map of row -> its chapter. Malachi 4 has none in KR 92 (3:19-24), Joel 2 a second one in the Hebrew (2:28 = 3:1) */
function ownStarts(rows, c) {
  const out = new Map(), seen = new Set(); rows.forEach((y, i) => { const o = ownNumber(y[1], c); if (/^1(?!\d)/.test(o.v) && !seen.has(o.c)) { seen.add(o.c); out.set(i, o.c); } });
  if (!seen.has(c) && rows[0]?.[0] === 1 && !/:/.test(rows[0][1])) out.set(0, c); return out;      // its verse 1 is lacking
}
/** The place of some verses, [common chapter, printed number] each, by the printed numbers: 3:19, 3:19–21, 4:14–5:1 */
function placeOf(l) {
  const a = ownNumber(l[0][1], l[0][0]), z = ownNumber(l.at(-1)[1], l.at(-1)[0]), last = z.v.split('–').at(-1); return `${a.c}:${a.v}` === `${z.c}:${z.v}` ? `${a.c}:${a.v}` : `${a.c}:${a.v.split('–')[0]}–${a.c === z.c ? '' : z.c + ':'}${last}`;
}
/** A verse as plain text; Greek and Hebrew ones are lists of [word, strong, parsing, gloss, what follows it] */
const plainOf = x => (typeof x === 'string' ? x : x.map(w => w[0] + w[4]).join('')).trim();
if (typeof module !== 'undefined') module.exports = { parseRef, typed, BOOKS, RARE, ownNumber, ownStarts, placeOf, plainOf };

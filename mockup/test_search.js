'use strict';
/* node mockup/test_search.js: search.js on the real texts in data/ (made by build.py). */
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), DATA = {}, data = f => DATA[f] ??= JSON.parse(read('data/' + f + '.json'));
const LANG = { KR38: 'fi', KJV: 'en', SV17: 'sv', NO30: 'nb', LUT: 'de', SBL: 'grc', WLC: 'hbo' };
const box = vm.createContext({
  TEXTS: Object.fromEntries(Object.entries(LANG).map(([t, l]) => [t, { l }])), esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'),
  has: (t, b) => t === 'KR38' || b in data(t), load: async p => { const [t, b] = p.split('/'); return !b ? data(t) : t === 'KR38' ? data('KR38-OT')[b] || data('KR38-NT')[b] : data(t)[b]; },
});
box.window = box; vm.runInContext(['ref.js', 'bible-search.js', 'hebrew-latin.js', 'search.js'].map(read).join('\n') + '\n;globalThis.S = { fromLatin, search: async (t, q) => { const r = await search(t, q); for (const [v, , on] of r) for (const x of [v, ...on.map(o => o[0])]) x[4] = await textAt(t, x); return r; }, marked, snippet, index, fold, STEM };', box);
const { search, marked, index } = box.S;

// "forms that belong together | words that must not come along"; the first is the dictionary form
const WORDS = {
  KR38: `henki hengen henkeä hengessä henkien hengellänsä | henkilö
    usko uskon uskoa uskoo uskovat uskoivat uskonut uskossa uskokaa | uskollinen uskalsi
    armo armon armoa armossa armonsa armostansa | armas armaani armahtaa
    rakkaus rakkauden rakkautta rakkaudessa rakkautensa | rakas rakastaa
    rakastaa rakastan rakasti rakastanut rakastavat rakastakaa | rakkaus rakas rakastajani
    vanhurskas vanhurskaan vanhurskaat vanhurskasta vanhurskaita | vanhurskaus vanha
    vanhurskaus vanhurskauden vanhurskautta vanhurskautensa | vanhurskas
    kuningas kuninkaan kuninkaat kuninkaaksi kuningasta kuninkaita | kuningatar kuninkuus
    käsi käden kättä käteen kädet käsissä kätensä käsiinsä | käsky käsittää
    leipä leivän leipää leivät leipiä | leipoi leipoja
    sota sodan sotaan sodassa sotaa | sotivat soti sotajoukko
    ihminen ihmisen ihmiset ihmistä ihmisiä ihmisten | ihme
    taivas taivaan taivaassa taivasta taivaat taivasten taivaissa | taipui
    synti synnin syntiä synnit syntien syntejä synneistä syntiensä | syntyi syntynyt syntinen
    syödä söi syönyt syövät | syy
    saada sai saa saanut saivat | saatana
    käydä kävi käy käynyt kävivät | käveli
    viedä vei vie vienyt veivät | viini
    alkaa alkoi alkanut | alas alla
    syntyä syntyi syntynyt syntyy | synti synnit
    poika pojan pojat poikansa poikia poikien pojille | pois
    isä isän isät isänsä isiensä isiä isälleen | iso isoja isäntä
    äiti äidin äitinsä äitiä äidille | äiteli
    jumala jumalan jumalaa jumalasi jumalamme jumalia jumalallekin | jumalaton jumalinen
    herra herran herraa herralle herrassa | heräjä herjaavat
    jeesus jeesuksen jeesusta jeesuksessa jeesukselle | jeesuan
    kristus kristuksen kristusta kristuksessa | kristityt
    sana sanan sanat sanoja sanaa sanansa sanojen sanoista | sanoi sanoa sanoo
    sanoa sanoi sanoo sanon sanoivat sanonut sanokaa sanottu | sana sanan sanoja
    valo valon valoa valossa | valta vala valitsi
    valta vallan valtaa vallassa valtansa | valo valtakunta valtias
    elämä elämän elämää elämässä elämänsä | elää elämme
    elää elän eli elivät elävä elävän elänyt | elämä
    kuolema kuoleman kuolemaa kuolemasta | kuoli kuollut
    kuolla kuoli kuollut kuolee kuolivat kuolleista | kuolema
    rukoilla rukoili rukoilee rukoilkaa rukoilemaan rukoillen | rukous
    rukous rukouksen rukousta rukoukseni | rukoilla
    antaa antoi antanut annan anna annetaan annettu antakaa antoivat | anteeksi anoi
    tulla tuli tulee tullut tulivat tulevat tulkaa tulette | tulta tulessa tulisi­a
    tehdä teki tekee teen tehnyt tekivät tehkää | teko tekijä tekin
    teko teot tekoja teon teoista tekonsa tekoa | te teidän teille tehän teki
    te tekin teidän teille tehän teitä | teko teot teki
    se sen sitä sekin | sekaan
    nähdä näki näkee näen nähnyt näkivät | näky näin
    voima voiman voimaa voimassa voimansa | voi voitti
    tahto tahdon tahtoa tahtoo tahtoi tahtonsa | tahtonsaan
    kansa kansan kansaa kansat kansoille kansojen | kanssa
    mies miehen miestä miehet miehiä miesten | mieli
    vaimo vaimon vaimonsa vaimoja | vaiva
    lapsi lapsen lapset lapsia lasten lapsensa | lapio
    veli veljen veljet veljensä veljiä | velka
    vesi veden vettä vedet vesiä | veti
    veri veren verta veressä | vero
    liha lihan lihaa lihassa | lihava
    ruumis ruumiin ruumiinsa ruumista | ruumenet
    sydän sydämen sydämensä sydämessä sydämet | sysi
    sielu sielun sieluni sielunsa sieluja | sielläkin
    mieli mielen mielessä mielensä mieltä | mies
    nimi nimen nimensä nimeä nimet | nimittäin
    kunnia kunnian kunniaa kunniaksi | kunnioittaa
    pyhä pyhän pyhät pyhää pyhien | pyhyys pyhäkkö pyhittää
    totuus totuuden totuutta totuudessa | tosi
    rauha rauhan rauhaa rauhassa | rauta
    ilo ilon iloa ilossa | ilta iloita
    toivo toivon toivoa toivossa | toivotti
    pelko pelon pelkoa pelossa | pelkää
    laki lain lakia laissa lakisi | laiva
    käsky käskyn käskyt käskyjä käskyjäni | käsi
    laupeus laupeuden laupeutta | laupias
    autuas autuaat autuaita | autuus
    pelastaa pelasti pelastanut pelastakaa pelastan | pelastus pelastajani
    pelastus pelastuksen pelastukseksi pelastusta | pelastuu pelastaa
    tuomio tuomion tuomiot tuomiota | tuomita
    viha vihan vihaa vihansa | vihollinen
    uhri uhrin uhreja uhriksi uhrit | uhrasi
    pappi papin papit papille pappien pappeja | papu
    profeetta profeetan profeetat profeettain profeettoja | profetoi
    seurakunta seurakunnan seurakuntaa seurakunnassa | seura
    valtakunta valtakunnan valtakuntaa valtakunnassa | valta
    temppeli temppelin temppeliin temppelissä | temmeltää
    enkeli enkelin enkelit enkeleitä enkelille | enkö
    päivä päivän päivänä päivää päivät päivinä | päin
    aika ajan aikaa aikaan aikana ajoista | ajaa aikoi
    maa maan maahan maata maassa | maja majan
    vuori vuoren vuorelle vuoret vuorten | vuoro
    tie tien tietä tiellä | tiedä tieto
    suuri suuren suurta suuret suuria | suuruus
    hyvä hyvän hyvää hyvät hyviä | hyvyys
    uusi uuden uutta uudet | uusaan
    silmä silmät silmänsä silmissä silmäni | silmitön
    huone huoneen huonetta huoneessa huoneeseen | huomata
    talo talon taloon talossa taloja | talvi
    vastata vastasi vastaa vastannut vastasivat | vastaus vastaan
    lähettää lähetti lähettänyt lähetän lähetetty | lähtee
    kutsua kutsui kutsunut kutsutaan | kutoa
    parantaa paransi parantanut parannan | parannus
    oppia oppinut oppivat | opettaa
    tuomita tuomitsee tuomitsi tuominnut tuomitkaa | tuomio
    jumalaton jumalattoman jumalattomat jumalattomia | jumala
    viisaus viisauden viisautta | viisas
    risti ristin ristiinsä ristillä | ristiinnaulita
    lammas lampaan lampaat lampaita lammasta | lampi
    päästää päästi päästän päästänyt | pääsi`,
  KJV: `love loved loveth lovest | lord\nsin sins sinned | since sing\ncome came cometh coming camest | comfort\nsay said sayest saying | sayings\nmake made maketh | mad\nman men man's | many mean
    child children | chide\nholy | hole\nmercy mercies | merchant\ncity cities | cite\npity pitieth pitied | pit pits\ncry cried crieth crying | cruse\nking kings king's | kin\nlive lived liveth | life\nbless blessed blessing blesseth | less
    speak spake speaketh spoken | spear\ngive gave given giveth | gift\nknow knew known knoweth | knock\ndie died dying | dead day\nrighteous | righteousness\nword words | world\npray prayed praying | prayer\neye eyes | yes`,
  SV17: `gud guds gudar | god\nherre herren herrens | herde\nälska älskar älskade älskat | äldste\nkonung konungen konungar | kom\nkomma kom kommer kommo | konung\ngiva gav giver givit | gäst\nsäga sade säger sagt | säd\nvälsigna välsignade välsignad | väl
    barn barnen barnet | bar\nmänniska människan människor | män\nman mannen män männen | men\ndö dog dör | död\nhand handen händer | hans\nfader faderns fäder | fara\nson sonen söner | sol\nhimmel himmelen himlar | himla\nstad staden städer | stod
    rike riket rikes | rik\nkvinna kvinnan kvinnor | kvar\nande anden andar | andra\nhjärta hjärtan hjärtas | hjälp`,
  NO30: `gud guds guder | god\nherre herren herrens | her\nelske elsker elsket | eldste\nkonge kongen konger | kom\nkomme kom kommer | konge\ngi gav gir gitt | gave gaver\nsi sa sier sagt | så\nvelsigne velsignet velsigner | vel
    barn barnet barna | bar\nmenneske mennesker mennesket | men\nmann mannen menn | men man\ndø døde dør | død\nhånd hånden hender | hånt\nfar fars fedre | fare fór\nhimmel himmelen himlene | him\nby byen byer | byrde\nrike riket rikes | rik
    kvinne kvinnen kvinner | kvinn\nnåde nåden | nå\nhjerte hjertet hjerter | hjelp\nånd ånden ånder | and`,
  LUT: `gott gottes götter | gut\nherr herrn herren | her\nlieben liebe liebet geliebet | lied\nglauben glaube glaubet glaubten | glatt\nsünde sünden | sonder\nkommen kam kommt kamen | kaum\ngeben gab gibt gegeben | gebot\nsagen sagte sagt sprichwort gesagt | sah
    sprechen sprach spricht | spreu\nleben lebte lebet | leib\nmann männer mannes | man\nkind kinder kindern | kinn\nmensch menschen | men\nweib weiber weibes | weide\nvater väter vaters vätern | wasser\nsohn söhne sohnes | so\nhaus hauses häuser | haue
    groß große größer | gras\nknecht knechte knechten | knie\nstadt städte städten | statt\nwort worte worten | wo\nherz herzen herzens | her\nnacht nächte | nach`,
};
WORDS.LUT = WORDS.LUT.replace(' sprichwort', ''); WORDS.KR38 = WORDS.KR38.replace(/\u00ad/g, '');

const places = r => r.map(([v, at]) => v.slice(0, 3).join('.') + ':' + at).join(' ');
const texts = async (t, q) => (await search(t, q)).map(([v, at]) => marked(v[4], at));
let bad = 0; const check = (ok, msg) => { if (!ok) { bad++; console.log('FAIL', msg); } };

(async () => {
  data('KR38-OT'); data('KR38-NT'); let t0 = performance.now(); await index('KR38'); const built = performance.now() - t0, times = [];
  for (const t in WORDS) {
    const D = await index(t), known = new Set(D.forms); let n = 0;
    for (const line of WORDS[t].split('\n')) {
      const [same, other] = line.split('|').map(s => s.trim().split(/\s+/)); t0 = performance.now(); const want = places(await search(t, same[0])); if (t === 'KR38') times.push(performance.now() - t0);
      const found = new Set(); for (const [v, at] of await search(t, same[0])) { const w = [...marked(v[4], at).matchAll(/<mark>(.*?)<\/mark>/g)]; for (const m of w) found.add(box.S.fold(m[1], D.l)); }
      for (const w of same) { if (known.has(w)) check(found.has(w), `${t} ${same[0]}: ${w} not found`); if (known.has(w)) check(places(await search(t, w)) === want, `${t} ${w} finds other verses than ${same[0]}`); }
      for (const w of other) check(!found.has(w), `${t} ${same[0]}: ${w} found`);
      if (process.argv[2] === '-v') console.log(t, same[0] + ':', [...found].join(' ')); n++;
    }
    console.log(t, n, 'words');
  }
  const eq = async (t, a, b) => check(places(await search(t, a)) === places(await search(t, b)) && (await search(t, a)).length, `${t}: ${a} = ${b}`);
  // possessive suffixes and -kin -han -ko, also for forms that are not in the text
  for (const w of ['armostasikin', 'armohan', 'armoko', 'armoansa']) await eq('KR38', w, 'armo');
  await eq('KR38', 'Jumalallasikin', 'jumala'); await eq('KR38', 'HENKI', 'henki');
  for (const w of ['λογος', 'λόγου', 'ΛΟΓΟΣ', 'λόγοις']) await eq('SBL', w, 'λόγος');
  await eq('SBL', 'πιστευω', 'πιστεύω'); await eq('SBL', 'ἐπίστευσεν', 'πιστεύω'); await eq('SBL', 'ἀλλ᾽', 'ἀλλά'); await eq('SBL', "δι'", 'διά'); await eq('SBL', 'μετ’', 'μετά');
  check(!(await texts('SBL', 'εἰς')).some(s => /<mark>(εἷς|ἕνα|ἓν)/i.test(s)), 'εἰς is not εἷς');
  for (const w of ['בְּרֵאשִׁית', 'בראשית']) await eq('WLC', w, 'ראשית');
  await eq('WLC', 'אֱלֹהִים', 'אלהים'); check((await search('WLC', 'ראשית'))[0][0].slice(0, 3).join() === 'Gen,1,1', 'ראשית in Gen 1:1');
  // signs
  const N = async (t, q) => (await search(t, q)).length, set = async (t, q) => new Set((await search(t, q)).map(r => r[0].slice(0, 3).join('.')));
  for (const [t, a, b, phrase, star, form] of [['KR38', 'armo', 'rauha', 'armo teille', 'armah*', 'armahti'], ['SBL', 'πιστεύω', 'θεός', 'ἐν ἀρχῇ', 'πιστ*', 'πίστιν']]) {
    const A = await set(t, a), B = await set(t, b), both = [...A].filter(x => B.has(x)).length, IN = async q => (await search(t, q)).filter(r => !r[2].length).length, near = await IN(`${a} 3 ${b}`), order = await IN(`${a} ... ${b}`);
    assert(both > 0); check(await N(t, `${a} ${b}`) === both, t + ' and'); check(await N(t, `${a} / ${b}`) === A.size + B.size - both, t + ' or'); check(await N(t, `${a} -${b}`) === A.size - both, t + ' not');
    check(near > 0 && near <= both && near === await IN(`${b} 3 ${a}`) && await N(t, `${a} 3 ${b}`) === await N(t, `${b} 3 ${a}`), t + ' near'); check(order > 0 && order <= both, t + ' order'); check(await IN(`${a} ...0 ${b}`) <= order, t + ' ...0');
    const p = await texts(t, `"${phrase}"`); check(p.length > 0 && p.every(s => phrase.split(' ').every(w => box.S.fold(s, 'fi').normalize('NFC').includes('<mark>' + w))), t + ' phrase');
    check((await texts(t, star)).some(s => s.normalize('NFC').includes(`<mark>${form}</mark>`)), t + ' star');
  }
  // a number between the words may cross a verse border, but not from book to book
  { const r = (await search('KR38', '"iankaikkinen elämä" 20 pojan')).filter(x => x[2].length), all = await search('KR38', 'usko 40 toivo'); check(r.length && r.every(([v, , on]) => on.every(o => o[0][0] === v[0])), 'across verses'); check(all.some(x => x[2].length), 'usko 40 toivo');
    for (const [v, at, on] of all.filter(x => x[2].length)) { check(at.length && on.at(-1)[1].length, 'both sides are marked ' + v.slice(0, 3)); const i = await search('KR38', 'usko'), k = await search('KR38', 'toivo'), in2 = l => [v, ...on.map(o => o[0])].some(x => l.some(y => y[0][0] === x[0] && y[0][1] === x[1] && y[0][2] === x[2])); check(in2(i) && in2(k), 'both words ' + v.slice(0, 3)); }
    const o = (await search('KR38', 'usko ... toivo')).length; check(o <= (await search('KR38', 'usko 5 toivo')).length, 'ordered within unordered'); }
  // verses (v, j) and chapters (c, l, k) between the words, against a plain count of the verses and chapters each word is in
  for (const [t, a, b] of [['KR38', 'usko', 'tappaa'], ['SBL', 'πιστεύω', 'ζωή']]) {
    const key = r => r[0].slice(0, 3).join('.'), chap = r => r[0].slice(0, 2).join('.'), A = await search(t, a), B = await search(t, b), D = await index(t), at = new Map(); for (let i = 0; i < D.n; i++) at.set(D.ref(i).slice(0, 3).join('.'), i);
    const same = [...new Set(A.map(chap))].filter(c => B.some(r => chap(r) === c)), byC = await search(t, `${a} 0l ${b}`);
    check(byC.map(chap).join() === same.join(), `${t} 0l: ${byC.length} chapters, ${same.length} expected`);
    for (const h of byC) {      // every place of either word in the chapter can be seen, in the hit or among the others
      const seen = new Set([h, ...h[3]].flatMap(x => [key(x), ...x[2].map(o => key(o))])), all = [...A, ...B].filter(r => chap(r) === chap(h)).map(key), out = all.filter(k => !seen.has(k)); check(!out.length || h[3].length, `${t} 0l ${chap(h)}: ${out} missing`);
      for (const x of [h, ...h[3]]) check([x[0], ...x[2].map(o => o[0])].every(r => r[0] + '.' + r[1] === chap(h)), t + ' 0l stays in the chapter ' + key(x));
    }
    const near = await search(t, `${a} 1j ${b}`), pairs = A.flatMap(x => B.filter(y => x[0][0] === y[0][0] && Math.abs(at.get(key(x)) - at.get(key(y))) <= 1).map(y => [key(x), key(y)]));
    check(near.length > 0 && near.every(h => h[2].length <= 1 && h[2].every(o => at.get(key(o)) - at.get(key(h)) === 1)), t + ' 1j: at most two verses');
    const got = new Set(near.flatMap(h => [key(h), ...h[2].map(o => key(o))])); check(pairs.every(([x, y]) => got.has(x) || got.has(y)) && (pairs.length > 0) === (near.length > 0), t + ' 1j: every pair is met');
    check(places(await search(t, `${a} 0v ${b}`)) === places(await search(t, `${a} ${b}`)), t + ' 0v = both in one verse');
    for (const [x, y] of [['1j', '1v'], ['0l', '0c'], ['0l', '0k'], ['1L', '1c']]) check(JSON.stringify(await search(t, `${a} ${x} ${b}`)) === JSON.stringify(await search(t, `${a} ${y} ${b}`)), `${t} ${x} = ${y}`);
    const order = await search(t, `${a} ...1j ${b}`), turned = await search(t, `${b} ...1j ${a}`); check(order.length <= near.length && order.length + turned.length >= near.length, t + ' in this order');
    check((await search(t, `${a} 1l ${b}`)).every(h => [h, ...h[2]].every(x => (x[0][0] ?? x[0]) !== undefined) && h[2].every(o => o[0][0] === h[0][0])), t + ' 1l stays in the book');
    const not = await search(t, `${a} 0l ${b} -${t === 'KR38' ? 'jumala' : 'φῶς'}`); check(not.length < byC.length && not.every(h => byC.some(x => chap(x) === chap(h))), t + ' 0l with a word left out');
  }
  { const h = (await search('KR38', 'usko 0l tappaa')).find(x => x[2].length), s = box.S.snippet(h[0][4], h[1], 2); check(s.includes('<mark>') && s.replace(/<[^>]+>/g, '').length < 90 && s.includes('…'), 'preview: ' + s); }
  check(await box.S.fromLatin('SBL', 'pistis 1v agaph') === 'πιστις 1v αγαπη' && await box.S.fromLatin('SBL', 'pistis ...0c agaph') === 'πιστις ...0c αγαπη', 'a distance is not Greek');
  for (const q of ['usko 0l jumala', 'ja 1l ja', 'herra 1l jumala 1l israel']) { t0 = performance.now(); const n = (await search('KR38', q)).length; const ms = performance.now() - t0; console.log(`KR38: ${q}: ${n} hits, ${ms.toFixed(0)} ms`); }
  // Latin letters for Greek and Hebrew
  for (const [t, q, w] of [['SBL', 'logos', 'λογος'], ['SBL', 'pistis 3 agaph', 'πιστις 3 αγαπη'], ['SBL', '"en arxh"', '"εν αρχη"'], ['SBL', 'yuxh -swma', 'ψυχη -σωμα']]) check(await box.S.fromLatin(t, q) === w, t + ' ' + q + ': ' + await box.S.fromLatin(t, q));
  for (const [q, w] of [['dabar', 'דבר'], ['shama', 'שמע'], ['bereshit', 'ראשית'], ['shalom', 'שלום'], ['melek', 'מלך']]) { const h = await box.S.fromLatin('WLC', q); check(h && places(await search('WLC', h)) === places(await search('WLC', w)) || (await search('WLC', h ?? '')).length > 50, `${q}: ${h}`); if (process.argv[2] === '-v') console.log(q, h); }
  check(await box.S.fromLatin('SBL', 'mökki') === null, 'not Greek');
  // marks: the text itself unchanged, exactly the found words marked, beside every kind of sign
  for (const [t, q] of [['KR38', 'virta'], ['KR38', 'ruoka'], ['KR38', '"eufrat virran"'], ['KR38', 'Eufrat-virran'], ['KJV', 'father'], ['LUT', 'ist'], ['NO30', "kana'an"], ['SBL', 'λόγος'], ['WLC', 'אלהים']]) {
    const D = await index(t), r = await search(t, q); check(r.length > 0, `${t} ${q}: nothing found`);
    for (const [v, at] of r) {
      const h = marked(v[4], at), plain = typeof v[4] === 'string' ? v[4] : v[4].map(w => w[0] + w[4]).join(''), i = Array.from({ length: D.n }, (_, i) => i).find(i => D.c[i] === v[1] && D.v[i] === v[2] && D.ref(i).slice(0, 4).join() === v.slice(0, 4).join()), m = [...h.matchAll(/<mark>(.*?)<\/mark>/g)].map(x => box.S.fold(x[1], D.l));
      assert.strictEqual(h.replace(/<\/?mark>/g, ''), box.esc(plain)); assert.deepStrictEqual(m, Array.from(at, k => D.forms[D.form[D.off[i] + k]]));
    }
  }
  check((await texts('KR38', 'virta')).some(s => /-<mark>virra/.test(s)), 'Eufrat-virran'); check((await texts('KJV', 'father')).some(s => /<mark>father['’]s<\/mark>/.test(s)), "father's");
  times.sort((a, b) => a - b); console.log(`KR38: index ${built.toFixed(0)} ms, a first search ${times[times.length >> 1].toFixed(0)} ms (median), ${times.at(-1).toFixed(0)} ms (slowest)`);
  t0 = performance.now(); for (let i = 0; i < 10; i++) await search('KR38', 'armo rauha'); console.log(`KR38: two words again ${((performance.now() - t0) / 10).toFixed(0)} ms`);
  console.log(bad ? bad + ' FAILED' : 'all passed'); process.exitCode = bad ? 1 : 0;
})();

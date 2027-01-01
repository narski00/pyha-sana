// Names people know instead of the catalogue's own: a Bible in its own language, a commentary by its author.
// module: [short name for the bar and tabs, full name]; every other module keeps the catalogue's name.
export const NAMES = {
  Kretzmann: ['Kretzmann', 'Kretzmann, Popular Commentary'], Jacobs: ['Jacobs', 'Lutheran Commentary (H. E. Jacobs)'], TyndaleNotes: ['Tyndale', 'Tyndale Open Study Notes'], Fathers: ['Kirkkoisät', 'Church fathers'], Targum: ['Targum', 'Targum (Onkelos, Jonathan, …)'], TargumPJ: ['Ps.-Jonatan', 'Targum Pseudo-Jonathan, Targum Sheni'],
  FinBiblia: ['Biblia 1776', 'Biblia 1776'], FinBiblia1642: ['Biblia 1642', 'Biblia 1642, alkuperäinen kirjoitusasu'], FinAgricola: ['Agricola 1548', 'Agricola 1548, alkuperäinen kirjoitusasu'], FinAgricolaNyk: ['Agricola nyk.', 'Agricola 1548, nykyinen kirjoitusasu'], FinPR92: ['KR 92', 'Kirkkoraamattu 1992'], FinRK: ['RK 2012', 'Raamattu Kansalle 2012'], FinSTLK2017: ['STLK 2017', 'Pyhä Raamattu, STLK 2017'],
  Swe1917: ['Svenska 1917', 'Bibeln 1917'], SweFolk: ['Folkbibeln', 'Svenska Folkbibeln 2015'], SweKarlXII: ['Karl XII', 'Karl XII:s Bibel 1703'], SweKarlXII1873: ['Karl XII 1873', 'Karl XII:s Bibel 1873'],
  Norsk: ['Norsk 1930', 'Bibelen 1930'], NorBroed: ['Brød NT', 'Brød, Det nye testamente'], NorSMB: ['SMB 1921', 'Studentmållagsbibelen 1921'],
  DaOT1871NT1907: ['Dansk 1871/1907', 'Bibelen 1871/1907'], DaOT1931NT1907: ['Dansk 1931/1907', 'Bibelen 1931/1907'], DaNT1819: ['Dansk NT 1819', 'Det Nye Testamente 1819'],
  GerBoLut: ['Luther 1545', 'Luther 1545, moderne Rechtschreibung'], GerMenge: ['Menge', 'Menge-Bibel 1939'], GerSch: ['Schlachter', 'Schlachter-Bibel 1951'], GerZurcher: ['Zürcher', 'Zürcher Bibel 1931'],
  GerElb1905: ['Elberfelder', 'Elberfelder Bibel 1905'], GerElb1871: ['Elberfelder 1871', 'Elberfelder Bibel 1871'], GerTafel: ['Tafelbibel', 'Tafelbibel 1911'], GerTextbibel: ['Textbibel', 'Textbibel 1906'],
  GerAlbrecht: ['Albrecht', 'Albrecht, Neues Testament und Psalmen'], GerReinhardt: ['Reinhardt', 'Reinhardt, Evangelien'], GerNeUe: ['NeÜ', 'Neue evangelistische Übersetzung'], GerGruenewald: ['Grünewald', 'Grünewaldbibel 1924'], GerAllioli1839: ['Allioli', 'Allioli-Bibel 1839'],
  Brenton: ['Brent', 'Brenton English Septuagint'], FinARK: ['ARK', 'Avoin Raamatunkäännös (ARK)'], PssSol: ['Ps. Sal', 'Psalms of Solomon (G. B. Gray, 1913)'],
  KJV: ['KJV', 'King James Version'], KJVA: ['KJV + Apocrypha', 'King James Version with Apocrypha'], ASV: ['ASV', 'American Standard Version 1901'], YLT: ['YLT', 'Young’s Literal Translation 1898'],
  Vulgate: ['Vulgata', 'Biblia Sacra Vulgata'], VulgClementine: ['Vulgata Clem.', 'Vulgata Clementina'],
  LXX: ['LXX', 'Septuaginta (Rahlfs)'], OSHB: ['OSHB', 'Open Scriptures Hebrew Bible'],
  TyndaleDictionary: ['Tyndale Dictionary', 'Tyndale Bible Dictionary'],
  JFB: ['Jamieson', 'Jamieson, Fausset & Brown'], MHC: ['Matthew Henry', 'Matthew Henry, complete'], MHCC: ['M. Henry, concise', 'Matthew Henry, concise'], Luther: ['Luther', 'Luther, selected passages'], KD: ['Keil & Delitzsch', 'Keil & Delitzsch, Old Testament'],
  CalvinCommentaries: ['Calvin', 'Calvin'], Catena: ['Catena Aurea', 'Catena Aurea (Thomas Aquinas)'], Barnes: ['Barnes', 'Barnes, New Testament'], Clarke: ['Clarke', 'Adam Clarke'], Wesley: ['Wesley', 'John Wesley'], TDavid: ['Spurgeon', 'Spurgeon, The Treasury of David'], RWP: ['Robertson', 'Robertson’s Word Pictures'],
  TSK: ['Treasury (TSK)', 'Treasury of Scripture Knowledge, cross-references'], FreAug: ['Augustin', 'Saint Augustin'], FreChry: ['Chrysostome', 'Saint Jean Chrysostome'], FreJer: ['Jérôme', 'Saint Jérôme'], Rieger: ['Rieger', 'Carl Heinrich Rieger'], MAK: ['Ansorg', 'Matthias Ansorg'], GerKingComments: ['Kingcomments', 'Kingcomments (deutsch)'],
};
// What stands on a small box: eight letters or so. The Bibles that come with the app, then by module
const ABBR = {
  KR38: 'KR38', SBL: 'SBLGNT', THGNT: 'THGNT', WLC: 'WLC',
  FinSTLK2017: 'STLK', FinRK: 'RK12', FinPR92: 'KR92', FinBiblia: '1776', FinBiblia1642: '1642', FinAgricola: 'Agricola', FinAgricolaNyk: 'Agr. nyk.', Swe1917: 'Sv 1917', SweFolk: 'Folkb.', SweKarlXII: 'Karl XII', SweKarlXII1873: 'KXII 1873', Norsk: 'Nor 1930', NorSMB: 'Nor 1921', DaOT1871NT1907: 'Da 1871', DaOT1931NT1907: 'Da 1931', DaNT1819: 'Da 1819',
  GerBoLut: 'Luther 1545', GerElb1905: 'Elberf.', GerElb1871: 'Elbf1871', GerTextbibel: 'Textb.', GerTafel: 'Tafelb.', GerReinhardt: 'Reinh.', GerGruenewald: 'Grünew.', KJVA: 'KJVA', VulgClementine: 'Vulg.Cl.',
  Kretzmann: 'Kretz.', KD: 'K&D', Jacobs: 'Jacobs', TyndaleNotes: 'Tyndale', TyndaleDictionary: 'T.Dict.', MHC: 'M.Henry', MHCC: 'MH short', JFB: 'Jamieson', CalvinCommentaries: 'Calvin', Catena: 'Catena',
  TDavid: 'Spurgeon', RWP: 'Roberts.', MAK: 'Ansorg', PNT: 'People’s', VulgGlossa: 'Glossa', FreAug: 'Aug. fr', FreChry: 'Chrys.fr', FreJer: 'Jér. fr',
  Fathers: { fi: 'Isät', en: 'Fathers', sv: 'Fäder' }, TargumPJ: { fi: 'Ps.-Jonatan', en: 'Ps.-Jonathan', sv: 'Ps.-Jonatan' },
};
/** items: [{ key, name: module, hint: the catalogue's own short name }] → { key: what stands on its box }. Never two the same */
export function abbreviations(items, ui) {
  const fixed = x => { const a = ABBR[x.name]; return typeof a === 'object' ? a[ui] ?? a.en : a; }, taken = new Set(), out = {};
  for (const x of [...items].sort((a, b) => !fixed(a) - !fixed(b))) {
    let a = fixed(x) ?? (x.hint && x.hint.length <= 8 ? x.hint : x.name);
    if (taken.has(a.toLowerCase())) a = x.name;
    for (let n = 2; taken.has(a.toLowerCase()); n++) a = `${x.name} ${n}`;
    taken.add(a.toLowerCase()); out[x.key] = a;
  }
  return out;
}

// Commentaries in the library, by kind: Lutheran and early church first, then Reformed and evangelical; what is in neither goes last.
export const KIND = Object.fromEntries([
  ['church', 'Kretzmann Jacobs Luther KD Rieger Fathers Catena FreAug FreChry FreJer VulgGlossa'],
  ['evang', 'Abbott Barnes Burkitt CalvinCommentaries Clarke DTN DutKant DutKingComments Family FreCJE Geneva GerKingComments JFB KingComments Lightfoot MAK MHC MHCC NETnotesfree PNT PorKingComments RWP Scofield TDavid TFG TyndaleDictionary TyndaleNotes Wesley'],
  ['jew', 'Targum TargumPJ'],
].flatMap(([k, names]) => names.split(' ').map(n => [n, k])));
/** The targum a module (Targum=1 or 2 in its conf) has on a book: { s: short name, n: whole name } */
export function targumOf(kind, b, ui) {
  const jon = ui === 'en' ? 'Jonathan' : 'Jonatan', torah = /^(Gen|Exod|Lev|Num|Deut)$/.test(b), whole = s => ({ s, n: 'Targum ' + s });
  if (kind === '2') return b === 'Esth' ? { s: 'Targum Sheni', n: 'Targum Sheni' } : { s: 'Ps.-' + jon, n: 'Targum Pseudo-' + jon };
  return torah ? whole('Onkelos') : /^(Josh|Judg|[12]Sam|[12]Kgs|Isa|Jer|Ezek|Hos|Joel|Amos|Obad|Jonah|Mic|Nah|Hab|Zeph|Hag|Zech|Mal)$/.test(b) ? whole(jon) : { s: 'Targum', n: 'Targum' };
}
export const RECOMMENDED = ['Kretzmann', 'Fathers', 'Luther', 'KD', 'Catena'];
// languages the phone has no name for: [Finnish, English, Swedish]
const LANGS = {
  grc: ['kreikka', 'Greek', 'grekiska'], el: ['nykykreikka', 'Modern Greek', 'nygrekiska'], he: ['nykyheprea', 'Modern Hebrew', 'nyhebreiska'], la: ['latina', 'Latin', 'latin'], hbo: ['heprea', 'Hebrew', 'hebreiska'], lzh: ['klassinen kiina', 'Classical Chinese', 'klassisk kinesiska'], cop: ['kopti', 'Coptic', 'koptiska'], cu: ['kirkkoslaavi', 'Church Slavonic', 'kyrkoslaviska'], gez: ['geez', 'Geez', 'geez'], syr: ['syyria', 'Syriac', 'syriska'], got: ['gootti', 'Gothic', 'gotiska'],
  enm: ['keskienglanti', 'Middle English', 'medelengelska'], gv: ['manksi', 'Manx', 'manx'], nd: ['pohjois-ndebele', 'North Ndebele', 'nordndebele'], tlh: ['klingon', 'Klingon', 'klingonska'], tpi: ['tok-pisin', 'Tok Pisin', 'tok pisin'], vls: ['länsiflaami', 'West Flemish', 'västflamländska'], pon: ['ponape', 'Pohnpeian', 'pohnpeiska'], kek: ['kekchi', 'Kekchi', 'kekchi'],
  azb: ['eteläazeri', 'South Azerbaijani', 'sydazerbajdzjanska'], bea: ['beaver', 'Beaver', 'beaver'], pot: ['potawatomi', 'Potawatomi', 'potawatomi'], tsg: ['tausug', 'Tausug', 'tausug'], ksw: ['s’gaw karen', 'S’gaw Karen', 's’gaw karen'], rmq: ['caló', 'Caló', 'caló'], ktu: ['kituba', 'Kituba', 'kituba'], kpl: ['kpala', 'Kpala', 'kpala'], mlf: ['mal', 'Mal', 'mal'], ppk: ['uma', 'Uma', 'uma'], sml: ['sama', 'Central Sama', 'sama'], zxx: ['ei kieltä', 'no language', 'inget språk'],
};
export const langName = (l, ui) => { if (LANGS[l]) return LANGS[l][{ fi: 0, en: 1, sv: 2 }[ui]]; try { return new Intl.DisplayNames([ui], { type: 'language' }).of(l) ?? l; } catch { return l; } };

// What the app itself contains, for the credits page: [name, by whom and on what terms, address]
export const CREDITS = [
  ['Kirkkoraamattu 1933/38', ['Vapaa teksti (public domain)', 'Public domain', 'Fri text (public domain)'], ''],
  ['The Greek New Testament: SBL Edition', ['© 2010 Society of Biblical Literature ja Logos Bible Software, CC BY 4.0', '© 2010 Society of Biblical Literature and Logos Bible Software, CC BY 4.0', '© 2010 Society of Biblical Literature och Logos Bible Software, CC BY 4.0'], 'sblgnt.com'],
  ['STEPBible', ['Kreikan ja heprean sanat käännöksineen (TAGNT, TAHOT), sanakirjat (Abbott-Smith ja BDB, lyhennetty) ja jaenumeroinnin vastaavuudet (TVTMS): STEPBible.org, Tyndale House Cambridge, CC BY 4.0. Muokattu tätä sovellusta varten.', 'Greek and Hebrew words with glosses (TAGNT, TAHOT), dictionaries (Abbott-Smith and BDB, abridged) and verse mapping (TVTMS): STEPBible.org, Tyndale House Cambridge, CC BY 4.0. Adapted for this app.', 'Grekiska och hebreiska ord med översättningar (TAGNT, TAHOT), ordböcker (Abbott-Smith och BDB, förkortade) och versnumreringens motsvarigheter (TVTMS): STEPBible.org, Tyndale House Cambridge, CC BY 4.0. Bearbetat för denna app.'], 'stepbible.org'],
  ['STEPBible: LSJ', ['Septuagintan sanojen selitykset ja ladattava LSJ-sanakirja (TFLSJ): STEPBible.org, Tyndale House Cambridge, CC BY 4.0; sanamuotojen jäsennys: Morpheus, Perseus Digital Library. Muokattu.', 'Glosses for the words of the Septuagint and the LSJ lexicon for download (TFLSJ): STEPBible.org, Tyndale House Cambridge, CC BY 4.0; analysis of the forms: Morpheus, Perseus Digital Library. Adapted.', 'Förklaringar till Septuagintas ord och lexikonet LSJ för nedladdning (TFLSJ): STEPBible.org, Tyndale House Cambridge, CC BY 4.0; formanalys: Morpheus, Perseus Digital Library. Bearbetat.'], 'stepbible.org'],
  ['Center for New Testament Restoration', ['Textus receptuksen lukutavat (KJTR) ja varhaisten käsikirjoitusten puhtaaksikirjoitukset (Alan Bunning), CC BY-SA 4.0. THGNT:n lukutavat ja SBLGNT:n laajempi apparaatti on koottu niistä ja STEPBiblen TAGNT:stä koneellisesti, samalla lisenssillä.', 'Readings of the Textus Receptus (KJTR) and transcriptions of early manuscripts (Alan Bunning), CC BY-SA 4.0. The variant readings of the THGNT and the fuller apparatus of the SBLGNT are compiled from them and STEPBible’s TAGNT by computer, under the same licence.', 'Textus receptus läsarter (KJTR) och avskrifter av tidiga handskrifter (Alan Bunning), CC BY-SA 4.0. Läsarterna till THGNT och den fylligare apparaten till SBLGNT är sammanställda av dem och STEPBibles TAGNT med dator, under samma licens.'], 'greekcntr.org'],
  ['Middle Liddell', ['Text provided by Perseus Digital Library, with funding from The Annenberg CPB/Project. Original version available for viewing and download at http://www.perseus.tufts.edu/hopper/. Vain ei-kaupalliseen käyttöön; Perseuksen arkisto antaa sen myös lisenssillä CC BY-SA. Muokattu.', 'Text provided by Perseus Digital Library, with funding from The Annenberg CPB/Project. Original version available for viewing and download at http://www.perseus.tufts.edu/hopper/. Non-commercial use only; the Perseus repository also gives it under CC BY-SA. Adapted.', 'Text provided by Perseus Digital Library, with funding from The Annenberg CPB/Project. Original version available for viewing and download at http://www.perseus.tufts.edu/hopper/. Endast för icke-kommersiellt bruk; Perseus arkiv ger den också under CC BY-SA. Bearbetat.'], ''],
  ['Viittaukset: KR 1933/38, Biblia 1776', ['Raamattujen omat viittaukset, vapaita (public domain); tekstitiedostot: finbible.net', 'The Bibles’ own cross-references, public domain; text files: finbible.net', 'Biblarnas egna hänvisningar, fria (public domain); textfiler: finbible.net'], 'finbible.net'],
  ['Mikael Agricola 1548–1552', ['Se Wsi Testamentti ja Vanhan testamentin osia, vapaa teksti (public domain); tekstitiedosto molemmin kirjoitusasuin: finbible.net. Jaenumerot KR 1933/38:n mukaan.', 'Se Wsi Testamentti and parts of the Old Testament, public domain; text file in both spellings: finbible.net. Verse numbers after KR 1933/38.', 'Se Wsi Testamentti och delar av Gamla testamentet, fri text (public domain); textfil i båda stavningarna: finbible.net. Versnummer enligt KR 1933/38.'], 'finbible.net'],
  ['Viittaukset: OpenBible.info', ['Cross references, CC BY. Vain osa viittauksista, järjestetty uudelleen.', 'Cross references, CC BY. A selection, put in a new order.', 'Cross references, CC BY. Ett urval, i ny ordning.'], 'openbible.info/labs/cross-references'],
  ['Viittaukset: Catena', ['Wilson Pruitt, CC BY-SA 4.0. Vain osa viittauksista, sijoitettu jakeille.', 'Wilson Pruitt, CC BY-SA 4.0. A selection, placed at single verses.', 'Wilson Pruitt, CC BY-SA 4.0. Ett urval, placerat vid enskilda verser.'], 'github.com/wilsonpruitt/catena'],
  ['Viittaukset: UBS Parallel Passages', ['© United Bible Societies, CC BY-SA 4.0. Jaenumerointi muutettu.', '© United Bible Societies, CC BY-SA 4.0. Verse numbering changed.', '© United Bible Societies, CC BY-SA 4.0. Versnumreringen ändrad.'], 'github.com/ubsicap/ubs-open-license'],
  ['CrossWire Bible Society', ['Ladattavat Raamatut ja selitysteokset', 'Bibles and commentaries for download', 'Biblar och kommentarer för nedladdning'], 'crosswire.org'],
  ['JSword, pysword', ['Jaenumeroinnin taulukot: samat kuin CrossWiren JSwordissa (LGPL 2.1 tai uudempi), luotu pyswordin (MIT) taulukoista', 'Verse number tables: the same as in CrossWire’s JSword (LGPL 2.1 or later), generated from pysword’s (MIT)', 'Versnumreringens tabeller: desamma som i CrossWires JSword (LGPL 2.1 eller senare), skapade ur pyswords (MIT)'], 'crosswire.org/jsword'],
  ['Septuaginta (Rahlfs)', ['Sovelluksessa on vain luettelo sen sanamuodoista, CrossWiren LXX-moduulista (ei-kaupalliseen käyttöön).', 'The app holds only a list of its word forms, from CrossWire’s LXX module (non-commercial use).', 'Appen har bara en lista över dess ordformer, ur CrossWires LXX-modul (icke-kommersiellt bruk).'], 'crosswire.org'],
  ['Literata, Figtree, Noto Serif, Gentium Plus', ['Kirjasimet, SIL Open Font License 1.1', 'Fonts, SIL Open Font License 1.1', 'Typsnitt, SIL Open Font License 1.1'], ''],
];

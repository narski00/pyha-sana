'use strict';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TEXTS = {
  KR38: { s: 'KR 33/38', n: 'Kirkkoraamattu 1933/38', l: 'fi', ln: ['suomi', 'Finnish', 'finska'] },
  SBL: { s: 'SBLGNT', n: 'SBL Greek New Testament', l: 'grc', ln: ['kreikka', 'Greek', 'grekiska'] },
  WLC: { s: 'WLC', n: 'Westminster Leningrad Codex', l: 'hbo', ln: ['heprea', 'Hebrew', 'hebreiska'] },
  KJV: { s: 'KJV', n: 'King James Version', l: 'en', ln: ['englanti', 'English', 'engelska'] },
  NO30: { s: 'Bibelen 1930', n: 'Bibelen på norsk 1930', l: 'nb', ln: ['norja', 'Norwegian', 'norska'] },
  SV17: { s: 'Bibeln 1917', n: 'Bibeln 1917', l: 'sv', ln: ['ruotsi', 'Swedish', 'svenska'] },
  LUT: { s: 'Luther', n: 'Luther 1545', l: 'de', ln: ['saksa', 'German', 'tyska'] },
};
const COMMS = { JFB: 'Jamieson–Fausset–Brown', MH: 'Matthew Henry' };
const LIB = { suomi: ['Raamattu 1992 (KR92)', 'Raamattu Kansalle 2012', 'STLK 2017', 'Biblia 1776'], English: ['World English Bible', 'Douay-Rheims', 'American Standard Version'], svenska: ['Svenska Folkbibeln 2015', 'Karl XII:s Bibel 1703'], norsk: ['Studentmållagsbibelen 1921'], Deutsch: ['Elberfelder 1905'], Latina: ['Vulgata Clementina'] };
const STR = {
  fi: { pname: 'Nimi', por: 'tai', pdays: 'päivää', pin: 'Tuo suunnitelma', psee: 'Esikatsele suunnitelmaa', pmore: 'Muokkaa', newv: 'Uusi versio', loadingU: 'Ladataan…', introB: 'Esittely', report: 'Ilmoita viasta tai toiveesta', holy: 'Pyhäpäivän tekstit', pdaily: 'joka päivä', paddb: 'Lisää kirja', pbad: 'Tämä ei ole Pyhä Sana -lukusuunnitelma', pgot: 'Tarkista ja paina Aloita', pnone: 'Suunnitelmassa ei ole yhtään kirjaa', psend: 'Jaa suunnitelma', ptellB: 'Jaa edistyminen', ptell: (n, a, z) => `${n}: ${a}/${z} päivän luvut luettu`, pbin: 'Vedä tänne kirja, jota et lue', srcs: 'Lähteet', orig: 'Alkukielistä kiinnostuneille', appar: 'SBLGNT:n tekstikriittinen apparaatti', appSbl: 'SBLGNT:n oma', appFull: 'Käsikirjoituksin', planN: 'Raamattu päivä kerrallaan', sgm: 'reunalukutapa', sga: 'liite', sgc: 'Kriittiset laitokset: THGNT, NA28, SBL, Treg ja WH', sgo: 'Kriittiset laitokset yhtä tai kahta lukuun ottamatta', sgt: 'Tyndale House 2017, vastoin useimpia kriittisiä laitoksia', sgp: 'Papyrus', sgn: 'Majuskeli', sgb: 'Bysanttilaisen tekstin reunalukutapa (Robinson–Pierpont)', sgd: 'tukee lukutapaa, ei aivan samoin sanoin', sg1: 'ensimmäinen käsi', sg2: 'korjattu teksti', cen: n => `${n - 1}00-luku`, asid: 'Muut', asidH: 'Vedä tänne käännökset ja selitykset, joita käytät harvoin.', vers: 'Käännökset', nearH: 'Vedä tähän ne, joita käytät usein.', level: 'Jakeet rinnan', missC: 'Valitsemasi kohta puuttuu selityksestä.', alt: 'toinen teksti', info: 'Näin sovellusta käytetään', plan: 'Lukusuunnitelma', pstart: 'Alkaa', plate: n => n === 1 ? 'Päivä jäljessä' : `${n} päivää jäljessä`, ptoday: 'Tänään', pthen: 'Seuraavaksi', pdone: 'Luettu', undo: 'Kumoa', wclosed: 'Ikkuna poistettu', pnew: 'Uusi suunnitelma', pprev: 'Edellinen', panew: 'Jatka tästä: tasaa loput päivät', pall: 'Lukusuunnitelma luettu loppuun', pday: 'Päivän luku valmis', pfrom: 'Alkaa', pto: 'Valmis', pn: 'Päiviä', pmin: n => `Noin ${n} minuuttia päivässä.`, pfirst: 'Ensimmäinen päivä', pstop: 'Lopeta suunnitelma', psure: 'Lopeta varmasti? Paina uudelleen', pgo: 'Aloita', po: { best: ['Paras', 'Vanha testamentti kerran, Uusi testamentti, Psalmit ja Sananlaskut kahdesti'], both: ['Perinteinen', 'Vanha ja Uusi testamentti rinnakkain, kirjojen järjestyksessä'], psalm: ['Perinteinen ja psalmi', 'Lisäksi psalmi joka päivä'], nt: ['Vain Uusi testamentti', 'Kirjojen järjestyksessä'] }, mark1: 'Merkitse', marked: 'Merkitty', unmark1: 'Poista merkintä', copy: 'Kopioi', share: 'Jaa', copied: 'Kopioitu', cfail: 'Kopiointi ei onnistunut', cRef: 'Kohta', cName: 'Käännöksen nimi', cWork: 'Selityksen nimi', cNums: 'Jakeiden numerot', cQuo: 'Lainausmerkit', gone: 'Tätä selitystä ei ole nyt puhelimessa', mall: 'Kaikki', mhelp: 'Paina jaetta tai selityksen virkettä pitkään ja valitse Merkitse.', pickv: 'Kopioi, jaa tai merkitse', ph: 'esim. lk 1 25 tai sana', go: 'Kohta tai haku', fail: 'Lataus ei onnistunut', recent: 'Äskettäin', ot: 'Vanha testamentti', ap: 'Vanhan testamentin apokryfikirjat', vars: 'Lukutavat', omit: 'puuttuu', nt: 'Uusi testamentti', first: 'aina ensin', flag: 'käännöksen alkuperä tuntematon', ai: 'tekoälyn tiivistelmä', mt: 'tekoälyn käännös', none: 'Kohtaa ei löydy', lib: 'Lisää kirjastosta', set: 'Asetukset', par: 'Rinnakkain', panes: 'Ikkunat', rows: 'Jakeittain', only: 'Mallissa vain 1. Moos, Psalmit, Luukas ja Johannes', tr: 'Käännökset', noc: 'Mallissa ei ole selitystä tähän lukuun.', lang: 'Kieli', dict: 'Kreikan sanakirja', no: 'Ei', yes: 'Kyllä', fsc: 'Koko näyttö', fsn: 'Koko näyttö ei onnistu tässä', marks: 'Kirjanmerkit', mark: 'Lisää kirjanmerkki', unmark: 'Poista kirjanmerkki', srch: 'Etsi tekstistä', hits: n => n + (n === 1 ? ' jae' : ' jaetta'), more: 'Näytä lisää', bar: 'Palkki palaa, kun napautat näytön yläreunaa', load: 'Ladataan…', wait: 'Etsitään…', how: 'Hakuohje', help: [['armo rauha', 'molemmat sanat samassa jakeessa, missä muodossa tahansa'], ['"armo ja rauha"', 'täsmälleen nämä sanat peräkkäin'], ['usko ... rakkaus', 'tässä järjestyksessä, enintään 5 sanaa välissä'], ['usko 3 rakkaus', 'enintään 3 sanaa välissä, myös jakeen rajan yli'], ['ilo / riemu', 'jompikumpi'], ['(ilo / riemu) 2 Herra', 'sulut pitävät vaihtoehdot yhdessä'], ['usko -teko', 'jakeet, joissa toista sanaa ei ole'], ['vanhursk*', 'näin alkavat sanat']], nodl: 'Mallissa ei voi ladata', back: 'Takaisin', full: 'Koko artikkeli', get: 'Lataa', dl: 'Kirjasto', ordH: 'Kaksoisnapautus avaa vain sen. Paina pitkään ja vedä: siirrä tai yhdistä pariksi', psep: 'Erota', pPP: 'Psalmit ja Sananlaskut', pAP: 'Apokryfit', pord: 'Järjestys', pown: 'Oma', pordh: 'Rivit luetaan rinnakkain, joka päivä vähän jokaisesta. Siirrä kirjaa painamalla pitkään ja vetämällä.', prow: 'rivi', prown: 'Uusi rivi', pthin: n => `Luettavaa ei riitä joka päivälle: ${n} ${n === 1 ? 'päivä' : 'päivää'} jää väliin.`, oops: 'Hupsista.', miss: 'Valitsemasi kohta puuttuu versiosta.', trby: 'Englanniksi kääntänyt', trno: 'Kääntäjä ei ole tiedossa', pub: 'Julkaistu', theme: 'Ulkoasu', auto: 'Kuten puhelin', light: 'Vaalea', dark: 'Tumma', warm: 'Lämmin', neutral: 'Neutraali', swap: 'Vaihda tämän tilalle', unpin: 'Ei enää ensin', book: 'Johdanto', allof: 'Lue koko', add: 'Näytä rinnalla', rem: 'Poista rinnalta', close: 'Sulje' },
  en: { pname: 'Name', por: 'or', pdays: 'days', pin: 'Import a plan', psee: 'Preview the plan', pmore: 'Customise', newv: 'New version', loadingU: 'Downloading…', introB: 'Introduction', report: 'Report a problem or a wish', holy: 'Holy day readings', pdaily: 'every day', paddb: 'Add a book', pbad: 'This is not a Pyhä Sana reading plan', pgot: 'Check it and press Begin', pnone: 'There is no book in the plan', psend: 'Share the plan', ptellB: 'Share my progress', ptell: (n, a, z) => `${n}: ${a} of ${z} days’ readings done`, pbin: 'Drag here a book you will not read', srcs: 'Sources', orig: 'For readers of the original languages', appar: 'Textual apparatus of the SBLGNT', appSbl: 'The SBLGNT’s own', appFull: 'With manuscripts', planN: 'The Bible a day at a time', sgm: 'margin', sga: 'appendix', sgc: 'Critical editions: THGNT, NA28, SBL, Treg and WH', sgo: 'The critical editions but one or two', sgt: 'Tyndale House 2017, against most critical editions', sgp: 'Papyrus', sgn: 'Majuscule', sgb: 'Marginal reading of the Byzantine text (Robinson–Pierpont)', sgd: 'supports the reading, not in exactly these words', sg1: 'first hand', sg2: 'corrected text', cen: n => `${n}th century`, asid: 'Others', asidH: 'Drag here the versions and commentaries you seldom use.', vers: 'Versions', nearH: 'Drag here those you often use.', level: 'Verses side by side', missC: 'The passage you chose is not in this commentary.', alt: 'the other text', info: 'How to use the app', plan: 'Reading plan', pstart: 'Begins', plate: n => n === 1 ? 'A day behind' : `${n} days behind`, ptoday: 'Today', pthen: 'Next', pdone: 'Read', undo: 'Undo', wclosed: 'Window closed', pnew: 'New plan', pprev: 'The day before', panew: 'Go on from here: spread out the rest', pall: 'Reading plan finished', pday: 'Today’s reading done', pfrom: 'Begins', pto: 'Finished by', pn: 'Days', pmin: n => `About ${n} minutes a day.`, pfirst: 'First day', pstop: 'Stop the plan', psure: 'Really stop? Press again', pgo: 'Begin', po: { best: ['Best', 'Old Testament once; New Testament, Psalms and Proverbs twice'], both: ['Traditional', 'Old and New Testament side by side, in the order of the books'], psalm: ['Traditional and a psalm', 'With a psalm every day'], nt: ['New Testament only', 'In the order of the books'] }, mark1: 'Mark', marked: 'Marked', unmark1: 'Remove mark', copy: 'Copy', share: 'Share', copied: 'Copied', cfail: 'Could not copy', cRef: 'Passage', cName: 'Name of the translation', cWork: 'Name of the commentary', cNums: 'Verse numbers', cQuo: 'Quotation marks', gone: 'This commentary is not on the phone now', mall: 'All', mhelp: 'Hold a verse or a sentence of a commentary and choose Mark.', pickv: 'Copy, share or mark', ph: 'e.g. lk 1 25 or a word', go: 'Passage or search', fail: 'The download failed', recent: 'Recent', ot: 'Old Testament', ap: 'Apocrypha', vars: 'Variant readings', omit: 'omitted', nt: 'New Testament', first: 'always first', flag: 'origin of the translation unknown', ai: 'summary by AI', mt: 'translated by AI', none: 'No such passage', lib: 'More from the library', set: 'Settings', par: 'In parallel', panes: 'Windows', rows: 'Verse by verse', only: 'The mock-up has only Genesis, Psalms, Luke and John', tr: 'Translations', noc: 'The mock-up has no commentary for this chapter.', lang: 'Language', dict: 'Greek dictionary', no: 'None', yes: 'Yes', fsc: 'Full screen', fsn: 'Full screen is not possible here', marks: 'Bookmarks', mark: 'Add a bookmark', unmark: 'Remove the bookmark', srch: 'Search the text', hits: n => n + (n === 1 ? ' verse' : ' verses'), more: 'Show more', bar: 'Tap the top edge to bring the bar back', load: 'Loading…', wait: 'Searching…', how: 'How to search', help: [['grace peace', 'both words in one verse, in any form'], ['"grace and peace"', 'exactly these words, side by side'], ['faith ... love', 'in this order, at most 5 words between'], ['faith 3 love', 'at most 3 words between, also across two verses'], ['joy / gladness', 'one or the other'], ['(joy / gladness) 2 Lord', 'brackets keep the alternatives together'], ['faith -works', 'verses without the second word'], ['righteous*', 'words that begin like this']], nodl: 'Nothing can be downloaded in the mock-up', back: 'Back', full: 'Full entry', get: 'Download', dl: 'Library', ordH: 'A double tap opens only that one. Press long and drag to move it or to make a pair', psep: 'Separate', pPP: 'Psalms and Proverbs', pAP: 'Apocrypha', pord: 'Order', pown: 'Your own', pordh: 'The rows are read side by side, a little of each every day. To move a book, press long and drag.', prow: 'row', prown: 'New row', pthin: n => `Not enough to read for every day: ${n} ${n === 1 ? 'day is' : 'days are'} left out.`, oops: 'Oops.', miss: 'The passage you chose is not in this version.', trby: 'Translated into English by', trno: 'Translator not known', pub: 'Published', theme: 'Appearance', auto: 'As the phone', light: 'Light', dark: 'Dark', warm: 'Warm', neutral: 'Neutral', swap: 'Choose another in place of', unpin: 'No longer first', book: 'Introduction', allof: 'Read all of', add: 'Show in parallel', rem: 'Remove from parallel', close: 'Close' },
  sv: { pname: 'Namn', por: 'eller', pdays: 'dagar', pin: 'Importera en plan', psee: 'Förhandsvisa planen', pmore: 'Anpassa', newv: 'Ny version', loadingU: 'Hämtar…', introB: 'Introduktion', report: 'Rapportera ett fel eller önskemål', holy: 'Helgdagens texter', pdaily: 'varje dag', paddb: 'Lägg till bok', pbad: 'Detta är ingen läsplan från Pyhä Sana', pgot: 'Kontrollera och tryck Börja', pnone: 'Det finns ingen bok i planen', psend: 'Dela planen', ptellB: 'Dela mina framsteg', ptell: (n, a, z) => `${n}: ${a} av ${z} dagars läsning klar`, pbin: 'Dra hit en bok som du inte läser', srcs: 'Källor', orig: 'För den som vill läsa grundspråken', appar: 'SBLGNT:s textkritiska apparat', appSbl: 'SBLGNT:s egen', appFull: 'Med handskrifter', planN: 'Bibeln en dag i taget', sgm: 'marginalläsart', sga: 'appendix', sgc: 'Kritiska utgåvor: THGNT, NA28, SBL, Treg och WH', sgo: 'De kritiska utgåvorna utom en eller två', sgt: 'Tyndale House 2017, mot de flesta kritiska utgåvor', sgp: 'Papyrus', sgn: 'Majuskel', sgb: 'Marginalläsart i den bysantinska texten (Robinson–Pierpont)', sgd: 'stöder läsarten, men inte med exakt dessa ord', sg1: 'första handen', sg2: 'rättad text', cen: n => `${n - 1}00-talet`, asid: 'Övriga', asidH: 'Dra hit de översättningar och kommentarer du sällan använder.', vers: 'Översättningar', nearH: 'Dra hit dem du ofta använder.', level: 'Verser sida vid sida', missC: 'Stället du valde saknas i den här kommentaren.', alt: 'den andra texten', info: 'Så använder du appen', plan: 'Läsplan', pstart: 'Börjar', plate: n => n === 1 ? 'En dag efter' : `${n} dagar efter`, ptoday: 'I dag', pthen: 'Härnäst', pdone: 'Läst', undo: 'Ångra', wclosed: 'Fönstret stängt', pnew: 'Ny plan', pprev: 'Föregående', panew: 'Fortsätt härifrån: fördela resten', pall: 'Läsplanen är klar', pday: 'Dagens läsning klar', pfrom: 'Börjar', pto: 'Klar', pn: 'Dagar', pmin: n => `Ungefär ${n} minuter om dagen.`, pfirst: 'Första dagen', pstop: 'Avsluta planen', psure: 'Verkligen avsluta? Tryck igen', pgo: 'Börja', po: { best: ['Bästa', 'Gamla testamentet en gång, Nya testamentet, Psaltaren och Ordspråksboken två gånger'], both: ['Traditionell', 'Gamla och Nya testamentet sida vid sida, i böckernas ordning'], psalm: ['Traditionell med psalm', 'Dessutom en psalm varje dag'], nt: ['Endast Nya testamentet', 'I böckernas ordning'] }, mark1: 'Markera', marked: 'Markerat', unmark1: 'Ta bort markering', copy: 'Kopiera', share: 'Dela', copied: 'Kopierat', cfail: 'Kopieringen misslyckades', cRef: 'Bibelställe', cName: 'Översättningens namn', cWork: 'Kommentarens namn', cNums: 'Versnummer', cQuo: 'Citattecken', gone: 'Kommentaren finns inte i telefonen nu', mall: 'Alla', mhelp: 'Håll fingret på en vers eller en mening i en kommentar och välj Markera.', pickv: 'Kopiera, dela eller markera', ph: 't.ex. lk 1 25 eller ett ord', go: 'Bibelställe eller sökning', fail: 'Nedladdningen misslyckades', recent: 'Senaste', ot: 'Gamla testamentet', ap: 'Apokryferna', vars: 'Läsarter', omit: 'saknas', nt: 'Nya testamentet', first: 'alltid först', flag: 'översättningens ursprung okänt', ai: 'sammanfattning av AI', mt: 'översatt av AI', none: 'Bibelstället finns inte', lib: 'Fler i biblioteket', set: 'Inställningar', par: 'Parallellt', panes: 'Fönster', rows: 'Vers för vers', only: 'Modellen har bara 1 Mosebok, Psaltaren, Lukas och Johannes', tr: 'Översättningar', noc: 'Modellen har ingen kommentar till detta kapitel.', lang: 'Språk', dict: 'Grekisk ordbok', no: 'Nej', yes: 'Ja', fsc: 'Helskärm', fsn: 'Helskärm går inte här', marks: 'Bokmärken', mark: 'Lägg till bokmärke', unmark: 'Ta bort bokmärket', srch: 'Sök i texten', hits: n => n + (n === 1 ? ' vers' : ' verser'), more: 'Visa fler', bar: 'Tryck på skärmens överkant för att få tillbaka fältet', load: 'Laddar…', wait: 'Söker…', how: 'Sökhjälp', help: [['nåd frid', 'båda orden i samma vers, i vilken form som helst'], ['"nåd och frid"', 'exakt dessa ord efter varandra'], ['tro ... kärlek', 'i denna ordning, högst 5 ord emellan'], ['tro 3 kärlek', 'högst 3 ord emellan, också över versgränsen'], ['glädje / fröjd', 'det ena eller det andra'], ['(glädje / fröjd) 2 Herren', 'parenteser håller alternativen ihop'], ['tro -gärningar', 'verser utan det andra ordet'], ['rättfärdig*', 'ord som börjar så här']], nodl: 'Inget kan laddas ner i modellen', back: 'Tillbaka', full: 'Hela artikeln', get: 'Ladda ner', dl: 'Bibliotek', ordH: 'Dubbeltryck öppnar bara den. Tryck länge och dra för att flytta eller göra ett par', psep: 'Skilj åt', pPP: 'Psaltaren och Ordspråksboken', pAP: 'Apokryferna', pord: 'Ordning', pown: 'Egen', pordh: 'Raderna läses sida vid sida, lite av varje varje dag. Flytta en bok genom att trycka länge och dra.', prow: 'raden', prown: 'Ny rad', pthin: n => `Läsningen räcker inte till alla dagar: ${n} ${n === 1 ? 'dag' : 'dagar'} hoppas över.`, oops: 'Hoppsan.', miss: 'Stället du valde saknas i den här versionen.', trby: 'Översatt till engelska av', trno: 'Översättaren är inte känd', pub: 'Utgiven', theme: 'Utseende', auto: 'Som telefonen', light: 'Ljust', dark: 'Mörkt', warm: 'Varmt', neutral: 'Neutralt', swap: 'Byt ut', unpin: 'Inte längre först', book: 'Inledning', allof: 'Läs hela', add: 'Visa parallellt', rem: 'Ta bort ur parallellen', close: 'Stäng' },
};
let S = { b: '2Tim', c: 3, v: 14, texts: ['KR38'], layout: 'panes', marks: [], first: [], order: [], aside: [], corder: [], used: [], par: [], pairs: [], cpairs: [], spaces: [], theme: 'auto', tone: 'warm', bar: true, refs: true, nums: false, refsOn: {}, com: {}, only: [], boxed: [], cols: 3, fs: 19, dict: 'AS', app: 'sbl', herm: false, anki: false, lang: 'fi', recent: [['Ps', 23, 1], ['Luke', 1, 25]] };
let USED = false;      // whether the app has been used before: a new reader is not told what is new (news.js)
try { const s = localStorage.getItem('br-mock-3'); USED = !!s; Object.assign(S, JSON.parse(s || '{}')); } catch { }
S.dict ||= 'AS';
const appar = () => S.app === 'full' ? 'SBLfull' : 'SBLapp';      // which apparatus the SBLGNT has: its own, or the fuller one with the manuscripts (tools/thgnt_apparatus.py)
// the current group (the one touched last) answers to S.b, S.c, S.v and S.texts
migrate(S); joinAll(S); oldLayouts(S); oneCom(S);
Object.assign(STR.fi, { csv: 'Hakutulokset .csv-tiedostona', csvh: ['Käännös', 'Kohta', 'Löytyneet sanat', 'Teksti'], hall: 'Kaikki', honly: 'Vain muissa käännöksissäsi', hother: 'Muissa käännöksissäsi', hplaces: n => n + (n === 1 ? ' kohta' : ' kohtaa'), hchaps: n => n + (n === 1 ? ' luku' : ' lukua'), hoth: n => n === 1 ? 'Näytä 1 muu kohta' : `Näytä ${n} muuta kohtaa`, hless: 'Piilota muut' });
Object.assign(STR.en, { csv: 'The results as a .csv file', csvh: ['Translation', 'Place', 'Words found', 'Text'], hall: 'All', honly: 'Only in your other versions', hother: 'In your other versions', hplaces: n => n + (n === 1 ? ' passage' : ' passages'), hchaps: n => n + (n === 1 ? ' chapter' : ' chapters'), hoth: n => `Show ${n} more here`, hless: 'Hide the others' });
Object.assign(STR.sv, { csv: 'Sökresultaten som .csv-fil', csvh: ['Översättning', 'Ställe', 'Funna ord', 'Text'], hall: 'Alla', honly: 'Bara i dina andra översättningar', hother: 'I dina andra översättningar', hplaces: n => n + (n === 1 ? ' ställe' : ' ställen'), hchaps: n => n + ' kapitel', hoth: n => n === 1 ? 'Visa 1 ställe till' : `Visa ${n} ställen till`, hless: 'Dölj de andra' });
STR.fi.help.splice(4, 0, ['usko 1j rakkaus', 'samassa tai viereisessä jakeessa (j = jae)'], ['usko 0l rakkaus', 'samassa luvussa; 1l: myös viereisessä (l = luku)']);
STR.en.help.splice(4, 0, ['faith 1v love', 'in the same verse or the one beside it (v = verse)'], ['faith 0c love', 'in the same chapter; 1c: also the one beside it (c = chapter)']);
STR.sv.help.splice(4, 0, ['tro 1v kärlek', 'i samma vers eller versen intill (v = vers)'], ['tro 0k kärlek', 'i samma kapitel; 1k: också kapitlet intill (k = kapitel)']);
Object.assign(STR.fi, { ver: 'Versio', loose: 'Reunat liikkuvat nyt erikseen. Kolme napautusta yhdistää ne.', bound: 'Reunat liikkuvat taas yhdessä' });
Object.assign(STR.en, { ver: 'Version', loose: 'The borders now move separately. Three taps join them again.', bound: 'The borders move together again' });
Object.assign(STR.sv, { ver: 'Version', loose: 'Kanterna rör sig nu var för sig. Tre tryck förenar dem igen.', bound: 'Kanterna rör sig tillsammans igen' });
Object.assign(STR.fi, { aiS: 'tekoäly', engl: 'Englanniksi', arOn: 'Näytä aramea', arOff: 'Piilota aramea', jew1: 'juutalainen' });
Object.assign(STR.en, { aiS: 'AI', engl: 'English', arOn: 'Show the Aramaic', arOff: 'Hide the Aramaic', jew1: 'Jewish' });
Object.assign(STR.sv, { aiS: 'AI', engl: 'Engelska', arOn: 'Visa arameiskan', arOff: 'Dölj arameiskan', jew1: 'judisk' });
Object.assign(STR.fi, { gread: 'Lukeminen', apparS: 'Apparaatti', grefs: 'Viitteet ja sanat', ginfo: 'Tietoja', toneN: 'Sävy', why: { theme: 'Kuten puhelimessa, tai aina vaalea tai tumma.', tone: 'Lämmin paperi tai neutraali.', lang: 'Valikoiden kieli. Käännökset valitaan erikseen.', below: 'Kameran vieressä; kameran alla; tai kameran alla niin, että palkki katoaa kokonaan ja teksti jatkuu kameran ohi.', nums: 'Näyttää himmeästi toisen käännöksen jaenumeron, kun se on eri.', holy: 'Seuraavan sunnuntain tai juhlan tekstit haun yhteydessä kirjojen yläpuolella.', refs: 'Muut Raamatun kohdat jakeen kohdalla.', dict: 'Kreikan sanakirja, kun sanaa napauttaa.', anki: 'Sanasta voi tehdä kortin AnkiDroidiin.', herm: 'Sanan voi avata Hermeneuksessa.', app: 'SBLGNT:n oma apparaatti, tai täydempi, jossa ovat myös käsikirjoitukset.' } });
Object.assign(STR.en, { gread: 'Reading', apparS: 'Apparatus', grefs: 'References and words', ginfo: 'About', toneN: 'Paper', why: { theme: 'As on the phone, or always light or dark.', tone: 'Warm paper or neutral.', lang: 'The language of the menus. Translations are chosen separately.', below: 'Beside the camera; below it; or below it so that the bar disappears wholly and the text runs on past the camera.', nums: 'Shows faintly the verse number of the other translation where it differs.', holy: 'The passages of the next Sunday or feast, above the books where you search.', refs: 'Other passages of the Bible at a verse.', dict: 'The Greek dictionary when a word is tapped.', anki: 'A word can be made into a card in AnkiDroid.', herm: 'A word can be opened in Hermeneus.', app: 'The apparatus of the SBLGNT itself, or a fuller one that also names the manuscripts.' } });
Object.assign(STR.sv, { gread: 'Läsning', apparS: 'Apparat', grefs: 'Hänvisningar och ord', ginfo: 'Om appen', toneN: 'Ton', why: { theme: 'Som i telefonen, eller alltid ljus eller mörk.', tone: 'Varmt papper eller neutralt.', lang: 'Menyernas språk. Översättningar väljs för sig.', below: 'Bredvid kameran; under den; eller under den så att listen försvinner helt och texten fortsätter förbi kameran.', nums: 'Visar svagt den andra översättningens versnummer när det är ett annat.', holy: 'Nästa söndags eller högtids texter ovanför böckerna vid sökningen.', refs: 'Andra bibelställen vid en vers.', dict: 'Den grekiska ordboken när man trycker på ett ord.', anki: 'Av ett ord kan man göra ett kort i AnkiDroid.', herm: 'Ett ord kan öppnas i Hermeneus.', app: 'SBLGNT:s egen apparat, eller en fylligare som också nämner handskrifterna.' } });
Object.assign(STR.fi, { pchange: 'Muuta suunnitelmaa', pchangeB: 'Tallenna muutos', pchangeN: 'Luetut päivät pysyvät luettuina. Loput jaetaan uudelleen tästä päivästä.', pwhole: 'Koko suunnitelma', psalms: 'Psalmit' });
Object.assign(STR.en, { pchange: 'Change the plan', pchangeB: 'Save the change', pchangeN: 'What has been read stays read. The rest is spread anew from today.', pwhole: 'The whole plan', psalms: 'Psalms' });
Object.assign(STR.sv, { pchange: 'Ändra planen', pchangeB: 'Spara ändringen', pchangeN: 'Lästa dagar förblir lästa. Resten fördelas på nytt från i dag.', pwhole: 'Hela planen', psalms: 'Psaltaren' });
Object.assign(STR.fi, { otherL: 'Muut kielet', unsorted: 'Kategorisoimattomat', coms: 'Selitykset', thiswin: 'Tähän ikkunaan', otl: 'VT', ntl: 'UT', fat: 'Kirkkoisät', fall: 'kaikki', fAll: 'Kaikki', fallsub: 'nimet riveinä, avataan napauttamalla', fwin: 'Kirkkoisät ikkunassa', places: n => n + (n === 1 ? ' kohta' : ' kohtaa'), notin: 'ei tässä kirjassa', shut: 'Sulje ikkuna', max: 'Enintään kahdeksan ikkunaa', split: 'Erota ikkunat', join: 'Yhdistä ikkunat', apart: 'Ikkunat kulkevat erikseen', together: 'Ikkunat kulkevat yhdessä', ownw: 'omaan ikkunaan', nothing: 'ei mitään tähän lukuun', comm: 'Selitysteos' });
Object.assign(STR.en, { otherL: 'Other languages', unsorted: 'Uncategorised', coms: 'Commentaries', thiswin: 'For this window', otl: 'OT', ntl: 'NT', fat: 'Church fathers', fall: 'all', fAll: 'All', fallsub: 'names as rows, opened by a tap', fwin: 'Church fathers in the window', places: n => n + (n === 1 ? ' place' : ' places'), notin: 'not in this book', shut: 'Close window', max: 'At most eight windows', split: 'Separate the windows', join: 'Join the windows', apart: 'The windows go apart', together: 'The windows go together', ownw: 'in a window of its own', nothing: 'nothing on this chapter', comm: 'Commentary' });
Object.assign(STR.sv, { otherL: 'Andra språk', unsorted: 'Okategoriserade', coms: 'Kommentarer', thiswin: 'För detta fönster', otl: 'GT', ntl: 'NT', fat: 'Kyrkofäderna', fall: 'alla', fAll: 'Alla', fallsub: 'namn som rader, öppnas med en tryckning', fwin: 'Kyrkofäder i fönstret', places: n => n + (n === 1 ? ' ställe' : ' ställen'), notin: 'inte i denna bok', shut: 'Stäng fönstret', max: 'Högst åtta fönster', split: 'Skilj fönstren åt', join: 'Förena fönstren', apart: 'Fönstren går för sig', together: 'Fönstren går tillsammans', ownw: 'i ett eget fönster', nothing: 'inget om detta kapitel', comm: 'Kommentar' });
// the top bar, the search page, the settings and the "Hupsista" page (1 Jan 2027)
Object.assign(STR.fi, { nobook: (b, t) => `${b} ei ole käännöksessä ${t}.`, today: 'Tänään', pbegin: 'Aloita', nonum: 'Piilota jaenumerot', gupd: 'Päivitykset', gother: 'Muut', updCheck: 'Tarkista päivitykset', updNow: 'Tarkista nyt', updNone: 'Sinulla on uusin versio', updAuto: 'Tarkista automaattisesti avatessa', showInfo: 'Näytä ⓘ yläpalkissa', guide: 'Ohjeet', sw: 'Vaihda:', dlw: 'Lataa', english: 'englanti', noneHas: 'Mikään lataamistasi käännöksistä ei sisällä sitä.', otherT: 'Muut käännökset', askGrc: 'Osaatko kreikkaa?', askNote: 'Kirja on saatavana kreikaksi.', yesDl: 'Kyllä, lataa', notMe: 'En' });
Object.assign(STR.en, { nobook: (b, t) => `${b} is not in ${t}.`, today: 'Today', pbegin: 'Start', nonum: 'Hide verse numbers', gupd: 'Updates', gother: 'Other', updCheck: 'Check for updates', updNow: 'Check now', updNone: 'You have the newest version', updAuto: 'Check automatically when opened', showInfo: 'Show ⓘ in the top bar', guide: 'Guide', sw: 'Switch to', dlw: 'Download', english: 'English', noneHas: 'None of your downloaded translations has it.', otherT: 'Other translations', askGrc: 'Do you read Greek?', askNote: 'The book is to be had in Greek.', yesDl: 'Yes, download', notMe: 'No' });
Object.assign(STR.sv, { nobook: (b, t) => `${b} finns inte i ${t}.`, today: 'I dag', pbegin: 'Börja', nonum: 'Dölj versnumren', gupd: 'Uppdateringar', gother: 'Övrigt', updCheck: 'Sök uppdateringar', updNow: 'Sök nu', updNone: 'Du har den nyaste versionen', updAuto: 'Sök automatiskt vid start', showInfo: 'Visa ⓘ i toppfältet', guide: 'Hjälp', sw: 'Byt till', dlw: 'Ladda ner', english: 'engelska', noneHas: 'Ingen av dina hämtade översättningar har den.', otherT: 'Andra översättningar', askGrc: 'Kan du grekiska?', askNote: 'Boken finns på grekiska.', yesDl: 'Ja, ladda ner', notMe: 'Nej' });
// cross-references (refs.js). rk…ru: what each source is, for the settings
Object.assign(STR.fi, { nums: 'Toisen käännöksen jaenumero', numsN: 'Himmeänä, kun numerot eroavat: 3 (5). KR 33/38:n mukaan, jos se on auki, muuten ensimmäisen ikkunan.', front: 'Jae', fronts: 'Jakeet', openv: 'Avaa', refs: 'Viittaukset', from: 'Lähde', goto: 'Siirry kohtaan', nmore: n => `Näytä ${n} lisää`, kq: 'lainaus', kf: 'esikuva', kp: 'rinnakkain', rK: 'Kirkkoraamatun omat viittaukset', rB: 'Vanhan kirkkoraamatun viittaukset', rO: 'Laajin kokoelma', rC: 'Vanha testamentti Uudessa testamentissa', rU: 'Rinnakkaiskohdat' });
Object.assign(STR.en, { nums: 'Verse number of the other Bible', numsN: 'Faintly, where the numbers differ: 3 (5). From KR 33/38 when it is open, otherwise from the first window.', front: 'Verse', fronts: 'Verses', openv: 'Open', refs: 'Cross-references', from: 'Source', goto: 'Go to the passage', nmore: n => `Show ${n} more`, kq: 'quotation', kf: 'type', kp: 'parallel', rK: 'The Finnish church Bible’s own', rB: 'The old Finnish church Bible’s own', rO: 'The largest collection', rC: 'The Old Testament in the New', rU: 'Parallel passages' });
Object.assign(STR.sv, { nums: 'Den andra bibelns versnummer', numsN: 'Svagt, när numren skiljer sig: 3 (5). Enligt KR 33/38 om den är öppen, annars enligt första fönstret.', front: 'Vers', fronts: 'Verser', openv: 'Öppna', refs: 'Hänvisningar', from: 'Källa', goto: 'Gå till stället', nmore: n => `Visa ${n} till`, kq: 'citat', kf: 'förebild', kp: 'parallell', rK: 'Finska kyrkobibelns egna hänvisningar', rB: 'Gamla finska kyrkobibelns hänvisningar', rO: 'Den största samlingen', rC: 'Gamla testamentet i det Nya', rU: 'Parallellställen' });
// the old layout, for those who do not want text beside the camera
Object.assign(STR.fi, { sgy: (a, z) => `n. ${a === z ? a : a + '–' + z} jKr.`, xrPage: 'Jaesivulla', xrAfter: 'Jakeen jälkeen', xrMargin: 'Marginaalissa', occAll: 'Esiintymät', occs: (n, v) => n + (n === 1 ? ' esiintymä' : ' esiintymää') + ' (' + v + ' jakeessa)', occForm: 'Tämä muoto', backs: 'Takaisin hakuun', fsize: 'Tekstin koko', fless: 'Pienempi', fmore: 'Suurempi', fsame: 'Sama koko kaikkiin' });
Object.assign(STR.fi, { edit: 'Ikkunoiden muokkaus', eok: 'Valmis', bin: 'Roskakori', addw: 'Lisää ikkuna', works: 'Työpöydät', wnew: 'Tallenna nykyiset ikkunat', wnewH: 'Uusi työpöytä', wone: 'Työpöytä', ereset: 'Automaattinen asettelu', eresetT: 'Automaattinen asettelu', esave: 'Tallenna työpöytä', wsaved: 'Tallennettu', pename: 'Nimeä tai poista', wsave: 'Tallenna', wdel: 'Poista', wover: n => `Korvataanko työpöytä ”${n}”?`, wrepl: 'Korvaa', wnewas: 'Tallenna uutena', cancel: 'Peruuta', wgone: 'Poistettu', copyv: 'Kopioi' });
Object.assign(STR.en, { sgy: (a, z) => `c. AD ${a === z ? a : a + '–' + z}`, xrPage: 'Verse page', xrAfter: 'After the verse', xrMargin: 'In the margin', occAll: 'Occurrences', occs: (n, v) => n + (n === 1 ? ' occurrence' : ' occurrences') + ' (in ' + v + (v === 1 ? ' verse)' : ' verses)'), occForm: 'This form', backs: 'Back to the search', fsize: 'Text size', fless: 'Smaller', fmore: 'Larger', fsame: 'Same size in all windows' });
Object.assign(STR.en, { edit: 'Arranging the windows', eok: 'Done', bin: 'Trash can', addw: 'Add a window', works: 'Workspaces', wnew: 'Save the windows now open', wnewH: 'New workspace', wone: 'Workspace', ereset: 'Automatic layout', eresetT: 'Automatic layout', esave: 'Save workspace', wsaved: 'Saved', pename: 'Rename or delete', wsave: 'Save', wdel: 'Delete', wover: n => `Replace the workspace “${n}”?`, wrepl: 'Replace', wnewas: 'Save as new', cancel: 'Cancel', wgone: 'Deleted', copyv: 'Copy' });
Object.assign(STR.sv, { sgy: (a, z) => `ca ${a === z ? a : a + '–' + z} e.Kr.`, xrPage: 'Verssidan', xrAfter: 'Efter versen', xrMargin: 'I marginalen', occAll: 'Förekomster', occs: (n, v) => n + (n === 1 ? ' förekomst' : ' förekomster') + ' (i ' + v + (v === 1 ? ' vers)' : ' verser)'), occForm: 'Denna form', backs: 'Tillbaka till sökningen', fsize: 'Textstorlek', fless: 'Mindre', fmore: 'Större', fsame: 'Samma storlek i alla fönster' });
Object.assign(STR.sv, { edit: 'Ordna fönstren', eok: 'Klar', bin: 'Papperskorg', addw: 'Lägg till fönster', works: 'Skrivbord', wnew: 'Spara de öppna fönstren', wnewH: 'Nytt skrivbord', wone: 'Skrivbord', ereset: 'Automatisk layout', eresetT: 'Automatisk layout', esave: 'Spara skrivbordet', wsaved: 'Sparat', pename: 'Byt namn eller ta bort', wsave: 'Spara', wdel: 'Ta bort', wover: n => `Ersätta skrivbordet ”${n}”?`, wrepl: 'Ersätt', wnewas: 'Spara som nytt', cancel: 'Avbryt', wgone: 'Borttaget', copyv: 'Kopiera' });
Object.assign(STR.fi, { apE: 'Muut idän kirkkojen kirjat', apL: 'Septuagintan liite', apT: 'Apokryfikirjat', apInfo: 'tietoa', apNotes: [
  '<p><q>Kirjat, jotka ei ole Hebrean Bibliassa, ja sen tähden ei muiden pyhän Raamatun Kirjain vertaiset, mutta kuitenkin ovat hyödylliset.</q><br><small>Biblia 1776</small></p><p>Luther vuoden 1534 Raamatussaan: <q>Kirjoja, joita ei pidetä Pyhän Raamatun veroisina, mutta jotka kuitenkin ovat hyödyllisiä ja hyviä lukea.</q><br><small>Oma suomennoksemme saksasta</small></p>',
  '<p>Nämä ovat joidenkin idän kirkkojen Raamatuissa, mutta eivät Lutherin eivätkä Rooman kirkon Raamatussa.</p><p>4. Makkabealaiskirja on kreikkalaisessa Raamatussa vain liitteenä.</p>',
  '<p><b>Salomon psalmit</b> on säilynyt Septuagintan yhteydessä, mutta se ei kuulu minkään kirkon kaanoniin.</p><p><b>Oodit</b> on kokoelma jumalanpalveluksessa laulettuja kiitosvirsiä. Useimmat ovat Raamatusta, ja yksi on Manassen rukous.</p>'] });
Object.assign(STR.en, { apE: 'Other books of the Eastern churches', apL: 'Appendix of the Septuagint', apT: 'The Apocrypha', apInfo: 'about these books', apNotes: [
  '<p>Luther in his Bible of 1534: <q>Books which are not held equal to the Holy Scripture, and yet are useful and good to read.</q><br><small>Our own translation from the German</small></p>',
  '<p>These are in the Bibles of some Eastern churches, but not in Luther’s or in the Roman Catholic Bible.</p><p>In the Greek Bible 4 Maccabees is only an appendix.</p>',
  '<p>The <b>Psalms of Solomon</b> have come down with the Septuagint, but belong to no church’s canon.</p><p>The <b>Odes</b> are a collection of songs of praise sung in worship. Most are from the Bible, and one is the Prayer of Manasseh.</p>'] });
Object.assign(STR.sv, { apE: 'Östkyrkornas övriga böcker', apL: 'Septuagintas bihang', apT: 'Apokryferna', apInfo: 'om böckerna', apNotes: [
  '<p>Luther i sin bibel 1534: <q>Böcker som inte hålls lika med den Heliga Skrift, men som ändå är nyttiga och goda att läsa.</q><br><small>Vår egen översättning från tyskan</small></p>',
  '<p>Dessa finns i några östliga kyrkors biblar, men varken i Luthers eller i den romersk-katolska bibeln.</p><p>I den grekiska bibeln står Fjärde Mackabeerboken bara som bihang.</p>',
  '<p><b>Salomos psalmer</b> har bevarats tillsammans med Septuaginta, men hör inte till någon kyrkas kanon.</p><p><b>Oder</b> är en samling lovsånger som sjungs i gudstjänsten. De flesta är ur Bibeln, och en är Manasses bön.</p>'] });
const here = () => S.groups[S.g] ?? S.groups[0];
for (const k of ['b', 'c', 'v']) Object.defineProperty(S, k, { get: () => here()[k], set: x => { here()[k] = x; } });
Object.defineProperty(S, 'texts', { get: () => textsOf(here()), set: l => setTexts(here(), l) });
const save = () => { try { localStorage.setItem('br-mock-3', JSON.stringify(S)); } catch { } };
const LANGN = { fi: 0, en: 1, sv: 2 };
const T = k => STR[S.lang][k], bname = (b, short) => BOOK[b][S.lang + (short ? 's' : '')], tname = t => TEXTS[t]['s' + S.lang] || TEXTS[t].s;
// KR's Old Testament is the translation of 1933, its New Testament and Apocrypha of 1938
const tnameAt = (t, b) => t === 'KR38' ? BOOK[b].i < NT ? 'KR33' : 'KR38' : tname(t);
// a book and a chapter; Psalm 151 is one psalm with its number in its name, so no chapter is said
const chNo = (b, c) => b === 'AddPs' ? '' : ' ' + c, verseRef = (b, c, v, short) => bname(b, short) + (b === 'AddPs' ? ':' : ` ${c}:`) + v;

// the reader's own order; what has been downloaded since stands last
const inOrder = (o, by) => { const at = k => { const i = by.indexOf(k); return i < 0 ? 1e6 : i; }; return Object.keys(o).sort((a, b) => at(a) - at(b)); }, texts = () => inOrder(TEXTS, S.order), comms = () => inOrder(COMMS, S.corder);
const look = () => { if (S.theme === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = S.theme; document.documentElement.dataset.tone = S.tone; const bar = getComputedStyle($('#bar')).backgroundColor.match(/\d+/g).reduce((n, x) => n * 256 + +x, 0); if (look.was !== S.theme + bar) { look.was = S.theme + bar; window.SRC?.theme(S.theme, bar); } };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => look()); // the phone turns dark or light while we are open

// ---------- data ----------
const FILES = {};
// one file per text ({book: ...}), the large KR 1933/38 in two; a failed download is tried again on the next use
const file = f => FILES[f] ??= fetch('data/' + f + '.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).catch(() => { delete FILES[f]; toast(T('fail')); return null; });
const load = async p => { const [f, k] = p.split('/'); if (!k) return file(f); if (window.SRC) return SRC.load(f, k); return (await file(f === 'KR38' ? f + (BOOK[k].i < NT ? '-OT' : '-NT') : f))?.[k]; };
const SOME = new Set(['Gen', 'Ps', 'Luke', 'John']);
const has = (t, b) => t === 'KR38' ? BOOK[b].i < RARE : (window.SRC ? SRC.has(t, b) : SOME.has(b)) && (t === 'SBL' || t === 'THGNT' ? BOOK[b].i >= NT && BOOK[b].i < AP : t === 'WLC' ? BOOK[b].i < NT : true);
const verses = async (t, b, c) => has(t, b) ? (await load(t + '/' + b))?.[c] || [] : [];
// For a popup or a list that must show something: the text, or where it lacks the chapter another that has it: in the same language, else in another, the original languages last. None has it: the text itself. A window never changes its text (27 Dec 2026)
const OLD = ['grc', 'hbo'];
async function shown(b, c, list = S.texts) {
  const out = [], full = await Promise.all(list.map(async t => (await verses(t, b, c)).length > 0));
  for (const [i, t] of list.entries()) {
    let x = t; if (!full[i]) { const l = TEXTS[t].l, far = k => TEXTS[k].l === l ? 0 : OLD.includes(TEXTS[k].l) ? 2 : 1; for (const k of texts().filter(k => !list.includes(k)).sort((p, q) => far(p) - far(q))) if (!out.includes(k) && (await verses(k, b, c)).length) { x = k; break; } }
    out.push(x);
  }
  return out;
}
// a text that has the book: KR 1933/38, and for the books it lacks an open one before the others
const holder = b => BOOK[b].i < RARE ? 'KR38' : [...new Set([...S.texts, ...texts()])].find(t => TEXTS[t] && has(t, b)), there = b => !!holder(b.id);
const chapters = async b => { const t = holder(b); return t ? Math.max(0, ...Object.keys(await load(t + '/' + b) || {}).map(Number)) : 0; };
// the app (app/boot.js) gives the texts from modules on the phone instead
window.SRC?.setup({ TEXTS, COMMS, STR, S, T, $, sheet, closeSheet, closePop, closeRef, toast, draw, viewsShut: () => viewsShut(), prune: () => prune(S, k => k in TEXTS, undefined, k => k in COMMS), get PICK() { return PICK; }, get find() { return find; }, get EDIT() { return EDIT; } });
async function step(b, c, d) {
  if (c + d >= 1 && c + d <= await chapters(b)) return [b, c + d];
  const i = BOOK[b].i; let k = i + d; while (BOOKS[k] && !there(BOOKS[k])) k += d;
  const n = BOOKS[k]; return n && (i < AP) === (n.i < AP) ? [n.id, d > 0 ? 1 : await chapters(n.id)] : null;
}

// ---------- drawing a chapter ----------
// Greek and Hebrew are drawn as running text too: an element for every word (20,000 of them) made scrolling stutter. A tap finds its word, see hit().
const words = x => typeof x === 'string' ? esc(x) : `<span class="ws">${x.map(w => (w.pre ? sign(w.pre, w.own) : '') + esc(w[0]) + (w.post ? sign(w.post) : '') + esc(w[4])).join('')}</span>`;
// SBLGNT's signs for variant readings: tools/apparatus.mjs. A word gets the signs before and after it, and their notes.
const sign = (s, own) => `<i class="sg${own ? ' o' : ''}">${s}</i>`;      // o: ours, where only TR or THGNT differs and the edition has no sign
function signed(x, marks) {
  const out = x.map(w => w.slice());
  for (const [i, s, j, e, note, own] of marks) { if (own) out[i].own = 1; if (s) { out[i].pre = (out[i].pre ?? '') + s; (out[i].notes ??= []).push(note); } if (e) { out[j].post = (out[j].post ?? '') + e; (out[j].ends ??= []).push(note); } }
  return out;
}
/** For each verse of a text the number it has in the other one, where that is not the same: "5", "1–3", or "51:5" where the chapter differs too */
function otherNumbers(rows, other, c) {
  const full = l => { const [, k, a, z] = /^(?:(\d+):)?(\d+)(?:–(\d+))?/.exec(l) ?? []; return { c: +(k ?? c), a: +a, z: +(z ?? a) }; }, own = Map.groupBy(rows.keys(), i => rows[i][0]), out = [];
  for (const [v, l] of own) {
    const o = (other.get(v) ?? []).map(y => full(y[1])); if (!o.length) continue;
    const pairs = o.length === l.length ? l.map((i, k) => [i, o[k], o[k]]) : [[l[0], o[0], o.at(-1)]];
    for (const [i, p, q] of pairs) { const m = full(rows[i][1]), end = l.length === pairs.length ? m : full(rows[l.at(-1)][1]); if (m.c === p.c && m.a === p.a && end.z === q.z) continue; if (l.length > 1 && m.c === p.c && p.a >= m.a && q.z <= end.z) continue; const far = p.c !== m.c ? p.c + ':' : ''; out[i] = far + (q.c !== p.c ? `${p.a}–${q.c}:${q.z}` : q.z !== p.a ? `${p.a}–${q.z}` : p.a); }
  }
  return out;
}
// a text may lack the verse in which a passage of the plan ends (Psalm 13:6 in KR): the way on then follows the last verse before it
const endsAt = (ends, v, next = Infinity) => Object.keys(ends).filter(e => +e >= v && +e < next).map(e => ends[e]).join('');
const numBtn = (v, l, bare) => `<button class="n" data-n="${v}" data-l="${esc(l)}">${esc(bare ? ownNumber(l).v : l)}</button>`;      // bare: in running text the large numeral has told the chapter
async function drawChapter(b, c, texts, split, all = S.texts, level = false) {   // all: the Bibles of the group the window is in; level: each verse on a line of its own (evenOut)
  await planReady(); const ends = Object.fromEntries(await Promise.all([...PLAN.ends.keys()].map(k => k.split('.')).filter(k => k[0] === b && +k[1] === c).map(async k => [k[2], await planEnd(b, c, k[2])])));      // where a passage of the reading plan ends
  const el = document.createElement('section'), ws = []; el.dataset.b = b; el.dataset.c = c;
  texts = texts.map(k => half(k, b)); all = all.map(k => half(k, b));      // of a pair, the half that belongs here
  const now = all; el.now = texts;
  const beside = S.refs && S.xr && S.xr !== 'page' ? S.xr : '', [par, R, ...vs] = await Promise.all([load('para'), beside ? refsOf(b).then(x => x[c] ?? {}) : {}, ...texts.map(t => verses(t, b, c))]);
  if (texts.includes('SBL') && window.SRC) { const A = (await load(appar()))?.[b], i = texts.indexOf('SBL'); if (A) vs[i] = vs[i].map(([v, l, x]) => [v, l, A[c + '.' + v] ? signed(x, A[c + '.' + v]) : x]); }
  if (texts.includes('THGNT')) { const i = texts.indexOf('THGNT'); vs[i] = vs[i].map(([v, l, x, m]) => [v, l, m ? signed(x, m) : x]); }      // its signs come with the text (app/own.js)
  // the other numbering: KR 1933/38 where it is open, in whichever window, else the first text (S.nums, an option)
  const base = S.nums && now.length > 1 ? now.includes('KR38') ? 'KR38' : now[0] : null, bv = base && Map.groupBy(await verses(base, b, c), y => y[0]);
  if (vs.every(x => !x.length)) { el.className = 'none'; return el; }      // the window says it itself: missing()
  let h = (c === 1 || split) ? `<h2 style="--l:${Math.max(...bname(b).split(/[\s-]/).map(x => x.length))}">${esc(bname(b))}${split ? chNo(b, c) : ''}</h2>` : '';
  if (!split) {
    const t = texts[0], L = TEXTS[t].l, starts = new Set(par?.[b] || []), poem = ['Ps', 'Prov', 'Job', 'Song', 'Lam', 'Sir', 'Wis', 'PrAzar'].includes(b); let open = false, was = 0;
    const big = b === 'AddPs' ? new Map() : ownStarts(vs[0], c), noted = beside && notesBeside(R, beside, t === 'KR38');      // the large numerals: at this text's own verse 1
    const faint = base && base !== t ? otherNumbers(vs[0], bv, c) : [];
    for (const [i, [v, l, x]] of vs[0].entries()) {
      if (!open || poem || level || v !== was && starts.has(c + '.' + v)) { h += (open ? '</p>' : '') + `<p class="t ${L}${level ? ' lvl' : ''}" lang="${L}">`; open = true; }
      const [first, last] = noted ? noted(v) : ['', ''];
      h += `<span class="v" data-v="${v}">${first}${big.has(i) ? `<button class="n ch" data-n="${v}" data-l="${esc(l)}">${big.get(i)}</button>` : numBtn(v, l, true)}${faint[i] ? `<i class="rn">(${esc(faint[i])})</i>` : ''}${words(x)} ${last}</span>`; h += endsAt(ends, v, vs[0][i + 1]?.[0]); was = v; if (typeof x !== 'string') ws.push(x);
    }
    if (open) h += '</p>';
  } else {
    const all = [...new Set(vs.flatMap(x => x.map(y => y[0])))].sort((x, y) => x - y);
    const noted = beside && notesBeside(R, beside, texts[0] === 'KR38');
    for (const [k, v] of all.entries()) {
      const [first, last] = noted ? noted(v) : ['', ''];
      const main = bv?.get(v)?.[0][1] ?? vs.map(x => x.find(y => y[0] === v)).find(Boolean)[1];
      h += `<div class="row" data-v="${v}">${numBtn(v, main)}<div>${first}`;
      texts.forEach((t, i) => {
        const p = vs[i].filter(y => y[0] === v), L = TEXTS[t].l; if (!p.length) return;
        h += `<div class="t ${L}" lang="${L}" data-i="${i}"><span class="l">${esc(tnameAt(t, b))}</span>` + p.map((y, j) => (p.length > 1 || y[1] !== main ? `<span class="l">${esc(y[1])}</span>` : '') + (typeof y[2] !== 'string' && ws.push(y[2]), words(y[2]))).join(' ') + '</div>';
      });
      h += `${last}</div></div>${endsAt(ends, v, all[k + 1])}`;
    }
    texts.forEach((t, i) => { if (!vs[i].length) h += `<p class="mut"><b>${esc(tname(t))}</b>: ${T('oops')} ${T('miss')}</p>`; });
  }
  el.innerHTML = h; el.querySelectorAll('.ws').forEach((e, i) => e.words = ws[i]); return el;
}

// Cross-references beside the text (the setting): the two strongest of a verse and "+N". In the margin they stand at the line where the verse begins; a window
// too narrow for that shows them after the verse, so both are drawn and the width chooses (index.html)
function notesBeside(R, way, kr) {
  const done = new Set();
  return v => { const l = chooseRefs(R[v], S.refsOn).sort((a, z) => z.w - a.w); if (!l.length || done.has(v)) return ['', '']; done.add(v);
    const h = l.slice(0, 2).map((x, i) => `<button data-x="${i}">${esc(bname(x.b, 1))} ${refPlace(x, kr)}</button>`).join(' · ') + (l.length > 2 ? ` · <button data-x="more">+${l.length - 2}</button>` : '');
    return [way === 'margin' ? `<span class="xr xm">${h}</span>` : '', `<span class="xr${way === 'margin' ? ' xa' : ''}">${h} </span>`]; };
}
/** A tap on such a reference */
async function besideTap(by) {
  const s = by.closest('section'), b = s.dataset.b, c = +s.dataset.c, v = +by.closest('[data-v]').dataset.v; if (by.dataset.x === 'more') return verse(b, c, v, 'T');
  const kr = s.now[0] === 'KR38', l = chooseRefs((await refsOf(b))[c]?.[v], S.refsOn).sort((a, z) => z.w - a.w), x = l[+by.dataset.x], lab = by.closest('[data-v]').querySelector('.n')?.dataset.l ?? v; if (x) openRef(x, kr, { b, c, v, lab }, by);
}

// ---------- windows: those of a group hold the same chapters; the one touched leads, the others follow ----------
// A window (.pane) scrolls a very tall empty space in which the run of chapters lies at p.base. So chapters can be added above and below
// without anything moving. The followers are not scrolled by script: their run is moved by an animation tied to the leader's scrolling, which the
// browser plays together with the scrolling itself, also at speed and while the script is busy.
// P: all windows as they lie on the screen. GS: the groups now drawn, { g: the group in S.groups, P: its Bible windows, all: all its windows, lead, ... }, in the same order.
let P = [], GS = [], filling = false, BACK = null;      // BACK: where the last jump from a cross-reference came from (wayBack)
const TALL = 600000, TIED = typeof ScrollTimeline === 'function';
const cur = () => GS.find(R => R.g === here()) ?? GS[0];      // the group the bar concerns
// How the windows share the screen is a layout of splits within splits (layout.js), remembered for each number of windows, upright and turned (S.tree). To begin with
// they stand in one line, one above another or, when the phone is turned, side by side; a window dragged by its name changes it.
const turned = () => $('#panes').clientWidth > $('#panes').clientHeight * 1.15, isLevel = () => S.layout === 'level' ? 'l' : '', arrKey = n => isLevel() + (turned() ? 'w' : 'u') + n;      // verses side by side have a layout of their own
// Three taps on a cross set the borders that meet there free of each other until three more, or until the app is opened again. Windows are rectangles, so only
// one of the two directions can be broken at a time: while one is (t.v), the other moves as a whole line.
let LOOSE = false;
function tree(n = P.length) {
  const k = arrKey(n), all = S.tree ??= {}; if (!all[k] || leaves(all[k]) !== n) all[k] = firstTree(n); return inLine(all[k], LOOSE);
}
// the layout of a number of windows not seen before: one more than before, or two in a row when the rows would grow too low to read
function firstTree(n, plain) { if (isLevel()) return !turned() ? pairsOf(n, false) : n < 5 ? line_(n, 'r') : { d: 'c', k: [Math.ceil(n / 2), Math.floor(n / 2)].map(k => line_(k, 'r')), f: [.5, .5] };
  const less = !plain && S.tree?.[arrKey(n - 1)], t = n > 2 && less ? grown(less) : line_(n, turned() ? 'r' : 'c'); return n > 4 && lay(t, { x: 0, y: 0, w: 1, h: 1 }).leaf.some(b => (turned() ? b.w : b.h) < .21) ? pairsOf(n, turned()) : t; }
const EDIT = { on: false };      // the windows as cards, to move, add, change and remove them (windows.js)
// the window whose name is at this point
const nameAt = (x, y) => P.find(p => { const r = p.el.querySelector('.tag')?.getBoundingClientRect(); return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
const sum = added, mean = midOf, NEAR = .02, near = (a, b) => a !== b && a.length === b.length && a.every((_, j) => Math.abs(sum(a, j) - sum(b, j)) < NEAR), pc = x => x * 100 + '%';
const fsOf = p => p.win?.fs ?? S.fs;      // each window may have its own size of text
// the lists that the handle at moves across the other direction: the borders inside the parts that meet there
const inner = ({ t, j, c, kind, side }) => (t.v ? t.k : kind === 'cross' ? [t.k[j - 1], t.k[j]] : [t.k[kind === 'three' ? side : j]]).filter(Boolean);
function handleAt(C, at, view = f => f) {
  const { t, j, c } = at, b = C.box.get(t), main = mean((t.v ? [t.v[c - 1], t.v[c]] : [t.f]).map(f => sum(view(f), j))), other = mean(inner(at).map(x => sum(view(x.f), c)));
  return t.d === 'c' ? [b.x + other * b.w, b.y + main * b.h] : [b.x + main * b.w, b.y + other * b.h];
}
function shape() {
  const n = P.length, el = $('#panes'), D = el.querySelectorAll('.div:not(.x)'); el.classList.toggle('grid', n > 1); el.classList.toggle('two', n === 2);
  // the layout is read before the sizes are cleared: a question about the screen in between would lay out all the text once more, at a wrong width
  const t = n > 1 ? tree() : 0, C = t && lay(t, { x: 0, y: 0, w: 1, h: 1 }, undefined, LOOSE), K = knobs(t);
  P.forEach(p => { p.el.style.cssText = ''; p.el.style.setProperty('--fs', fsOf(p) + 'px'); p.el.classList.remove('low', 'lefty', 'inner'); });
  D.forEach(d => { d.style.cssText = ''; d.classList.remove('col', 'quiet', 'under', 'off'); });
  const X = extras(t ? [...K, ...C.more] : []); if (!t) return;
  C.leaf.forEach((b, i) => { Object.assign(P[i].el.style, { left: pc(b.x), top: pc(b.y), width: pc(b.w), height: pc(b.h) }); P[i].el.classList.toggle('low', b.y > .001); P[i].el.classList.toggle('lefty', b.x + b.w < .999); P[i].el.classList.toggle('inner', b.x > .001); });
  const set = (d, l) => { d.at = l; d.classList.toggle('col', l.down); Object.assign(d.style, l.down ? { left: pc(l.x), top: pc(l.y), height: pc(l.h) } : { left: pc(l.x), top: pc(l.y), right: 'auto', width: pc(l.w) }); };
  C.line.forEach((l, i) => {
    const d = D[i], ends = k => k.c === l.j && inner(k).includes(l.t); set(d, l);
    d.classList.toggle('quiet', K.some(k => (!LOOSE || k.kind === 'three') && (k.t === l.t && k.j === l.j || ends(k))));      // the handle where it meets others stands for it
    d.classList.toggle('under', K.some(k => ends(k) && l.t === k.t.k[k.j])); d.classList.toggle('off', LOOSE && l.c === undefined && sameCut(l.t, l.j));
  });
  for (const x of X) if (x.at.kind) { const [a, y] = handleAt(C, x.at); Object.assign(x.style, { left: pc(a), top: pc(y) }); } else set(x, x.at);
}
// The handles where borders meet, and when the borders are free, the parts of them that are not a window's own border (divider)
function extras(want) {
  const el = $('#panes'), key = JSON.stringify([LOOSE, want.map(w => [w.kind, w.t.d, w.side, w.down])]); let X = [...el.querySelectorAll('.x')];
  if (X.length !== want.length || X[0]?.key !== key) {
    X.forEach(x => x.remove()); X = want.map(at => {
      const x = document.createElement('div'); x.className = 'div x' + (at.kind ? ' knob' : '') + (!at.kind ? '' : at.kind === 'three' ? ' tee ' + at.t.d + at.side : LOOSE ? ' loose' : at.kind === 'tee' ? ' tee ' + at.t.d + '1' : ''); x.key = key;
      x.onpointerdown = e => { closePop(); x.setPointerCapture(e.pointerId); gridDrag(x, e); }; return x;
    }); el.append(...X);
  }
  X.forEach((x, i) => { x.style.cssText = ''; x.at = want[i]; }); return X;
}
// A border let go this near the screen's edge closes what is squeezed out
const EDGE = .07;
// Where a border catches, within 8 px: side by side at halves and thirds of the screen, one above another down to sixths
const EVENW = [[1, 2], [1, 3], [2, 3]], EVENH = [...EVENW, [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]];
function shut(list) { closing(() => {
  PRESSED.clear(); SLIDE = null; $('#panes').classList.remove('drag');      // the borders go: one still held is forgotten
  for (const p of list) for (const w of p.split ? p.R.g.wins.filter(w => w.t) : [p.win]) close(S, p.R.g, p.R.g.wins.indexOf(w));
  draw(here().v);
}); }
// Does what may close windows (act draws them anew); if it did, they can be had back as they were, for one may close a window by mistake
function closing(act) {
  const B = { ...snapshot(), g: S.g }, objs = S.groups.slice(), all = () => S.groups.flatMap(g => g.wins), key = w => w.com ? 'c' + JSON.stringify(w.com) : w.t, was = all().length; act(); if (all().length >= was) return;
  const after = all().map(key).join();
  toast(T('wclosed'), T('undo'), () => {
    closeSheet();
    if (all().map(key).join() === after && S.held === B.held && S.layout === B.layout) {      // nothing else has changed: just as it was
      S.groups = B.groups.map((g, i) => ({ ...g, wins: copy([g])[0].wins, ...S.groups.includes(objs[i]) && passage(objs[i]) })); S.g = B.g; S.tree = B.tree; S.seat = B.seat; draw.placed = true;
    } else { const left = all().map(key); for (const w of B.groups.flatMap(g => g.wins)) { const i = left.indexOf(key(w)); if (i >= 0) left.splice(i, 1); else here().wins.push(copy([{ wins: [w] }])[0].wins[0]); } }
    draw(here().v);
  });
}
const dim = list => P.forEach(p => p.el.classList.toggle('gone', list.includes(p)));
// A border: the windows follow it all the way. Those above and below only slide over one another as finished pictures; windows beside each other get their lines
// broken anew in every frame, but only the text near the screen (see thaw). The parts on each side of the border keep their proportions
// among themselves. A border under another finger stays where it is, and so do the windows beyond it; one held still itself before it is dragged changes
// only the two next to it. A handle where borders meet moves a border of each direction at once, always only its own: the borders beyond them stay.
const PRESSED = new Map();      // the borders under a finger
let SLIDE = null;      // while borders are dragged: { t, W, H, tall, raf, text: windows whose width changes, high: the windows' heights before, moved: the lists changed }
const TAPS = { n: 0, t: 0 };      // on a cross
const parentOf = (t, x) => !t ? null : t.k.includes(x) ? t : t.k.reduce((r, y) => r ?? parentOf(y, x), null);
function gridDrag(d, e0) {
  whole();
  const at = d.at, t = tree(), R = $('#panes').getBoundingClientRect(), N = at.t, knob = at.kind, full = { x: 0, y: 0, w: R.width, h: R.height }, boxOf = x => lay(t, full).box.get(x);
  // a part of a free border: from now on each column has heights of its own, if the borders inside the rows are in line
  if (LOOSE && at.c !== undefined && !N.v && !PRESSED.size && even(N) && N.k.every(x => String(x.f) === String(N.k[0].f))) { N.v = N.k[0].f.map(() => [...N.f]); inLine(t, true); }
  // f: the list of fractions changed, i: which border of it, x: the split it belongs to, c: only in that column
  const axis = (x, f, i, c) => { const col = x.d === 'r', span = () => { const b = boxOf(x); return col ? [b.x + R.left, b.w] : [b.y + R.top, b.h]; }, pos = e => { const [from, len] = span(); return ((col ? e.clientX : e.clientY) - from) / len; }, x0 = pos(e0); return { x, c, col, f, i, span, pos, x0, grab: x0 - sum(f, i), lo: 0, hi: f.length, side: 0, gone: [] }; };
  const up = parentOf(t, N), axes = knob ? [...inner(at).map(x => axis(x, x.f, at.c)), ...(N.v ? [axis(N, N.v[at.c - 1], at.j, at.c - 1), axis(N, N.v[at.c], at.j, at.c)] : [axis(N, N.f, at.j)])]
    : N.v ? [axis(N, N.v[at.c], at.j, at.c)] : up ? (up.v ? up.k : tied(up, up.k.indexOf(N), LOOSE).map(f => up.k.find(x => x && x.f === f))).map(x => axis(x, x.f, at.j)) : [axis(N, N.f, at.j)];
  const panes = (a, j) => { const out = []; let i = 0; const walk = (x, inside, col) => { if (!x) { if (inside) out.push(P[i]); i++; return; } x.k.forEach((y, k) => { const mine = x === a.x && k === j; if (mine && a.c !== undefined) y.k.forEach((q, c) => walk(q, c === a.c)); else walk(y, inside || mine); }); }; walk(t, false); return out; };
  // held still: dragged after that it changes only the two next to it; let go, the windows can be edited. Held on a window's name under it: the window is taken up
  let moved = false, alone = !!knob, held = false; const named = !PRESSED.size && nameAt(e0.clientX, e0.clientY);
  const tool = [...$('#panes').querySelectorAll('.fsw button')].find(b => { const r = b.getBoundingClientRect(); return e0.clientX >= r.left && e0.clientX <= r.right && e0.clientY >= r.top - 4 && e0.clientY <= r.bottom + 4; });      // the fathers' button lies partly under the border
  const hold = setTimeout(() => { if (PRESSED.size > 1) return; if (named) { d.onpointercancel({ type: 'pointercancel', timeStamp: 0 }); return EDIT.lift(named, e0); } held = true; if (!knob) { alone = true; d.classList.add('solo'); } navigator.vibrate?.(12); }, named ? 350 : 400);
  if (!SLIDE) { for (const p of P) { p.free(); stopGlide(p); } for (const p of P) p.f = null; SLIDE = { t, W: R.width, H: R.height, tall: false, raf: 0, text: new Map(), high: new Map(P.map(p => [p, p.el.clientHeight])), moved: new Set() }; }
  PRESSED.set(d, axes); if (axes.some(a => !a.col)) SLIDE.tall = true; $('#panes').classList.add('drag'); slide();
  d.onpointermove = e => {
    if (!moved && axes.every(a => Math.abs(a.pos(e) - a.x0) * a.span()[1] < 8)) return; if (!moved) { moved = true; clearTimeout(hold); for (const a of axes) { SLIDE.moved.add(a.f); if (a.col) a.f.forEach((_, j) => panes(a, j).forEach(freeze)); } }
    for (const me of axes) {
      const { col, f, i, pos, grab } = me, one = (col ? R.width : R.height) / me.span()[1], m = (col ? .12 : .09) * one, edge = Math.min(.3, EDGE * one), walls = [...PRESSED.values()].flat().filter(x => x !== me && x.f === f).map(x => x.i);      // f[lo] to f[hi - 1] change
      const lo = me.lo = alone ? i - 1 : Math.max(0, ...walls.filter(j => j < i)), hi = me.hi = alone ? i + 1 : Math.min(f.length, ...walls.filter(j => j > i));
      const start = sum(f, lo), end = sum(f, hi), was = sum(f, i), a = was - start, b = end - was, side = me.side = pos(e) < start + edge ? -1 : pos(e) > end - edge ? 1 : 0;
      me.gone = !side ? [] : [...f.keys()].filter(j => side < 0 ? j >= lo && j < i : j >= i && j < hi).flatMap(j => panes(me, j));
      const least = start + Math.min(a, m * a / Math.min(...f.slice(lo, i))), most = end - Math.min(b, m * b / Math.min(...f.slice(i, hi))); let to = Math.min(most, Math.max(least, pos(e) - grab));
      // it catches at even parts of the whole screen
      { const [from, len] = me.span(), all = col ? R.width : R.height, zero = from - (col ? R.left : R.top), s = !side && (col ? EVENW : EVENH).find(([p, q]) => Math.abs(zero + to * len - p / q * all) < 8), x = s && (s[0] / s[1] * all - zero) / len; me.snap = s && x >= least && x <= most ? s.join('/') : ''; if (me.snap) to = x; }
      if (!side) for (let j = lo; j < hi; j++) f[j] *= j < i ? (to - start) / a : (end - to) / b;
    }
    dim(axes.flatMap(a => a.gone)); SLIDE.raf ||= requestAnimationFrame(slide);
    const part = [...new Set(axes.map(a => a.snap).filter(Boolean))].join(' · '); if (!part) { d.em?.remove(); d.em = null; } else { if (!d.em) $('#panes').append(d.em = document.createElement('em')); const y = e.clientY - R.top; Object.assign(d.em.style, { left: Math.min(R.width - 30, Math.max(30, e.clientX - R.left)) + 'px', top: (y > 80 ? y - 54 : y + 54) + 'px' }); d.em.textContent = part; }
  };
  d.onpointerup = d.onpointercancel = e => {
    const up = e.type === 'pointerup', shutting = up ? [...new Set(axes.flatMap(a => a.gone))] : [];
    clearTimeout(hold); if (up && named && !moved && !held) nameTap(named.el.querySelector('.tag'), e.timeStamp); if (up && tool && !moved && !held) setTimeout(() => tool.click(), 60); d.onpointermove = d.onpointerup = d.onpointercancel = null; PRESSED.delete(d); d.classList.remove('solo'); d.em?.remove(); d.em = null; dim([]);
    TAPS.n = up && knob && knob !== 'three' && !moved && !held ? (e.timeStamp - TAPS.t < 500 ? TAPS.n + 1 : 1) : 0; TAPS.t = e.timeStamp;
    if (!shutting.length && PRESSED.size) return void (SLIDE.raf ||= requestAnimationFrame(slide));
    const three = TAPS.n === 3; if (three) { TAPS.n = 0; P.forEach(freeze); LOOSE = !LOOSE; navigator.vibrate?.(12); }
    const { raf, text } = SLIDE; cancelAnimationFrame(raf); settle(t, SLIDE.moved); SLIDE = null; if (shutting.length) return shut(shutting);
    $('#panes').classList.remove('drag'); shape(); for (const a of text.values()) thaw(a); for (const x of GS) { link(x, undefined, !x.P.some(linked)); fill(x); } save(); if (three) toast(T(LOOSE ? 'loose' : 'bound')); if (up && held && !moved) EDIT.set(true);
  };
}
// Let go nearly in line with the border on the other side of the cross, a border is put in line with it
function settle(t, moved) {
  if (!t) return; const line = list => { for (const f of moved) { const to = list.includes(f) && list.find(g => !moved.has(g) && near(f, g)); if (to) to.forEach((x, j) => f[j] = x); } };
  t.k.forEach((x, j) => { if (sameCut(t, j)) line([t.k[j - 1].f, x.f]); settle(x, moved); });
  if (!t.v) return; line(t.v); if (t.v.every(v => String(v) === String(t.v[0]))) { t.f = [...t.v[0]]; delete t.v; }
}
// One frame of a drag. A lower window lies over the one above it, so that nothing but its place changes.
function slide() {
  const { t, W, H, tall, text } = SLIDE, el = $('#panes'), D = el.querySelectorAll('.div:not(.x)'), top = 2 * P.length; SLIDE.raf = 0;
  const view = f => { const v = [...f]; for (const x of [...PRESSED.values()].flat()) if (x.f === f && x.side) { const { lo, i, hi, side } = x, all = sum(v, hi) - sum(v, lo), stay = side < 0 ? sum(v, hi) - sum(v, i) : sum(v, i) - sum(v, lo); for (let j = lo; j < hi; j++) v[j] = (side < 0) === (j < i) ? 0 : v[j] * all / stay; } return v; };      // squeezed out by the edge
  const C = lay(t, { x: 0, y: 0, w: W, h: H }, view, LOOSE), order = C.leaf.map((b, i) => [b.y, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  C.leaf.forEach((b, i) => {
    const s = P[i].el.style, tallness = (tall ? H : b.h) + 'px', wide = b.w + 'px'; Object.assign(s, { top: 0, left: 0, right: 'auto', zIndex: order.indexOf(i), transform: `translate(${b.x}px,${b.y}px)` });
    if (s.height !== tallness) s.height = tallness; if (b.w && s.width !== wide) s.width = wide;
  });
  const set = (d, l) => { Object.assign(d.style, { top: 0, left: 0, right: 'auto', transform: `translate(${l.x}px,${l.y}px)`, zIndex: top }); if (l.down) d.style.height = l.h + 'px'; else d.style.width = l.w + 'px'; };
  C.line.forEach((l, i) => D[i] && set(D[i], l)); let more = 0;
  for (const x of el.querySelectorAll('.x')) if (x.at.kind) { const [a, y] = handleAt(C, x.at, view); Object.assign(x.style, { top: 0, left: 0, transform: `translate(${a}px,${y}px)`, zIndex: top + 1 }); } else if (C.more[more]) set(x, C.more[more++]);
  const by = [...text.values()].map(off); [...text.keys()].forEach((p, j) => { if (by[j]) p.el.scrollTop += by[j]; });
}
// A window whose width is about to change: the verse at the reading line will stay there, and chapters and notes far from the screen are left out of the work
function freeze(p) {
  if (SLIDE.text.has(p)) return; const { top } = p.el.getBoundingClientRect(), tall = SLIDE.high.get(p), y = linked(p) ? common(p) : tall * .33, at = top + y, far = tall * (SLIDE.tall ? 2.2 : 1.5);      // its height before the drag: while rows move, all windows are as tall as the screen
  const x = [...p.run.querySelectorAll(p.com ? '.note' : '[data-v]')].find(x => x.getBoundingClientRect().bottom > at), r = x?.getBoundingClientRect();
  const still = [...p.run.children, ...p.run.querySelectorAll('.note')].map(el => [el, el.getBoundingClientRect()]).filter(([, q]) => q.bottom < top - far || q.top > top + tall + far);
  for (const [el, q] of still) { el.style.containIntrinsicHeight = q.height + 'px'; el.style.contentVisibility = 'hidden'; }
  SLIDE.text.set(p, { p, x, y, f: r ? (at - r.top) / (r.height || 1) : 0, still });
}
const off = ({ p, x, y, f }) => { if (!x) return 0; const r = x.getBoundingClientRect(); return r.top + f * r.height - p.el.getBoundingClientRect().top - y; };
function thaw(a) { for (const [el] of a.still) el.style.contentVisibility = el.style.containIntrinsicHeight = ''; a.p.el.scrollTop += off(a); }
const CHAIN = '<i><svg viewBox="0 0 16 16" aria-hidden="true"><g class="yes"><path d="M7 4.6 8.6 3a3 3 0 0 1 4.3 4.3l-1.7 1.6a3 3 0 0 1-4.2 0"/><path d="M9 11.4 7.4 13a3 3 0 0 1-4.3-4.3l1.7-1.6a3 3 0 0 1 4.2 0"/></g><g class="no"><path d="M8.6 3.4 9 3a3 3 0 0 1 4 4l-.5.6"/><path d="M7.4 12.6 7 13a3 3 0 0 1-4-4l.5-.6"/><path d="M4.4 2.4 5 4.2M2.4 4.6l1.8.6M11.6 13.6 11 11.8M13.6 11.4l-1.8-.6"/></g></svg></i>';
// between two windows: the border, by which one gives one of them more room, with the chain at its end: whole when they go together
function divider(i) {
  const d = document.createElement('div'); d.className = 'div'; d.innerHTML = `<button class="lk">${CHAIN}</button>`;
  d.firstChild.onclick = () => { const a = P[i - 1], b = P[i]; closePop(); if (a.R === b.R) split(b); else joinUp(a.R, b.R); };
  d.onpointerdown = e => { if (e.target.closest('.lk')) return; closePop(); d.setPointerCapture(e.pointerId); gridDrag(d, e); }; return d;
}
function chains() {
  $('#panes').querySelectorAll('.lk').forEach((x, i) => { const on = P[i].R === P[i + 1].R; x.setAttribute('aria-pressed', on); x.setAttribute('aria-label', T(on ? 'split' : 'join')); });
}
// A chain broken: the windows stay as they are, only as two groups
function split(p) {
  const R = p.R, i = R.all.indexOf(p); for (const q of R.all) stopGlide(q); for (const q of R.P) { const y = q.pos(); q.free(y); q.anim?.cancel(); q.anim = null; q.f = null; q.el.scrollTop = y; }
  const h = parted(S, R.g, p.wi); if (!h) return; R.dead = true; clearTimeout(R.t);
  const two = [[R.g, R.all.slice(0, i)], [h, R.all.slice(i)]].map(([g, all]) => { const Q = { g, all, P: all.filter(q => !q.com), N: all.filter(q => q.com), moved: R.moved }; for (const q of all) { q.R = Q; q.wi -= g === h ? p.wi : 0; } Q.lead = Q.P.includes(R.lead) ? R.lead : Q.P[0]; return Q; });
  GS.splice(GS.indexOf(R), 1, ...two); S.g = S.groups.indexOf((R.from ?? R.all[0]).R === two[1] ? h : R.g); chains(); P.forEach(tag); for (const Q of two) { if (Q.N.length) Q.cur = R.cur; link(Q); fill(Q); Q.N.forEach(fillNotes); } title(); save(); toast(T('apart'));
}
// made whole: they meet where one last scrolled
function joinUp(A, B) {
  const from = B.g === here() ? B.g : A.g, left = join(S, A.g, B.g, from); if (left) S.recent = remember(S.recent, left);
  draw(S.v, false, A.g); toast(T('together'));
}
// Where every verse starts, in px from the top of the run: top is the upper edge of the line in which it starts, y the middle of that line. Where in the line it starts does
// not count: it did, and a verse stood up to a line higher in one window than in the next.
function geo(p) {
  if (STILL.size) { [...STILL.keys()].forEach(wake); if (PZ.a) keep(); }
  const { run } = p, fs = fsOf(p), own = [gen, fs, p.el.clientWidth].join(), key = [own, run.childElementCount, run.firstElementChild?.dataset.b, run.firstElementChild?.dataset.c].join(); if (p.G?.key === key) return p.G;
  const G = { key, list: [], at: new Map(), h: tallOf(run) }, zero = run.getBoundingClientRect().top;
  for (const s of run.children) {
    if (s.key !== own) {
      const R = s.getBoundingClientRect(); s.key = own; s.pos = [];
      for (const x of s.querySelectorAll('[data-v]')) { const r = x.getClientRects()[0]; if (r) s.pos.push([+x.dataset.v, r.top - R.top, p.level ? (x.closest('.lvl') ?? x).getBoundingClientRect().top - R.top + S.fs * .8 : r.top - R.top + (p.split ? fs * .8 : r.height / 2)]); }
    }
    const y = fine(s.getBoundingClientRect().top - zero), b = s.dataset.b, c = +s.dataset.c, add = (v, top, f) => { const k = `${b}.${c}.${v}`; if (!G.at.has(k)) { const e = { k, b, c, v, top, y: f }; G.at.set(k, e); G.list.push(e); } };
    add(0, y, y); for (const [v, top, f] of s.pos) add(v, y + top, y + f);
  }
  return p.G = G;
}
// Place in window a -> the same place in window b, exact at all times: a verse begins at the common line in both at once, and between two beginnings
// they go evenly. Of verses that begin on one line in either window only the first counts, so that the way back is the same. f.X: the places where the speed changes
let gen = 0;
// scripts stand at different heights in their lines (Hebrew lower): the others are moved down as much, so that verses side by side begin on one line
function baselines(l, key) {      // once for each setting: measured anew by another chapter's first line the letters would move
  if (l.every(p => p.padded === key)) return; const at = l.map(p => { p.run.style.removeProperty('--pad'); const e = p.run.querySelector('.lvl .v'); if (!e) return null; const i = document.createElement('i'); i.className = 'bl'; e.prepend(i); const y = i.getBoundingClientRect().top - e.closest('.lvl').getBoundingClientRect().top; i.remove(); return y; });
  const most = Math.max(...at.filter(y => y !== null)); l.forEach((p, i) => { if (at[i] !== null) p.run.style.setProperty('--pad', dots(most - at[i]) + 'px'); }); if (!at.includes(null)) l.forEach(p => { p.padded = key; });
}
/** Verses side by side: in windows of one group that stand in the same row every verse is as high as in the one where it is highest, so that they all begin level. A verse that a
 *  window lacks leaves its room empty. What is read stays where it is. Done again only when a width, a size of text or the letters have changed, or chapters have come */
function evenOut(R) {
  if (!R.P[0]?.level) return; if (STILL.size) { [...STILL.keys()].forEach(wake); if (PZ.a) keep(); }
  const lines = new Map(); for (const p of R.P) { const k = p.el.style.top + p.el.style.height; lines.set(k, [...lines.get(k) ?? [], p]); }
  for (const l of lines.values()) {
    const key = [gen, S.fs, ...l.map(p => fsOf(p) + '/' + p.el.clientWidth + p.texts)].join(), todo = [...l[0].run.children].map((_, i) => l.map(p => p.run.children[i])).filter(s => s.some(x => x && x.evened !== key)); if (!todo.length) continue;
    baselines(l, key);
    const at = l.map(p => { const y = p.pos() - p.base + common(p), s = [...p.run.children].find(s => s.offsetTop + s.offsetHeight > y), x = s && ([...s.children].find(e => s.offsetTop + e.offsetTop + e.offsetHeight > y) ?? s); return [x, x && topIn(p, x)]; });
    const V = todo.map(s => s.map(x => x ? [...x.querySelectorAll('.lvl')] : [])), H2 = todo.map(s => s.map(x => x?.querySelector('h2')).filter(Boolean)), high = e => Math.ceil(tallOf(e) * grid() - .004) / grid(), to = x => exact(Math.round(x * grid()) * 64);      // whole pixels, so that every verse begins on one
    todo.forEach((s, i) => { s.forEach(x => x && (x.style.minHeight = '')); H2[i].forEach(e => e.style.minHeight = ''); V[i].flat().forEach(e => e.style.minHeight = e.style.marginTop = ''); });
    const sizes = V.map(s => s.map(w => w.map(e => [+e.firstElementChild.dataset.v, high(e), e]))), heads = H2.map(h => Math.max(0, ...h.map(high)));
    sizes.forEach((s, i) => {
      H2[i].forEach(e => e.style.minHeight = to(heads[i])); const most = new Map(); apart(s);
      for (const w of s) { const own = new Map(); for (const [v, h] of w) own.set(v, (own.get(v) ?? 0) + h); for (const [v, h] of own) most.set(v, Math.max(most.get(v) ?? 0, h)); }
      const all = [...most.keys()].sort((a, b) => a - b), room = (from, to) => all.reduce((n, v) => v >= from && v < to ? n + most.get(v) : n, 0);
      for (const w of s) { if (!w.length) continue; const first = room(-1, w[0][0]); if (first) w[0][2].style.marginTop = to(first);
        for (let a = 0; a < w.length;) { let z = a, used = 0; while (z + 1 < w.length && w[z + 1][0] === w[a][0]) { w[z][2].style.minHeight = to(w[z][1]); used += w[z++][1]; } w[z][2].style.minHeight = to(room(w[a][0], w[z + 1]?.[0] ?? Infinity) - used); a = z + 1; } }
    });
    const tall = todo.map(s => Math.max(...s.map(x => x ? high(x) : 0))); todo.forEach((s, i) => s.forEach(x => { if (x) { x.style.minHeight = to(tall[i]); x.evened = key; x.key = null; } }));
    l.forEach((p, i) => { p.G = null; const [x, y] = at[i]; if (x) stay(p, x, y, p.tall); });
  }
}
const mapping = (a, b) => between(geo(a), geo(b));
const sectionAt = (p, y) => { const l = [...p.run.children]; return l.find(s => s.offsetTop + s.offsetHeight > y) ?? l.at(-1); };
// where one reads, a third of the way down: what a pinch keeps in its place
const line = p => p.el.clientHeight * .33;
// The common line of windows that go together: a sixth of the way down each, but never behind the camera. When the bar
// comes or goes nothing moves; the difference that makes fades as one scrolls (link), so that the topmost windows do not hold a verse lower than the others (28 Dec 2026)
const linked = p => p.R.P.length > 1 && !p.com;
const common = p => { const h = p.el.clientHeight, up = inset(p); return Math.max(h / 6, up && Math.min(up + fsOf(p), h / 2)); };
/** A window whose text lacks what would stand in its middle says so there, over the empty chapters, which scroll past unseen */
function missing(R) {
  for (const p of R.all) {
    const none = s => s.classList.contains('none'), l = [...p.run.children]; let on = false; if (l.some(none)) { const y = p.pos() - p.base + p.el.clientHeight / 2; on = [y - 45, y + 45].every(z => none(sectionAt(p, z))); }
    let e = p.el.querySelector('.miss'); if (on === !!e && (!e || e.dataset.b === R.g.b)) continue; e?.remove(); if (!on) continue;
    e = document.createElement('div'); e.className = 'miss mut'; e.dataset.b = R.g.b; e.innerHTML = `<div><b>${T('oops')}</b><br>${p.com ? T('missC') : window.SRC || SOME.has(R.g.b) ? T('miss') : T('only')}</div>`; p.el.prepend(e);
    if (!p.com && !p.texts.some(t => has(t, R.g.b))) waysOn(e, p, R.g.b);
  }
}
// While nothing moves the windows are not tied: each simply lies where it lies, as a page does. A tied window is moved by the browser as a picture, along a scale of 600,000 px that it reads only roughly, and each
// time the tie was renewed (for every chapter read ahead) the picture stood another fraction of a pixel off: the trembling after a work space opened, which no question to the page could show (1 Jan 2027).
// So they are tied when one begins to scroll (start) and let go when it has stopped (untie). R.on: tied; R.at: where the leader stood when last let go.
function link(R, now = R.P.map(p => p.pos()), exact = false) {
  const a = R.lead; if (!a?.run.childElementCount) return; if (R.P.length > 1) evenOut(R); R.at = a.el.scrollTop; if (R.P.length < 2) return; if (R.on) return tie(R, now, exact);
  if (exact && sectionAt(a, a.pos() - a.base + common(a))?.className === 'none') exact = false;      // the leader's text lacks the passage: it cannot say where the others belong
  R.P.forEach((q, i) => { if (q === a) return; q.free(exact ? Math.max(0, mapping(a, q)(R.at + common(a) - a.base) - common(q) + q.base) : now[i]); q.f = null; });
}
function start(R) { if (R.on || R.dead || !R.lead) return; R.on = true; if (R.P.length > 1 && R.lead.run.childElementCount) tie(R, R.P.map(p => p.el.scrollTop)); }
function untie(R) { if (!R.on) return; const now = R.P.map(p => p.pos()); R.on = false; R.P.forEach((p, i) => { p.free(now[i]); p.f = null; }); R.at = R.lead.el.scrollTop; }
/** No text of the window has the book: one of the reader's own that does, else one to download; the download list does not say what a translation holds, so the names are given here */
const GREEK_ONLY = ['3Macc', '4Macc', 'AddPs', 'Odes'], NOT_BRENTON = ['EsthAp', '2Esd', 'PssSol', 'Odes'];
function waysOn(e, p, b) {
  const at = t => { const i = S.used.indexOf(t); return i < 0 ? 99 : i; }, own = texts().filter(t => !p.texts.includes(t) && has(t, b)).sort((x, z) => at(x) - at(z)).slice(0, 3);
  let h = own.map(t => `<button data-sw="${t}">${T('sw')} ${esc(tname(t))} ›<small>${esc(TEXTS[t].ln[LANGN[S.lang]])}</small></button>`).join('');
  // The books beyond the Hebrew Bible and the additions of the Septuagint: Brenton is the one to suggest (1 Jan 2027), unless a text in the reader's own
  // language or the window's has the book; KR 1933/38 is always there, but is no help to one who does not read Finnish
  const theirs = t => [S.lang, ...p.texts.flatMap(k => k.split('|')).map(x => TEXTS[x].l)].includes(TEXTS[t].l), brenton = window.SRC && BOOK[b].i >= AP && !NOT_BRENTON.includes(b) && !texts().includes('m:Brenton') && !own.some(theirs);
  if (brenton) h = `<button data-get="Brenton">${T('dlw')} Brenton English Septuagint ›<small>${T('english')}</small></button>` + h;
  const gray = window.SRC && b === 'PssSol' && !texts().includes('m:PssSol');
  if (gray) h = `<button data-get="PssSol">${T('dlw')} Psalms of Solomon ›<small>${T('english')}</small></button>` + h;
  if (!own.length && window.SRC) {
    const all = BOOK[b].i < AP;
    h += GREEK_ONLY.includes(b) ? `<div class="grc"><p><b>${T('askGrc')}</b><br>${T('askNote')}</p><button data-get="LXX">${T('yesDl')}</button><button data-no>${T('notMe')}</button></div>`
      : brenton || gray ? `<button data-get="">${T('otherT')} ›</button>`
      : `<p>${T('noneHas')}</p><button data-get="${all ? 'KJV' : 'KJVA'}">${T('dlw')} King James Version${all ? '' : ' + Apocrypha'} ›<small>${T('english')}</small></button><button data-get="">${T('otherT')} ›</button>`;
  }
  e.firstChild.innerHTML = `<b>${T('oops')}</b><br>${esc(T('nobook')(bname(b), p.texts.map(tname).join(' / ')))}`;
  if (!h) return; e.firstChild.insertAdjacentHTML('beforeend', h);
  e.onclick = x => { const b_ = x.target.closest('button'); if (!b_) return; x.stopPropagation(); if (b_.dataset.sw) into(p.R.g, p.win, b_.dataset.sw, false); else if (b_.dataset.get !== undefined) library(b_.dataset.get); else e.firstChild.querySelector('.grc')?.remove(); };
}
// Ties a group's followers to its leader from where they stand now. A difference that is there already (after a jump to a verse, or when another window
// takes the lead) is gone after a short scroll: the larger it is the longer it takes, so that the follower never runs.
// exact: at once to where they belong, after the windows have changed their size
function tie(R, now, exact = false, x0 = R.at) {
  const a = R.lead, max = a.el.scrollHeight - a.el.clientHeight, h = geo(a).h;
  if (exact && sectionAt(a, a.pos() - a.base + common(a))?.className === 'none') exact = false;
  R.P.forEach((q, i) => { if (q === a) return;
    const f = mapping(a, q), la = common(a) - a.base, lq = common(q) - q.base, raw = x => f(x + la) - lq; if (exact) now[i] = Math.max(0, raw(x0));
    const on = TIED && q.anim; if (!on) { q.free(now[i]); now[i] = q.el.scrollTop; }      // as the browser has rounded it: tied to anything else the text would stand between two pixels
    const s0 = q.el.scrollTop, off = now[i] - raw(x0), D = Math.min(500, Math.max(160, Math.abs(off) * 1.2)); q.f = x => Math.max(0, raw(x) + off * Math.max(0, 1 - Math.abs(x - x0) / D) ** 2);
    if (!TIED) return;
    const K = [], put = x => K.push({ offset: x / max, transform: `translate3d(0,${(s0 - q.f(x)).toFixed(4)}px,0)` }), lo = Math.max(1, a.base - a.el.clientHeight), hi = Math.min(max - 1, a.base + h);
    const at = new Set([0, max]); if (hi > lo) at.add(lo).add(hi); if (x0 > 0 && x0 < max) at.add(x0);      // x0: exact where one is now
    for (let x = x0 - 500; x <= x0 + 500; x += 25) if (x > lo && x < hi) at.add(x);      // finer where the difference fades
    for (const y of f.X) { const x = y - la; if (x > lo && x < hi) at.add(x); }      // and where a verse begins, or the follower would cut the corners
    // Flat around x0: the phone knows how far the scroll timeline has come only roughly this far down the page, and on a slope a follower stood half a pixel off until the next rebase (30 Dec 2026)
    const flat = x0 > 2 && x0 < max - 2, rest_ = [...at].filter(x => !flat || x === 0 || x === max || Math.abs(x - x0) > 2);
    for (const x of (flat ? [...rest_, x0 - 2, x0, x0 + 2] : rest_).sort((x, y) => x - y)) if (flat && Math.abs(x - x0) <= 2) K.push({ offset: x / max, transform: `translate3d(0,${(s0 - q.f(x0)).toFixed(4)}px,0)` }); else put(x);
    if (on) q.anim.effect.setKeyframes(K);      // carries on without a pause
    else q.anim = q.run.animate(K, { timeline: new ScrollTimeline({ source: a.el, axis: 'block' }), fill: 'both' });
  });
}
// a window touched: its group is the one the bar speaks of, and within the group it leads
function lead(p) {
  const R = p.R, i = S.groups.indexOf(R.g); if (i >= 0 && i !== S.g) { S.g = i; title(); save(); }
  R.from = p; for (const q of R.all) stopGlide(q); if (p.com || p === R.lead) return; whole(); if (!R.on) { R.lead = p; R.at = p.el.scrollTop; return; } const a = R.lead, now = R.P.map(q => q.pos()); R.P.forEach((q, i) => { q.free(now[i]); q.f = null; }); R.lead = p;
  if (performance.now() - (a.moved || 0) < 200) { a.el.style.overflowY = 'hidden'; requestAnimationFrame(() => requestAnimationFrame(() => a.el.style.overflowY = '')); }      // stops a fling still going on there
  link(R);
}
// every window of a group with the verse at its top; Bibles that go together have it at their common line
// (R.moved: the bar has come or gone since the passage was opened and nothing has been touched yet)
// The place a passage gets is the one it keeps: no higher than the first chapter of the Bible can stand, no lower than the last (tidy), also while the other chapters are not there yet
function restAt(p, w, d = 0) {
  const f = p.run.firstElementChild?.dataset, l = p.run.lastElementChild?.dataset, y = Math.max(f && atTop(f) ? p.base - headroom() : 0, p.spot(w) + (p.el.offsetTop || linked(p) ? 0 : d));
  return !p.com && l && atEnd(l) ? Math.min(y, Math.max(0, p.base + tallOf(p.run) - p.el.clientHeight * .5)) : y;
}
function place(R, w) { if (R.all.some(p => p.cut && p.cut.v !== w.v)) mendAll(R); R.on = false; evenOut(R); const d = R.all.some(p => p.touched) ? 0 : R.moved || 0; R.all.forEach(p => { p.free(); p.f = null; stopGlide(p); p.el.scrollTop = restAt(p, w, d); }); link(R); if (R.N.length) { for (const p of R.N) p.cur = noteKey(noteFor(p, w)) ?? null; R.cur = R.N[0].cur; } missing(R); }
// com: a window of notes
function pane(R, texts, split, com) {
  const el = document.createElement('div'); el.className = com ? 'pane com-pane' : 'pane'; el.tabIndex = -1; el.innerHTML = '<div class="space"><div class="run"></div></div>';
  const p = { R, el, run: el.querySelector('.run'), texts, split, com, base: TALL / 2, pad: 0 }, sp = p.space = el.querySelector('.space');
  // in two parts: of one number as large as this the browser keeps too few decimals, and the text would not stand on whole pixels
  p.lay = (base, tall = TALL) => { p.base = dots(base); const far = Math.round(p.base / 8192) * 8192; p.run.style.top = far + 'px'; p.run.style.marginTop = exact(Math.round((p.base - far) * grid()) * 64); if (p.tall !== tall) sp.style.height = (p.tall = tall) + 'px'; }; p.lay(p.base);
  p.pos = () => com || p === p.R.lead || !p.f ? el.scrollTop : p.f(p.R.lead.el.scrollTop);
  p.free = y => { y ??= p.pos(); p.anim?.cancel(); p.anim = null; if (com ? y !== el.scrollTop : p !== p.R.lead || y !== el.scrollTop) el.scrollTop = y; };
  p.spot = ({ b, c, v }) => { const l = geo(p).list.filter(e => e.b === b && e.c === c), e = v > 1 && l.find(e => e.v >= v) || linked(p) && l.find(e => e.v) || l[0]; const up = inset(p); if (e && linked(p)) return Math.max(0, p.base + Math.min(e.y - common(p), up && v <= 1 && c === 1 ? l[0].top - up - 6 : Infinity));/* the name of a book stands clear of the camera */ return e ? Math.max(0, p.base + e.top - 10 - inset(p) - (e.v ? fsOf(p) * .3 : 0)) : el.scrollTop; };
  p.where = () => { const l = geo(p).list; if (!l.length) return null; const go = linked(p), y = p.pos() - p.base + (go ? common(p) + 3 : 10 + inset(p) + fsOf(p) * 1.7); let i = 0, j = l.length; while (j - i > 1) { const m = (i + j) >> 1; if ((go ? l[m].y : l[m].top) <= y) i = m; else j = m; } return { ...l[i], v: l[i].v || 1 }; };
  el.addEventListener('scroll', () => {
    const R = p.R; if (R.dead || !el.isConnected || !com && p !== R.lead || PZ.on || $('#panes').classList.contains('drag')) return;
    if (unsettled()) { if (el.scrollTop === p.kept) return; whole(); }      // only put right after a pinch; one who scrolls does not wait for the rest
    if (!com && !R.on) { if (Math.abs(el.scrollTop - R.at) < .5) return; start(R); }      // put there by us: nothing moves. Else scrolled by other means than a finger or a wheel
    { const t = performance.now(), dt = t - (p.moved || 0); if (dt > 4) { p.speed = dt < 150 ? (p.speed || 0) * .6 + (el.scrollTop - p.y) / dt * .4 : 0; p.y = el.scrollTop; } }      // px/ms, for how far to read ahead
    if (com) { p.moved = performance.now(); if (p.touched && R.from === p && $('#panes').clientWidth === shape.was?.[0]) led(R, p); missing(R); fillNotes(p); clearTimeout(p.t); p.t = setTimeout(save, 400); return; } p.moved = performance.now(); if (!TIED) for (const q of R.P) if (q.f) q.el.scrollTop = q.f(el.scrollTop);
    if (!$('#pop').hidden && Math.abs(($('.w')?.getClientRects()[0]?.top ?? 1e6) - word.y) > 6) closePop();      // not when chapters added out of sight change only the numbers
    const w = p.touched && R.from === p && $('#panes').clientWidth === shape.was?.[0] && p.where(); if (w) { const turned = w.b !== R.g.b || w.c !== R.g.c; R.g.b = w.b; R.g.c = w.c; R.g.v = w.v; if (turned) title(); }      // not while the phone is being turned
    missing(R); clearTimeout(R.t); R.t = setTimeout(() => rest(R), 200); R.busy = true; fill(R);
  }, { passive: true });
  for (const e of ['pointerdown', 'wheel', 'touchstart']) el.addEventListener(e, () => { p.touched = true; lead(p); }, { passive: true });
  // the browser waits for the first of these before it begins to scroll
  for (const e of ['touchmove', 'wheel']) el.addEventListener(e, x => { if (p === p.R.lead && FINGERS < 2 && !x.ctrlKey) start(p.R); }, { passive: true });
  el.addEventListener('scrollend', () => { if (p === p.R.lead && !p.R.dead && !FINGERS && !p.raf && !unsettled()) untie(p.R); });
  return p;
}
// when nothing moves: remember the place, read ahead, forget what is far away
let FINGERS = 0; for (const e of ['touchstart', 'touchend', 'touchcancel']) addEventListener(e, x => { FINGERS = x.touches.length; if (!FINGERS) for (const R of GS) { clearTimeout(R.t); R.t = setTimeout(() => rest(R), 200); } }, { passive: true, capture: true });
function rest(R) { if (FINGERS || R.dead) return; if (unsettled()) { clearTimeout(R.t); R.t = setTimeout(() => rest(R), 100); return; } if (R.lead) { R.lead.speed = 0; untie(R); } if (R.again) { R.again = false; place(R, passage(R.g)); } R.busy = false; follow(R); save(); fill(R); }
// The next chapters below and the previous ones above, in all windows of the group at once. Far ahead when nothing moves; while scrolling according to its speed
// (a hard fling passes 20,000 px in two seconds), several chapters in one go, so that the text does not run out.
async function fill(R) {
  if (R.dead || R.fresh || R.filling || unsettled() || !R.P[0]?.run.childElementCount) return; R.filling = true; let done = 0;
  try {
    for (let i = 0; i < 40; i++) {
      const a = R.lead, v = R.busy ? a.speed || 0 : 0, G = geo(a), far = d => !R.busy ? 14000 : v * d > .5 ? Math.min(24000, 5000 + Math.abs(v) * 2500) : 2500;
      const room = d => d > 0 ? a.base + G.h - a.pos() - a.el.clientHeight : a.pos() - a.base, one = G.h / a.run.childElementCount;
      let d = 0, list = []; for (const way of v < 0 ? [-1, 1] : [1, -1]) {
        const need = far(way) - room(way); if (need <= 0) continue; let x = R.P[0].run[way > 0 ? 'lastElementChild' : 'firstElementChild'].dataset, n = [x.b, +x.c];
        do { n = await step(...n, way); if (n) list.push(n); } while (n && Math.abs(v) > .5 && list.length < 6 && list.length * one < need);
        if (list.length) { d = way; break; }
      }
      if (R.dead) return; if (!d) break;
      const add = await Promise.all(R.P.map(p => Promise.all(list.map(n => drawChapter(...n, p.texts, p.split, keysOf(R.g), p.level))))); if (R.dead) return; if (unsettled() || $('#panes').classList.contains('drag')) return; const now = R.P.map(p => p.pos());
      R.P.forEach((p, k) => { if (d > 0) return p.run.append(...add[k]); steady(p, p.run.firstElementChild, () => p.run.prepend(...add[k].reverse())); }); done++;
      link(R, now); await new Promise(r => setTimeout(r, 0)); if (R.dead) return;
    }
    if (!R.busy && !FINGERS) tidy(R);
  } finally { R.filling = false; }
}
// The height of what is read, with its decimals: offsetHeight is whole pixels, and with it the text moved a pixel each time chapters came above it
const tallOf = e => e.getBoundingClientRect().height;
// Letters are painted on whole pixels of the screen. When the text above grows by 812.37 pixels and the run is moved up by as much, every line is rounded anew and some jump by a pixel, more in the windows
// that follow, which are moved as pictures: that was the trembling after a work space opened (1 Jan 2027). So a run is only ever moved by whole pixels; what is left over is room above its first chapter (pad).
// dots: css px to the nearest whole pixel of the screen; fine: to the browser's own steps, 1/64 of one; exact: such steps as css, a little more than that, as the browser rounds towards zero
const dots = x => Math.round(x * grid()) / grid(), fine = x => Math.round(x * grid() * 64) / 64 / grid(), exact = n => (n + Math.sign(n) * .4) / 64 / grid() + 'px';
// How many of the browser's whole pixels a css px is: on a phone as many as the screen has, in a desktop browser that only plays a phone one. Asked by scrolling a box by two pixels of the screen
function grid() {
  const d = devicePixelRatio; if (grid.d !== d) { const e = document.createElement('div'); e.style.cssText = 'position:fixed;visibility:hidden;width:20px;height:20px;overflow:scroll'; e.innerHTML = '<div style="height:200px"></div>'; document.body.append(e); e.scrollTop = 2 / d; grid.d = d; grid.n = Math.abs(e.scrollTop * d - 2) < .1 ? d : 1; e.remove(); }
  return grid.n;
}
/** x in the run stood at y from its top, and something above it has changed: it stays where it is on the screen, to the pixel */
function stay(p, x, y, tall) {
  const d = Math.round((topIn(p, x) - y) * grid() * 64); if (!d) return; const pad = ((p.pad - d) % 64 + 64) % 64, by = (d + pad - p.pad) / 64;
  if (pad !== p.pad) { p.pad = pad; p.run.style.paddingTop = exact(pad); } p.G = null; p.lay(p.base - by / grid(), tall);
}
const steady = (p, x, act, tall) => { const y = topIn(p, x); act(); stay(p, x, y, tall); };
// the first chapter of the Bible, or of the Apocrypha, which are a run of their own; and the last one
const atTop = f => (f.b === BOOKS[0].id || f.b === BOOKS[AP].id) && f.c === '1', atEnd = l => l.b === 'Rev' && l.c === '22' || l.b === BOOKS.findLast(there).id;
// ---------- the first picture: of a chapter only what can be seen ----------
// Laying out a whole chapter in every window took most of the time from the tap to the text. So at first a window gets only the paragraphs around the passage, and the rest as soon as they have been painted (mend), which moves nothing.
// How much is needed is guessed from the number of letters, rather too much than too little; enough() looks whether it was.
// top: nothing is left out above, as the kept picture was made of the whole chapter and the lines must stand on the same pixels
function trimmed(R, drawn, v, top = false) {
  const at = drawn.map((s, i) => { const p = R.all[i], l = [...s.children]; if (l.length < 5) return null;
    const target = v <= 1 ? 0 : p.com ? l.indexOf(noteIn(s, v)) : l.findIndex(x => [x, ...x.querySelectorAll('[data-v]')].some(y => +y.dataset.v >= v)); if (target < 0) return null;
    const H = p.el.clientHeight, W = Math.max(60, p.el.clientWidth - 36), fs = fsOf(p), high = x => Math.max(1, x.textContent.length * fs * (x.classList.contains('hbo') ? .18 : .36) / W) * fs * 1.5;
    let a = target, z = target, up = 0, down = 0; while (a > 0 && up < H * .6) up += high(l[--a]); while (z < l.length && down < H * 1.2) down += high(l[z++]); if (top) a = 0; return { s, l, a, z }; });
  if (R.P[0]?.level) {      // verses side by side: the same verses in every window
    const n = x => +(x?.querySelector('[data-v]')?.dataset.v ?? 0), c = at.slice(0, R.P.length); if (c.includes(null)) return; const from = Math.min(...c.map(k => n(k.l[k.a]))), to = Math.max(...c.map(k => n(k.l[k.z - 1])));
    for (const k of c) { k.a = k.l.findIndex(x => n(x) >= from); k.z = k.l.findLastIndex(x => n(x) <= to) + 1; if (k.a < 0 || k.z <= k.a) return; }
  }
  at.forEach((k, i) => { if (!k || k.a + k.l.length - k.z < 3) return; const { s, l, a, z } = k, above = l.slice(0, a), below = l.slice(z); for (const x of [...above, ...below]) x.remove(); R.all[i].cut = { s, v, above, below, x: l[a] }; });
}
const enough = p => { const y = p.el.scrollTop - p.base; return !p.cut || (!p.cut.above.length || y >= 0) && (!p.cut.below.length || y + p.el.clientHeight <= tallOf(p.run)); };
function mend(p) {
  const k = p.cut; if (!k) return; p.cut = null; k.s.append(...k.below); if (k.above.length) steady(p, k.x, () => {
    const at = () => k.x.getBoundingClientRect().top - k.s.getBoundingClientRect().top, y = at(); k.s.prepend(...k.above); if (p.level) return;      // there every verse is made whole pixels high (evenOut)
    // the browser rounds the place of a chapter and that of a line in it each by itself: here what is left over belongs inside the chapter, above its first line
    const part = (64 - Math.round((at() - y) * grid() * 64) % 64) % 64; if (part) k.s.style.paddingTop = exact(Math.floor(parseFloat(getComputedStyle(k.s).paddingTop) * grid() * 64) + part);
  }, p.tall); k.s.key = k.s.evened = null; p.G = null;
}
const mendAll = R => { if (!R.all.some(p => p.cut)) return; R.all.forEach(mend); link(R); };
/** The rest of the chapters, a window at a time so that a finger need not wait; then what is read ahead */
async function afterwards(R) {
  await painted(); for (const p of R.all) { while (unsettled() && !R.dead) await new Promise(r => setTimeout(r, 50)); if (R.dead) return; if (!p.cut) continue; if (p.level) { mendAll(R); break; } mend(p); await new Promise(r => setTimeout(r, 0)); }
  if (R.dead) return; link(R); R.fresh = false; fill(R); R.N.forEach(fillNotes);
}
/** Until what has been drawn is on the screen (in the background nothing is) */
function painted() { return new Promise(ok => { const t = setTimeout(ok, 300); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); })); }); }
// Drops chapters far out of sight, and lets the space end where the Bible does.
function tidy(R) {
  const Q = R.P, now = Q.map(p => p.pos()), far = d => Q.every((p, i) => { const s = d > 0 ? p.run.lastElementChild : p.run.firstElementChild, y = p.base + s.offsetTop - now[i]; return p.run.childElementCount > 3 && (d > 0 ? y > 36000 : y + s.offsetHeight < -36000); }); let any = false;
  while (far(1)) { Q.forEach(p => p.run.lastElementChild.remove()); any = true; } while (far(-1)) { Q.forEach(p => steady(p, p.run.children[1], () => p.run.firstElementChild.remove(), p.tall)); any = true; }
  const f = Q[0].run.firstElementChild.dataset, l = Q[0].run.lastElementChild.dataset, top = atTop(f), end = atEnd(l);
  Q.forEach((p, i) => {
    const old = p.base, base = top ? headroom() : old < 60000 || old > TALL - 90000 ? TALL / 2 : old, d = base - old, tall = end ? Math.ceil(Math.max(base + tallOf(p.run) + p.el.clientHeight * .5, now[i] + d + p.el.clientHeight)) : TALL;      // never less than what is on the screen, or the text would move
    if (!d && tall === p.tall) return; any = true; const y = p.el.scrollTop; p.lay(base, tall); if (d) { p.el.scrollTop = y + d; now[i] += d; }
  });
  if (any) link(R, now);
}
const loaded = R => R.all.every(p => p.run.childElementCount);
function refit() { const l = GS.filter(R => !loaded(R) || !asWas(R)); if (!l.length) return; gen++; for (const R of l) if (FINGERS) R.again = true; else if (loaded(R)) place(R, passage(R.g)); }
// letters that came later, and no line is another for them: then nothing is to be put in its place
const asWas = R => !R.N.length && R.P.every(p => p.G && p.G.h === tallOf(p.run));
document.fonts?.addEventListener('loadingdone', refit);
new ResizeObserver(() => { const w = $('#panes').clientWidth, h = $('#panes').clientHeight, was = shape.was; shape.was = [w, h]; if (!was || !GS.some(loaded) || $('#panes').classList.contains('drag')) return; if (S.held !== holding() && !document.activeElement?.matches('input, textarea')) return void draw(S.v); if (w !== was[0]) { closePop(); shape(); for (const R of GS) if (loaded(R)) { place(R, passage(R.g)); fill(R); } } else if (h !== was[1]) for (const R of GS) link(R, undefined, true); }).observe($('#panes'));
// The bar comes and goes by a tap; the text stays where it is on the screen, the topmost window only gets or gives the room.
const BAR = 48;
// Where the camera is, told by the phone (ModulesPlugin.java) in window.CAMERA. side: the edge it is at; px: how far it reaches from there; from: where it begins along that edge; rest: the room after it.
// Upright the page begins below it, and with the bar hidden the text runs past it: STRIP is the height that what one goes to keeps clear of, in the topmost windows,
// GONE the height won when the bar goes. Turned, the text begins beside it (index.html, data-cam).
let STRIP = 0, GONE = 0;
const inset = p => S.bar || p.el.offsetTop ? 0 : STRIP, headroom = () => dots(BAR + GONE + 10);      // headroom: the room above the first chapter of the Bible, so that it too stays where it is when the bar goes, and can stand below the camera
function camera() {
  const { side = '', px = 0, from = 0, rest = 0 } = window.CAMERA ?? {}, D = document.documentElement;
  STRIP = GONE = side === 'top' && px > 0 ? px + 4 : 0; camSide();
  for (const [k, n] of [['cam', px + 4], ['cam0', from], ['cam1', rest]]) D.style.setProperty('--' + k, n + 'px');
  if (GS.length) { for (const R of GS) R.moved = 0; closePop(); shape(); refit(); title(); }
}
// on which side of the camera the page lies now
function camSide() { const { side = '' } = window.CAMERA ?? {}; document.documentElement.dataset.cam = GONE ? (S.bar ? 'below' : 'gone') : STRIP ? 'beside' : side === 'top' ? 'below' : side; }
function bar(on, quiet) {
  if (S.bar === on && !quiet) return; whole(); const now = P.map(p => p.pos()), H = $('#panes').clientHeight, d = (BAR + GONE) * (on ? 1 : -1); S.bar = on; $('#app').classList.toggle('nobar', !on); camSide(); if (quiet) return;
  if (P.length > 1) topped(tree(), H, -d);
  shape(); shape.was = [$('#panes').clientWidth, $('#panes').clientHeight];      // so that the observer does not tie the windows anew at once, which would move the text
  for (const R of GS) R.moved = (R.moved || 0) + d + (on ? -STRIP : STRIP); P.forEach((p, i) => { if (!p.el.offsetTop) now[i] = Math.max(0, now[i] + d); }); P.forEach((p, i) => { p.anim?.cancel(); p.anim = null; p.f = null; p.el.scrollTop = now[i]; }); for (const R of GS) link(R); save();
  if (!on && !S.told) { S.told = true; toast(T('bar')); }
}
// a swipe upwards on the bar hides it too
{ let y0 = null; const b = $('#bar'); b.addEventListener('pointerdown', e => { y0 = e.pointerType === 'touch' && !find.open ? e.clientY : null; });
  b.addEventListener('pointermove', e => { if (y0 !== null && y0 - e.clientY > 14) { y0 = null; bar(false); } }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { y0 = null; }); }
// what a group's windows really show at its passage (another text may stand in), one for each of its Bibles
function showing(R) {
  const l = textsOf(R.g), at = p => p?.run.querySelector(`section[data-b="${R.g.b}"][data-c="${R.g.c}"]`)?.now;
  return l.map((t, i) => (R.P[0]?.split ? at(R.P[0])?.[i] : at(R.P[i])?.[0]) ?? t);
}
function title() {
  if (BACK && (S.b !== BACK.to.b || S.c !== BACK.to.c)) wayBack(null);
  $('#q').placeholder = T('ph'); $('#q').setAttribute('aria-label', T('go')); $('#qx').setAttribute('aria-label', T('close'));
  // each window's name: what is read there, also when another text stands in; with several groups also where, and those the bar speaks of in colour
  const many = GS.length > 1;
  for (const R of GS) { const t = showing(R); R.N.forEach(alefOf); R.all.forEach(p => { const g = p.el.querySelector('.tag'); if (!g) return; const x = nameOf(p, t); g.classList.toggle('on', many && R.g === here()); if (g.textContent !== x) { g.firstChild.textContent = x; g.setAttribute('aria-label', `${T('edit')}: ${x}`); } }); }
  const R = cur(), now = R ? showing(R) : S.texts, coms = R?.N.map(p => comName(R.g.b, p.win.com)) ?? [], at = x => tnameAt(x, R ? R.g.b : S.b), t = [...now.map(at), ...coms];
  parButton(); if (t.length) versionButton(t, [...now.map(x => x === 'KR38' ? at(x) : short(x)), ...coms]);
  if (!find.open) fitBar(); if (typeof updDot === 'function') updDot(); }      // update.js is loaded after the first page is drawn
// the version button names what is read: one name; two, one over the other; three or more, the first and how many more (1 Jan 2027)
const BTN_SHORT = { 'KR 33/38': 'KR38', SBLGNT: 'SBL', 'Bibelen 1930': 'NO30', 'Bibeln 1917': 'SV17', 'Nor 1930': 'NO30', 'Nor 1921': 'NO21', 'Karl XII': 'KXII' }, chip = s => { let x = BTN_SHORT[s] ?? s; if (x.replace(/\s+/g, '').length > 6) x = x.replace(/\s*\d{4}$/, ''); return x.replace(/\s+/g, '').slice(0, 6); };      // too long: the year goes first
function versionButton(t, marks = t) {
  const x = $('#bTxt'), l = marks.map(chip); x.innerHTML = l.length > 2 ? `<span>${esc(l[0])}</span><small>+${l.length - 1}</small>` : l.map(n => `<span>${esc(n)}</span>`).join(''); x.setAttribute('aria-label', t.join(', '));
}
// the search box stands in the exact middle, as wide as the wider side leaves room for. The book's name is cut short only when the whole one does not fit, and before that the glass goes
function fitBar() {
  const bar = $('#bar'), go = $('#go'), q = $('#q'); if (!bar.clientWidth) return;
  const wide = (...l) => l.reduce((n, e) => n + $(e).offsetWidth, 2);
  go.style.width = Math.max(60, Math.min(260, bar.clientWidth - 2 * Math.max(wide('#bInfo', '#bPar'), wide('#bTxt', '#bSet')) - 8)) + 'px';
  const fits = name => { q.value = name + chNo(S.b, S.c); return q.scrollWidth <= q.clientWidth; };
  go.classList.remove('noicon'); if (fits(bname(S.b))) return; go.classList.add('noicon'); if (fits(bname(S.b))) return; go.classList.remove('noicon'); if (fits(bname(S.b, true))) return; go.classList.add('noicon'); fits(bname(S.b, true));
}
new ResizeObserver(() => { if (GS.length && !find.open) title(); }).observe($('#bar'));
const nameOf = (p, t = showing(p.R)) => (p.com ? comName(p.R.g.b, p.win.com) + (sectionOf(p, p.R.g.b, p.R.g.c)?.dataset.mt ? ' · ' + T('aiS') : '') : paneName(p, t, p.R.P.indexOf(p))) + (GS.length > 1 ? ` · ${bname(p.R.g.b, true)}${chNo(p.R.g.b, p.R.g.c)}` : '');
const paneName = (p, t, i, at = x => tnameAt(x, p.R.g.b)) => p.split ? t.map(at).join(' + ') : t[i] ? at(t[i]) : '';
// The windows of one group, not yet filled: one for each Bible, or one for all of them verse by verse. wi: the window's number in the group
function group(g) {
  const texts = keysOf(g), many = texts.length > 1, rows = many && S.layout === 'rows', R = { g, all: [] };
  let joined = false; g.wins.forEach((w, i) => { let p; if (w.com) p = notesPane(R); else if (!rows) { p = pane(R, [w.t], false); p.level = many && S.layout === 'level'; } else if (!joined) { joined = true; p = pane(R, texts, true); } else return; p.wi = i; p.win = w; R.all.push(p); });
  R.P = R.all.filter(p => !p.com); R.N = R.all.filter(p => p.com); R.lead = R.P[0]; return R;
}
// a window's name in its corner: only when there are several windows
function tag(p) {
  let w = p.el.querySelector('.tagw'); if (P.length < 2) return w?.remove(); if (w) return;
  p.el.insertAdjacentHTML('afterbegin', `<div class="tagw"><button class="tag"><span></span></button></div>`);
}
/** The letters these texts need that are not there yet. A font lies in several files: the spaces, commas and signs of a Greek text come from others than its letters, and each that came late moved the lines (1 Jan 2027) */
const lettersOf = keys => !document.fonts ? [] : [['600 16px Figtree', '1'], ['600 16px Literata', '1aä'], ...keys.flatMap(k => k.split('|')).flatMap(t => ({ grc: [['16px "Noto Serif"', 'λὐ ,'], ['16px Signs', '\u2e00']], hbo: [['16px "Noto Serif Hebrew"', 'א ,']] }[TEXTS[t]?.l] ?? [['16px Literata', 'aä']]))].filter(f => !document.fonts.check(...f));
async function load_(R, v, flash) {
  const g = R.g, { b, c } = g, list = keysOf(g);
  // the letters first (briefly): a font that comes later changes every line
  const need = lettersOf(list), font = need.length && Promise.all(need.map(f => document.fonts.load(...f))).catch(() => { });      // those there already are not waited for: even that would be a picture without text
  let late = false; if (font) font.then(() => { if (late && !R.dead) refit(); });
  const [s, n] = await Promise.all([Promise.all(R.P.map(p => drawChapter(b, c, p.texts, p.split, list, p.level))), Promise.all(R.N.map(p => drawNotes(b, c, p.win.com))), font && Promise.race([font, new Promise(r => setTimeout(r, 500))])]); late = true; if (R.dead) return;
  const drawn = R.all.map(p => p.com ? n[R.N.indexOf(p)] : s[R.P.indexOf(p)]); trimmed(R, drawn, v, !!$('#was'));
  R.all.forEach((p, i) => p.run.append(drawn[i])); for (const p of R.all) p.el.scrollTop = p.base;      // near it before anything is measured: 300,000 px away the browser tells places only to some 1/32 px
  title(); R.fresh = true; place(R, { b, c, v }); R.busy = false;
  if (!R.all.every(enough)) { mendAll(R); place(R, { b, c, v }); }
  // first the passage on the screen, then what is read ahead: nothing that has been shown is put in its place a second time
  afterwards(R);
  if (flash && v > 1) for (const p of R.P) p.el.querySelectorAll(`section[data-b="${b}"][data-c="${c}"] [data-v="${v}"]`).forEach(x => x.classList.add('flash'));
}
/** Draws the windows anew. only: a group of S.groups; then the other groups' windows stay as they are and where they are */
async function draw(v = S.v, flash, only) {
  whole(); heldWay();
  S.used = [...S.texts, ...S.used.filter(t => !S.texts.includes(t))].slice(0, 8); look();
  closePop(); document.documentElement.style.setProperty('--fs', S.fs + 'px'); document.documentElement.lang = S.lang; here().v = v;
  const old = GS, kept = only ? old.filter(R => R.g !== only && S.groups.includes(R.g)) : [], at = new Map(kept.flatMap(R => R.all.map(p => [p, [p.pos(), p.el.clientWidth]])));
  for (const R of old) if (!kept.includes(R)) { R.dead = true; clearTimeout(R.t); }
  const wins = P.map(p => p.win); GS = S.groups.map(g => kept.find(R => R.g === g) ?? group(g)); P = GS.flatMap(R => R.all);
  {      // some of the windows closed: the others keep their places and share the room
    const left = wins.map(w => P.findIndex(p => p.win === w)), kept = left.filter(i => i >= 0); let t = S.tree?.[arrKey(wins.length)];
    if (!draw.placed && P.length > 1 && P.length < wins.length && kept.length === P.length && kept.every((x, i) => x === i) && t && leaves(t) === wins.length) { for (let i = wins.length; i--;) if (left[i] < 0) t = without(t, i); S.tree[arrKey(P.length)] = t; }
  }
  {      // one window more: the largest is halved across its longer side, and the new one comes after it
    const added = P.filter(p => !draw.had?.has(p.win)), placed = draw.placed; draw.placed = false; draw.had = new Set(S.groups.flatMap(g => g.wins));
    if (!placed && wins.length && added.length === 1 && P.length === wins.length + 1 && P.length <= MOST) {
      const p = added[0], old = P.filter(q => q !== p); p.win.fs = usualSize(old.map(fsOf)); if (p.win.fs === S.fs) delete p.win.fs;
      const t = wins.length > 1 ? S.tree?.[arrKey(wins.length)] : 0, W = $('#panes').clientWidth, H = $('#panes').clientHeight;
      if (!isLevel() && (wins.length === 1 || t && leaves(t) === wins.length)) {
        const b = lay(t, { x: 0, y: 0, w: W, h: H }).leaf, i = b.reduce((m, x, j) => x.w * x.h >= b[m].w * b[m].h - 1 ? j : m, 0), after = old[i], g = p.R.g;
        if (after.R === p.R) { const w = p.win, x = after.split ? keysOf(g).length && g.wins.filter(y => y.t).at(-1) : after.win; g.wins.splice(g.wins.indexOf(w), 1); g.wins.splice(g.wins.indexOf(x) + 1, 0, w); (S.tree ??= {})[arrKey(P.length)] = halved(t, i, W, H); for (const R of kept) R.dead = true; GS = S.groups.map(g => group(g)); P = GS.flatMap(R => R.all); kept.length = 0; }
      }
    }
  }
  $('#panes').replaceChildren(...P.flatMap((p, i) => i ? [divider(i), p.el] : [p.el])); P.forEach(tag); shape(); chains();
  // a window taken out of the page and put back has forgotten where it was; one that has become narrower keeps its verse
  for (const R of kept) { for (const p of R.all) { p.anim?.cancel(); p.anim = null; p.f = null; } if (R.all.some(p => at.get(p)[1] !== p.el.clientWidth)) place(R, passage(R.g)); else { for (const p of R.all) p.el.scrollTop = at.get(p)[0]; link(R); } }
  title(); save(); if (EDIT.on) EDIT.paint();
  await Promise.all(GS.filter(R => !kept.includes(R)).map(R => load_(R, R.g === here() ? v : R.g.v, flash && R.g === here())));
  // the dictionaries for the first tap on a word: large, so not before the text is there
  painted().then(() => { for (const t of S.groups.flatMap(keysOf).flatMap(k => k.split('|'))) { if (t === 'SBL' || t === 'THGNT') load('lexG'); if (t === 'WLC') load('lexH'); } });
}
function go(b, c, v = 1) {
  wayBack(null); if (PICK.on) PICK.drop();
  S.b = b; S.c = c; S.v = v; S.recent = [[b, c, v], ...S.recent.filter(r => r[0] !== b || r[1] !== c)].slice(0, 5); closeSheet(); return draw(v, true, here());
}

// another passage in a window of its own, apart from the others, in the text being read
function openOwn(b, c, v, t) {
  if (count(S.groups, S.layout === 'rows') >= MOST) return toast(T('max'));
  const g = { b, c, v, wins: [{ t: t || keysOf(here())[0] || S.groups.flatMap(keysOf)[0] || 'KR38' }] };
  S.groups.push(g); S.g = S.groups.length - 1; S.recent = remember(S.recent, g); closeSheet(); return draw(v, true, g);
}

// ---------- pinch: only a clear spread changes the size, the verse under the fingers stays ----------
const PZ = {}, spots = e => [...e.touches].map(t => [t.clientX, t.clientY]), dist = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
// Two fingers in one window change its text alone; in two windows, all of them. to: the windows changed
// Only the text near the screen is laid out while the size changes (three windows hold some 90,000 px of text). STILL: what is left out meanwhile, chapters and
// paragraphs, each with its window; it comes back when the screen gets near it, and the rest a little at a time once the fingers are off (layRest).
const STILL = new Map(), below = (list, y) => [...list].find(x => x.getBoundingClientRect().bottom > y);
function hold(y) {
  cancelAnimationFrame(PZ.late); PZ.late = 0; PZ.fresh = false;
  for (const p of P) { p.free(); stopGlide(p); } for (const p of P) p.f = null;
  const main = PZ.to.length === 1 ? PZ.to[0] : null;      // between two windows the fingers are over no verse of either: each keeps its reading line, and they stay together
  PZ.a = P.map(p => {      // the verse at the fingers, or at the reading line
    const R = p.el.getBoundingClientRect(), at = p === main ? y : R.top + line(p), sec = below(p.run.children, at), b = sec && (below(sec.children, at) ?? sec), x = b && (below(b.querySelectorAll('[data-v]'), at) ?? b), r = x?.getBoundingClientRect(); return { p, x, at, f: r ? (at - r.top) / (r.height || 1) : 0 };
  });
  const rest = []; for (const p of PZ.to) {
    const R = p.el.getBoundingClientRect(), far = Math.max(140, R.height * .4), out = r => r.bottom < R.top - far || r.top > R.bottom + far;
    for (const sec of p.run.children) { if (STILL.has(sec)) continue; const r = sec.getBoundingClientRect(); if (out(r)) rest.push([sec, r, p]); else for (const b of sec.children) if (!STILL.has(b)) { const q = b.getBoundingClientRect(); if (out(q)) rest.push([b, q, p]); } }
  }
  for (const [el, r, p] of rest) { el.style.containIntrinsicHeight = r.height + 'px'; el.style.contentVisibility = 'hidden'; STILL.set(el, p); }
}
const wake = el => { el.style.contentVisibility = el.style.containIntrinsicHeight = ''; STILL.delete(el); };
// the verses held go back to their places
function keep() { const d = PZ.a.map(({ x, at, f }) => { if (!x) return 0; const r = x.getBoundingClientRect(); return r.top + f * r.height - at; }); PZ.a.forEach(({ p }, i) => { if (d[i]) p.el.scrollTop += d[i]; p.kept = p.el.scrollTop; }); }
function begin(to) { Object.assign(PZ, { to, all: to.length === P.length, fs: S.fs, own: to.map(p => p.win?.fs), base: to.map(fsOf), fresh: true }); }
const within = x => Math.min(40, Math.max(8, x));
function size(k, y) {
  if (Math.abs(within(PZ.base[0] * k) - fsOf(PZ.to[0])) < .15) return; if (PZ.fresh || PZ.late || !PZ.a) hold(y);
  if (PZ.all) {      // the common size; a window with a size of its own keeps its proportion to it
    S.fs = within(PZ.fs * k); PZ.to.forEach((p, i) => { if (P.length === 1) delete p.win.fs; else if (PZ.own[i]) p.win.fs = within(PZ.own[i] * k); });
  } else PZ.to[0].win.fs = within(PZ.base[0] * k);
  document.documentElement.style.setProperty('--fs', S.fs + 'px'); for (const p of P) p.el.style.setProperty('--fs', fsOf(p) + 'px');
  keep();
  for (let i = 0; i < 5; i++) {      // smaller text brings more of it onto the screen
    const box = new Map(PZ.to.map(p => [p, p.el.getBoundingClientRect()])), near = [...STILL].filter(([el, p]) => { const R = box.get(p), r = el.getBoundingClientRect(); return R && r.bottom > R.top - 60 && r.top < R.bottom + 60; });
    if (!near.length) break; near.forEach(([el]) => wake(el)); keep();
  }
}
// The fingers are off: what was left out is laid out, nearest first, for some milliseconds of each frame; then the windows are tied together again
function sized() { cancelAnimationFrame(PZ.late); PZ.late = requestAnimationFrame(layRest); }
function layRest() {
  PZ.late = 0; if (PZ.on) return; const t = performance.now(), far = new Map([...STILL].map(([el, p]) => [el, Math.abs(el.getBoundingClientRect().top - p.el.getBoundingClientRect().top)]));
  for (const el of [...STILL.keys()].sort((a, b) => far.get(a) - far.get(b))) { wake(el); el.getBoundingClientRect(); if (performance.now() - t > 7) break; }
  if (PZ.a) keep(); if (STILL.size) PZ.late = requestAnimationFrame(layRest); else resized();
}
function resized() { PZ.a = null; for (const R of GS) if (loaded(R)) { link(R, undefined, true); fill(R); R.N.forEach(fillNotes); } save(); }
// all of it at once: someone needs the true places now
function whole() { if (!STILL.size && !PZ.late) return; cancelAnimationFrame(PZ.late); PZ.late = 0; [...STILL.keys()].forEach(wake); if (PZ.a) keep(); if (!PZ.on) resized(); }
const unsettled = () => PZ.on || PZ.late || STILL.size > 0;
const paneAt = x => P.find(p => p.el.contains(x));
$('#panes').addEventListener('touchstart', e => {
  clearTimeout(PZ.held); if (e.touches.length !== 2) return void (PZ.tap = null);
  if ([...e.touches].some(t => t.target.closest?.('.div'))) { PZ.d = 0; PZ.tap = null; return; }      // two borders under the fingers: no pinch
  const [a, b] = [...e.touches].map(t => paneAt(t.target)), one = a && a === b;
  Object.assign(PZ, { d: dist(e), on: false }); begin(one && S.layout === 'panes' ? [a] : [...P]); unhold(); PZ.tap = { t: Date.now(), at: spots(e), p: one ? a : P[0] };      // unclear which: the first
  PZ.held = setTimeout(() => { if (!PZ.tap || PZ.on) return; const { p } = PZ.tap; PZ.tap = null; PZ.end = Date.now(); HOLD.done = false; navigator.vibrate?.(12); aside(p); }, 450);
}, { passive: true });
$('#panes').addEventListener('touchmove', e => {
  if (e.touches.length !== 2 || !PZ.d) return; e.preventDefault(); if (PZ.tap && spots(e).some((p, i) => Math.hypot(p[0] - PZ.tap.at[i][0], p[1] - PZ.tap.at[i][1]) > 14)) PZ.tap = null; const k = dist(e) / PZ.d;
  if (!PZ.on) { if (Math.abs(k - 1) < .1) return; PZ.on = true; PZ.k = k; }
  PZ.want = k / PZ.k; PZ.y = (e.touches[0].clientY + e.touches[1].clientY) / 2;
  PZ.raf ??= requestAnimationFrame(() => { PZ.raf = null; size(PZ.want, PZ.y); });
}, { passive: false });
$('#panes').addEventListener('touchend', e => { if (PZ.d && e.touches.length < 2) { if (PZ.on) { PZ.end = Date.now(); if (PZ.raf) { cancelAnimationFrame(PZ.raf); PZ.raf = null; size(PZ.want, PZ.y); } } const was = PZ.on; PZ.d = 0; PZ.on = false; if (was) { PZ.tap = null; sized(); } }
  if (e.touches.length < 2) clearTimeout(PZ.held);
  if (!e.touches.length && PZ.tap) { const { t, p } = PZ.tap; PZ.tap = null; if (Date.now() - t < 450) { PZ.end = Date.now(); HOLD.done = false; pair(p); } } });
$('#panes').addEventListener('touchcancel', () => { PZ.tap = null; clearTimeout(PZ.held); if (PZ.on) { PZ.on = false; PZ.d = 0; sized(); } });
$('#panes').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const p = paneAt(e.target); if (!PZ.wheel || PZ.over !== p) { PZ.over = p; begin(P.length > 1 && p && S.layout === 'panes' ? [p] : [...P]); PZ.wheel = 1; } size(PZ.wheel *= e.deltaY < 0 ? 1.06 : .94, e.clientY); clearTimeout(PZ.t); PZ.t = setTimeout(() => { PZ.wheel = 0; sized(); }, 200); }, { passive: false });

// ---------- a tap with two fingers: one window or several ----------
// The window tapped stays; back to the windows that were open together; otherwise the text read before this one comes beside it.
function pair(p) {
  closePop(); if (toOne(S, k => k in TEXTS, p?.win)) return draw(S.v);
  const own = keysOf(here())[0], t = S.texts[0], other = [...S.used, ...texts().filter(k => !['grc', 'hbo'].includes(TEXTS[k].l))].find(k => k !== t && TEXTS[k] && has(k, S.b));      // never Greek or Hebrew for someone who has not opened them
  if (other) { S.texts = [own, other].filter(Boolean); draw(S.v, false, here()); } else choose();
}

// Two fingers held still: the window under them is closed, and the tap with two fingers does not bring it back.
function aside(p) {
  closePop(); if (p && P.length > 1) closing(() => { if (shutOff(S, p.split ? p.R.g.wins.filter(w => w.t) : [p.win])) draw(here().v); });
}

// ---------- a swipe sideways: the next or the previous chapter ----------
{ const el = $('#panes'), still = matchMedia('(prefers-reduced-motion:reduce)'); let W = null, busy = false;
  // the text moves inside its window, not the window over its neighbours
  const end = () => { const d = W?.on ? W.dx : 0; W = null; return d; }, move = x => { for (const p of cur().all) p.space.style.transform = x; }, slide = (from, to, ms) => Promise.all(cur().all.map(p => p.space.animate([{ transform: `translateX(${from}px)`, opacity: from ? .3 : 1 }, { transform: `translateX(${to}px)`, opacity: to ? .3 : 1 }], { duration: still.matches ? 0 : ms, easing: 'ease-out' }).finished)).catch(() => { });
  el.addEventListener('pointerdown', e => { W = e.pointerType !== 'mouse' && e.isPrimary && !busy && !e.target.closest('.div, .tag, .al') ? { x: e.clientX, y: e.clientY, dx: 0 } : null; });
  el.addEventListener('pointermove', e => {
    if (!W || !e.isPrimary) return; const dx = e.clientX - W.x, dy = e.clientY - W.y; if (FINGERS > 1) { if (W.on) move(''); W = null; return; }
    if (!W.on) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { W = null; return; } if (Math.abs(dx) < 18 || Math.abs(dx) < 2 * Math.abs(dy)) return; W.on = true; closePop(); }
    W.dx = dx; move(`translateX(${dx * .4}px)`);      // follows the finger a little, so that one sees what is about to happen
  });
  el.addEventListener('pointercancel', () => { if (end()) move(''); });
  el.addEventListener('pointerup', async () => {
    const dx = end(); if (!dx) return; const at = dx * .4, d = dx < 0 ? 1 : -1; HOLD.done = false; busy = true;
    try {
      const n = Math.abs(dx) > 60 && await step(S.b, S.c, d); move(''); if (!n) return void slide(at, 0, 140);
      const w = el.clientWidth * .5; await slide(at, -d * w, 90); [S.b, S.c] = n; S.v = 1; await turn(); slide(d * w * .5, 0, 150);
    } finally { busy = false; }
  });
}
// To the chapter in S: mostly it is there already, read ahead above or below
async function turn() {
  const R = cur(); if (!R.all.every(p => p.run.querySelector(`section[data-b="${S.b}"][data-c="${S.c}"]`))) return draw(1, false, R.g);
  R.moved = 0; for (const p of R.all) p.touched = false;      // as if just opened: the place remembered is the first verse until it is scrolled
  place(R, { b: S.b, c: S.c, v: 1 }); title(); save(); fill(R); R.N.forEach(fillNotes);
}

// ---------- the commentary beside the text ----------
// A window of notes holds its own run of chapters, one note after another. It is not tied to the Bible as the translations are to each other: it glides
// to a note or stands still. The Bible at rest brings the commentary to its note; the commentary moves the Bible when the next note begins.
const part = b => BOOK[b].i >= NT && BOOK[b].i < AP ? 'NT' : 'OT';
const still = matchMedia('(prefers-reduced-motion:reduce)');
const abbr = k => window.SRC?.abbr(k) ?? COMMS[k], fathers = k => k === 'm:Fathers', shortAuthor = a => a.replace(/ (of|the) .*/, '');
const covering = (k, b) => k in COMMS && (window.SRC ? SRC.hasBook(k, b) : true);
const chosenAt = (b, com) => com?.[part(b)] ?? S.com[part(b)];
// the commentary a window shows at a book: the one chosen, or none where that lacks the book: the window says so (missing), and no other one stands in (28 Dec 2026)
function comAt(b, com) {
  const k = chosenAt(b, com); return k && covering(k, b) ? k : null;
}
const targum = (k, b) => window.SRC?.targum?.(k, b) ?? null;      // a commentary with the Aramaic beside the English
const comName = (b, com) => { const k = comAt(b, com) ?? chosenAt(b, com); if (!k) return T('comm'); const tg = covering(k, b) && targum(k, b); if (tg) return tg.s; return fathers(k) && S.only.length ? S.only.length > 1 ? `${abbr(k)} (${S.only.length})` : shortAuthor(S.only[0]) : abbr(k); };
const noteKey = n => n && [n.closest('section').dataset.b, n.closest('section').dataset.c, n.dataset.v].join('.');
const place_of = (b, c, n) => n.v === 0 ? `${T('book')}${n.c ? ' ' + bname(b, 1) + ' ' + n.c : ''}` : `${bname(b, 1)} ${n.c}:${n.v}${n.c2 > n.c ? '–' + n.c2 + ':' + n.v2 : n.v2 > n.v ? '–' + n.v2 : ''}`;
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').slice(0, 110);
const small = n => [n.src && source(n.src, n.tr), n.flag && T('flag'), n.ai && T('ai'), n.mt && T('mt')].filter(Boolean).join(' · ');
// the way on to a whole work stands under the excerpt that is from it, and says which work it is
const wholeLinks = l => (l ?? []).map(([w, k, t]) => `<button class="lnk" data-w="${w}.${k}">${T('allof')}: ${esc(t)} ›</button>`).join('');
const noteBody = n => (n.ar ? `<div class="two"><div class="com html"${n.mt ? ' data-mt' : ''} lang="en">${n.h}</div><div class="com arc" lang="arc" dir="rtl">${esc(n.ar)}</div></div>` : `<div class="com html"${n.mt ? ' data-mt' : ''} lang="en">${n.h}</div>`) + (small(n) && !n.known ? `<div class="mut">${small(n)}</div>` : '') + wholeLinks(n.whole);
/** The notes of a targum: who translated most of them stands once, at the head, and under a verse only where it is someone else (known: not said again) */
function translated(l) {
  const by = new Map(); for (const n of l) if (n.ar) by.set(small(n), (by.get(small(n)) ?? 0) + 1); const most = [...by].sort((p, q) => q[1] - p[1])[0]?.[0] ?? '';
  return { most, l: l.map(n => n.ar && small(n) === most ? { ...n, known: true } : n) };
}
// The letter that closes and opens the Aramaic of a targum. Each window remembers it apart for when it is wide (side by side) and narrow, where it is closed to begin with and opens under the English
const NARROW = 330, alef = on => `<button class="al" aria-pressed="${on}" aria-label="${T(on ? 'arOff' : 'arOn')}"><i lang="hbo">א</i></button>`;
const slim = p => p.el.clientWidth < NARROW ? 'arN' : 'arW', aramaic = (p, k = slim(p)) => p.win.ar?.[k] ?? k === 'arW';
function fathersButton(p) {
  const k = comAt(p.R.g.b, p.win.com), on = !!k && fathers(k); let w = p.el.querySelector('.fsw'); if (!on) return w?.remove();
  if (!w) { p.el.insertAdjacentHTML('afterbegin', '<div class="fsw"><button><span></span></button></div>'); w = p.el.querySelector('.fsw'); w.firstChild.onclick = e => { e.stopPropagation(); closePop(); fathersList(p.R.g, comAt(p.R.g.b, p.win.com), 0, true); }; }
  w.querySelector('span').textContent = `${T('fat')}: ${S.only.length ? S.only.map(shortAuthor).join(', ') : T('fall')} ›`;
}
function alefOf(p) {
  fathersButton(p);
  const on = !!targum(comAt(p.R.g.b, p.win.com), p.R.g.b); let w = p.el.querySelector('.alw'); for (const k of ['arN', 'arW']) p.el.classList.toggle(k, aramaic(p, k)); p.el.classList.toggle('tg', on);
  if (!on) return w?.remove(); if (!w) { p.el.insertAdjacentHTML('afterbegin', `<div class="alw">${alef(true)}</div>`); w = p.el.querySelector('.alw'); p.wide ??= new ResizeObserver(() => { if (p.el.querySelector('.alw')) alefOf(p); }); p.wide.disconnect(); p.wide.observe(p.el); }
  const b = w.firstElementChild, a = aramaic(p); b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', T(a ? 'arOff' : 'arOn'));
}
// the verse being read stays where it is; the middle of a long one as far on in it as it was
function turnAramaic(p) {
  const n = noteAt(p), at = () => { const a = n.getBoundingClientRect(); return [a.top - p.el.getBoundingClientRect().top, a.height]; }, was = n && at(), k = slim(p); stopGlide(p); if (PICK.on?.com) PICK.drop();
  p.win.ar = { ...p.win.ar, [k]: !aramaic(p, k) }; alefOf(p);
  if (n) { const [y, h] = at(); p.el.scrollTop += y - (was[0] < 0 ? was[0] * h / was[1] : was[0]); } save(); fillNotes(p);
}
// a passage of a whole work that no excerpt leads to comes without its text: fetched when it is wanted
async function fetched(key, n) { if (n.lazy && !n.h) { const x = await SRC.work(key, ...n.lazy); n.h = x.s[n.lazy[1] - x.from][1]; } return n; }
const chapterData = async (key, b, c) => window.SRC ? (await SRC.chapter(key, b, c, fathers(key) && S.only.length ? S.only : undefined)) ?? [] : ((await load(`${key}/${b}.${c}`)) ?? []).map(([v, x]) => ({ c, v, h: esc(x) }));

async function drawNotes(b, c, com) {
  const el = document.createElement('section'), key = comAt(b, com); el.dataset.b = b; el.dataset.c = c; el.className = 'notes';
  if (!key) { el.className = 'notes none'; el.innerHTML = '<div class="note" data-v="0" data-v2="0"></div>'; el.lazy = []; el.folds = []; return el; }
  const tg = targum(key, b), got = await chapterData(key, b, c), { l, most } = tg ? translated(got) : { l: got }, only = fathers(key) && S.only.length ? S.only : null;
  let h = `<div class="lab">${esc(bname(b))}${chNo(b, c)}</div>`; const lazy = [], folds = [];
  if (tg && l.length) h += `<p class="sub tgh"><b>${esc(tg.n)}</b><span class="mut">${T('engl')}: ${esc(most)}</span></p>`;
  if (!l.length) h += `<div class="note" data-v="0" data-v2="0"><p class="mut">${only ? `${esc(only.map(shortAuthor).join(', '))}: ${T('nothing')}` : `<b>${T('oops')}</b> ${T('noc')}`}</p></div>`;
  // one block for each verse where notes begin
  const at = new Map(); for (const n of l) { const v = n.c === c ? n.v : 0; (at.get(v) ?? at.set(v, []).get(v)).push(n); }
  for (const [v, all] of at) {
    const to = Math.max(v, ...all.map(n => n.c2 > n.c ? 999 : n.v2 ?? n.v ?? v)), fold = (title, n) => (folds.push(n), `<details class="au" data-fold="${folds.length - 1}"><summary><b>${title}</b><span class="pre">${esc(plain(n.h))}</span></summary></details>`);
    h += `<div class="note" data-v="${v}" data-v2="${to}">${v ? `<div class="ref">${esc(place_of(b, c, { c, v, v2: all.length === 1 ? all[0].v2 : v, c2: all.length === 1 ? all[0].c2 : c }))}</div>` : ''}`;
    if (only) {      // the chosen fathers: running text, nothing to open
      let was = ''; for (const n of orderNotes(all, S.first)) { if (only.length > 1 && n.a !== was) h += `<div class="lab">${esc(n.a)}</div>`; was = n.a; if (n.lazy) await fetched(key, n); h += noteBody(n); }
    } else for (const g of byAuthor(orderNotes(all, S.first))) {
      const n = g[0];
      if (n.t) h += fold(esc(n.t), n);
      else if (n.a) { lazy.push(g); h += `<details class="au" data-a="${esc(n.a)}" data-lazy="${lazy.length - 1}"><summary>${who(n.a, `<b>${esc(n.a)}</b>`)} <span class="mut">${esc([n.y && n.y < 9000 ? n.y : '', n.c === c && !(n.c2 > c) && !(n.v2 > v) ? '' : place_of(b, c, n)].filter(Boolean).join(' · '))}</span><span class="pre">${esc(n.h ? plain(n.h) : n.src)}</span></summary></details>`; }
      else h += n.v === 0 && (n.c === 0 || n.h.length > 5000) ? fold(T('book'), n) : noteBody(n);
    }
    h += '</div>';
  }
  if (tg && got.filter(n => n.mt).length > got.length / 2) el.dataset.mt = 1;      // said in the window's name too
  el.innerHTML = h; el.lazy = lazy; el.folds = folds; el.key = key; return el;
}
// An opened row can be closed where one is reading: its heading stays at the top (index.html), and this stands at its end
const shutter = () => `<button class="lnk shut">${T('close')} ▴</button>`;
document.addEventListener('click', e => { const b = e.target.closest('.au > .shut'); if (b) b.parentNode.open = false; });
// closed from its middle or end: the heading comes where the reader is, not what stood far below
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details.au') || d.open) return; const box = d.closest('.pane, #sb'); if (!box) return; const y = d.getBoundingClientRect().top - box.getBoundingClientRect().top; if (y < 0) box.scrollTop += y; }, true);
// a row opened for the first time gets its text
async function unfold(d) {
  if (!d.open || d.filled) return; d.filled = true; const s = d.closest('section'), g = d.dataset.lazy !== undefined ? s.lazy[d.dataset.lazy] : [s.folds[d.dataset.fold]];
  for (const n of g) if (n.lazy) await fetched(s.key, n);
  const b = s.dataset.b, c = +s.dataset.c;
  d.insertAdjacentHTML('beforeend', g.map((m, j) => (j && place_of(b, c, m) !== place_of(b, c, g[j - 1]) ? `<div class="mut">${esc(place_of(b, c, m))}</div>` : '') + noteBody(m)).join('') + wholeLinks(g.flatMap(m => m.other ?? [])) + shutter());
}

// ---------- where a window of notes is ----------
const topIn = (p, e) => e.getBoundingClientRect().top - p.run.getBoundingClientRect().top;
const sectionOf = (p, b, c) => p.run.querySelector(`section[data-b="${b}"][data-c="${c}"]`);
// the note that concerns a verse: one that is about it, else the last one before it, else the chapter's first
function noteFor(p, { b, c, v }) {
  const s = sectionOf(p, b, c); return s && noteIn(s, v);
}
function noteIn(s, v) {
  const l = [...s.querySelectorAll('.note')]; return l.findLast(n => +n.dataset.v && +n.dataset.v <= v && +n.dataset.v2 >= v) ?? l.findLast(n => +n.dataset.v <= v) ?? l[0];
}
// where the window goes for a note: the chapter's beginning from its first verse
const spotNote = (p, n, v) => Math.max(0, p.base + (v <= 1 ? topIn(p, n.closest('section')) : topIn(p, n)) - 2 - inset(p));
// the note a window of notes is showing: the last one that begins in its upper sixth
function noteAt(p) {
  const y = p.el.scrollTop - p.base + p.el.clientHeight * .16, run = p.run.getBoundingClientRect().top; let n = null;
  for (const x of p.run.querySelectorAll('.note')) { if (x.getBoundingClientRect().top - run > y) break; n = x; }
  return n ?? p.run.querySelector('.note');
}
function notesPane(R) {
  const p = pane(R, [], false, true);
  p.spot = w => { const n = noteFor(p, w); return n ? spotNote(p, n, w.v) - (p.el.querySelector('.fsw') ? 20 : 0) : p.el.scrollTop; };
  p.where = () => { const n = noteAt(p); if (!n) return null; const s = n.closest('section'); return { b: s.dataset.b, c: +s.dataset.c, v: +n.dataset.v || 1 }; };
  p.el.addEventListener('toggle', e => { if (e.target.matches('[data-lazy], [data-fold]')) unfold(e.target); }, true);
  return p;
}

// ---------- the two following each other ----------
// the passage meant in a Bible window: the first verse that begins in the upper part of it, else the one that fills it. So one need not stop exactly.
function meant(p) {
  const l = geo(p).list, y = p.pos() - p.base + (linked(p) ? common(p) - fsOf(p) : inset(p)); let i = l.findIndex(e => e.v && e.top >= y - 4); if (i < 0) i = l.length - 1; else if (i > 0 && l[i].top > y + p.el.clientHeight * .4) i--;
  const e = l[i]; return e && { b: e.b, c: e.c, v: e.v || 1 };
}
// a window that follows glides to its place and slows down as it arrives; a new goal on the way only bends the movement. Far away: a short fade
function stopGlide(p) { cancelAnimationFrame(p.raf); p.raf = 0; }
function glide(p, to, fade) {
  if (p === p.R.lead) start(p.R);
  p.to = Math.max(0, Math.min(to, p.el.scrollHeight - p.el.clientHeight)); const far = Math.abs(p.to - p.el.scrollTop) > 2.5 * p.el.clientHeight;
  if (far || still.matches) { stopGlide(p); p.el.scrollTop = p.to; if (fade && !still.matches) fade.animate([{ opacity: 0 }, { opacity: 1 }], 350); return; }
  if (p.raf) return; let at = p.el.scrollTop, last = performance.now();
  const step = now => { at += (p.to - at) * (1 - Math.exp(-Math.max(0, now - last) / 110)); last = now; if (Math.abs(p.to - at) < .6 || p.R.dead) { p.el.scrollTop = p.to; p.raf = 0; return; } p.el.scrollTop = at; p.raf = requestAnimationFrame(step); };
  p.raf = requestAnimationFrame(step);
}
// every window of notes of a group, but the one that leads, to the note on a passage
// (again: also those that are there already, after a tap on a verse number)
async function toNote(R, w, again) {
  mendAll(R);
  for (const p of R.N) {
    let n = noteFor(p, w); if (!n) { await loadNotes(p, w.b, w.c); if (R.dead) return; n = noteFor(p, w); if (n) p.el.scrollTop = spotNote(p, n, w.v); }
    else if (again || noteKey(n) !== p.cur) glide(p, spotNote(p, n, w.v), n);
    p.cur = noteKey(n) ?? null;
  }
  R.cur = R.N[0]?.cur ?? null; missing(R);
}
// the Bible at rest: to its note, unless it is the same note still, which stays where it is being read
function follow(R) {
  if (!R.N.length || !R.lead || R.from !== R.lead) return; const w = meant(R.lead); if (!w) return;
  if (R.N.some(p => { const n = noteFor(p, w); return !n || noteKey(n) !== p.cur; })) toNote(R, w);
}
// the commentary leads: the Bible moves when the next note begins
function led(R, p) {
  mendAll(R);
  const n = noteAt(p); if (!n || noteKey(n) === p.cur) return; const s = n.closest('section'), w = { b: s.dataset.b, c: +s.dataset.c, v: +n.dataset.v || 1 };
  const turned = w.b !== R.g.b || w.c !== R.g.c; Object.assign(R.g, w); p.cur = noteKey(n); if (turned) title();
  for (const q of R.N) if (q !== p) { const m = noteFor(q, w); if (m && noteKey(m) !== q.cur) { glide(q, spotNote(q, m, w.v)); q.cur = noteKey(m); } }
  R.cur = R.N[0].cur;
  const a = R.lead; if (a) { if (geo(a).list.some(e => e.b === w.b && e.c === w.c)) glide(a, a.spot(w)); else reload(R, w); }
 
}
// the Bible windows of a group anew, at a passage that is not loaded
async function reload(R, w) {
  if (R.reloading) return; R.reloading = true;
  try { const s = await Promise.all(R.P.map(p => drawChapter(w.b, w.c, p.texts, p.split, keysOf(R.g), p.level))); if (R.dead) return; R.P.forEach((p, i) => { p.anim?.cancel(); p.anim = null; p.f = null; p.run.replaceChildren(s[i]); p.lay(TALL / 2); p.el.scrollTop = p.base; }); for (const p of R.P) p.el.scrollTop = p.spot(R.g); link(R); fill(R); } finally { R.reloading = false; }
}
async function loadNotes(p, b, c) {
  const job = p.job = (p.job || 0) + 1, s = await drawNotes(b, c, p.win.com); if (p.R.dead || job !== p.job) return false; p.run.replaceChildren(s); p.lay(TALL / 2); p.el.scrollTop = p.base; title(); missing(p.R); return true;
}
// less is read ahead than for Bibles: the chapters of notes are long
async function fillNotes(p) {
  if (p.R.dead || p.R.fresh || p.filling || unsettled() || !p.run.childElementCount) return; p.filling = true; const job = p.job;
  try {
    for (let i = 0; i < 12; i++) {
      const far = 1.5 * p.el.clientHeight, h = p.run.offsetHeight, y = p.el.scrollTop - p.base, x = d => d > 0 ? p.run.lastElementChild : p.run.firstElementChild, at = d => step(x(d).dataset.b, +x(d).dataset.c, d);
      let d = 0, n = null; if (h - y - p.el.clientHeight < far && (n = await at(1))) d = 1; else if (y < far && (n = await at(-1))) d = -1; if (!d) break;
      const s = await drawNotes(...n, p.win.com); if (p.R.dead || job !== p.job || unsettled() || $('#panes').classList.contains('drag')) return;
      if (d > 0) p.run.append(s); else steady(p, p.run.firstElementChild, () => p.run.prepend(s));
      await new Promise(r => setTimeout(r, 0)); if (p.R.dead) return;
    }
    // far out of sight: dropped
    while (p.run.childElementCount > 2 && p.el.scrollTop - p.base - p.run.firstElementChild.offsetHeight > 20000) steady(p, p.run.children[1], () => p.run.firstElementChild.remove());
    while (p.run.childElementCount > 2 && p.base + p.run.lastElementChild.offsetTop - p.el.scrollTop > 26000) p.run.lastElementChild.remove();
    if (atTop(p.run.firstElementChild.dataset) && p.base !== headroom()) { const to = p.el.scrollTop - p.base + headroom(); p.lay(headroom()); p.el.scrollTop = Math.max(0, to); }
  } finally { p.filling = false; }
}
// which testaments a commentary has
const testaments = k => k.includes('|') ? ['OT', 'NT'] : window.SRC ? SRC.testaments(k) : ['OT', 'NT'];
const boxed = k => window.SRC ? S.boxed.includes(k) || SRC.boxed(k) : true;

// ---------- word popup ----------
// Parsing in the traditional way: "3. sg. ind. aor. akt.", "part. prees. akt. nom. sg. m.", "gen. sg. f.", "qal pf. 3. m. sg."
// Parsing written out: in Finnish "aoristin indikatiivi, aktiivi, yksikön 3. persoona"
const GR = {
  fi: { A: 'adjektiivi', T: 'artikkeli', P: 'pronomini', R: 'relatiivipronomini', D: 'demonstratiivipronomini', C: 'resiprookkipronomini', K: 'korrelatiivipronomini', I: 'interrogatiivipronomini', X: 'indefiniittipronomini', Q: 'pronomini', F: 'refleksiivipronomini', S: 'possessiivipronomini', CONJ: 'konjunktio', PREP: 'prepositio', ADV: 'adverbi', PRT: 'partikkeli', COND: 'konditionaalipartikkeli', INJ: 'interjektio', NUM: 'lukusana', name: 'erisnimi', cs: 'status constructus',
    te: { P: 'preesensin', I: 'imperfektin', F: 'futuurin', A: 'aoristin', R: 'perfektin', L: 'pluskvamperfektin' }, vo: { A: 'aktiivi', M: 'medium', P: 'passiivi', E: 'medium/passiivi', D: 'medium (deponentti)', O: 'passiivi (deponentti)', N: 'medium/passiivi (deponentti)' }, mo: { I: 'indikatiivi', S: 'konjunktiivi', O: 'optatiivi', M: 'imperatiivi', N: 'infinitiivi', P: 'partisiippi' },
    ca: { N: 'nominatiivi', G: 'genetiivi', D: 'datiivi', A: 'akkusatiivi', V: 'vokatiivi' }, nu: { S: 'yksikön', P: 'monikon', D: 'duaalin' }, no: { S: 'yksikkö', P: 'monikko', D: 'duaali' }, ge: { M: 'maskuliini', F: 'feminiini', N: 'neutri', B: 'maskuliini/feminiini', C: 'maskuliini/feminiini' }, verb: (t, m, v) => [t + ' ' + m, v], cng: (c, n, g) => [[n, c].filter(Boolean).join(' '), g], per: (p, n) => [n, p + '. persoona'].filter(Boolean).join(' '),
    st: { q: 'qal', N: 'nifal', p: 'piel', P: 'pual', h: 'hifil', H: 'hofal', t: 'hitpael' }, ty: { p: 'perfekti', q: 'perfekti (waw consecutivum)', i: 'imperfekti', w: 'imperfekti (waw consecutivum)', h: 'kohortatiivi', j: 'jussiivi', v: 'imperatiivi', r: 'partisiippi, aktiivi', s: 'partisiippi, passiivi', a: 'infinitivus absolutus', c: 'infinitivus constructus' } },
  en: { A: 'adjective', T: 'article', P: 'pronoun', R: 'relative pronoun', D: 'demonstrative pronoun', C: 'reciprocal pronoun', K: 'correlative pronoun', I: 'interrogative pronoun', X: 'indefinite pronoun', Q: 'pronoun', F: 'reflexive pronoun', S: 'possessive pronoun', CONJ: 'conjunction', PREP: 'preposition', ADV: 'adverb', PRT: 'particle', COND: 'conditional particle', INJ: 'interjection', NUM: 'numeral', name: 'proper name', cs: 'construct state',
    te: { P: 'present', I: 'imperfect', F: 'future', A: 'aorist', R: 'perfect', L: 'pluperfect' }, vo: { A: 'active', M: 'middle', P: 'passive', E: 'middle/passive', D: 'middle (deponent)', O: 'passive (deponent)', N: 'middle/passive (deponent)' }, mo: { I: 'indicative', S: 'subjunctive', O: 'optative', M: 'imperative', N: 'infinitive', P: 'participle' },
    ca: { N: 'nominative', G: 'genitive', D: 'dative', A: 'accusative', V: 'vocative' }, nu: { S: 'singular', P: 'plural', D: 'dual' }, no: { S: 'singular', P: 'plural', D: 'dual' }, ge: { M: 'masculine', F: 'feminine', N: 'neuter', B: 'masculine/feminine', C: 'masculine/feminine' }, verb: (t, m, v) => [`${t} ${m} ${v}`], cng: (c, n, g) => [[c, n].filter(Boolean).join(' '), g], per: (p, n) => `${{ 1: '1st', 2: '2nd', 3: '3rd' }[p] ?? p} person ${n ?? ''}`.trim(),
    st: { q: 'qal', N: 'niphal', p: 'piel', P: 'pual', h: 'hiphil', H: 'hophal', t: 'hitpael' }, ty: { p: 'perfect', q: 'perfect (waw consecutive)', i: 'imperfect', w: 'imperfect (waw consecutive)', h: 'cohortative', j: 'jussive', v: 'imperative', r: 'active participle', s: 'passive participle', a: 'infinitive absolute', c: 'infinitive construct' } },
  sv: { A: 'adjektiv', T: 'artikel', P: 'pronomen', R: 'relativt pronomen', D: 'demonstrativt pronomen', C: 'reciprokt pronomen', K: 'korrelativt pronomen', I: 'interrogativt pronomen', X: 'indefinit pronomen', Q: 'pronomen', F: 'reflexivt pronomen', S: 'possessivt pronomen', CONJ: 'konjunktion', PREP: 'preposition', ADV: 'adverb', PRT: 'partikel', COND: 'villkorspartikel', INJ: 'interjektion', NUM: 'räkneord', name: 'egennamn', cs: 'status constructus',
    te: { P: 'presens', I: 'imperfekt', F: 'futurum', A: 'aorist', R: 'perfekt', L: 'pluskvamperfekt' }, vo: { A: 'aktiv', M: 'medium', P: 'passiv', E: 'medium/passiv', D: 'medium (deponens)', O: 'passiv (deponens)', N: 'medium/passiv (deponens)' }, mo: { I: 'indikativ', S: 'konjunktiv', O: 'optativ', M: 'imperativ', N: 'infinitiv', P: 'particip' },
    ca: { N: 'nominativ', G: 'genitiv', D: 'dativ', A: 'ackusativ', V: 'vokativ' }, nu: { S: 'singular', P: 'plural', D: 'dualis' }, no: { S: 'singular', P: 'plural', D: 'dualis' }, ge: { M: 'maskulinum', F: 'femininum', N: 'neutrum', B: 'maskulinum/femininum', C: 'maskulinum/femininum' }, verb: (t, m, v) => [`${t} ${m} ${v}`], cng: (c, n, g) => [[c, n].filter(Boolean).join(' '), g], per: (p, n) => `${p} person ${n ?? ''}`.trim(),
    st: { q: 'qal', N: 'nifal', p: 'piel', P: 'pual', h: 'hifil', H: 'hofal', t: 'hitpael' }, ty: { p: 'perfekt', q: 'perfekt (waw consecutivum)', i: 'imperfekt', w: 'imperfekt (waw consecutivum)', h: 'kohortativ', j: 'jussiv', v: 'imperativ', r: 'particip, aktiv', s: 'particip, passiv', a: 'infinitivus absolutus', c: 'infinitivus constructus' } },
};
function parse(k, m) {
  const G = GR[S.lang], cng = s => G.cng(G.ca[s[0]], G.nu[s[1]], G.ge[s[2]]); let r;
  if (k[0] === 'G' || !k && !/^[HA]/.test(m)) {
    const p = m.split('-');
    if (p[0] === 'V' && p[1]) { const f = p[1].replace(/^\d/, ''); r = [...G.te[f[0]] && G.mo[f[2]] ? G.verb(G.te[f[0]], G.mo[f[2]], G.vo[f[1]] ?? '') : [], ...f[2] === 'P' ? cng(p[2] || '') : p[2] ? [G.per(p[2][0], G.nu[p[2][1]])] : []]; }
    else if (/^[PFS]$/.test(p[0]) && /^\d/.test(p[1] || '')) r = [G[p[0]], G.per(p[1][0]), ...cng(p[1].slice(1))];
    else r = [p[2] === 'P' || p[2] === 'L' ? G.name : G[p[0]], ...(p[1] && G.ca[p[1][0]] && p[1].length < 4 && p[1] !== 'PRI' ? cng(p[1]) : [])];
  } else {
    const s = m.replace(/^[HA]/, '').split('/').find(x => /^[NVAPD]/.test(x)) || '', up = x => (x || '').toUpperCase(), kind = (g, n, st) => [G.no[up(n)], G.ge[up(g)], st === 'c' ? G.cs : ''];
    if (s[0] === 'V') { const x = s.slice(3); r = [G.st[s[1]], G.ty[s[2]], ...(/\d/.test(x[0]) ? [G.per(x[0], G.nu[up(x[2])]), G.ge[up(x[1])]] : kind(x[0], x[1], x[2]))]; }
    else if (s[0] === 'N') r = s[1] === 'p' ? [G.name] : kind(s[2], s[3], s[4]);
    else if (s[0] === 'A') r = [G.A, ...kind(s[2], s[3], s[4])];
    else r = [s[0] === 'P' ? G.P : s[0] === 'D' ? G.ADV : ''];
  }
  return r.filter(Boolean).join(', ');
}
// One note of the apparatus: the text's reading and who has it, then the others
const SIGLA = { WH: 'Westcott–Hort 1881', Treg: 'Tregelles 1857–79', NA28: 'Nestle–Aland 28', NA27: 'Nestle–Aland 27', NIV: 'NIV', RP: 'Robinson–Pierpont 2005 (Byz.)', TR: 'Textus receptus (KJV)', THGNT: 'Tyndale House 2017', SBL: 'SBL Greek New Testament 2010', Holmes: 'Michael W. Holmes', Greeven: 'Heinrich Greeven', Tyn: 'Tyndale House 2017', Byz: 'Robinson–Pierpont 2005 (Byz.), Textus receptus' };
const CODEX = { א: ['Sinaiticus', 4], A: ['Alexandrinus', 5], B: ['Vaticanus', 4], C: ['Ephraemi rescriptus', 5], D: ['Bezae', 5], W: ['Washingtonianus', 5], T: ['Borgianus', 5] };
const GROUP = { CT: 'sgc', MostCT: 'sgo', 'Tyn!': 'sgt', Byzmg: 'sgb' };
// The years (AD) of the papyri that the notes cite. Only 46 is from Münster's Liste (INTF); the others are from Wikipedia's list of New Testament papyri (30 Dec 2026), to be checked
const PAPYRI = { 1: [250, 250], 4: [150, 300], 5: [200, 300], 6: [300, 400], 8: [300, 400], 13: [225, 250], 15: [200, 300], 17: [300, 400], 18: [200, 400], 19: [300, 500], 20: [200, 300], 21: [300, 500], 22: [200, 300], 24: [300, 400], 25: [375, 400], 27: [200, 300], 28: [200, 300], 29: [200, 300], 30: [200, 300], 35: [400, 600], 37: [200, 400], 38: [300, 325], 39: [200, 300], 40: [200, 300], 45: [250, 250], 46: [200, 225], 47: [200, 300], 48: [200, 300], 49: [275, 300], 51: [400, 425], 52: [110, 140], 53: [200, 300], 66: [150, 250], 69: [200, 300], 71: [300, 400], 72: [200, 400], 75: [200, 225], 77: [150, 225], 81: [300, 400], 82: [300, 500], 85: [300, 500], 86: [300, 400], 87: [200, 300], 88: [300, 400], 90: [150, 200], 91: [200, 300], 98: [150, 175], 100: [200, 400], 101: [200, 300], 106: [200, 300], 107: [200, 300], 108: [200, 300], 110: [300, 400], 111: [200, 300], 115: [225, 275], 118: [200, 300], 119: [200, 300], 120: [300, 400], 122: [300, 500], 123: [300, 400], 125: [200, 400], 129: [200, 300], 134: [200, 400], 135: [300, 500], 137: [150, 250], 138: [200, 300], 139: [300, 400], 141: [200, 300] };
// a witness of the THGNT's notes: an edition, a group of them, or a manuscript, 𝔓⁶⁶*; (D:τουτου·του): the manuscript has the reading in other words, these
const inOther = x => x.match(/^\((.*?):(.*)\)$/u), witness = x => { const o = inOther(x); if (o) return witness(o[1]) + ': ' + T('sgd'); if (SIGLA[x]) return SIGLA[x]; if (GROUP[x]) return T(GROUP[x]); const [, m, h] = x.match(/^(.*?)([*ᶜ]?)$/u), c = CODEX[m]; return (c ? `Codex ${c[0]}, ${T('cen')(c[1])}` : m.startsWith('𝔓') ? `${T('sgp')} ${m.slice(2).normalize('NFKC')}${PAPYRI[+m.slice(2).normalize('NFKC')] ? ', ' + T('sgy')(...PAPYRI[+m.slice(2).normalize('NFKC')]) : ''}` : `${T('sgn')} ${m}`) + (h ? ', ' + T(h === '*' ? 'sg1' : 'sg2') : ''); };
// what an abbreviation of the apparatus stands for: shown over it when it is tapped, and gone at the next tap
const siglum = x => { const k = SIGLA[x] ? x : x.replace(/(marg|app)$/, ''); return SIGLA[k] && SIGLA[k] + (k === x ? '' : ', ' + T(x.endsWith('marg') ? 'sgm' : 'sga')); };
document.addEventListener('click', e => {
  const old = $('.tip'), b = e.target.closest?.('[data-sig]'), same = old?.parentNode === b; old?.remove(); if (!b || same) return; const own = b.dataset.wit && inOther(b.dataset.sig);
  b.insertAdjacentHTML('beforeend', `<span class="tip" role="status">${esc(b.dataset.wit ? witness(b.dataset.sig) : siglum(b.dataset.sig))}${own?.[2] ? `<span lang="grc">${esc(own[2].replaceAll('·', ' '))}</span>` : ''}</span>`); const t = b.lastElementChild, q = b.closest('#pop,#sb').getBoundingClientRect(), r = t.getBoundingClientRect();
  if (own) { const a = b.getBoundingClientRect(); Object.assign(t.style, { position: 'fixed', bottom: 'auto', left: Math.max(8, Math.min(innerWidth - 8 - r.width, a.left + a.width / 2 - r.width / 2)) + 'px', top: (a.top - r.height >= 8 ? a.top - r.height : Math.min(a.bottom, innerHeight - r.height - 8)) + 'px' }); return; }      // with the manuscript's words it is tall: over the popup, which would cut it
  if (r.right > q.right - 8) t.style.left = q.right - 8 - r.right + 'px'; if (r.top < q.top) { t.style.bottom = 'auto'; t.style.top = 'calc(100% - 2px)'; }
}, true);
document.addEventListener('scroll', e => { const t = $('.tip'); if (t?.style.position === 'fixed' && e.target.contains(t)) t.remove(); }, true);
function variants(notes) {
  const rd = s => { const m = s.trim().match(/^(.*?)\s*((?:em )?(?:⟦?(?:WHmarg|WHapp|WH|Tregmarg|Treg|NA2[78]|NIV|RP|TR|SBL|Holmes|Greeven|THGNT)⟧?[\s,]*)*)$/), t = m[1]; return `<div class="rd"><span lang="grc">${esc(t)}</span>${t === '–' ? ` <span class="mut">(${T('omit')})</span>` : ''} <span class="mut">${esc(m[2].trim()).replace(/[A-Z]+\w*/g, x => siglum(x) ? `<button class="sgl" data-sig="${x}">${x}</button>` : x)}</span></div>`; };
  const wit = x => `<button class="sgl" data-wit="1" data-sig="${x}">${x === 'Tyn!' ? `<b>${x}</b>` : x.replace(/:.*(?=\))/u, '')}</button>`, pair = (t, w) => `<div class="rd"><span lang="grc">${esc(t)}</span>${t === '–' ? ` <span class="mut">(${T('omit')})</span>` : ''} <span class="mut">${w.split(' ').filter(Boolean).map(wit).join(' ')}</span></div>`;
  const h = notes.map(n => { if (Array.isArray(n)) return `<div class="va">${n.map((t, k) => k % 2 ? '' : pair(t, n[k + 1])).join('')}</div>`; const i = n.indexOf(' ] '); return `<div class="va">${rd(n.slice(0, i))}${n.slice(i + 3).split(/(?<=(?:WH|Treg|marg|app|NA2[78]|NIV|RP|TR|SBL|Holmes|THGNT)⟧?);\s*/).map(rd).join('')}</div>`; }).join('');
  return h;
}
// puts the popup below or above an element
function putBy(e) {
  const pop = $('#pop'), A = $('#app').getBoundingClientRect(), r = e.getClientRects()[0], H = pop.offsetHeight, W = pop.offsetWidth, below = A.bottom - r.bottom, { side, px } = window.CAMERA ?? {}, edge = s => side === s ? px + 4 : 12;
  pop.style.left = Math.min(A.width - W - edge('right'), Math.max(edge('left'), r.left - A.left + r.width / 2 - W / 2)) + 'px';
  pop.style.top = Math.max(8 + STRIP, below > H + 20 ? r.bottom - A.top + 10 : r.top - A.top - H - 10) + 'px'; return r.top;
}
// Who translated a work of the fathers and when it was published: opens at the name of the work. tr: [translator, year, edition]
const source = (name, tr) => tr ? `<button class="src" data-src="${esc(JSON.stringify([name, ...tr]))}">${esc(name)}</button>` : esc(name);
// a name from authors.js as a link to the note on who that was
const who = (a, inner) => AUTHORS[a] ? `<button class="src" data-who="${esc(a)}">${inner}</button>` : inner;
function origin(e) {
  const pop = $('#pop'), a = e.dataset.who; closePop(); pop.onclick = null;
  if (a) pop.innerHTML = `<b>${esc(a)}</b><div>${esc(AUTHORS[a][['fi', 'en', 'sv'].indexOf(S.lang)] ?? AUTHORS[a][1])}</div>`;
  else { const [name, by, year, ed] = JSON.parse(e.dataset.src); pop.innerHTML = `<b>${esc(name)}</b><div>${by ? `${T('trby')} ${esc(by)}` : T('trno')}</div>${year || ed ? `<div class="mut">${[year && `${T('pub')} ${esc(year)}`, esc(ed)].filter(Boolean).join(' · ')}</div>` : ''}`; }
  pop.className = 'over'; pop.hidden = false; pop.scrollTop = 0; putBy(e);
}
$('#sheet').addEventListener('click', e => { if (HOLD.done) { HOLD.done = false; return; } const s = e.target.closest('.src'); if (s?.dataset.who) e.preventDefault(); if (!$('#pop').hidden) { const again = s && origin.at === s; closePop(); origin.at = null; if (again) return; } if (s) { origin(s); origin.at = s; } });
$('#sb').addEventListener('scroll', () => { if ($('#pop').className) closePop(); }, { passive: true });
// the entry of a word: [headword, gloss, Abbott-Smith or BDB, Middle Liddell]. The Greek words that the New Testament lacks are in a list of their own (tools/lxx.py)
const links = h => h && linkPlaces(h);
const lexEntry = async k => !k ? null : (await load(k[0] === 'H' ? 'lexH' : 'lexG'))?.[k] ?? (k[0] === 'G' ? (await load('lexX').catch(() => null))?.words[k] : null);
// a place named in a dictionary entry: over it, what stands there
function entryPlace(e, w, from) {
  const a = e.target.closest('.vr'); if (!a) return false; const [b, c, v] = a.dataset.at.split('.'), s = w.closest('section')?.dataset, at = s && { b: s.b, c: +s.c, v: +w.closest('[data-v]').dataset.v };
  openRef({ b, c: +c, v: +v, c2: +c, v2: +v, from }, false, at && { ...at, lab: at.v }, a); return true;
}
async function word(at, full) {
  if (at.notes) full = false;
  const P = !at.notes && !at.text && useAnki() && placed(at), w = pick(at); w.classList.add('on'); const { k, m, g } = w.dataset, e = await lexEntry(k) || [w.textContent, '', '', '']; if (!w.isConnected) return;
  const dir = k[0] === 'H' ? 'dir="rtl" lang="hbo"' : 'lang="grc"', gk = k[0] === 'G';
  const head = `<span class="lem" ${dir}>${esc(e[0])}</span><div class="gl">${esc(g || e[1])}${e[1] && g && norm(e[1]) !== norm(g) ? ` <span class="mut">(${esc(e[1])})</span>` : ''}</div><div class="mut">${esc(parse(k, m))}</div>`;
  const nt = k[0] === 'G', what = Card.headword(e[0]) || w.textContent, form = w.textContent;
  const acts = at.notes ? '' : [P && `<button data-card${MADE[P.id] ? ' class="done"' : ''}>${MADE[P.id] ? '✓ ' + T('card') : '+ ' + T('card')}</button>`, useHerm() && !at.text && `<button data-hd>${T('hDict')}</button><button data-ho>${T('hOcc')}</button>`].filter(Boolean).join('');
  if (full) {
    const D = gk ? [['AS', 'Abbott-Smith', e[2]], ['ML', 'Middle Liddell', e[3]], ['LSJ', 'LSJ', window.SRC?.hasLsj?.() ? await SRC.lsj(k, e[0]) : '']].filter(x => x[2]) : [], show = c => { sheet(head + (D.length > 1 ? `<div class="seg">${D.map(d => `<button data-d="${d[0]}" aria-pressed="${d[0] === c}">${d[1]}</button>`).join('')}</div>` : '') + `<div class="ent">${links((D.find(d => d[0] === c) || D[0] || [])[2]) || '–'}</div>`); $('#sb').onclick = ev => { if (entryPlace(ev, at.e, 'Abbott-Smith')) return; ev.target.closest('.rf')?.classList.toggle('on'); const b = ev.target.closest('[data-d]'); if (b) show(b.dataset.d); }; };
    return show(full);
  }
  // the gloss only; the dictionary entry comes in the same place when asked for
  const notes = at.notes, more = !notes && [...(at.w.notes ?? []), ...(at.w.ends ?? [])];
  const lsj = gk && !notes && window.SRC?.hasLsj?.(), ml = gk && e[3] && (S.dict === 'ML' || !e[2]), ent = ml ? e[3] : e[2], pop = $('#pop');
  pop.innerHTML = notes ? `<div class="lab">${T('vars')}</div>` + variants(notes) : head + `<div class="lks">` + (more.length ? `<button class="lnk" data-vars>${T('vars')} ›</button>` : '') + (ent ? `<button class="lnk" data-ent>${ml ? 'Middle Liddell' : gk ? 'Abbott-Smith' : 'BDB'} ›</button>` : '') + (lsj ? `<button class="lnk" data-lsj>LSJ ›</button>` : '') + `<button class="lnk" data-occ="0">${T('occAll')} ›</button><button class="lnk" data-occ="1">${T('occForm')} ›</button></div>` + (acts && `<div class="wa">${acts}</div>`);
  const place = () => { word.y = putBy(w); }; pop.className = at.over ? 'over' : ''; pop.hidden = false; pop.scrollTop = 0; place();
  // searched in the app: the dictionary word in all its forms, and this form as it stands here (accents apart); each with the number of times
  const asks = notes ? [] : [e[0], `"${form}"`];
  if (!notes) (async () => { const l = dir.includes('hbo') ? 'hbo' : 'grc', t = at.text ?? paneAt(at.e)?.texts.flatMap(k => k.split('|')).find(x => TEXTS[x].l === l) ?? (l === 'grc' ? 'SBL' : 'WLC'), btn = [...pop.querySelectorAll('[data-occ]')];
    for (const [i, q] of asks.entries()) { const found = await search(t, q, i ? k : undefined).catch(() => null); if (!btn[i]?.isConnected) return; if (found) btn[i].textContent = `${T(i ? 'occForm' : 'occAll')} · ${tally(found)[0]} ›`; } })();
  if (useHerm() && !at.notes) setTimeout(() => hermPage().catch(() => {}), 150);      // ready before it is asked for
  pop.onclick = async ev => {
    if (entryPlace(ev, at.e, 'Abbott-Smith')) return; if (ev.target.closest('[data-lsj]')) return word(at, 'LSJ');
    const oc = ev.target.closest('[data-occ]'); if (oc) return find.search(asks[+oc.dataset.occ], +oc.dataset.occ ? k : undefined);
    if (ev.target.closest('[data-hd]')) return hermOpen('dict', what, form, nt, hermPlace(at, at.w)); if (ev.target.closest('[data-ho]')) return hermOpen('occ', what, form, nt, hermPlace(at, at.w));
    const cb = ev.target.closest('[data-card]'); if (cb) { if (MADE[P.id]) { closePop(); return showCard(P.id); } cb.disabled = true; const ok = await makeCard(P, { form, parse: parse(k, m), lemma: e[0], gloss: e[1] || g, dict: ml ? 'Middle Liddell' : gk ? 'Abbott-Smith' : 'BDB', entry: ent }, gk ? 'grc' : 'hbo'); cb.disabled = false; if (ok) { cb.className = 'done'; cb.textContent = '✓ ' + T('card'); } return; }
    const b = ev.target.closest('[data-ent]'), a = ev.target.closest('[data-vars]'); if (a) { a.outerHTML = variants([...new Set(more)]); place(); } if (b) { b.outerHTML = `<div class="ent">${ml ? ent : links(ent)}</div>`; place(); } };
}
const find = {};
// ---------- Latin ----------
// A tap on a word of a Latin Bible, or the word at the end of the bar after a long press in a commentary (marks.js), asks the dictionary (if it has been downloaded; reader/latin.js).
// The word at a point of the screen: { n: its text node, a: where it starts there, word }
function latinAt(x, y) {
  const c = document.caretRangeFromPoint?.(x, y), n = c?.startContainer; if (n?.nodeType !== 3) return null;
  const r = document.createRange();
  for (const m of n.data.matchAll(/[\p{L}\p{M}]+/gu)) { if (m.index > c.startOffset || m.index + m[0].length < c.startOffset) continue;
    r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); for (const q of r.getClientRects()) if (x > q.left - 5 && x < q.right + 5 && y > q.top - 4 && y < q.bottom + 4) return { n, a: m.index, word: m[0] }; }
  return null;
}
async function latin({ n, a, word: s }) {
  const found = await SRC.latin(s); if (!found || !n.isConnected || n.data.slice(a, a + s.length) !== s) return;
  closePop(); const w = document.createElement('span'), r = document.createRange(); w.className = 'w on'; r.setStart(n, a); r.setEnd(n, a + s.length); r.surroundContents(w);
  const text = !!w.closest('.t.la'), P = text && useAnki() && placedLatin(w), key = i => P.id + '.' + list[i].l, mark = i => (MADE[key(i)] ? '✓ ' : '+ ') + T('card');      // cards and Hermeneus: only in a Bible, not in a commentary
  const over = !!w.closest('#sheet'), one = (x, i) => `<div class="la1"><span class="lem">${esc(x.l)}</span>${x.pos ? ` <span class="mut">${esc(x.pos)}</span>` : ''}${x.g.length ? `<div class="gl">${esc(x.g.join('; '))}</div>` : ''}<div class="mut">${x.p.map(esc).join(' · ')}</div>${x.e < 0 ? '' : `<button class="lnk" data-ls="${i}">Lewis &amp; Short ›</button>`}${P ? ` <button class="lnk" data-card="${i}">${mark(i)}</button>` : ''}</div>`;
  const list = found.list.slice(0, 4), html = (found.q ? `<div class="mut">${found.q} +</div>` : '') + list.map(one).join(''), entry = async i => `<div class="ent">${await SRC.latin(s, list[i].e)}</div>`;
  const pop = $('#pop'); pop.innerHTML = html + (text && useHerm() ? `<div class="wa"><button data-hd>${T('hDict')}</button><button data-ho>${T('hOcc')}</button></div>` : ''); pop.className = over ? 'over' : ''; pop.hidden = false; pop.scrollTop = 0; const place = () => { word.y = putBy(w); }; place();
  if (text && useHerm()) setTimeout(() => hermPage().catch(() => {}), 150);
  pop.onclick = async ev => {
    if (ev.target.closest('[data-hd]')) return hermOpen('dict', list[0].l, s); if (ev.target.closest('[data-ho]')) return hermOpen('occ', list[0].l, s);
    const cb = ev.target.closest('[data-card]'); if (cb) { const i = +cb.dataset.card, x = list[i]; if (MADE[key(i)]) { closePop(); return showCard(key(i)); } cb.disabled = true; await makeCard({ ...P, id: key(i) }, { form: s, parse: x.p.join(' · '), lemma: x.l, gloss: x.g.join('; '), dict: 'Lewis & Short', entry: x.e < 0 ? '' : await SRC.latin(s, x.e) }, 'la'); cb.disabled = false; cb.textContent = mark(i); return; }
    const b = ev.target.closest('[data-ls]'); if (b) { b.outerHTML = await entry(+b.dataset.ls); place(); } };
}
function closePop() { $('#pop').hidden = true; for (const x of document.querySelectorAll('.w')) { const p = x.parentNode; x.replaceWith(...x.childNodes); p.normalize(); } }
// The Greek or Hebrew word at a point of the screen, or just beside it: { e: its verse, a: where it starts there, w }
function hit(x, y) {
  let best = null, d0 = 1; const seen = new Set();
  for (const [dx, dy] of [[0, 0], [-9, 0], [9, 0], [0, -11], [0, 11]]) {
    const e = document.elementFromPoint(x + dx, y + dy)?.closest('.ws'); if (!e || seen.has(e)) continue; seen.add(e);
    const r = document.createRange(), T = []; let at = 0, a = 0; for (const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); t.nextNode();) { T.push([t.currentNode, at]); at += t.currentNode.length; }
    const to = (o, end) => { const [n, s] = T.findLast(t => end ? t[1] < o : t[1] <= o); return [n, o - s]; };
    const near = (o, n) => { r.setStart(...to(o)); r.setEnd(...to(o + n, true)); for (const q of r.getClientRects()) if (x > q.left - 5 && x < q.right + 3 && y > q.top - 4 && y < q.bottom + 2) return true; };
    for (const w of e.words) { if (w.pre) { if (near(a, w.pre.length)) return { e, a: a + w.pre.length, w, notes: w.notes }; a += w.pre.length; } if (w.post && near(a + w[0].length, w.post.length)) return { e, a, w, notes: w.ends }; if (w[1]) { r.setStart(...to(a)); r.setEnd(...to(a + w[0].length, true)); for (const q of r.getClientRects()) { const d = Math.max(q.left - x, x - q.right, 0) / 10 + Math.max(q.top - y, y - q.bottom, 0) / 12; if (d < d0) { d0 = d; best = { e, a, w }; } } } a += w[0].length + (w.post?.length ?? 0) + w[4].length; }
  }
  return best;
}
// makes that word an element, for the colour and the popup; closePop() undoes it
function pick({ e, a, w }) {
  closePop(); let n, at = 0; const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while ((n = t.nextNode()) && at + n.length <= a) at += n.length; a -= at;
  const s = document.createElement('span'), r = document.createRange(); s.className = 'w'; Object.assign(s.dataset, { k: w[1], m: w[2], g: w[3] });
  r.setStart(n, a); r.setEnd(n, a + w[0].length); r.surroundContents(s); return s;
}
const HOLD = {}, unhold = () => { clearTimeout(HOLD.t); HOLD.f = null; };
// Let go: on a busy phone the finger may be up before the timer has had its turn; what counts is how long it was down
const letGo = e => { const f = HOLD.f; unhold(); if (f && e.timeStamp - HOLD.at >= 480) f(); };
$('#panes').addEventListener('pointerdown', e => { HOLD.done = false; unhold(); HOLD.x = e.clientX; HOLD.y = e.clientY; holdPick(e); });
// a long press chooses the verse, in every language and on its number too, in a commentary the sentence (marks.js)
const holdPick = e => { const x = e.target; if (e.button || x.closest('button:not(.n), summary, .sub')) return; HOLD.at = e.timeStamp; HOLD.t = setTimeout(HOLD.f = () => { HOLD.f = null; if (!PICK.at(x, HOLD.x, HOLD.y)) { if (P.length < 2 || !x.closest('.pane') || x.closest('.com')) return; EDIT.set(true); } HOLD.done = true; navigator.vibrate?.(12); }, 480); };      // outside the text, with several windows: they can be edited
// The verse number that a tap beside it means: at most 15 px from its middle, and nearer to that than to the middle of the word at the finger (w, from hit() or latinAt())
function numNear(e, x, y, w) {
  let best = null, d0 = 15; const far = r => Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
  for (const n of e.closest('section')?.querySelectorAll('.n') ?? []) { const d = far(n.getBoundingClientRect()); if (d < d0) { d0 = d; best = n; } }
  if (!best || !w) return best; if (w.notes) return null;      // a sign of the apparatus is small too
  const r = document.createRange(); let n = w.n, a = w.a;
  if (!n) { const t = document.createTreeWalker(w.e, NodeFilter.SHOW_TEXT); while ((n = t.nextNode()) && n.length <= a) a -= n.length; if (!n) return best; }
  r.setStart(n, a); r.setEnd(n, Math.min(n.length, a + (w.word ?? w.w[0]).length)); return Math.min(...[...r.getClientRects()].map(far)) < d0 ? null : best;
}
$('#sheet').addEventListener('pointerdown', e => { HOLD.done = false; unhold(); HOLD.x = e.clientX; HOLD.y = e.clientY; if (e.target.closest('.com')) holdPick(e); });
$('#sheet').addEventListener('pointermove', e => { if (Math.hypot(e.clientX - HOLD.x, e.clientY - HOLD.y) > 9) unhold(); });
$('#sheet').addEventListener('pointerup', letGo); $('#sheet').addEventListener('pointercancel', unhold);
$('#sheet').addEventListener('contextmenu', e => { if (e.target.closest('.com')) e.preventDefault(); });
$('#panes').addEventListener('pointermove', e => { if (Math.hypot(e.clientX - HOLD.x, e.clientY - HOLD.y) > 9) unhold(); });
$('#panes').addEventListener('pointerup', letGo); $('#panes').addEventListener('pointercancel', unhold);
$('#panes').addEventListener('contextmenu', e => { if (e.target.closest('.ws, .com, .t, .n')) e.preventDefault(); });
$('#panes').addEventListener('click', e => {
  if (HOLD.done || Date.now() - (PZ.end || 0) < 350) { HOLD.done = false; return; }
  if (e.target.closest('.lk, .div')) return;
  const pe = e.target.closest('.pend'); if (pe) { closePop(); return planNext(pe.dataset.plan); }
  // a reference beside the text, only where the finger itself came down on it
  { const b = e.target.closest('.xr button'), { x, y } = e.detail ? HOLD : {}; if (b && (!e.detail || [...b.getClientRects()].some(r => x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 3 && y <= r.bottom + 3))) { closePop(); return besideTap(b); } }
  const name = e.target.closest('.tag, .t > .l:first-child');
  if (name) { if (!nameTap(name, e.timeStamp) && !e.detail) EDIT.set(true); return; }      // one tap of a finger on a name does nothing: it was meant for the text. detail 0: the keyboard, a screen reader
  // only where the finger itself came down on it: the browser moves a tap on the words nearby to the button
  { const al = e.target.closest('.al'), r = al?.getBoundingClientRect(), { x, y } = e.detail ? HOLD : { x: r?.left, y: r?.top }; if (al && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return turnAramaic(P.find(p => p.el.contains(al))); }
  const A = $('#app').getBoundingClientRect(); if (!S.bar && e.clientY - A.top < BAR) return bar(true);        // the top edge always brings the bar back, over a word too
  const p = P.find(p => p.el.contains(e.target));
  if (p?.com) return noteClick(e, p);
  // the browser moves a finger's click, place and all, to a button nearby: what was under the finger when it came down (HOLD) goes first, and the button only where there is no word
  const { x, y } = e.detail ? HOLD : { x: e.clientX, y: e.clientY }, under = e.detail && document.elementFromPoint(x, y) || e.target, on = under.closest('.w'), num = under.closest('.n'), w = !num && !on && under.closest('.grc,.hbo') && hit(x, y),      // a tap that just misses a word means the word
    la = !num && !on && !w && window.SRC?.hasLatin() && under.closest('.t.la') && latinAt(x, y), n = num ?? (on ? null : numNear(under, x, y, w || la) ?? (w || la ? null : e.target.closest('.n')));
  if (n) {
    const s = n.closest('section'), at = { b: s.dataset.b, c: +s.dataset.c, v: +n.dataset.n }, R = p.R; closePop();
    if (R.N.some(q => (noteKey(noteFor(q, at)) ?? null) !== q.cur)) toNote(R, at, true); else verse(at.b, at.c, at.v, 'T');      // its note; a second tap opens the verse, always at its front page
  }
  else if (on) closePop(); else if (w) word(w);
  else if (la) latin(la);
  else if (!$('#pop').hidden) closePop(); else { wayBack(null); bar(!S.bar); }
});

// a tap in a window of notes: the sources, the authors, the way on to a whole work; elsewhere it is a tap on the text
function noteClick(e, p) {
  const s = e.target.closest('section'), src = e.target.closest('.src'), w = e.target.closest('[data-w]'), top = e.target.closest('[data-top]');
  if (src) { e.preventDefault(); const again = origin.at === src && !$('#pop').hidden; closePop(); origin.at = again ? null : src; if (!again) origin(src); return; }
  if (w) { const [i, n] = w.dataset.w.split('.'); return work(s.key, +i, +n, closeSheet); }
  if (top) return topic(s.key, +top.dataset.top, closeSheet);
  if (e.target.closest('summary, button:not(.al)')) return;
  if (!$('#pop').hidden) closePop(); else bar(!S.bar);
}

// A word's meaning open over the hits or a commentary: the next tap only closes it, wherever it lands, and opens nothing
for (const id of ['#fb', '#sheet', '#scrim', '#bar']) $(id).addEventListener('click', e => { if (HOLD.done || $('#pop').hidden || !$('#pop').matches('.over:has(.lem, .la1)')) return; e.stopPropagation(); e.preventDefault(); closePop(); if (e.target.matches('input')) e.target.blur(); }, true);

// ---------- sheets ----------
function sheet(body, head = '', top = false) { sheet.at = null; if (PICK.on) PICK.drop(); verse.job = (verse.job || 0) + 1; find.close?.(); closeRef(); delete $('#sh').dataset.opt; $('#sh').innerHTML = head; $('#sb').innerHTML = body; $('#sb').scrollTop = 0; $('#sh').onclick = $('#sb').onclick = $('#sb').onchange = null; $('#sheet').className = top ? 'top' : ''; $('#sheet').hidden = $('#scrim').hidden = false; $('#sheet').style.transform = ''; $('#sheet').focus({ preventScroll: true }); }
function closeSheet() { if (PICK.on?.com?.closest('#sheet')) PICK.drop(); $('#sheet').hidden = $('#scrim').hidden = true; closePop(); closeRef(); find.close?.(); }
$('#scrim').onpointerdown = () => { HOLD.done = false; }; $('#scrim').onclick = () => { if (!HOLD.done) closeSheet(); };      // not when a long press on a word is let go
addEventListener('keydown', e => { if (e.key === 'Escape') { if (viewsShut()) return; if (PICK.on) PICK.drop(); else if (EDIT.on && $('#sheet').hidden) EDIT.set(false); else if (!closeRef()) closeSheet(); } else if (!find.open && !EDIT.on && $('#sheet').hidden && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && /[\p{L}\d"]/u.test(e.key)) { bar(true); $('#q').focus(); } });
{ let y0 = null; const g = $('#grab'), s = $('#sheet');
  g.addEventListener('pointerdown', e => { y0 = e.clientY; g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove', e => { if (y0 !== null) s.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
  g.addEventListener('pointerup', e => { if (e.clientY - y0 > 70) closeSheet(); s.style.transform = ''; y0 = null; }); g.addEventListener('pointercancel', () => { y0 = null; s.style.transform = ''; }); }
// says something for a moment; with a button (its name, what it does) somewhat longer
function toast(t, name, act) {
  const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, act ? 6000 : 2200);
  if (act) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { e.hidden = true; act(); }; e.append(b); }
}

// The Apocrypha in three parts, each with a note behind its ⓘ: KR 33/38's twelve, the other books of the Eastern churches, the Septuagint's appendix. A part is there only if a text has one of its books
const AP_PARTS = [['ap', BOOKS.slice(AP, RARE).map(b => b.id)], ['apE', ['1Esd', '3Macc', 'AddPs', '4Macc']], ['apL', ['PssSol', 'Odes']]];
const apParts = grid => AP_PARTS.map(([k, ids], i) => { const l = ids.map(id => BOOK[id]).filter(there); return l.length ? `<div class="h">${T(k)}<button class="apn" data-ap="${i}" aria-label="${T(k)}: ${T('apInfo')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 7.6v.1"/></svg></button></div>${grid(l)}` : ''; }).join('');
function apNote(e) {
  const pop = $('#pop'), again = !pop.hidden && apNote.at === e.dataset.ap; closePop(); apNote.at = null; if (again) return;
  const i = +e.dataset.ap; pop.onclick = null; pop.innerHTML = `<div class="lem">${T(i ? AP_PARTS[i][0] : 'apT')}</div>${T('apNotes')[i]}`; pop.className = 'over'; pop.hidden = false; pop.scrollTop = 0; apNote.at = e.dataset.ap; putBy(e);
}

// The field in the bar, always there: it shows the passage being read; tap it and type. What it finds lies under it.
{
  const q = $('#q'), lacks = b => !keysOf(here()).flatMap(k => k.split('|')).some(t => has(t, b)), grid = l => `<div class="keys">${l.map(b => `<button data-b="${b.id}"${lacks(b.id) ? ' class="off"' : ''}>${esc(bname(b.id, 1))}</button>`).join('')}</div>`; let job = 0, first = null;
  find.open = false;
  find.search = (raw, only) => { closePop(); closeSheet(); find.asked = raw; find.only = only && { raw, key: only }; q.focus(); q.value = raw; q.blur(); };
  // the list as it was left: it is still there
  find.back = ({ raw, y }) => { wayBack(null); find.open = true; q.value = raw; $('#find').hidden = $('#qx').hidden = false; $('#bar').classList.add('finding'); $('#fb').scrollTop = y; };
  find.close = () => { if (!find.open) return; closePop(); find.open = false; job++; clearTimeout(list.t); $('#find').hidden = $('#qx').hidden = true; $('#bar').classList.remove('finding'); parButton(); q.blur(); title(); };
  q.onfocus = () => { if (find.open) return; if (PICK.on) PICK.drop(); closeSheet(); find.open = true; q.value = ''; $('#find').hidden = $('#qx').hidden = false; $('#bar').classList.add('finding'); $('#fb').scrollTop = 0; requestAnimationFrame(() => setTimeout(() => { if (find.open) list(); })); };      // the keyboard first, then the lists
  for (const e of ['pointerdown', 'input']) q.addEventListener(e, () => closePop());
  q.addEventListener('input', () => { find.only = null; });      // what is typed asks for every word so written      // a note does not stay over what is typed
  $('#qx').onclick = () => { if (q.value) { q.value = ''; list(); q.focus(); } else closeSheet(); };
  const short = s => s.length > 90 ? s.slice(0, 88) + '…' : s;
  const list = async now => {
    const j = ++job, raw = q.value; first = null;
    if (!raw.trim()) {
      const plan = S.plansOn === false ? '' : await planLine(); if (j !== job) return;
      const holy = holyBlock(() => { if (find.open && !q.value.trim()) list(); }), head = x => `<div class="h">${x}</div>`;
      $('#fb').innerHTML = (plan || holy ? head(T('today')) + plan + holy : '') + head(T('nt')) + grid(BOOKS.slice(NT, AP)) + head(T('ot')) + grid(BOOKS.slice(0, NT)) + (window.SRC ? apParts(grid) : '')
        + head(T('marks')) + `<button class="lnk" data-mks>${T('mall')} ›</button>` + (S.marks.length ? `<div class="chips">${S.marks.slice(0, 6).map((m, i) => `<button data-mk="${i}">${esc(markChip(m))}</button>`).join('')}</div>` : ''); return;
    }
    const R = typed(raw), hits = [], text = /\p{L}\p{M}*\p{L}/u.test(R.rest); if (/\s(\.{2,}|…)?\s*\d+[jvlck]\s+[\p{L}"]/iu.test(raw)) R.books = [];      // words with verses or chapters between them, not a passage
    clearTimeout(list.t);
    if (raw === find.asked || !R.books.length && text) { if (now) return seek(raw, j); list.t = setTimeout(() => seek(raw, j), 350); return; }
    for (const b of R.books.slice(0, 6)) {
      const n = await chapters(b.id), c = R.c || 1; if (c > n) continue;
      const vs = await verses(holder(b.id), b.id, c), y = vs.find(x => x[1] === String(R.v || 1)) || (R.v ? null : vs[0]); if (!y) continue;
      const ref = R.c && R.v ? verseRef(b.id, c, R.v) : bname(b.id) + (R.c ? chNo(b.id, c) : '');
      hits.push([b.id, c, y[0], row(`<button class="hit" data-${R.own ? 'own' : 'r'}="${[b.id, c, y[0]]}"><b>${esc(ref)}</b><span>${esc(short(plainOf(y[2])))}</span></button>`, [b.id, c, y[0]], ref, R.own), R.own]);
    }
    if (j !== job) return; first = hits[0]; $('#fb').innerHTML = hits.map(h => h[3]).join('') || `<p class="mut">${T('none')}</p>`;
    if (!R.own && !R.c && text && raw.trim().length > 2) $('#fb').insertAdjacentHTML('beforeend', `<button class="lnk" data-find>${T('srch')}: ”${esc(raw.trim())}” ›</button>`);
    if (!R.own && R.books[0] && !R.c && hits.length && R.books[0].id !== 'AddPs') $('#fb').insertAdjacentHTML('beforeend', `<div class="lab">${esc(bname(R.books[0].id))}</div>${chaps(R.books[0].id, await chapters(R.books[0].id))}`);
  };
  // a hit, and at its right edge the way to open it in a window of its own
  const row = (hit, at, ref, on, cp) => `<div class="hrow">${hit}${cp ? `<button class="own cpy" data-cpv="${cp}" aria-label="${T('copyv')} ${esc(ref)}"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M4.5 13H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v.5"/></svg></button>` : ''}<button class="own${on ? ' on' : ''}" data-own="${at}" aria-label="${esc(ref)} ${T('ownw')}"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="M3 10.5h14M10 12.2v3.4M8.3 13.9h3.4"/></svg></button></div>`;
  // the texts of the open windows, from the top left to the bottom right; a pair is two texts
  const openTexts = () => [...new Set(P.filter(p => p.split || p.win?.t).map(p => ({ p, r: p.el.getBoundingClientRect() })).sort((a, b) => Math.abs(a.r.top - b.r.top) > 8 ? a.r.top - b.r.top : a.r.left - b.r.left).flatMap(({ p }) => p.split ? keysOf(p.R.g) : [p.win.t]).flatMap(k => k.split('|')))];
  // The open texts are searched first and make one list: a verse stands there once, in the first text that has the hit. Then the other texts: what only they have comes below. only: this text alone
  const seek = async (raw, j, only) => {
    const L = /[\u0370-\u03ff\u1f00-\u1fff]/.test(raw) ? 'grc' : /[\u05d0-\u05ea]/.test(raw) ? 'hbo' : '', old = t => ['grc', 'hbo'].includes(TEXTS[t].l);
    const open = openTexts().filter(t => TEXTS[t]), every = [...new Set([...open, ...texts()])].filter(t => !L || TEXTS[t].l === L), kept = seek.kept?.raw === raw && seek.kept.only === (find.only?.raw === raw ? find.only.key : undefined) ? seek.kept : seek.kept = { raw, only: find.only?.raw === raw ? find.only.key : undefined, own: {}, found: new Map() }, { own, found } = kept, here_ = t => open.includes(t);
    $('#fb').innerHTML = `<p class="mut">${T('wait')}</p>`; await new Promise(r => setTimeout(r, 20));
    const look = async t => { if (!found.has(t)) found.set(t, await search(t, own[t] ?? raw, find.only?.raw === raw ? find.only.key : undefined).catch(() => [])); return found.get(t).length; };
    // Latin letters may also mean Greek or Hebrew (own: what they are there), whether or not such a text is open: the open one of the language is searched with the open texts, else the one that comes with the app
    const plain = every.filter(t => !old(t)), first = plain.filter(here_), rest = plain.filter(t => !here_(t)); let some = 0;
    for (const t of first) { some += await look(t); if (j !== job) return; }
    // The originals make the list only when no open translation has the words; else they are offered above it, or they would drown it (Hebrew for "rauha": 1200 verses)
    const olds = every.filter(old), main_ = t => open.some(x => TEXTS[x].l === TEXTS[t].l) ? here_(t) : t === { grc: 'SBL', hbo: 'WLC' }[TEXTS[t].l], offered = some ? olds : [];
    // Hebrew is guessed from the sound: in a text that is not open, or where the words are found as they are too, only a guess that sounds just so
    const lookOld = async t => { if (!L) { const w = own[t] ?? await fromLatin(t, raw, some > 0 || !here_(t)).catch(() => null); if (!w) return 0; own[t] = w; } return look(t); };
    if (!some) for (const t of olds) { if (!main_(t)) { rest.push(t); continue; } first.push(t); await lookOld(t); if (j !== job) return; }
    // one list: [text, hit]; a hit in several verses goes by its first one, and with chapters between the words by its chapter
    const inChaps = /\d[lck]\s/i.test(raw), key = (t, h) => (old(t) ? TEXTS[t].l : '') + h[0].slice(0, inChaps ? 2 : 3).join('.'), at = h => BOOK[h[0][0]].i * 1e6 + h[0][1] * 1e3 + h[0][2];
    const merged = (l, seen = new Set()) => l.flatMap(t => (found.get(t) ?? []).filter(h => !seen.has(key(t, h)) && seen.add(key(t, h))).map(h => [t, h])).sort((a, b) => at(a[1]) - at(b[1]));
    let main = only ? merged([only]) : merged(first), more = [], n = 0; const list_ = [], lead = only ?? first.find(t => found.get(t)?.length);
    const say = x => esc(tname(x)) + (own[x] ? `: <bdi>${esc(own[x])}</bdi>` : ''), count = l => { const Q = BibleSearch.parse(raw); return Q.terms.length === 1 && Q.terms[0].words.length === 1 && l.length ? T('occs')(...tally(l.map(x => x[1]))) : T(l.some(h => h[1][3].length) || inChaps ? 'hchaps' : l.some(h => h[1][2].length) ? 'hplaces' : 'hits')(l.length); };
    const chip = x => `<button data-in="${x}" aria-pressed="${x === only}">${esc(tname(x))} <small>${found.get(x).length}</small></button>`, chips = () => { const l = [...first, ...rest, ...offered].filter(t => found.get(t)?.length); return l.length > 1 || only ? `<button data-in="" aria-pressed="${!only}">${T('hall')}</button>` + l.map(chip).join('') : ''; };
    // one hit. Over several verses only a preview: the words found with a few around them. i: its number in the list, for the other hits of its chapter
    const one = async (t, [r, at, on, others], i) => {
      const last = on.at(-1)?.[0], ref = `${verseRef(r[0], r[1], r[3], 1)}${last ? '–' + (last[1] === r[1] ? '' : last[1] + ':') + last[3] : ''}`, all = [[r, at], ...on], some = all.slice(0, 5), room = Math.max(2, Math.min(5, Math.round(11 / some.reduce((s, x) => s + Math.min(3, x[1].length), 0)))),
        orig = ['grc', 'hbo'].includes(TEXTS[t].l), says = await Promise.all(some.map(async ([q, a]) => on.length ? `<sup>${esc(q[3])}</sup> ` + snippet(await textAt(t, q), a.slice(0, 3), room) : marked(await textAt(t, q), a, orig)));
      const tr = orig && (openTexts().find(x => !['grc', 'hbo'].includes(TEXTS[x]?.l)) ?? 'KR38');
      return row(`<button class="hit res" data-r="${r[0]},${r[1]},${r[2]}" data-t="${t}" data-p="${r[4]}"><b>${esc(ref)}${t === lead ? '' : ` <small>${esc(tname(t))}</small>`}</b><span class="${TEXTS[t].l}" lang="${TEXTS[t].l}">${says.join(' ')}</span></button>`, [r[0], r[1], r[2], t], ref, false, [t, r[0], r[1], r[2], last?.[1] ?? r[1], last?.[2] ?? r[2]]) + (tr && TEXTS[tr] ? `<button class="lnk trb" data-tr="${tr},${r[0]},${r[1]},${r[2]}" aria-expanded="false">${esc(short(tr))} ▾</button><p class="trv" lang="${TEXTS[tr].l}" hidden></p>` : '') + (others?.length ? `<button class="lnk oth" data-oth="${i}" aria-expanded="false">${T('hoth')(others.length)}</button>` : '');
    };
    // all the hits as a table, also those not drawn yet; with chapters between the words every place of the chapter
    list.csv = async () => {
      const rows = [T('csvh')], books = {}, words = (x, at) => at.map(i => typeof x === 'string' ? [...x.matchAll(TOKEN)][i]?.[0] : x[i][0]), plain = x => typeof x === 'string' ? x : x.map(w => w[0] + w[4]).join('');
      for (const [t, h] of [...main, ...more]) for (const [r, at, on] of [h, ...h[3]]) {
        const last = on.at(-1)?.[0], B = books[t + '/' + r[0]] ??= await load(t + '/' + r[0]), V = [[r, at], ...on].map(([q, a]) => [B?.[q[1]]?.[q[4]]?.[2] ?? '', a]); if (j !== job) return;
        rows.push([tname(t), `${verseRef(r[0], r[1], r[3], 1)}${last ? '–' + (last[1] === r[1] ? '' : last[1] + ':') + last[3] : ''}`, V.flatMap(([x, a]) => words(x, a)).join(' '), V.map(([x]) => plain(x).trim()).join(' ')]);
      }
      await sendFile((raw.normalize('NFC').replace(/[^\p{L}\p{M}\d]+/gu, ' ').trim().slice(0, 40) || 'haku') + '.csv', csvOf(rows));
    };
    const draw_ = async () => {      // fifty more; after the last of the open texts what only the others have
      const l = n < main.length ? main : more, from = l === main ? n : n - main.length, part = l.slice(from, from + 50); n += part.length; if (!part.length) return next();
      const rows = await Promise.all(part.map(([t, h]) => one(t, h, list_.push([t, h]) - 1))); if (j !== job || !$('#res')) return;
      $('#res').insertAdjacentHTML('beforeend', (l === more && !from ? `<div class="lab">${main.length ? T('honly') : T('hother')} · ${count(more)}</div>` : '') + rows.join('')); next();
    };
    const next = () => { const b = $('#fb [data-more]'), c = $('#fb [data-csv]'); if (b) b.hidden = n >= main.length + more.length; if (c) c.hidden = !main.length && !more.length; };
    list.others = async b => {      // the other hits of the chapter, under the first
      const was = b.nextElementSibling, [t, h] = list_[+b.dataset.oth], l = h[3]; if (was?.className === 'others') was.remove(); else { const rows = await Promise.all(l.map(h => one(t, h))); if (!b.isConnected || b.nextElementSibling?.className === 'others') return; b.insertAdjacentHTML('afterend', `<div class="others">${rows.join('')}</div>`); }
      const on = b.nextElementSibling?.className === 'others'; b.setAttribute('aria-expanded', on); b.textContent = on ? T('hless') : T('hoth')(l.length);
    };
    list.more = draw_; list.in = x => seek(raw, ++job, x || undefined);
    if (only && !found.has(only)) { await (old(only) ? lookOld(only) : look(only)); if (j !== job) return; main = merged([only]); }
    if (main.length) { S.q = raw.trim(); save(); }
    $('#fb').innerHTML = `<div id="offer"></div><div class="chips one">${chips()}</div><button class="lnk csv" data-csv hidden aria-label="${T('csv')}">.csv ↓</button><div class="lab" id="hn">${main.length ? (lead ? (only ? [lead] : first.filter(t => found.get(t)?.length)).map(say).join(' + ') + ' · ' : '') + count(main) : T('wait')}</div><details class="how"><summary>${T('how')}</summary>${T('help').map(h => `<p><b>${esc(h[0])}</b><br>${esc(h[1])}</p>`).join('')}</details><div id="res"></div><button class="lnk" data-more hidden>${T('more')}</button>`;
    if (window.SRC && !L && !only) SRC.topics(raw.replace(/"/g, '')).then(l => { if (j === job && l.length) $('#fb').insertAdjacentHTML('afterbegin', `<div class="lab">${esc(COMMS[l[0][0]])}</div><div class="chips">${l.map(x => `<button data-top="${x[1]}" data-key="${esc(x[0])}">${esc(x[2])}</button>`).join('')}</div>`); });
    if (main.length) await draw_(); if (j !== job) return;
    for (const t of rest) { const k = await (old(t) ? lookOld(t) : look(t)); await new Promise(r => setTimeout(r)); if (j !== job) return; if (k) $('#fb .one').innerHTML = chips(); }
    if (!only) { const seen = new Set(main.map(x => key(...x))); more = merged(rest, seen); }
    if (!main.length) { if (more.length) { S.q = raw.trim(); save(); } const e = $('#hn'); e.textContent = T('hits')(0); e.hidden = more.length > 0; }
    // last, so that what is in the reader's own language is not kept waiting
    if (!only) for (const t of offered) { if (!await lookOld(t)) { if (j !== job) return; continue; } if (j !== job) return; $('#offer').insertAdjacentHTML('beforeend', `<button class="lnk" data-in="${t}">${say(t)} · ${count(found.get(t).map(h => [t, h]))} ›</button>`); $('#fb .one').innerHTML = chips(); await new Promise(r => setTimeout(r)); }
    if (more.length && n >= main.length && n < 50) await draw_(); next();
  };
  const chaps = (b, n) => `<div class="keys">${Array.from({ length: n }, (_, i) => `<button data-r="${b},${i + 1},1">${i + 1}</button>`).join('')}</div>`;
  q.oninput = () => list(); q.onkeydown = async e => { if (e.key === 'Enter') { e.preventDefault(); q.blur(); await list(true); if (first) (first[4] ? openOwn : go)(first[0], first[1], first[2]); } };
  $('#fb').addEventListener('scroll', () => closePop(), { passive: true });
  $('#fb').onclick = async e => {
    const off = e.target.closest('[data-b].off'); if (off) { closeSheet(); return void go(off.dataset.b, 1); }
    if (e.target.closest('[data-b=AddPs]')) { closeSheet(); return void go('AddPs', 1); }
    // a word of a Greek or Hebrew hit: its gloss. Elsewhere in the hit: the verse is opened
    const wd = e.target.closest('[data-wi]'); if (wd) { const [t, b, c] = [wd.closest('[data-t]').dataset.t, ...wd.closest('[data-r]').dataset.r.split(',')], x = (await load(t + '/' + b))?.[c]?.[+wd.closest('[data-p]').dataset.p]?.[2]?.[+wd.dataset.wi]; if (x?.[1]) { const el = wd.querySelector('mark') ?? wd; word({ e: el, a: 0, w: x, text: t, over: true }); } return; }
    const tb = e.target.closest('[data-tr]'); if (tb) { const [t, b, c, v] = tb.dataset.tr.split(','), p = tb.nextElementSibling; if (p.hidden) { const parts = ((await load(t + '/' + b))?.[c] ?? []).filter(y => String(y[0]) === v).map(y => typeof y[2] === 'string' ? y[2] : y[2].map(w => w[0] + w[4]).join('')); p.textContent = parts.join(' ') || T('miss'); } p.hidden = !p.hidden; tb.setAttribute('aria-expanded', !p.hidden); tb.textContent = `${short(t)} ${p.hidden ? '▾' : '▴'}`; return; }
    const ap = e.target.closest('[data-ap]'); if (ap) return void apNote(ap); if (!$('#pop').hidden) { closePop(); apNote.at = null; } const cp = e.target.closest('[data-cpv]'); if (cp) { const [t, b, c, v, d, w] = cp.dataset.cpv.split(','); return PICK.copy({ t, b, a: [+c, +v], z: [+d, +w] }); } const up = e.target.closest('[data-upd]'); if (up) return void updateTap(up); const h = e.target.closest('[data-h]'); if (h) { const [b, c, v] = h.dataset.h.split(','); return void go(b, +c, +v); } const fd = e.target.closest('[data-fold]'); if (fd) { const k = fd.dataset.fold; S.open = { ...S.open, [k]: !S.open?.[k] }; save(); await list(); return void $(`#fb [data-fold=${k}]`)?.focus(); } const cs = e.target.closest('[data-csv]'); if (cs) { cs.disabled = true; try { await list.csv(); } catch (x) { console.error(x); toast(T('fail')); } cs.disabled = false; return; } const oth = e.target.closest('[data-oth]'); if (oth) return void list.others(oth); if (await planTap(e, () => list())) return; const o = e.target.closest('[data-own]'); if (o) { const [k, c, v, t] = o.dataset.own.split(','); return openOwn(k, +c, +v, t); } const r = e.target.closest('[data-r]'), b = e.target.closest('[data-b]'), i = e.target.closest('[data-in]'), a = e.target.closest('[data-top]'), mk = e.target.closest('[data-mk]'); if (mk) { closeSheet(); PICK.open(S.marks[+mk.dataset.mk]); } else if (e.target.closest('[data-mks]')) { closeSheet(); PICK.list(); } else if (a) { closeSheet(); topic(a.dataset.key, +a.dataset.top); } else if (i) list.in(i.dataset.in); else if (e.target.closest('[data-more]')) list.more(); else if (e.target.closest('[data-find]')) { q.blur(); seek(q.value, ++job); } else if (e.target.closest('[data-q]')) { q.value = S.q; q.blur(); seek(S.q, ++job); } else if (r) { const [k, c, v] = r.dataset.r.split(','), t = r.dataset.t; if (t) { const holds = g => keysOf(g).some(x => x.split('|').includes(t)), g = holds(here()) ? here() : S.groups.find(holds); if (g) S.g = S.groups.indexOf(g); else if (!['grc', 'hbo'].includes(TEXTS[t].l)) S.texts = [t]; } const y = $('#fb').scrollTop, was = q.value; await go(k, +c, +v); if (t) wayBack({ hunt: { raw: was, y }, to: { b: S.b, c: S.c } }); } else if (b) { q.blur(); $('#fb').innerHTML = `<div class="lab">${esc(bname(b.dataset.b))}</div>${chaps(b.dataset.b, await chapters(b.dataset.b))}`; $('#fb').scrollTop = 0; } };
}

// texts: a tap on the name switches, + adds beside
const seg = (key, opts, now = S[key]) => `<div class="seg">${opts.map(([v, l]) => `<button data-set="${key}" data-val="${v}" aria-pressed="${String(now) === String(v)}">${esc(l)}</button>`).join('')}</div>`;
function setClick(e, again) { const b = e.target.closest('[data-set]'); if (!b) return false; const v = b.dataset.val; S[b.dataset.set] = v === 'true' ? true : v === 'false' ? false : v; save(); looks(); draw(S.v); again(); return true; }
// The translations as boxes that keep their place, so that the finger learns it. A tap on the box reads that one; its circle is ticked when it is open and
// opens it beside the others. The commentaries lie apart below: a tap opens one beside the text, or closes it. p: from the name of that window, and the
// choice is only for it
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>';
const short = t => t === 'KR38' ? 'KR33/38' : window.SRC ? SRC.abbr(t) : tname(t);
// Boxes: three in a row, and smaller when there are so many that they would not fit on the page: more in a row, then lower. It depends only on how many boxes there are,
// never on what is open, so that nothing moves between two taps. Once the reader has pinched them (S.sized) they stay as many in a row as that.
const SIZES = [[20, 64], [17, 54], [15, 50], [12.5, 46], [11.5, 36]], LEAST = 46;      // the letters and the height, by the width of a box; LEAST: the narrowest that a finger still hits
const cols = () => {
  const W = $('#sb').clientWidth - 28, wide = n => (W - 7 * (n - 1)) / n, most = Math.max(S.cols, Math.floor((W + 7) / (LEAST + 7))), size = n => { const w = wide(n); return SIZES[n > 2 && w > 135 ? 1 : w > 135 ? 0 : w > 92 ? 1 : w > 70 ? 2 : w > 57.5 ? 3 : 4]; };
  const page = $('#app').clientHeight * .78, near = [...$('#sb').querySelectorAll('.tiles.sq:not(.aside)')], far = [...$('#sb').querySelectorAll('.tiles.sq.aside')], high = (l, n) => l.reduce((h, e) => h + Math.ceil(e.children.length / n) * (size(n)[1] + 7) + 14, 0);
  const fit = (l, from, room) => { let n = from; if (!S.sized) while (n < most && high(l, n) > room) n++; return n; }, set = (l, n) => l.forEach(e => { const [f, h] = size(n); for (const [k, v] of [['cols', n], ['bf', f + 'px'], ['bh', h + 'px'], ['wf', f < 13 ? '9px' : '11px']]) e.style.setProperty('--' + k, v); e.classList.toggle('low', h < 40); });
  const n = cols.now = fit(near, S.cols, page - 178 - (near.length > 1 ? 46 : 0)); set(near, n); set(far, fit(far, n, page * .5)); cols.most = most;
  for (const b of $('#sb').querySelectorAll('.sq b')) { b.style.fontSize = ''; if (b.scrollWidth > b.clientWidth) b.style.fontSize = b.clientWidth / b.scrollWidth * .95 + 'em'; }   // large text: nothing cut off
};
// the second of two taps on a translation's name: the choosing page for that window alone (the window of several Bibles has one name: the page for all)
function nameTap(name, time) {
  const again = TAG.el === name && time - TAG.t < 400; Object.assign(TAG, { el: name, t: again ? -1e9 : time }); if (!again) return false;
  const p = paneAt(name), t = name.classList.contains('l') ? p.texts[+name.parentElement.dataset.i] : null; closePop();
  setTimeout(() => { if (t) choose({ R: p.R, split: false, com: false, win: p.R.g.wins.find(w => w.t === t), wi: p.wi }); else choose(p.split ? undefined : p); }, 60); return true;      // after the click of this tap, which would fall on the page just opened
}
const TAG = { el: null, t: -1e9 };      // the last tap on a name
const TAP = { t: -1e9 };      // the last tap on a box: a second one soon after means only that one
// p: only this window's text. add: a window that is not there yet, { plan }: where it was let go (windows.js)
function choose(p, add) {
  choose.p = p; closePop(); if ($('#sheet').hidden || !choose.base) choose.base = snapshot(); const y = $('#sheet').hidden ? 0 : $('#sb').scrollTop, g = p ? p.R.g : here(), keys = keysOf(g), many = keys.length > 1, one = !!add || !!p && !p.split, rows = S.layout === 'rows';
  const at = part(g.b), mine = add ? {} : one ? p.win : null, halves = k => k.split('|');      // mine: the window whose name was tapped
  const shows = k => (mine ? [mine] : g.wins).some(w => showsCom(w, k, at)), opened = k => keys.filter(x => x === k || halves(k).includes(x));
  // commentaries: those without a box of their own (S.boxed) and those put there by the reader stand in the same place as the versions seldom used, but apart from them
  const boxes = boxList(comms(), S.cpairs), farC = boxes.filter(k => halves(k).every(isFar)), nearC = boxes.filter(k => !farC.includes(k)), father = boxes.find(k => fathers(halfAt(k, at)) && shows(k)), room = !add && (father || boxes.some(k => halves(k).some(fathers)));      // room: the line of the fathers keeps its place also when they are closed
  const shut = p ? `<button class="lnk" data-x>${T('shut')}</button>` : '';
  const head = add ? `<div class="vh"><div class="lab">${T('addw')}</div></div>` : one ? `<div class="vh"><div class="lab">${T('swap')}: ${esc(p.com ? comName(g.b, mine.com) : mine.t.includes('|') ? mine.t.split('|').map(short).join(' / ') : tname(mine.t))}</div>${shut}</div>` : (shut && `<div class="vh"><span></span>${shut}</div>`) + (GS.length > 1 ? `<div class="lab">${esc(bname(g.b))}${chNo(g.b, g.c)}</div>` : '');
  const tile = (k, on, name, says, com = '', more = '') => `<div class="tile${com && ' cm'}${on ? ' sel' : ''}${k.includes('|') ? ' two2' : ''}"><button data-t="${k}"${com} aria-pressed="${on}" aria-label="${esc(halves(k).map(says).join(' + '))}">${halves(k).map((x, i, l) => `<b><span>${esc(name(x))}</span>${l.length > 1 ? `<i>${T(i ? 'ntl' : 'otl')}</i>` : ''}</b>`).join('')}</button>${more}</div>`;
  // those seldom used stand apart, closed: dragged onto its line, or out of it (S.aside)
  const isOn = k => one ? !!mine.t && [k, ...halves(k)].includes(mine.t) : opened(k).length > 0, tiled = l => l.map(k => tile(k, isOn(k), short, x => `${TEXTS[x].n}, ${TEXTS[x].ln[LANGN[S.lang]]}`)).join(''), all_ = boxList(texts(), S.pairs).filter(k => !add || !opened(k).length), far = all_.filter(k => S.aside.includes(halves(k)[0])), near = all_.filter(k => !far.includes(k)), inUse = far.filter(isOn);
  const tileC = l => l.map(k => tile(k, shows(k), abbr, x => (window.SRC?.about(x) ?? COMMS[x]) + (window.SRC?.jewish?.(x) ? ', ' + T('jew1') : ''), ' data-com', !k.includes('|') && window.SRC?.jewish?.(k) ? `<span class="where">${T('jew1')}</span>` : '')).join('');
  const labC = l => `<div class="vh"><div class="lab">${T('coms')}</div>${room && l.some(k => halves(k).some(fathers)) ? `<button class="lnk" data-fs${father ? '' : ' style="visibility:hidden"'}>${T('fat')}: ${S.only.length ? esc(S.only.map(shortAuthor).join(', ')) : T('fall')} ›</button>` : ''}</div>`;
  // one line at the bottom: those seldom used, and the workspaces; closed, and only one of them open at a time
  const works = !one && (P.length > 1 || S.spaces.length > 0), aside = far.length + farC.length > 0 || all_.length + boxes.length > 5, open = aside && S.open?.aside ? 'aside' : works && S.open?.works ? 'works' : '', names = [...inUse.flatMap(halves).map(short), ...farC.filter(shows).map(k => abbr(halfAt(k, at)))];
  const coms_ = !nearC.length && !(farC.length && open === 'aside') ? '' : `<div class="coms">${labC(nearC)}${nearC.length ? `<div class="tiles sq">${tileC(nearC)}</div>` : `<div class="tiles sq nocom" data-hint="${esc(T('nearH'))}"></div>`}</div>`;
  const low = !aside && !works ? '' : `<div class="folds2">${aside ? `<button class="fold" data-aside data-bin aria-expanded="${open === 'aside'}">${T('asid')}${far.length + farC.length ? ` · ${far.length + farC.length}` : ''}${names.length && open !== 'aside' ? ` <b aria-label="${esc(names.join(', '))}">+${names.length}</b>` : ''}</button>` : ''}${works ? `<button class="fold" data-works aria-expanded="${open === 'works'}">${T('works')}</button>` : ''}</div>`
    + (open === 'works' ? (warm(), EDIT.spaces()) : open !== 'aside' ? '' : !far.length && !farC.length ? `<p class="mut">${T('asidH')}</p>` : (far.length ? `<div class="lab">${T('vers')}</div><div class="tiles sq aside">${tiled(far)}</div>` : '') + (farC.length ? `<div${far.length ? ' class="coms"' : ''}>${labC(farC)}<div class="tiles sq aside">${tileC(farC)}</div></div>` : ''));
  // what depends on how many are open stands below the boxes: they must not move between the two taps of a double tap
  sheet(head + `<div class="tiles sq">${tiled(near)}</div>` + (one ? '' : `<div><button class="lnk" data-lib>${T('lib')}</button></div>`) + coms_ + low);
  cols(); $('#sb').scrollTop = y; if (!S.toldBoxes && texts().length > 2) { S.toldBoxes = true; save(); toast(T('ordH')); }
  $('#sb').onclick = e => {
    if (Date.now() - PINCH.end < 350) return;
    if (e.target.closest('[data-x]')) return closing(() => { if (one) close(S, g, p.wi); else for (let i = g.wins.length - 1; i >= 0; i--) if (g.wins[i].t) close(S, g, i); closeSheet(); draw(S.v, false, g); });
    if (e.target.closest('[data-aside]')) { S.open = { ...S.open, aside: e.target.closest('[data-aside]').getAttribute('aria-expanded') !== 'true', works: false }; save(); return choose(p, add); }
    if (e.target.closest('[data-works]')) { S.open = { ...S.open, works: e.target.closest('[data-works]').getAttribute('aria-expanded') !== 'true', aside: false }; save(); return choose(p); }
    if (EDIT.spaceTap(e)) return;
    const b = e.target.closest('[data-t]'), t = b?.dataset.t;
    if (t && add) return EDIT.put(mine, t, 'com' in b.dataset, add.plan);
    if (t && one) into(g, mine, t, 'com' in b.dataset);
    else if (t) {
      const com = 'com' in b.dataset, twice = TAP.k === t && TAP.com === com && e.timeStamp - TAP.t < 350, was = twice ? TAP.was : keys; Object.assign(TAP, { k: t, com, t: twice ? -1e9 : e.timeStamp, was });
      if (twice) { S.g = S.groups.indexOf(g); if (com) { const w = g.wins.find(w => showsCom(w, t, at)) ?? g.wins.find(w => w.com) ?? {}; if (!g.wins.includes(w) && count(S.groups, rows) >= MOST) return; if (!g.wins.includes(w)) g.wins.push(w); g.wins = g.wins.filter(x => !x.com || x === w); putCom(S, w, t); } else { if (was.length > 1) S.par = was; S.texts = [t]; } closeSheet(); return draw(S.v, false, here()); }
      if (com) return chooseCom(g, t); const on = opened(t); if (on.length && on.length === keys.length) return;      // the last one stays
      if (!on.length && !(rows && keys.length) && count(S.groups, rows) >= MOST) return toast(T('max'));
      S.g = S.groups.indexOf(g); S.texts = on.length ? keys.filter(x => !on.includes(x)) : [...keys, t]; keepPlaces(); draw(S.v, false, here()); choose();
    }
    else if (e.target.closest('[data-fs]')) fathersList(g, halfAt(father, at));
    else if (e.target.closest('[data-lib]')) library();
  };
}
// another Bible or commentary into one window; one that another window of the group shows already changes places with it
function into(g, w, k, com) {
  const before = same(w), at = part(g.b), other = g.wins.find(x => x !== w && (com ? showsCom(x, k, at) : x.t === k));
  if (other) { const i = g.wins.indexOf(w), j = g.wins.indexOf(other); g.wins[i] = other; g.wins[j] = w; }
  else if (com) putCom(S, w, k);
  else { delete w.com; w.t = k; }
  if (!other) renamed(before, same(w));
  S.g = S.groups.indexOf(g); closeSheet(); return draw(S.v, false, g);
}
/** Does a commentary stand with those seldom used? Put there by the reader, or without a box of its own and not taken out of there */
const isFar = k => S.aside.includes(k) || !boxed(k);
/** Where the reader put these commentaries */
const comPlace = (l, far) => { S.aside = [...S.aside.filter(k => !l.includes(k)), ...far ? l : []]; S.boxed = [...S.boxed.filter(k => !l.includes(k)), ...far ? [] : l]; };
async function chooseCom(g, k) {
  S.g = S.groups.indexOf(g); if (take(S, g, k, part(g.b), S.layout === 'rows', true) === 'full') return toast(T('max'));
  keepPlaces(); const done = draw(S.v, false, here()); choose(); await done;
}
// the church fathers in the window: all of them as closed rows, or only those ticked, as running text. Those ticked first, then those with most on the book
async function fathersList(g, key, y = 0, own = false) { sheet(`<p class="mut">${T('load')}</p>`); const job = fathersList.job = (fathersList.job || 0) + 1, m = window.SRC ? await SRC.authors(key, g.b) : {}; if (job !== fathersList.job || $('#sheet').hidden) return;
  for (const a of S.only) m[a] ??= { n: 0 };
  const l = Object.entries(m).sort((p, q) => S.only.includes(q[0]) - S.only.includes(p[0]) || q[1].n - p[1].n), row = (f, name, sub, on) => `<button class="fa" data-f="${esc(f)}" role="checkbox" aria-checked="${on}"><span><b>${esc(name)}</b> <span class="mut">${esc(sub)}</span></span><span class="tick" aria-checked="${on}">${TICK}</span></button>`;
  sheet(`<div class="lab">${T('fwin')}</div>` + row('', T('fAll'), T('fallsub'), !S.only.length) + l.map(([a, x]) => row(a, a, [x.y && x.y < 9000 ? x.y : '', x.n ? T('places')(x.n) : T('notin')].filter(Boolean).join(' · '), S.only.includes(a))).join(''), `<button class="lnk" data-back>‹ ${T('back')}</button>`);
  $('#sb').scrollTop = y; $('#sh').onclick = e => { if (e.target.closest('[data-back]')) own ? closeSheet() : choose(); };
  $('#sb').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f, top = $('#sb').scrollTop; S.only = !f ? [] : S.only.includes(f) ? S.only.filter(a => a !== f) : [...S.only, f]; draw(); fathersList(g, key, f ? top : 0, own); };
}
// pinching the boxes: larger or smaller, 2-6 in a row; from then on they keep that size
const PINCH = { d: 0, end: 0 };
{
  const size = n => { n = Math.min(6, Math.max(2, n)); if (n !== cols.now) { S.cols = n; S.sized = true; cols(); save(); } }, sb = $('#sb');
  sb.addEventListener('touchstart', e => { if (e.touches.length === 2 && sb.querySelector('.sq')) { PINCH.d = dist(e); PINCH.n = cols.now; } }, { passive: true });
  sb.addEventListener('touchmove', e => { if (e.touches.length !== 2 || !PINCH.d) return; e.preventDefault(); PINCH.end = Date.now(); size(Math.round(PINCH.n * PINCH.d / dist(e))); }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) sb.addEventListener(n, e => { if (PINCH.d && e.touches.length < 2) { PINCH.d = 0; PINCH.end = Date.now(); } });
  sb.addEventListener('wheel', e => { if (!e.ctrlKey || !sb.querySelector('.sq')) return; e.preventDefault(); size(cols.now + (e.deltaY > 0 ? 1 : -1)); }, { passive: false });
}
$('#bTxt').onclick = () => { if (!EDIT.held()) choose(); };
$('#bSet').onclick = () => options(); $('#bInfo').onclick = () => info();
/** The info button and the hidden verse numbers, as the settings have them */
function looks() { $('#bInfo').hidden = !!S.noInfo; $('#app').classList.toggle('nonum', !!S.noNums); $('#bInfo').setAttribute('aria-label', T('info')); $('#bSet').setAttribute('aria-label', T('set')); }
// the search page, from a page that was opened from it
const toSearch = () => { closeSheet(); $('#q').focus(); };
// ---------- texts in parallel: three views ----------
// A button beside the name of the translation, only when two texts go together: a tap goes on to the next view, a hold shows all three
const VIEWS = { panes: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 4v16', rows: 'M4 5h16M4 9h11M4 15h16M4 19h11', level: 'M4 5h6M4 8h4M14 5h6M14 8h6M4 13h6M4 16h6M14 13h6M14 16h3M12 3v18' }, viewIcon = v => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${VIEWS[v]}"/></svg>`;
function parButton() { const b = $('#bPar'), v = S.layout; b.hidden = !S.groups.some(g => keysOf(g).length > 1); if (b.view !== v) { b.view = v; b.innerHTML = viewIcon(v); } b.setAttribute('aria-label', `${T('par')}: ${T(v)}`); if (b.hidden) viewsShut(); }
/** Was it open? */
function viewsShut() { const m = $('#views'), was = !m.hidden; m.hidden = true; return was; }
function setView(v) { viewsShut(); if (v === S.layout) return; if (v !== 'rows' && count(S.groups, false) > MOST) return toast(T('max')); closePop(); leave(); S.layout = v; (S.views ??= {})[S.held] = v; enter(); save(); toast(T(v)); return draw(S.v); }
// ---------- upright and turned are arranged apart: view, order and sizes (29 Dec 2026) ----------
// S.held: 'u' or 'w', how the phone is held. S.views: the view of each. S.seat: the order of the windows in each; of verses side by side ('lu', 'lw') only once changed by hand
const holding = () => turned() ? 'w' : 'u', seated = () => S.groups.flatMap(g => g.wins).map(same);
function leave() { if (!S.held) return; const seat = S.seat ??= {}, now = seated(), o = S.held; if (S.layout !== 'level') seat[o] = now; else if (seat[o] && String(now) !== String(seat[o])) seat['l' + o] = now; else delete seat['l' + o]; }
function seat_(list) { if (!list) return; const at = w => { const i = list.indexOf(same(w)); return i < 0 ? 1e6 : i; }; for (const g of S.groups) g.wins.sort((a, b) => at(a) - at(b)); }
const enter = () => seat_(S.seat?.[(S.layout === 'level' ? 'l' : '') + S.held] ?? S.seat?.[S.held]);
/** The phone turned (not the keyboard, which only makes the page lower) */
function heldWay() {
  const o = holding(); if (S.held === o || document.activeElement?.matches('input, textarea')) return; const views = S.views ??= {};
  const seat = S.seat ??= {};
  if (S.held) { leave(); views[S.held] = S.layout; const v = views[o], other = seat[S.held]; S.held = o; if (v && (v === 'rows' || count(S.groups, false) <= MOST)) S.layout = v; if (other) seat[o] ??= [...other]; enter(); } else S.held = o;
  if (S.layout === 'level') seat[o] ??= seated();
  views[o] = S.layout;
}
/** A window holds something else now: it keeps its places */
const renamed = (a, b) => { for (const l of Object.values(S.seat ?? {})) { const i = l.indexOf(a), j = l.indexOf(b); if (i >= 0) { l[i] = b; if (j >= 0) l[j] = a; } } };
/** The arrangement of a workspace, for the windows now open, which hold the same */
function arrangeAs(w) {
  const theirs = w.groups.flatMap(g => g.wins), mine = S.groups.flatMap(g => g.wins);
  if (w.fs) S.fs = w.fs;
  for (const x of mine) { const y = theirs.find(y => same(y) === same(x)); if (!y) continue; if (y.fs) x.fs = y.fs; else delete x.fs; }
  S.layout = w.views?.[S.held] ?? w.layout; S.views = { ...w.views ?? { u: w.layout, w: w.layout } }; S.seat = structuredClone(w.seat ?? {}); seat_(theirs.map(same)); enter();
  for (const [k, t] of Object.entries(w.trees ?? { [(w.layout === 'level' ? 'l' : '') + 'u']: w.tree.u, [(w.layout === 'level' ? 'l' : '') + 'w']: w.tree.w })) { if (t === undefined) continue; const m = w.sizes ?? w.groups.flatMap(g => g.wins).length; (S.tree ??= {})[k + m] = copyTree(t); }
}
// Swapping on the choosing page: with as many as when it was opened the arrangement is as it was then, the new ones in the places of those taken away.
// With another number, and a workspace with just these, its arrangement is taken
const snapshot = () => ({ groups: copy(S.groups), tree: structuredClone(S.tree ?? {}), seat: structuredClone(S.seat ?? {}), held: S.held, layout: S.layout });
function keepPlaces() {
  const B = choose.base; if (!B || B.held !== S.held || B.layout !== S.layout || S.groups.length !== 1 || B.groups.length !== 1) return;
  const now = S.groups[0].wins, was = B.groups[0].wins, k = now.map(same), k0 = was.map(same), came = now.filter(w => !k0.includes(same(w))), gone = was.filter(w => !k.includes(same(w)));
  if (now.length === was.length && came.length === gone.length) {
    S.tree = structuredClone(B.tree); S.seat = structuredClone(B.seat);
    S.groups[0].wins = was.map(w => { const i = gone.indexOf(w); if (i < 0) return now.find(x => same(x) === same(w)); const x = came[i]; if (w.fs) x.fs = w.fs; else delete x.fs; renamed(same(w), same(x)); return x; });
    draw.placed = true; return;
  }
  const sp = S.spaces.findIndex(w => { const l = w.groups.flatMap(g => g.wins).map(same); return l.length === k.length && l.every(x => k.includes(x)); });
  if (sp >= 0) { S.inUse = sp; arrangeAs(S.spaces[sp]); draw.placed = true; delete S.sig; toast(`${T('wone')}: ${S.spaces[sp].n}`); }
}
{ const b = $('#bPar'), m = $('#views'), names = Object.keys(VIEWS); let t = 0, at = null, long = 0; const off = () => clearTimeout(t);
  const all = () => { m.innerHTML = names.map(v => `<button role="menuitemradio" data-view="${v}" aria-checked="${v === S.layout}">${viewIcon(v)}<span>${T(v)}</span></button>`).join(''); m.setAttribute('aria-label', T('par')); m.style.top = $('#bar').getBoundingClientRect().bottom - $('#app').getBoundingClientRect().top + 6 + 'px'; m.hidden = false; m.querySelector('[aria-checked=true]').focus({ preventScroll: true }); };
  b.addEventListener('pointerdown', e => { off(); long = 0; if (e.button || !e.isPrimary) return; at = [e.clientX, e.clientY]; t = setTimeout(() => { long = 1; navigator.vibrate?.(12); all(); }, 450); });
  b.addEventListener('pointermove', e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 9) off(); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, off);
  b.addEventListener('contextmenu', e => { e.preventDefault(); if (e.pointerType === 'mouse' && !long) all(); });
  b.addEventListener('click', () => { if (long) { long = 0; return; } if (!viewsShut()) { closeSheet(); setView(names[(names.indexOf(S.layout) + 1) % 3]); } });
  m.addEventListener('click', e => { const v = e.target.closest('[data-view]')?.dataset.view; if (v) { closeSheet(); setView(v); } });
  m.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key], l = [...m.children]; if (d) { e.preventDefault(); l[(l.indexOf(document.activeElement) + d + 3) % 3].focus(); } });
  addEventListener('pointerdown', e => { if (!m.hidden && !e.target.closest('#views, #bPar')) viewsShut(); }, true);
  parButton.menu = all;
}
const parts = k => 'com' in k.dataset ? testaments(k.dataset.t) : ['OT', 'NT'].filter(p => BOOKS.some(b => part(b.id) === p && has(k.dataset.t, b.id)));
/** Can the box d make a pair with the box k, let go on its upper or lower half? { key, d: which half d becomes } */
function pairing(d, k, up) {
  const [x, y] = [d, k].map(e => e.querySelector('[data-t]')); if (x.dataset.t.includes('|') || y.dataset.t.includes('|')) return null;
  const a = parts(x), b = parts(y), can = [a.includes('OT') && b.includes('NT') && 'OT', a.includes('NT') && b.includes('OT') && 'NT'].filter(Boolean), as = can.length > 1 ? (up ? 'OT' : 'NT') : can[0];
  return as ? { d: as, key: (as === 'OT' ? [x, y] : [y, x]).map(e => e.dataset.t).join('|') } : null;
}
const roman = n => ['', 'X', 'XX', 'XXX'][n / 10 | 0] + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10];
// Press long and drag: the boxes of the translations, the tabs of the commentaries, the authors who always come first. Alt + an arrow key does the same.
const merge = (all, part) => { const s = new Set(part); let i = 0; return all.map(k => s.has(k) ? part[i++] : k); };      // part: those on the screen, in their new order; the others keep their places
const SORTS = [
  { at: '.tile:not(.cm)', all: '.tile:not(.cm)', aim: true, pair: true, id: e => e.querySelector('[data-t]').dataset.t, keep: l => { S.order = merge(texts(), l.flatMap(k => k.split('|'))); const ids = q => [...document.querySelectorAll(q)].flatMap(e => e.querySelector('[data-t]').dataset.t.split('|')), seen = ids('#sb .tile:not(.cm)'); S.aside = [...S.aside.filter(k => !seen.includes(k)), ...ids('#sb .aside .tile:not(.cm)')]; },
    // on the line of those apart: it goes there; the last one of the others stays
    bin: id => { if (document.querySelectorAll('#sb .tiles:not(.aside) .tile:not(.cm)').length < 2) return; S.aside = [...new Set([...S.aside, ...id.split('|')])]; save(); choose(choose.p); } },
  { at: '.tile.cm', all: '.tile.cm', row: '.nocom', aim: true, pair: true, id: e => e.querySelector('[data-t]').dataset.t, keep: l => { S.corder = merge(comms(), l.flatMap(k => k.split('|'))); for (const e of document.querySelectorAll('#sb .tile.cm')) { const k = e.querySelector('[data-t]').dataset.t.split('|'), far = !!e.closest('.aside'); if (far ? !k.every(isFar) : k.every(isFar)) comPlace(k, far); } },
    bin: id => { comPlace(id.split('|'), true); save(); choose(choose.p); } },
  { at: '.bk [data-bk]', aim: true, all: '.bk [data-bk]', row: '.bk', id: e => e.dataset.bk, keep: () => planOrder.keep() },
  { at: '.tabs [data-tab]:not([data-tab=T])', dir: 'x', id: e => e.dataset.tab, keep: l => { S.corder = merge(comms(), l); } },
  { at: '.au.first', by: '.au.first > summary', dir: 'y', id: e => e.dataset.a, keep: l => { S.first = merge(S.first, l); document.querySelectorAll('#sb .au.first').forEach(e => { e.querySelector('.rom').textContent = roman(S.first.indexOf(e.dataset.a) + 1); }); } },
];
{
  const box = $('#sheet'); let D = null, t = 0, dropped = false;
  const which = x => { for (const s of SORTS) if (x.closest(s.by ?? s.at)) return { s, e: x.closest(s.at) }; }, items = ({ s, e }) => s.all ? [...$('#sb').querySelectorAll(s.all)] : [...e.parentNode.children].filter(x => x.matches(s.at));
  // the neighbours make way; the one dragged stays in the page, as it holds the finger
  const shift = ({ e }, l, i, to) => { for (let j = i + 1; j <= to; j++) e.before(l[j]); for (let j = i - 1; j >= to; j--) e.after(l[j]); }, keep = d => { d.s.keep(items(d).map(d.s.id)); save(); };
  // Boxes stay where they are until let go; what is shown is what will happen: on the side of a box a line, on the middle of one the pair they would make
  const clear = () => { box.querySelectorAll('.inL,.inR,.goL,.goR,.into,.row0').forEach(k => k.classList.remove('inL', 'inR', 'goL', 'goR', 'into', 'row0')); D?.e.classList.toggle('melt', !!D.to?.p); box.querySelectorAll('.pv,.sepa').forEach(k => k.remove()); };
  const aim = () => {
    const { s, e, x, y } = D; const q = e.parentNode.getBoundingClientRect(), r = { left: q.left + e.offsetLeft, top: q.top + e.offsetTop, width: e.offsetWidth, height: e.offsetHeight }, dx = x - D.gx - r.left, dy = y - D.gy - r.top; e.style.transform = `translate(${dx}px,${dy}px)${s.pair && D.far ? ' scale(.74)' : ''}`;
    const px = s.pair ? r.left + dx + r.width / 2 : x, py = s.pair ? r.top + dy + r.height / 2 : y, was = D.to; D.to = null;
    if (D.far) {
      const at = k => { const p = k.parentNode.getBoundingClientRect(), l = p.left + k.offsetLeft, t = p.top + k.offsetTop, w = k.offsetWidth, h = k.offsetHeight; return { k, l, t, w, h, d: Math.hypot(Math.max(l - px, 0, px - l - w), 3 * Math.max(t - py, 0, py - t - h)) }; };
      const row = s.row && [...$('#sb').querySelectorAll(s.row)].find(k => { const q = k.getBoundingClientRect(); return !k.children.length && py > q.top && py < q.bottom; }), l = items(D).filter(k => !k.closest('.trash') || k === e);
      const bin = s.bin && !e.closest('.aside') && [...box.querySelectorAll('[data-bin]')].find(k => { const q = k.getBoundingClientRect(); return y > q.top - 4 && y < q.bottom + 4 && x > q.left && x < q.right; });
      const trash = $('#sb .trash'), q = trash?.parentNode.getBoundingClientRect(); if (trash && py > q.top) D.to = trash === e.parentNode ? null : { row: trash }; else if (bin) D.to = { bin }; else if (row) D.to = { row }; else {
        const n = l.map(at).sort((a, b) => a.d - b.d)[0];
        if (n.k !== e) {
          const f = (px - n.l) / n.w, p = s.pair && !n.d && f > .24 && f < .76 && pairing(e, n.k, py < n.t + n.h / 2), after = f > .5, i = l.indexOf(e), j = l.indexOf(n.k), same = n.k.parentNode === e.parentNode && j === i + (after ? -1 : 1);
          D.to = p ? { k: n.k, p } : same ? null : { k: n.k, after };
        }
      }
    }
    const a = was, b = D.to; if (D.shown && a?.k === b?.k && a?.after === b?.after && a?.row === b?.row && a?.bin === b?.bin && a?.p?.key === b?.p?.key) return; D.shown = true; clear(); if (!b) return;
    if (b.bin) { b.bin.classList.add('row0'); return void navigator.vibrate?.(8); } if (b.row) return b.row.classList.add('row0'); const { k } = b;
    if (b.p) { const [o, n] = b.p.key.split('|'), name = t => esc('com' in k.querySelector('[data-t]').dataset ? abbr(t) : short(t)); k.classList.add('into'); k.insertAdjacentHTML('beforeend', `<span class="pv"><b${b.p.d === 'OT' ? ' class="lit"' : ''}>${name(o)}<i>${T('otl')}</i></b><b${b.p.d === 'NT' ? ' class="lit"' : ''}>${name(n)}<i>${T('ntl')}</i></b></span>`); if (was?.p?.key !== b.p.key) navigator.vibrate?.(8); return; }
    k.classList.add(b.after ? 'inR' : 'inL'); const o = b.after ? k.nextElementSibling : k.previousElementSibling; if (o && o !== e && o.offsetTop === k.offsetTop) o.classList.add(b.after ? 'goR' : 'goL');
  };
  const drop = d => {
    clear(); const { s, e, to, far } = d, com = e.matches('.cm'), id = s.id(e);
    if (to?.p) { const l = items(d).filter(k => k !== e).map(k => k === to.k ? to.p.key : s.id(k)); s.keep(l); const did = makePair(S, to.p.key, com); const l_ = to.p.key.split('|'); if (com) comPlace(l_, !!to.k.closest('.aside')); else { const l = l_, a = !!to.k.closest('.aside'); S.aside = [...S.aside.filter(k => !l.includes(k)), ...a ? l : []]; } save(); if (did) draw(S.v); return choose(did ? undefined : choose.p); }
    if (to?.bin) return s.bin(id, e); if (to?.row) to.row.append(e); else if (to) to.k[to.after ? 'after' : 'before'](e); else { if (!far && s.pair && id.includes('|')) { const did = partPair(S, id, com); save(); if (did) draw(S.v); choose(did ? undefined : choose.p); } return; }
    keep(d); if (to && s.pair && box.querySelector('[data-aside]')) choose(choose.p);
  };
  const move = () => {
    if (D.s.aim) return aim(); const { s, e, x, y } = D, l = items(D), i = l.indexOf(e), R = l.map(k => k === e ? null : k.getBoundingClientRect()); let to = i;
    if (s.dir) { const p = s.dir === 'x' ? x : y, mid = r => s.dir === 'x' ? r.left + r.width / 2 : r.top + r.height / 2; while (to < l.length - 1 && to >= i && p > mid(R[to + 1])) to++; while (to > 0 && to <= i && p < mid(R[to - 1])) to--; }
    if (to !== i) shift(D, l, i, to); e.style.transform = ''; const r = e.getBoundingClientRect();
    e.style.transform = `translate(${s.dir === 'y' ? 0 : x - D.gx - r.left}px,${s.dir === 'x' ? 0 : y - D.gy - r.top}px)`;
  };
  // near the edge it rolls on by itself
  const roll = () => { if (!D) return; const X = D.s.dir === 'x', c = D.roll, R = c.getBoundingClientRect(), p = X ? D.x : D.y, under = X ? R.right : D.s.all && $('#sb .bin') ? $('#sb .bin').getBoundingClientRect().top : R.bottom, k = p > under - 36 && (p < under || !$('#sb .bin')) ? 7 : p < (X ? R.left : R.top) + 36 ? -7 : 0; if (k) { c[X ? 'scrollLeft' : 'scrollTop'] += k; move(); } D.raf = requestAnimationFrame(roll); };
  const end = e => { clearTimeout(t); if (!D) return; cancelAnimationFrame(D.raf); D.e.classList.remove('up'); D.e.style.transform = ''; D.e.classList.remove('melt'); const d = D; D = null; dropped = true; if (!d.s.aim) keep(d); else { if (e?.type === 'pointercancel') { d.to = null; d.far = true; } drop(d); } setTimeout(() => { dropped = false; }, 300); };
  box.addEventListener('pointerdown', e => {
    dropped = false; clearTimeout(t); const f = e.isPrimary && !e.button && which(e.target); if (!f || items(f).length < 2 && !(f.s.bin && $('#sb [data-bin]')) && !(f.s.pair && f.s.id(f.e).includes('|'))) return; box.x0 = e.clientX; box.y0 = e.clientY;
    t = setTimeout(() => {
      if (!f.e.isConnected) return; const r = f.e.getBoundingClientRect(); D = { ...f, x: box.x0, y: box.y0, gx: box.x0 - r.left, gy: box.y0 - r.top, roll: f.s.dir === 'x' ? f.e.parentNode : $('#sb') };
      closePop(); f.e.classList.add('up'); const named = f.e.matches('.tile') && f.e.querySelector('[data-t]').getAttribute('aria-label'); if (named) toast(named); if (f.s.pair && f.s.id(f.e).includes('|')) f.e.insertAdjacentHTML('beforeend', `<span class="sepa">${T('psep')}</span>`); try { f.e.setPointerCapture(e.pointerId); } catch { /* let go already */ } navigator.vibrate?.(12); roll();
    }, 380);
  });
  box.addEventListener('pointermove', e => { if (D) { D.x = e.clientX; D.y = e.clientY; if (!D.far && Math.hypot(D.x - box.x0, D.y - box.y0) > 12) D.far = true; move(); } else if (Math.hypot(e.clientX - box.x0, e.clientY - box.y0) > 9) clearTimeout(t); });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, end);
  box.addEventListener('touchmove', e => { if (D) e.preventDefault(); }, { passive: false });      // the list must not scroll away under the finger
  box.addEventListener('contextmenu', e => { if (which(e.target)) e.preventDefault(); });
  box.addEventListener('click', e => { if (dropped) { dropped = false; e.preventDefault(); e.stopPropagation(); } }, true);      // letting go is no tap
  box.addEventListener('keydown', e => { const d = e.altKey && { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], f = d && which(e.target); if (!f) return; e.preventDefault(); const l = items(f), i = l.indexOf(f.e); if (l[i + d]) { shift(f, l, i, i + d); keep(f); } });
}
function library(find_) {
  if (window.SRC) return SRC.library(find_);
  sheet(Object.entries(LIB).map(([l, x]) => `<div class="lab">${l}</div>` + x.map(n => `<div class="item"><button data-dl>${esc(n)}</button><button class="lnk" data-dl>${T('get')}</button></div>`).join('')).join(''), `<button class="lnk" data-back>‹ ${T('back')}</button>`);
  $('#sh').onclick = () => $('#bTxt').onclick(); $('#sb').onclick = e => { if (e.target.closest('[data-dl]')) toast(T('nodl')); };
}
// a row with a switch: name, what it is, whether on
const swi = (attr, name, note, on, k = '') => `<label class="sw${k}"><span>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</span><input type="checkbox" role="switch" ${attr} ${on ? 'checked' : ''}></label>`;
// the form for complaints and faults, with what helps to find the fault already written in it (the sender sees it and may take it out)
const REPORT = 'https://docs.google.com/forms/d/e/1FAIpQLSc7qMboUgCCOyfrnMad07SsozBhjHRKYLnoZ0b_W3olxccgqw/viewform';
// the last errors, kept over a restart, so that a report can say what went wrong, when (UTC), in which version and where; the same one again is only counted
const ERRORS = (() => { try { return (JSON.parse(localStorage.getItem('br-errors')) ?? []).filter(x => x?.m); } catch { return []; } })();      // those kept by 0.52 and before say nothing of when: dropped
const errorSeen = (message, where) => {
  const x = { m: String(message).slice(0, 120), at: /([\w.-]+\.js):(\d+:\d+)/.exec(where)?.slice(1).join(':') ?? '', v: window.SRC?.version ?? '' }, i = ERRORS.findIndex(y => y.m === x.m && y.at === x.at && y.v === x.v);
  x.n = i < 0 ? 1 : ERRORS.splice(i, 1)[0].n + 1; x.d = new Date().toISOString().slice(0, 16).replace('T', ' ');
  ERRORS.push(x); ERRORS.splice(0, ERRORS.length - 5); try { localStorage.setItem('br-errors', JSON.stringify(ERRORS)); } catch { }
};
addEventListener('error', e => errorSeen(e.message, e.error?.stack ?? `${e.filename}:${e.lineno}:${e.colno}`)); addEventListener('unhandledrejection', e => errorSeen(e.reason?.message ?? e.reason, e.reason?.stack));
// the phone's real model and Android version (the browser's own name for itself says "Android 10; K" on every phone)
let PHONE = ''; navigator.userAgentData?.getHighEntropyValues(['model', 'platformVersion']).then(x => { PHONE = [x.model, x.platform, x.platformVersion].filter(Boolean).join(' '); }).catch(() => { });
const reportUrl = () => `${REPORT}?usp=pp_url&entry.1685980378=${encodeURIComponent([`Pyhä Sana ${window.SRC?.version ?? 'mock-up'}`, PHONE || /\(([^)]*)\)/.exec(navigator.userAgent)?.[1], navigator.userAgent.match(/Chrome\/\d+/)?.[0], `${innerWidth}×${innerHeight}`, S.lang, S.texts.join(' + '), ERRORS.length ? 'errors: ' + ERRORS.map(x => [x.d + 'Z', x.v, x.at, x.m, x.n > 1 ? '×' + x.n : ''].filter(Boolean).join(' ')).join(' | ') : ''].filter(Boolean).join('; '))}`;
async function options() {
  const y = $('#sh').dataset.opt && !$('#sheet').hidden ? $('#sb').scrollTop : 0, open = S.open ??= {};
  window.updSeen?.();
  const row = (k, name, control) => `<div class="set"><button data-why="${k}" aria-expanded="${options.why === k}">${esc(name)}</button>${control}</div>${options.why === k && T('why')[k] ? `<p class="mut why">${esc(T('why')[k])}</p>` : ''}`;
  const sw = (attr, name, on) => `<label class="sw"><input type="checkbox" role="switch" aria-label="${esc(name)}" ${attr} ${on ? 'checked' : ''}></label>`, one = (k, attr, on) => row(k, T(k), sw(attr, T(k), on));
  const group = (k, rows) => `<button class="fold grp" data-grp="${k}" aria-expanded="${!!open[k]}">${T(k)}</button>${open[k] ? rows() : ''}`;
  const reading = () => row('theme', T('theme'), seg('theme', [['auto', T('auto')], ['light', T('light')], ['dark', T('dark')]])) + row('tone', T('toneN'), seg('tone', [['warm', T('warm')], ['neutral', T('neutral')]])) + row('lang', T('lang'), seg('lang', [['fi', 'Suomi'], ['en', 'Eng'], ['sv', 'Sve']]))
    + one('nonum', 'data-nonum', !!S.noNums) + one('nums', 'data-nums', S.nums) + (!window.SRC && document.fullscreenEnabled ? `<button class="lnk" data-fs>${T('fsc')}</button>` : '');
  const refs = () => row('refs', T('refs'), sw('data-refs', T('refs'), S.refs)) + `<div class="srcs" ${S.refs ? '' : 'hidden'}><button class="fold" data-srcs aria-expanded="${!!open.srcs}">${T('srcs')}</button>${!open.srcs ? '' : REF_SOURCES.map(k => swi(`data-ref="${k}"`, REF_NAMES[k], T('r' + k), S.refsOn[k] ?? REF_ON[k])).join('')}${seg('xr', [['page', T('xrPage')], ['after', T('xrAfter')], ['margin', T('xrMargin')]], S.xr ?? 'page')}</div>`
    + (APPS.anki ? row('anki', T('sAnki'), seg('anki', [[false, T('no')], [true, T('yes')]])) : '') + (APPS.herm ? row('herm', T('sHerm'), seg('herm', [[false, T('no')], [true, T('yes')]])) : '');
  const orig = () => row('dict', T('dict'), seg('dict', [['AS', 'Abbott-Smith'], ['ML', 'Liddell']])) + row('app', T('apparS'), seg('app', [['sbl', T('appSbl')], ['full', T('appFull')]]));
  const upds = () => row('updCheck', T('updCheck'), `<button class="lnk" data-check>${T('updNow')}</button>`) + one('updAuto', 'data-auto', S.updAuto !== false);
  const other = () => one('showInfo', 'data-showinfo', !S.noInfo) + row('plan', T('plan'), sw('data-plans', T('plan'), S.plansOn !== false)) + (window.SRC ? one('holy', 'data-holy', S.holy !== false) : '');
  const about = () => window.SRC ? `<div class="set"><button data-cred>${T('cred')}</button>›</div>${SRC.version ? `<p class="mut" data-ver>${T('ver')} ${SRC.version}</p>` : ''}` : `<p class="mut">${T('ver')}: mock-up</p>`;
  sheet(`${updateLine(() => { if ($('#sh').dataset.opt && !$('#sheet').hidden) options(); })}${group('gread', reading)}${group('grefs', refs)}${group('orig', orig)}${group('gupd', upds)}${group('gother', other)}${group('ginfo', about)}<button class="try" data-help><span><b>${T('guide')}</b></span><span>›</span></button><button class="lnk" data-report>${T('report')}</button>`, `<button class="lnk" data-back>‹ ${T('back')}</button>`);
  $('#sh').dataset.opt = 1; $('#sb').scrollTop = y;
  $('#sh').onclick = e => { if (e.target.closest('[data-back]')) closeSheet(); }; $('#sb').onclick = e => { const at = s => e.target.closest(`[data-${s}]`)?.getAttribute(`data-${s}`), why = at('why'), grp = at('grp');
    if (why) { options.why = options.why === why ? null : why; options(); } else if (grp) { open[grp] = !open[grp]; save(); options(); } else if (e.target.closest('[data-help]')) info(options); else if (e.target.closest('[data-check]')) updateCheck(); else if (e.target.closest('[data-srcs]')) { open.srcs = !open.srcs; save(); options(); } else if (e.target.closest('[data-ver]')) { if ((options.taps = (options.taps ?? 0) + 1) === 7) { options.taps = 0; sheet(SRC.measurements()); } } else if (e.target.closest('[data-upd]')) updateTap(e.target.closest('[data-upd]')); else if (e.target.closest('[data-report]')) window.open(reportUrl(), '_blank'); else if (e.target.closest('[data-cred]')) sheet(SRC.credits()); else if (e.target.closest('[data-fs]')) { closeSheet(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => toast(T('fsn'))); } else setClick(e, options); };
  $('#sb').onchange = e => { const d = e.target.dataset, on = e.target.checked; if ('nums' in d) { S.nums = on; save(); draw(S.v); return; } if ('holy' in d) { S.holy = on; save(); return; } if ('auto' in d) { S.updAuto = on; save(); return; } if ('showinfo' in d) { S.noInfo = !on; save(); looks(); title(); return; } if ('plans' in d) { S.plansOn = on; save(); planReady().then(() => draw(S.v)); return; } if ('nonum' in d) { S.noNums = on; save(); looks(); draw(S.v); return; } if ('refs' in d) { S.refs = on; $('#sb .srcs').hidden = !on; } else if (d.ref) S.refsOn[d.ref] = on; save(); if (S.xr && S.xr !== 'page') draw(S.v); };
}

// ---------- cross-references ----------
const REFS = {};      // the last books' links; without the files (the mock-up on the web) there simply are none
const refsOf = b => { const k = Object.keys(REFS); if (!REFS[b] && k.length > 5) delete REFS[k[0]]; return REFS[b] ??= fetch(`data/refs/${b}.json`).then(r => r.ok ? r.json() : {}).catch(() => { delete REFS[b]; return {}; }); };
/** The links of a verse as a compact list, all: also those behind "+N" */
const refList = (l, kr, all) => `<div class="lab">${T('refs')}</div><div class="rl">${l.slice(0, all ? l.length : REF_FEW).map((x, i) => `<button data-r="${i}">${esc(bname(x.b, 1))} ${refPlace(x, kr)}</button>`).join('')}${!all && l.length > REF_FEW ? `<button class="more" aria-label="${T('nmore')(l.length - REF_FEW)}">+${l.length - REF_FEW}</button>` : ''}</div>`;
/** The same for a passage: after each verse's number its strongest one or two, in three lines at most; the others, like all of them, behind "+N". l: from passageRefs(), every link with its number i and its verse's name (lab) */
const passageList = (l, kr, all) => { const more = l.reduce((n, x) => n + x.rest.length, 0), one = x => `<button data-r="${x.i}">${esc(bname(x.b, 1))} ${refPlace(x, kr)}</button>`;
  return `<div class="lab">${T('refs')}</div><div class="rl">${l.map(x => [x.lab, all ? [...x.few, ...x.rest] : x.few]).filter(x => x[1].length).map(([n, [a, ...z]]) => `<span class="rv"><i>${esc(n)}</i>${one(a)}</span>${z.map(one).join('')}`).join('')}${!all && more ? moreRefs(more) : ''}</div>`; };
const moreRefs = n => `<button class="more" aria-label="${T('nmore')(n)}">+${n}</button>`;
// too long: the second links of the verses go first, so that as many verses as possible keep one
function threeLines(rl) { let n = +rl.querySelector('.more')?.textContent || 0; while (rl.offsetHeight > 3 * 44 + 8) { const b = [...rl.querySelectorAll(':scope > [data-r]')].at(-1) ?? [...rl.querySelectorAll('[data-r]')].at(-1); if (!b) return; (b.closest('.rv') ?? b).remove(); rl.querySelector('.more')?.remove(); rl.insertAdjacentHTML('beforeend', moreRefs(++n)); } }
/** The passage over the sheet, with the verse before and after it, in the Bible being read (the original languages only when nothing else is open). at: the verse whose link it is */
async function openRef(x, kr, at, by) {
  const job = openRef.job = (openRef.job || 0) + 1, t0 = S.texts.find(t => !OLD.includes(TEXTS[t].l)) ?? S.texts[0], [t] = await shown(x.b, x.c, [t0]), rows = [];
  for (let c = x.c; c <= x.c2; c++) for (const y of await verses(t, x.b, c)) rows.push([c, ...y]);
  if (job !== openRef.job || $('#sheet').hidden && !by.closest('#pop:not([hidden]), #panes') || !by.isConnected) return;
  const side = rows.map(r => refSide(x, r[0], r[1])), a = side.indexOf(0), z = side.lastIndexOf(0), l = TEXTS[t].l, near = a < 0 ? [] : rows.slice(Math.max(0, a - 1), z + 2), name = `${bname(x.b, 1)} ${refPlace(x, t === 'KR38')}`;
  $('#rh').innerHTML = esc(name) + (x.kind ? `<span>${T('k' + x.kind)}</span>` : '');
  $('#rt').innerHTML = near.length ? `<p class="t ${l}" lang="${l}">${near.map(([c, v, n, w]) => `<span class="${refSide(x, c, v) ? 'dim' : 'on'}"><span class="n">${esc(n)}</span>${typeof w === 'string' ? esc(w) : w.map(y => esc(y[0] + y[4])).join('')} </span>`).join('')}</p>` : `<p class="mut">${T('none')}</p>`;
  $('#rs').textContent = `${T('from')}: ${x.from ?? x.sources.map(k => REF_NAMES[k]).join(' · ')}`; $('#rgo').textContent = `${T('goto')} ›`; $('#rx').setAttribute('aria-label', T('close'));
  if (!by.closest('#pop')) closePop(); $('#ref').hidden = $('#rdim').hidden = false; $('#rt').scrollTop = 0; $('#ref').focus({ preventScroll: true }); openRef.by = by;
  $('#rgo').onclick = async () => { closePop(); await go(x.b, x.c, x.v); if (at) wayBack({ at, to: { b: x.b, c: x.c } }); };
}
/** Was it open? */
function closeRef() { $('#ref').className = ''; openRef.job = (openRef.job || 0) + 1; if ($('#ref').hidden) return false; $('#ref').hidden = $('#rdim').hidden = true; if (openRef.by?.isConnected) openRef.by.focus({ preventScroll: true }); return true; }
$('#rdim').onclick = $('#rx').onclick = closeRef;
// After a jump: a way back to the verse one came from. It goes away by itself when the reader leaves the chapter, goes elsewhere or taps the text
function wayBack(x) { BACK = x; $('#ret').hidden = !x; if (x) $('#ret').textContent = x.hunt ? `‹ ${T('backs')}` : `‹ ${T('back')}: ${bname(x.at.b, 1)} ${/:/.test(x.at.lab) ? x.at.lab : x.at.c + ':' + x.at.lab}`; }
$('#ret').onclick = async () => { const { at, hunt } = BACK; if (hunt) return find.back(hunt); await go(at.b, at.c, at.v); verse(at.b, ...(at.to?.from ?? [at.c, at.v]), 'T', at.to); };

// Notes on a verse from a commentary that has several for it. With several authors, the ones the reader has marked come first, in the reader's order; every author is closed until the reader opens it.
// passage: the notes on several verses, each with its place
function notes(l, b, c, v, passage) {
  const shut = shutter();
  if (!l.length) return `<p class="mut">${T('noc')}</p>`;
  const place = n => n.v === 0 ? `${T('book')}: ${bname(b, 1)}${n.c ? ' ' + n.c : ''}` : `${bname(b, 1)} ${n.c}:${n.v}${n.c2 > n.c ? '–' + n.c2 + ':' + n.v2 : n.v2 > n.v ? '–' + n.v2 : ''}`;
  const on = l => wholeLinks([...new Map((l ?? []).map(x => [x[0] + '.' + x[1], x])).values()]), body = passage ? n => `<div data-own="${n.c || 1}.${n.v || 1}">${noteBody(n)}</div>` : noteBody, pre = n => `<span class="pre">${esc(plain(n.h))}</span>`;
  // one author: all of it, one after another. Many: a line for each author, opened by a tap. Where we have the author's whole work, a link leads on to it
  return byAuthor(orderNotes(l, S.first)).map(g => { const n = g[0]; return n.t ? `<details class="au"><summary><b>${esc(n.t)}</b>${pre(n)}</summary>${body(n)}${shut}</details>` : !n.a ? `<div class="lab">${esc(place(n))}</div>${body(n)}` : `<details class="au${S.first.includes(n.a) ? ' first' : ''}" data-a="${esc(n.a)}"><summary>${who(n.a, `<b>${esc(n.a)}</b>`)} <span class="mut">${esc([n.y && n.y < 9000 ? n.y : '', !passage && n.c === c && n.v === v && !(n.c2 > c) && !(n.v2 > v) ? '' : place(n)].filter(Boolean).join(' · '))}</span><button class="pin" data-pin="${esc(n.a)}" aria-pressed="${S.first.includes(n.a)}" aria-label="${esc(n.a)}: ${T(S.first.includes(n.a) ? 'unpin' : 'first')}">${S.first.includes(n.a) ? `<span class="rom">${roman(S.first.indexOf(n.a) + 1)}</span>` : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 4h14M12 20V8M7 13l5-5 5 5"/></svg>'}</button>${pre(n)}</summary>${g.map((m, j) => (j && place(m) !== place(g[j - 1]) ? `<div class="mut">${esc(place(m))}</div>` : '') + body(m)).join('')}${on(g.flatMap(m => m.other ?? []))}${shut}</details>`; }).join('');
}
// An article of a work by topic. back: what was open before it
async function topic(key, i, back) {
  const x = await SRC.article(key, i); sheet(`<div class="com html" lang="en">${x.h}</div>`, `${back ? `<button class="lnk" data-back>‹ ${T('back')}</button>` : ''}<div class="lem">${esc(x.t)}</div><div class="mut">${esc(COMMS[key])}</div>`); sheet.at = { k: key, t: i, n: x.t };
  $('#sh').onclick = e => { if (e.target.closest('[data-back]')) back(); }; $('#sb').onclick = e => { const n = e.target.closest('[data-top]')?.dataset.top; if (n) topic(key, +n, () => topic(key, i, back)); };
}
// A whole work, opened at section n; more is fetched as one reads on, in both directions. back: returns to the excerpts
async function work(key, i, n, back) {
  const x = await SRC.work(key, i, n); sheet('', `<button class="lnk" data-back>‹ ${T('back')}</button><div class="lem">${who(x.a, esc(x.a))}</div><div class="mut">${source(x.t, x.tr)}</div>`); $('#sheet').className = 'full'; sheet.at = { k: key, w: [i, n], a: x.a, n: x.t };
  const sb = $('#sb'), box = document.createElement('div'); sb.append(box); $('#sh').onclick = e => { if (e.target.closest('[data-back]')) back(); };
  const put = (y, where) => { let p = y.before; box.insertAdjacentHTML(where, y.s.map(([part, h], j) => { const t = part !== p ? `<div class="lab">${esc(part)}</div>` : ''; p = part; return `<div data-s="${y.from + j}">${t}<div class="com html" lang="en">${h}</div></div>`; }).join('')); };
  let lo = x.chunk, hi = x.chunk, busy = false; put(x, 'beforeend');
  const more = async () => {
    if (busy) return; busy = true;
    try {
      while (box.isConnected) {
        if (lo > 0 && sb.scrollTop < 3 * sb.clientHeight) { const y = await SRC.work(key, i, 0, lo - 1); if (!box.isConnected) return; lo--; const h = sb.scrollHeight, t = sb.scrollTop; put(y, 'afterbegin'); sb.scrollTop = t + sb.scrollHeight - h; }
        else if (hi < x.chunks - 1 && sb.scrollHeight - sb.scrollTop < 4 * sb.clientHeight) { const y = await SRC.work(key, i, 0, hi + 1); if (!box.isConnected) return; hi++; put(y, 'beforeend'); }
        else break;
      }
    } finally { busy = false; }
  };
  const here = box.querySelector(`[data-s="${n}"]`); sb.scrollTop = here.getBoundingClientRect().top - sb.getBoundingClientRect().top; await more(); sb.onscroll = () => box.isConnected && more();
}
// verse number: a front page with its cross-references and the translations, and the commentaries on that verse, over the page.
// to: { c, v, t } the last verse, when a passage was chosen (marks.js), and the text it was chosen in
async function verse(b, c, v, tab = verse.tab || 'T', to = null) {
  const last = to ?? { c, v }, in_ = (k, n) => (k > c || k === c && n >= v) && (k < last.c || k === last.c && n <= last.v), job0 = verse.asked = (verse.asked || 0) + 1, vs = [];      // vs: the verses of the passage, [chapter, verse, printed number]
  if (to) { for (let k = c; k <= to.c; k++) for (const y of await verses(to.t, b, k)) if (in_(k, y[0]) && vs.at(-1)?.[1] !== y[0]) vs.push([k, y[0], y[1]]); if (job0 !== verse.asked) return; } else vs.push([c, v]);
  // only the commentaries that have something on this verse; the one chosen last is remembered for the verses that it has
  if (!COMMS[tab]) tab = 'T'; verse.tab = tab; const on_ = comms().filter(k => !window.SRC || vs.some(x => SRC.covers(k, b, x[0], x[1]))); if (!on_.includes(tab)) tab = 'T';
  const x0 = document.querySelector(`section[data-b="${b}"][data-c="${c}"] .n[data-n="${v}"]`), kr = (to?.t ?? x0?.closest('section').now[0] ?? S.texts[0]) === 'KR38', own = x0?.dataset.l ?? v, lab = to ? vs[0]?.[2] ?? v : kr ? own : v;
  const on = to ? !!PICK.marked(b, [c, v], [to.c, to.v]) : !!markAt(b, c, v), z = vs.at(-1), again = (k = tab) => verse(b, c, v, k, to), full = (k, n) => /:/.test(n) ? String(n) : k + ':' + n;
  // printed numbers one after another, [chapter, number]: the chapter only where it changes. was: the chapter they stand under
  const labels = (l, was = String(c)) => l.map(([k, n]) => { const x = full(k, n), i = x.indexOf(':'), ch = x.slice(0, i), same = ch === was; was = ch; return same ? x.slice(i + 1) : x; });
  const place = to && z ? `${full(c, lab)}–${labels([[z[0], z[2]]], full(c, lab).split(':')[0])}` : full(c, own);
  sheet(`<p class="mut">${T('load')}</p>`, `<div class="vh"><div class="lem">${esc(bname(b))}${b === 'AddPs' ? '' : ' '}<span class="nw">${esc(b === 'AddPs' ? ':' + place.replace(/1:/g, '') : place)}</span></div><span class="ic"><button class="cp" aria-label="${T('pickv')}"><svg viewBox="0 0 24 24" width="26" height="26"><rect x="8.5" y="8.5" width="11" height="11.5" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2"/></svg></button><button class="bm" aria-pressed="${on}" aria-label="${T(on ? 'unmark' : 'mark')}"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M6.5 4h11v16l-5.5-4.2L6.5 20z"/></svg></button></span></div><div class="tabs">${[['T', T(to ? 'fronts' : 'front')], ...on_.map(k => [k, COMMS[k] === 'Targum' ? COMMS[k] : targum(k, b)?.s ?? COMMS[k]])].map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${esc(n)}</button>`).join('')}</div>`);
  const job = verse.job; if (tab !== 'T') sheet.at = { k: tab, b, c, v };
  $('#sh').onclick = e => { const t = e.target.closest('[data-tab]'); if (t) again(t.dataset.tab); else if (e.target.closest('.bm')) { if (to) PICK.toggle(b, [c, v], [to.c, to.v]); else { S.marks = on ? S.marks.filter(m => m !== markAt(b, c, v)) : [[b, c, v], ...S.marks]; save(); } PICK.paint(); again(); } else if (e.target.closest('.cp')) { const t = to?.t ?? x0?.closest('section').now[0] ?? S.texts[0]; closeSheet(); PICK.verse(b, c, v, t, false, to && [to.c, to.v]); } };
  const tabs = $('#sh .tabs'), here = tabs.querySelector('[aria-pressed=true]'); tabs.scrollLeft = here.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - here.offsetWidth) / 2;      // the chosen commentary in sight
  // the sheet opens at once; the texts come in as they are ready, the open ones first
  let first = true; const put = h => { if (job !== verse.job || $('#sheet').hidden) return false; if (first) $('#sb').innerHTML = ''; first = false; $('#sb').insertAdjacentHTML('beforeend', h); return true; };
  if (tab === 'T') {
    const R = S.refs ? await refsOf(b) : {}, few = to && passageRefs(b, vs.map(x => ({ c: x[0], v: x[1], list: R[x[0]]?.[x[1]] })), S.refsOn), l = to ? [] : chooseRefs(R[c]?.[v], S.refsOn);
    if (to) { const n = labels(vs.map(y => [y[0], y[2]])); few.forEach((x, i) => { x.lab = n[i]; for (const r of [...x.few, ...x.rest]) { r.i = l.push(r) - 1; r.at = { b, c: x.c, v: x.v, lab: vs[i][2], to: { ...to, from: [c, v] } }; } }); }
    if (l.length && !put(to ? passageList(few, kr) : refList(l, kr))) return;      // first, and nothing at all where there are none
    if (to && l.length) threeLines($('#sb .rl'));
    $('#sb').onclick = e => { const r = e.target.closest('[data-r]'); if (r) openRef(l[+r.dataset.r], kr, l[+r.dataset.r].at ?? { b, c, v, lab }, r); else if (to && e.target.closest('.more')) { const n = $('#sb .rl'); n.previousSibling.remove(); n.outerHTML = passageList(few, kr, true); $('#sb [data-r]').focus({ preventScroll: true }); } else if (e.target.closest('.more')) { const n = $('#sb .rl'); n.previousSibling.remove(); n.outerHTML = refList(l, kr, true); $(`#sb [data-r="${REF_FEW}"]`).focus({ preventScroll: true }); } };
    for (const t of [...new Set([...S.texts, ...texts()])]) { const x = []; for (let k = c; k <= last.c; k++) x.push(...(await verses(t, b, k)).filter(y => in_(k, y[0])).map(y => [y[0], [k, y[1]], y[2], y[3]]));
      const nums = to && labels(x.map(y => y[1])), p = i => `<p class="t ${TEXTS[t].l}" lang="${TEXTS[t].l}">${x.map((y, j) => to && !y[i]?.length ? '' : (to ? `<span class="n">${esc(nums[j])}</span>` : '') + (typeof y[i] === 'string' ? esc(y[i]) : (y[i] ?? []).map(w => esc(w[0] + w[4])).join(''))).join(' ')}</p>`; if (x.length && !put(`<div class="lab">${esc(tname(t))}</div>${p(2)}${x.some(y => y[3]?.length) ? `<div class="lab">${esc(tname(t))} · ${T('alt')}</div>${p(3)}` : ''}`)) return; if (t === 'SBL' && x.length && S.texts.includes(t) && window.SRC) { const L = (await load(appar()))?.[b], A = vs.flatMap(x => L?.[x[0] + '.' + x[1]] ?? []); if (A.length && !put(`<div class="lab">${T('vars')}</div>` + variants([...new Set(A.map(m => m[4]))]))) return; } }
    if (!window.SRC && !SOME.has(b)) put(`<p class="mut">${T('only')}</p>`);
  } else if (window.SRC) {
    let x = await SRC.comment(tab, b, c, v);
    // a passage: what each verse has, a note on several of them once; the authors by their time, as on one verse
    if (to) { const seen = new Set(), l = []; for (const y of vs) { for (const n of (y === vs[0] ? x : await SRC.comment(tab, b, y[0], y[1])) ?? []) { const k = [n.a, n.t, n.h].join('|'); if (!seen.has(k)) { seen.add(k); l.push(n); } } if (job !== verse.job) return; } const by = n => n.a ? n.y ?? 9999 : n.c === 0 ? 1e9 : n.c * 1000 + n.v; x = l.sort((p, q) => by(p) - by(q)); }      // a chapter's introduction before its notes, the book's last
    const tg = targum(tab, b); if (tg && x?.length) { const y = to ? translated(x) : null; if (y) x = y.l; if (!put(`<div class="tgs"><div><b>${esc(tg.n)}</b>${y ? `<div class="mut">${T('engl')}: ${esc(y.most)}</div>` : ''}</div>${alef(S.arc !== false)}</div>`)) return; $('#sb').classList.toggle('arS', S.arc !== false); }
    if (!put(notes(x ?? [], b, c, v, !!to))) return; $('#sb').onclick = e => { const al = e.target.closest('.al'); if (al) { if (PICK.on?.com) PICK.drop(); S.arc = S.arc === false; save(); $('#sb').classList.toggle('arS', S.arc); al.outerHTML = alef(S.arc); return; } const w = e.target.closest('[data-w]')?.dataset.w.split('.'); if (w) { const open = [...document.querySelectorAll('#sb .au')].map(d => d.open), y = $('#sb').scrollTop; return work(tab, +w[0], +w[1], async () => { await again(); document.querySelectorAll('#sb .au').forEach((d, i) => { d.open = open[i]; }); $('#sb').scrollTop = y; }); } const n = e.target.closest('[data-top]')?.dataset.top; if (n) return topic(tab, +n, () => again()); const p = e.target.closest('[data-pin]')?.dataset.pin; if (!p) return; e.preventDefault(); const was = S.first.includes(p), y = $('#sb').scrollTop, open = [...document.querySelectorAll('#sb .au[open]')].map(d => d.dataset.a); S.first = was ? S.first.filter(a => a !== p) : [...S.first, p]; save(); $('#sb').innerHTML = notes(x, b, c, v, !!to); for (const d of document.querySelectorAll('#sb .au')) d.open = open.includes(d.dataset.a); $('#sb').scrollTop = was ? y : 0; };      // only the order changes: what was open stays open
  } else {
    const d = ['Gen.1', 'Gen.2', 'Gen.3', 'Ps.1', 'Ps.23', 'Ps.51', 'Luke.1', 'Luke.2', 'Luke.3', 'Luke.15', 'John.1', 'John.2', 'John.3'].includes(b + '.' + c) ? await load(`${tab}/${b}.${c}`) : null, x = d && d.filter(y => y[0] <= v).at(-1);
    put(x ? `<div class="lab">${esc(verseRef(b, c, x[0], 1))}${x[0] < v ? '–' : ''}</div><div class="com" lang="en">${esc(x[1])}</div>` : `<p class="mut">${T('noc')}</p>`);
  }
}
// ---------- the picture of the page last read: on the screen at the next start before anything else has been read (index.html, #was) ----------
// Kept when the app goes out of sight, as the windows will stand when it is opened again: each with its verse in place (spot), and of the text only the paragraphs in sight, whole, so that the
// lines break as they do in the real page. (Not of windows apart: they are joined at the next start.) It holds for exactly these settings (S), this width of screen, turned this way, and this version of the app; in any other case the start is as without it.
function picture() {
  const box = $('#panes').getBoundingClientRect(), blocks = p => {
    const g = p.R.g, at = [...p.run.children].find(s => s.dataset.b === g.b && +s.dataset.c === g.c), zero = p.run.getBoundingClientRect().top;
    // where it will stand when only this chapter has been drawn: to the pixel, as the browser rounds what is scrolled
    const own = at.getBoundingClientRect().top - zero, from = dots(restAt(p, passage(g)) - p.base - own) + own, to = from + p.el.clientHeight; let top = null, h = '';
    for (const s of p.run.children) {
      const r = s.getBoundingClientRect(); if (r.bottom - zero <= from) continue; if (r.top - zero >= to) break;
      const whole = !s.children.length, l = [...s.children].filter(x => { const q = x.getBoundingClientRect(); return q.bottom - zero > from && q.top - zero < to; }), e = s.cloneNode(whole); if (top === null) top = r.top - zero - from;
      if (!whole && !l.length) { h += `<div style="height:${r.height}px"></div>`; continue; }
      // room for what is left out above
      if (l[0] && l[0] !== s.firstElementChild) { const m = document.createElement('div'); m.style.height = l[0].getBoundingClientRect().top - r.top - parseFloat(getComputedStyle(s).paddingTop) + 'px'; e.append(m); }
      l.forEach(x => e.append(x.cloneNode(true))); e.querySelectorAll('.flash,.sel,.sel2').forEach(x => x.classList.remove('flash', 'sel', 'sel2')); h += e.outerHTML;
    }
    return `<div class="space"><div class="run" style="top:${top ?? 0}px;--pad:${p.run.style.getPropertyValue('--pad') || '0px'}">${h}</div></div>`;
  };
  const html = [...$('#panes').children].map(e => { const p = P.find(p => p.el === e); if (!p) return e.outerHTML; const x = e.cloneNode(false); x.removeAttribute('tabindex'); x.innerHTML = [...e.children].filter(y => y !== p.space).map(y => y.outerHTML).join('') + blocks(p); return x.outerHTML; }).join('');
  const D = document.documentElement; return { html, cls: $('#panes').className, top: box.top - $('#app').getBoundingClientRect().top, w: innerWidth, a: screen.orientation?.angle, css: D.style.cssText, data: { ...D.dataset }, lang: D.lang, bar: $('#app').className, q: $('#q').value, t: $('#bTxt').innerHTML, g: $('#go').style.width, i: $('#bInfo').hidden, n: $('#go').className, v: $('#bPar').hidden ? '' : $('#bPar').innerHTML };
}
function keepPicture() {
  try {
    save(); if ($('#was')) return;      // gone again before the real page came: the picture still holds
    // no picture of a commentary with a fold opened: it is closed at the next start
    localStorage.removeItem('br-was'); if (GS.length !== 1 || !GS.every(loaded) || EDIT.on || find.open || P.some(p => p.com && p.run.querySelector('details[open]'))) return; whole(); GS.forEach(mendAll);
    // the part of a pixel that a chapter got when its rest was put in (mend) is not there at the next start
    const own = P.flatMap(p => [...p.run.children]).map(s => [s, s.style.paddingTop]).filter(x => x[1]), pads = x => { own.forEach(([s, y]) => { s.style.paddingTop = x ? '' : y; s.key = null; }); P.forEach(p => { p.G = null; }); }; pads(true);
    try { localStorage.setItem('br-was', JSON.stringify({ s: localStorage.getItem('br-mock-3'), ...picture() })); } finally { pads(false); } } catch (e) { console.error(e); }
}
/** Reads beforehand what the reader's workspaces and last texts need of the passage being read, so that they open at once. One at a time: what the reader asks for meanwhile goes between */
async function warm() {
  if (!window.SRC) return; const { b, c } = S, job = warm.job = (warm.job || 0) + 1, wins = S.spaces.flatMap(w => w.groups.flatMap(g => g.wins)), keys = [...wins.flatMap(w => w.com ? comAt(b, w.com) ?? [] : w.t.split('|')), ...S.used.flatMap(k => k.split('|'))];
  for (const f of lettersOf(keys)) document.fonts.load(...f).catch(() => { });
  for (const k of new Set(keys)) { if (job !== warm.job) return; if (k in TEXTS) { if (has(k, b)) await load(k + '/' + b); } else if (k in COMMS) await chapterData(k, b, c); }
}
let LEFT = false; addEventListener('pagehide', () => { LEFT = true; });      // a page loaded anew has other settings in store than it had itself
addEventListener('visibilitychange', () => { if (document.hidden && !LEFT) keepPicture(); });
looks(); camera(); bar(S.bar, true); draw(S.v).finally(() => { performance.mark('real'); $('#was')?.remove(); warm(); });

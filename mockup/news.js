'use strict';
// What is new: shown once, at the first start after an update. Written anew for each version given out (v is versionName in app/android/app/build.gradle; test_names.js compares them), short, for every reader.
const NEWS = {
  v: '0.55',
  fi: [
    ['Uusi ulkoasu', 'Asetukset ovat yläpalkin oikeassa reunassa ja ohjeet i-napin takana.'],
    ['Lisää käännöksiä', 'Avoin Raamatunkäännös, Brentonin Septuaginta, Salomon psalmit englanniksi ja suuri joukko eBiblen Raamattuja.'],
    ['Haku', 'Sanoja voi ryhmitellä sulkeilla.'],
    ['KR33 ja KR38', 'Vanhassa testamentissa käännöksen lyhenne on nyt KR33, Uudessa KR38.'],
    ['Useampi lukusuunnitelma', 'Suunnitelman sivulta voi aloittaa toisen.'],
    ['Nopeampi ja vakaampi', 'Työpöydät avautuvat nopeammin, eikä teksti enää värähdä.'],
  ],
  en: [
    ['A new look', 'The settings are at the right of the top bar and help is behind the i button.'],
    ['More translations', 'The Finnish Open Bible, Brenton’s Septuagint, the Psalms of Solomon and a great many Bibles from eBible.'],
    ['Search', 'Words can be grouped with brackets.'],
    ['KR33 and KR38', 'The Finnish Bible is now called KR33 in the Old Testament and KR38 in the New.'],
    ['More than one reading plan', 'A second one can be started from the page of the first.'],
    ['Quicker and steadier', 'Workspaces open faster, and the text no longer trembles.'],
  ],
  sv: [
    ['Nytt utseende', 'Inställningarna finns till höger i toppfältet och hjälpen bakom i-knappen.'],
    ['Fler översättningar', 'Den finska Öppna bibeln, Brentons Septuaginta, Salomos psalmer och många biblar från eBible.'],
    ['Sökning', 'Ord kan grupperas med parenteser.'],
    ['KR33 och KR38', 'Den finska bibeln heter nu KR33 i Gamla testamentet och KR38 i Nya.'],
    ['Flera läsplaner', 'En till kan börjas från den förstas sida.'],
    ['Snabbare och stadigare', 'Skrivborden öppnas snabbare och texten darrar inte längre.'],
  ],
};
// The first screen (1 Jan 2027): the bar stays lit, thin lines lead from a few words to what they are about
const GUIDE = {
  fi: { q: ['Siirry tai hae', '"lk 1 25" tai sana, myös lukusuunnitelma'], tr: ['Käännös', 'vaihda tai lisää rinnalle'], set: ['Asetukset', ''], info: ['Kaipaatko tarkempia ohjeita?', 'Paina'], noinfo: ['Kaipaatko tarkempia ohjeita?', 'Asetukset › Ohjeet'], num: ['Jakeen numero', 'napauta: viitteet ja selitykset'], ok: 'Selvä!', again: 'Näytä esittely', go: 'Kokeile' },
  en: { q: ['Go to or search', '"lk 1 25" or a word, the reading plan too'], tr: ['Translation', 'change it or add another beside'], set: ['Settings', ''], info: ['Want more help?', 'Press'], noinfo: ['Want more help?', 'Settings › Guide'], num: ['Verse number', 'tap: references and commentaries'], ok: 'Got it!', again: 'Show the introduction', go: 'Try it' },
  sv: { q: ['Gå till eller sök', '"lk 1 25" eller ett ord, även läsplanen'], tr: ['Översättning', 'byt eller lägg till bredvid'], set: ['Inställningar', ''], info: ['Vill du ha mer hjälp?', 'Tryck på'], noinfo: ['Vill du ha mer hjälp?', 'Inställningar › Hjälp'], num: ['Versnumret', 'tryck: hänvisningar och kommentarer'], ok: 'Uppfattat!', again: 'Visa introduktionen', go: 'Prova' },
};
// the features, in the order the reader is likely to want them: what it is, a few words, and what to do when trying it
const FEATURES = {
  fi: [['goto', 'Siirry kohtaan', 'Kirjoita tai valitse kirja', 'Kirjoita kohta, esimerkiksi lk 1 25, tai valitse kirja listasta.'], ['tr', 'Käännökset', 'Vaihda tai lue rinnakkain', 'Napauta toista käännöstä, niin se avautuu rinnalle. Kaksoisnapautus näyttää vain sen.'], ['lib', 'Lataa käännöksiä tai selityksiä', 'Uusia kieliä ja kirjoja', 'Napauta ladattavaa käännöstä tai selitystä.'], ['view', 'Näkymänappi', 'Ikkunat, jakeittain tai jakeet rinnan. Näkyy, kun ikkunoita on kaksi tai useampia.', 'Valitse näkymä.'], ['verse', 'Viitteet ja selitykset', 'Jakeen numerosta', 'Napauta jakeen numeroa.'], ['search', 'Haku', 'Etsi sanaa koko Raamatusta', 'Kirjoita sana ja paina näppäimistön hakunappia.'], ['spaces', 'Ikkunat ja työpöydät', 'Järjestä ja tallenna', 'Paina käännöksen nimeä yläpalkissa pitkään.'], ['marks', 'Kirjanmerkit', 'Merkitse jae', 'Paina jaetta pitkään ja valitse Lisää kirjanmerkki.'], ['plan', 'Lukusuunnitelma', 'Päivän luvut', 'Lukusuunnitelma on tässä.'], ['size', 'Tekstin koko', 'Nipistä', 'Nipistä tekstiä kahdella sormella.'], ['word', 'Sanan merkitys', 'Kreikka ja heprea', 'Avaa kreikan- tai hepreankielinen teksti ja napauta sanaa.']],
  en: [['goto', 'Go to a passage', 'Type, or choose the book', 'Type a passage, for example lk 1 25, or choose a book from the list.'], ['tr', 'Translations', 'Change, or read side by side', 'Tap another translation and it opens beside. A double tap shows only that one.'], ['lib', 'Download translations or commentaries', 'New languages and books', 'Tap a translation or commentary to download it.'], ['view', 'The view button', 'Windows, verse by verse, or verses level. It shows when there are two windows or more.', 'Choose a view.'], ['verse', 'References and commentaries', 'From the verse number', 'Tap a verse number.'], ['search', 'Search', 'Find a word in the whole Bible', 'Type a word and press the search key.'], ['spaces', 'Windows and workspaces', 'Arrange and save', 'Press the name of the translation in the top bar long.'], ['marks', 'Bookmarks', 'Mark a verse', 'Press a verse long and choose Add a bookmark.'], ['plan', 'Reading plan', 'The chapters of the day', 'The reading plan is here.'], ['size', 'Text size', 'Pinch', 'Pinch the text with two fingers.'], ['word', 'What a word means', 'Greek and Hebrew', 'Open a Greek or Hebrew text and tap a word.']],
  sv: [['goto', 'Gå till ett ställe', 'Skriv eller välj bok', 'Skriv ett ställe, till exempel lk 1 25, eller välj en bok i listan.'], ['tr', 'Översättningar', 'Byt eller läs sida vid sida', 'Tryck på en annan översättning så öppnas den bredvid. Dubbeltryck visar bara den.'], ['lib', 'Hämta översättningar eller kommentarer', 'Nya språk och böcker', 'Tryck på en översättning eller kommentar för att hämta den.'], ['view', 'Vyknappen', 'Fönster, vers för vers eller verserna i bredd. Syns när det finns två fönster eller fler.', 'Välj en vy.'], ['verse', 'Hänvisningar och kommentarer', 'Från versnumret', 'Tryck på ett versnummer.'], ['search', 'Sökning', 'Sök ett ord i hela Bibeln', 'Skriv ett ord och tryck på sökknappen.'], ['spaces', 'Fönster och skrivbord', 'Ordna och spara', 'Tryck länge på översättningens namn i toppfältet.'], ['marks', 'Bokmärken', 'Märk en vers', 'Tryck länge på en vers och välj Lägg till bokmärke.'], ['plan', 'Läsplan', 'Dagens kapitel', 'Läsplanen finns här.'], ['size', 'Textstorlek', 'Nyp', 'Nyp texten med två fingrar.'], ['word', 'Vad ett ord betyder', 'Grekiska och hebreiska', 'Öppna en grekisk eller hebreisk text och tryck på ett ord.']],
};
const infoMark = '<i>i</i>';
function introShut() { const e = $('#intro'); if (!e) return false; e.remove(); return true; }
function intro() {
  closeSheet(); introShut(); if (S.bar === false) bar(true);
  const app = $('#app'), t = GUIDE[S.lang], e = document.createElement('div'); e.id = 'intro'; e.setAttribute('role', 'dialog'); app.append(e);
  const A = app.getBoundingClientRect(), box = id => { const r = $(id).getBoundingClientRect(); return { x: r.left + r.width / 2 - A.left, bottom: r.bottom - A.top }; };
  const B = $('#bar').getBoundingClientRect().bottom - A.top, H = A.height, k = Math.min(1, (H - B - 70) / 560), at = y => B + y * k;
  // the verse being read, lit, with its number circled
  const n = $(`#panes section[data-b="${S.b}"][data-c="${S.c}"] .n[data-n="${S.v}"]`), says = (n?.closest('[data-v]')?.textContent ?? '').replace(n?.textContent ?? '', '').trim().slice(0, 60);
  const lb = (id, [h, w], style, cls = '') => `<div class="lb${cls}" id="${id}" style="${style}"><b>${h}</b>${w ? `<span>${w}</span>` : ''}</div>`;
  e.innerHTML = `<div class="veil" style="top:${B}px"></div><svg></svg>`
    + lb('iq', t.q, `left:60px;top:${at(40)}px`) + lb('itr', t.tr, `right:46px;top:${at(122)}px;text-align:right`) + lb('iset', t.set, `right:10px;top:${at(200)}px;text-align:right`)
    + (S.noInfo ? lb('iinfo', t.noinfo, `left:14px;top:${at(278)}px;width:240px`, ' big') : lb('iinfo', [t.info[0], `${t.info[1]} ${infoMark}`], `left:14px;top:${at(278)}px;width:240px`, ' big'))
    + (S.noNums || !n ? '' : `<div class="lit" style="top:${at(392)}px"><i>${S.v}</i> ${esc(says)}</div>` + lb('inum', t.num, `left:20px;top:${at(470)}px;max-width:300px`))
    + `<div class="ifoot"><div class="seg">${[['fi', 'Suomi'], ['sv', 'Svenska'], ['en', 'English']].map(([v, name]) => `<button data-l="${v}" aria-pressed="${S.lang === v}">${name}</button>`).join('')}</div><button class="ok">${t.ok}</button></div>`;
  const line = (x, y1, y2, dot = y1) => y2 > y1 ? `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><circle cx="${x}" cy="${dot}" r="3"/>` : '', top = id => $('#' + id).offsetTop - 4;
  let h = line(box('#q').x, box('#q').bottom, top('iq')) + line(box('#bTxt').x, box('#bTxt').bottom - 6, top('itr')) + line(box('#bSet').x, box('#bSet').bottom - 8, top('iset'));
  if (!S.noInfo) h += line(box('#bInfo').x + 4, box('#bInfo').bottom - 8, top('iinfo'));
  const m = e.querySelector('.lit i'); if (m) { const r = m.getBoundingClientRect(), y = r.bottom - A.top; h += line(r.left + r.width / 2 - A.left, y, top('inum'), y); }
  e.querySelector('svg').innerHTML = h;
  e.onclick = x => { const l = x.target.closest('[data-l]'); if (l) { S.lang = l.dataset.l; save(); looks(); title(); draw(S.v).then(intro); } else if (x.target.closest('.ok')) introShut(); };
}
if (typeof addEventListener !== 'undefined') addEventListener('resize', () => { if ($('#intro')) intro(); });      // the phone turned: the lines lead elsewhere
/** A few words over the page while a feature is tried: gone at the next touch after a moment, or by itself */
function coach(text) {
  $('#coach')?.remove(); const e = document.createElement('div'); e.id = 'coach'; e.setAttribute('role', 'status'); e.textContent = text; e.style.bottom = 'calc(28px + var(--foot, 0px))'; $('#app').append(e);
  const gone = () => { e.remove(); removeEventListener('pointerdown', touch, true); clearTimeout(t); }, born = Date.now(), touch = () => { if (Date.now() - born > 600) gone(); }, t = setTimeout(gone, 9000); addEventListener('pointerdown', touch, true);
}
function tryOut(k, say) {
  closeSheet();
  if (k === 'goto' || k === 'search') $('#q').focus();
  else if (k === 'tr') choose();
  else if (k === 'lib') library();
  else if (k === 'view') { if ($('#bPar').hidden) say = { fi: 'Avaa ensin toinen käännös rinnalle: napauta käännöksen nimeä.', en: 'First open another translation beside: tap the name of the translation.', sv: 'Öppna först en till översättning bredvid: tryck på översättningens namn.' }[S.lang]; else parButton.menu(); }
  else if (k === 'verse' && S.noNums) say = { fi: 'Paina jaetta pitkään ja valitse Avaa.', en: 'Press a verse long and choose Open.', sv: 'Tryck länge på en vers och välj Öppna.' }[S.lang];
  else if (k === 'plan') { if (S.plansOn === false) say = { fi: 'Ota Lukusuunnitelma käyttöön: Asetukset › Muut.', en: 'Turn the reading plan on: Settings › Other.', sv: 'Slå på läsplanen: Inställningar › Övrigt.' }[S.lang]; else $('#q').focus(); }
  coach(say);
}
/** Every main feature, each to be tried. back: where the page was opened from */
function info(back) {
  const t = GUIDE[S.lang], mark = k => k === 'view' ? viewIcon(S.layout) : '';
  sheet(FEATURES[S.lang].map(([k, a, b]) => `<button class="try" data-k="${k}"><span><b>${esc(a)}${mark(k)}</b><small>${esc(b)}</small></span><span>${t.go} ›</span></button>`).join(''), `<div class="newh"><button class="lnk" data-back>‹ ${T('back')}</button><button class="lnk" data-intro>${t.again}</button></div>`);
  $('#sh').onclick = e => { if (e.target.closest('[data-back]')) back ? back() : closeSheet(); else if (e.target.closest('[data-intro]')) intro(); };
  $('#sb').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { const f = FEATURES[S.lang].find(f => f[0] === b.dataset.k); tryOut(f[0], f[3]); } };
}
/** The first screen once for everyone: on a new phone, and for those who had the app before it was made (1 Jan 2027). After later updates, what is new.
 *  Nothing the reader has is touched: one mark is added */
function welcome(v) {
  updateNow(updDot); updDot();
  if (S.intro2) return news(v);
  setTimeout(() => { if (!$('#sheet').hidden) return; S.intro2 = S.intro = true; S.news = v; save(); intro(); }, 400);      // something opened meanwhile (a shared plan): next time      // the page is drawn first: its verse is shown lit
}
function news(v) {
  if (S.news === v) return; S.news = v; save(); if (!USED || NEWS.v !== v) return;
  sheet(NEWS[S.lang].map(([a, b]) => `<div class="how1"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join(''), `<div class="newh"><div class="lem">${{ fi: 'Mitä uutta?', en: 'What is new?', sv: 'Vad är nytt?' }[S.lang]}</div><button class="lnk">OK</button></div>`);
  $('#sh').onclick = e => { if (e.target.closest('button')) closeSheet(); };
}
if (typeof module !== 'undefined') module.exports = { NEWS, GUIDE, FEATURES };

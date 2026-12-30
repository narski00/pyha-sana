'use strict';
// What is new: shown once, at the first start after an update. Written anew for each version given out (v is versionName in app/android/app/build.gradle; test_names.js compares them), short, for every reader.
const NEWS = {
  v: '0.52',
  fi: [
    ['Nopeampi ja vakaampi', 'Työpöytä avautuu heti myös ensimmäisellä kerralla, eikä teksti enää värähdä.'],
    ['Ikkunoiden muokkaus', 'Napauta kortin numeroa ja säädä tekstin koko. Taikasauva asettelee ikkunat, nuoli kumoaa muutokset. Vahingossa suljetun ikkunan saa takaisin.'],
    ['Työpöydät', 'Käytössä oleva työpöytä on kehystetty punaisella. Katkoviiva kertoo, että se on muuttunut ja sen voi tallentaa.'],
    ['Haku', 'Latinalaisin kirjaimin kirjoitettu sana löytää myös kreikan ja heprean. Osumasta pääsee takaisin hakuun.'],
    ['Alkukielen sana', 'Sanaa napauttamalla näet sen kaikki esiintymät ja juuri tämän muodon.'],
    ['Viittaukset tekstin vieressä', 'Asetuksista ne voi näyttää jakeen jälkeen tai marginaalissa.'],
  ],
  en: [
    ['Quicker and steadier', 'A workspace opens at once, also the first time, and the text no longer trembles.'],
    ['Arranging windows', 'Tap the number on a card to set the size of its text. The wand arranges the windows, the arrow undoes. A window closed by mistake can be had back.'],
    ['Workspaces', 'The one in use has a red frame. A dashed frame means it has changed and can be saved.'],
    ['Search', 'A word typed in Latin letters also finds Greek and Hebrew. From a hit you can go back to the search.'],
    ['A word of the originals', 'Tap a word to see all its occurrences, or just this form.'],
    ['References beside the text', 'In the settings they can be shown after the verse or in the margin.'],
  ],
  sv: [
    ['Snabbare och stadigare', 'Ett skrivbord öppnas genast, också första gången, och texten darrar inte längre.'],
    ['Ordna fönstren', 'Tryck på kortets siffra för att ställa in textens storlek. Trollstaven ordnar fönstren, pilen ångrar. Ett fönster som stängts av misstag kan fås tillbaka.'],
    ['Skrivbord', 'Det som används har röd ram. Streckad ram betyder att det har ändrats och kan sparas.'],
    ['Sökning', 'Ett ord skrivet med latinska bokstäver hittar också grekiska och hebreiska. Från en träff kan du gå tillbaka till sökningen.'],
    ['Ett ord på grundspråket', 'Tryck på ett ord för att se alla förekomster, eller just denna form.'],
    ['Hänvisningar vid texten', 'I inställningarna kan de visas efter versen eller i marginalen.'],
  ],
};
// three cards for a new reader, each skippable; later from the (i) page
const INTRO = {
  fi: [['Hae raamatunkohta', 'Napauta yläpalkin kenttää ja kirjoita esimerkiksi lk 1 25 tai gen 12. Sieltä löytyvät myös kirjat.'], ['Vaihda käännöstä', 'Napauta käännöksen nimeä oikeassa yläkulmassa. Voit valita useita rinnakkain.'], ['Merkitse ja kopioi', 'Paina jaetta pitkään. Sitten voit kopioida, jakaa tai merkitä sen.']],
  en: [['Type a passage', 'Tap the field at the top and type for example lk 1 25 or gen 12. The books are there too.'], ['Change translation', 'Tap the name of the translation at the top right. You can choose several side by side.'], ['Mark and copy', 'Press a verse long. Then you can copy, share or mark it.']],
  sv: [['Skriv ett ställe', 'Tryck på fältet överst och skriv till exempel lk 1 25 eller gen 12. Där finns böckerna också.'], ['Byt översättning', 'Tryck på översättningens namn uppe till höger. Du kan välja flera sida vid sida.'], ['Markera och kopiera', 'Tryck länge på en vers. Sedan kan du kopiera, dela eller markera den.']],
};
function intro(k = 0) {
  const l = INTRO[S.lang], last = k === l.length - 1;
  sheet(`<div class="how1 intro"><b>${esc(l[k][0])}</b><span>${esc(l[k][1])}</span></div><div class="ends3"><button class="lnk" data-skip ${last ? 'hidden' : ''}>${{ fi: 'Ohita', en: 'Skip', sv: 'Hoppa över' }[S.lang]}</button><span class="mut">${k + 1}/${l.length}</span><button class="lnk" data-next>${(last ? { fi: 'Aloita', en: 'Begin', sv: 'Börja' } : { fi: 'Seuraava', en: 'Next', sv: 'Nästa' })[S.lang]}</button></div>`);
  $('#sb').onclick = e => { if (e.target.closest('[data-skip]') || last && e.target.closest('[data-next]')) closeSheet(); else if (e.target.closest('[data-next]')) intro(k + 1); };
}
/** After an update what is new; on a new phone the introduction */
function welcome(v) { if (USED) news(v); else if (!S.intro) { S.intro = true; S.news = v; save(); intro(); } }
function news(v) {
  if (S.news === v) return; S.news = v; save(); if (!USED || NEWS.v !== v) return;
  sheet(NEWS[S.lang].map(([a, b]) => `<div class="how1"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join(''), `<div class="newh"><div class="lem">${{ fi: 'Mitä uutta?', en: 'What is new?', sv: 'Vad är nytt?' }[S.lang]}</div><button class="lnk">OK</button></div>`);
  $('#sh').onclick = e => { if (e.target.closest('button')) closeSheet(); };
}
if (typeof module !== 'undefined') module.exports = { NEWS, INTRO };

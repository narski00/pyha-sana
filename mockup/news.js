'use strict';
// What is new: shown once, at the first start after an update. Written anew for each version given out (v is versionName in app/android/app/build.gradle; test_names.js compares them), short, for every reader.
const NEWS = {
  v: '0.5',
  fi: [
    ['Lukusuunnitelma', 'Uusi suunnitelma on yksinkertaisempi: tarkemmat valinnat ovat Muokkaa-kohdassa. Psalmin voi lukea joka päivä, ja järjestykseen voi lisätä kirjoja.'],
    ['Pyhäpäivän tekstit', 'Seuraavan sunnuntain tai juhlan tekstit näkyvät kirjojen yläpuolella. Asetuksista ne saa pois.'],
    ['Työpöydät', 'Poista työpöytä vetämällä se roskakoriin. Muokkaustilan napit ovat nyt alhaalla.'],
    ['Palaute', 'Asetusten lopussa voi ilmoittaa viasta tai toiveesta.'],
  ],
  en: [
    ['Reading plan', 'A new plan is simpler: the finer choices are under Customise. A psalm can be read every day, and books can be added to the order.'],
    ['Holy day readings', 'The passages of the next Sunday or feast are shown above the books. They can be switched off in the settings.'],
    ['Workspaces', 'Delete a workspace by dragging it to the bin. The buttons of the edit page are now at the bottom.'],
    ['Tell us', 'At the end of the settings you can report a problem or a wish.'],
  ],
  sv: [
    ['Läsplanen', 'En ny plan är enklare: de finare valen finns under Anpassa. En psalm kan läsas varje dag, och böcker kan läggas till i ordningen.'],
    ['Helgdagens texter', 'Nästa söndags eller högtids texter visas ovanför böckerna. De kan stängas av i inställningarna.'],
    ['Skrivbord', 'Ta bort ett skrivbord genom att dra det till papperskorgen. Redigeringslägets knappar finns nu nere.'],
    ['Berätta för oss', 'Längst ned i inställningarna kan du rapportera ett fel eller önskemål.'],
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

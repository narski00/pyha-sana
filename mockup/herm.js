/* Hermeneus inside this app, for those who have it: its own page in a sheet over the text, and a card for AnkiDroid with one tap. Both are off until chosen in the settings,
   and the settings show them only where Hermeneus or AnkiDroid is installed (APPS). On the phone the page is read from the installed Hermeneus's own package at /_herm/: nothing is copied here,
   and the reader stays where it is. The page is fetched when the first word box opens and then kept, so a word opens at once. */
Object.assign(STR.fi, { hDict: 'Sanakirjat', hOcc: 'Hermeneus', card: 'Kortti', carded: 'Kortti tehty', cardOk: 'Kortti lisätty', cardGone: 'Kortti poistettu', cardNo: 'Kortti ei mennyt AnkiDroidiin', cardPerm: 'Salli korttien lisääminen AnkiDroidiin: puhelimen asetukset › Sovellukset › Raamattu › Luvat', cardSync: 'Synkronoi ensin AnkiDroid: korttipohja ”Reading mining” puuttuu siitä', cardGo: 'Korttia ei enää ole AnkiDroidissa', aDeck: { grc: 'Kreikka', hbo: 'Heprea', la: 'Latina' }, cardDel: 'Poista kortti', word1: 'Sanan kohdalla', sAnki: 'Anki-kortti', sHerm: 'Hermeneus', hNo: 'Hermeneus ei avautunut', hField: 'Sana tai haku', full: 'Koko artikkeli', gloss: 'Merkitys' });
Object.assign(STR.en, { hDict: 'Dictionaries', hOcc: 'Hermeneus', card: 'Card', carded: 'Card made', cardOk: 'Card added', cardGone: 'Card removed', cardNo: 'The card did not reach AnkiDroid', cardPerm: 'Allow adding cards to AnkiDroid: the phone’s settings › Apps › Raamattu › Permissions', cardSync: 'Sync AnkiDroid first: it lacks the note type “Reading mining”', cardGo: 'The card is no longer in AnkiDroid', aDeck: { grc: 'Greek', hbo: 'Hebrew', la: 'Latin' }, cardDel: 'Remove the card', word1: 'At a word', sAnki: 'Anki card', sHerm: 'Hermeneus', hNo: 'Hermeneus did not open', hField: 'Word or search', full: 'Full entry', gloss: 'Meaning' });
Object.assign(STR.sv, { hDict: 'Ordböcker', hOcc: 'Hermeneus', card: 'Kort', carded: 'Kortet gjort', cardOk: 'Kortet tillagt', cardGone: 'Kortet borttaget', cardNo: 'Kortet nådde inte AnkiDroid', cardPerm: 'Tillåt att kort läggs till i AnkiDroid: telefonens inställningar › Appar › Raamattu › Behörigheter', cardSync: 'Synkronisera AnkiDroid först: korttypen ”Reading mining” saknas', cardGo: 'Kortet finns inte längre i AnkiDroid', aDeck: { grc: 'Grekiska', hbo: 'Hebreiska', la: 'Latin' }, cardDel: 'Ta bort kortet', word1: 'Vid ett ord', sAnki: 'Anki-kort', sHerm: 'Hermeneus', hNo: 'Hermeneus öppnades inte', hField: 'Ord eller sökning', full: 'Hela artikeln', gloss: 'Betydelse' });
const APPS = window.SRC ? SRC.apps ?? {} : { herm: true, anki: { add: async () => String(Date.now()), update: async () => {}, remove: async () => {} } };      // in the mock-up both "are installed"
const useHerm = () => !!(S.herm && APPS.herm), useAnki = () => !!(S.anki && APPS.anki);

// ---------- cards ----------
let MADE = {}; try { MADE = JSON.parse(localStorage.getItem('br-cards') || '{}'); } catch { }      // word at its place -> [the note's id in Anki, the card]; the last 300
const keepMade = () => { MADE = Object.fromEntries(Object.entries(MADE).slice(-300)); try { localStorage.setItem('br-cards', JSON.stringify(MADE)); } catch { } };
// the word tapped, with its neighbours in the window (a sentence may go on over verses) and its place
function placed(at) {
  const all = [...P.find(p => p.el.contains(at.e)).el.querySelectorAll('.ws')], n = all.indexOf(at.e), near = all.slice(Math.max(0, n - 8), n + 9), ws = near.flatMap(e => e.words);
  return { ws, i: ws.indexOf(at.w), ...spot(at.e, [at.e.words.indexOf(at.w), at.w[1]]) };
}
function spot(e, word) {
  const V = e.closest('[data-v]'), v = +V.dataset.v, s = e.closest('section').dataset, lab = V.querySelector('.n'), no = lab?.dataset.l ?? v;      // as printed in this text
  return { ref: s.b === 'AddPs' ? `${bname(s.b, 1)}:${no.replace(/^1:/, '')}` : `${bname(s.b, 1)} ${/:/.test(no) ? no : s.c + ':' + no}`, id: [s.b, s.c, v, ...word].join('.') };
}
// the same for a word of a Latin Bible, whose text is not in words: w is the element round the word
function placedLatin(w) {
  const unit = w.closest('.v') ?? w.closest('.t.la'), all = [...P.find(p => p.el.contains(w)).el.querySelectorAll(unit.matches('.v') ? '.t.la .v' : '.t.la')], n = all.indexOf(unit);
  const read = x => { x.querySelectorAll('.n, .l, .rn').forEach(y => y.remove()); return Card.words(x.textContent + ' '); }, r = document.createRange(); r.setStart(unit, 0); r.setEndBefore(w);
  const here = document.createElement('i'); here.append(r.cloneContents()); const at = read(here).length, before = all.slice(Math.max(0, n - 8), n).flatMap(x => read(x.cloneNode(true)));
  return { ws: [...before, ...all.slice(n, n + 9).flatMap(x => read(x.cloneNode(true)))], i: before.length + at, ...spot(w, ['la', at]) };
}
const cardFail = e => { console.error(e); toast(T({ PERMISSION: 'cardPerm', SYNC: 'cardSync', GONE: 'cardGo' }[e?.code] ?? 'cardNo')); };
async function makeCard(P, word, lang) {
  const c = Card.make(word, P.ws, P.i, lang, P.ref); c.ownDeck = 'Raamattu::' + T('aDeck')[lang];      // for those without Hermeneus's note type
  try { const id = await APPS.anki.add(c); if (c.fields.Definition.length > 4000) c.fields.Definition = ''; MADE[P.id] = [id, c];      // a long entry is in Anki; 300 of them would not fit here
     keepMade(); toast(`${T('cardOk')}: ${Card.headword(word.lemma)}`); return true; } catch (e) { cardFail(e); return false; }
}
// a card already made: as Anki shows it, the meaning can be corrected, or the card removed
function showCard(id) {
  const [note, c] = MADE[id], F = c.fields, at = `lang="${c.lang}"${c.lang === 'hbo' ? ' dir="rtl"' : ''}`;
  sheet(`<div class="cardf" ${at}>${F.Sentence}</div><hr><label class="lab" for="cg">${T('gloss')}</label><input id="cg" class="cg" autocomplete="off">${F.Definition && `<details class="cd"><summary class="lnk">${T('full')}</summary><div class="ent">${F.Definition}</div></details>`}<button class="lnk" data-del>${T('cardDel')}</button>`,
    `<span class="lem" ${at}>${F.Lemma}</span> <span class="mut">${F.Source}</span>`);
  const g = $('#cg'), d = document.createElement('textarea'); d.innerHTML = F.Gloss; g.value = d.value;
  g.onchange = async () => { const Gloss = esc(g.value.trim()); try { await APPS.anki.update(note, { Gloss }); F.Gloss = Gloss; keepMade(); } catch (e) { cardFail(e); if (e?.code === 'GONE') { delete MADE[id]; keepMade(); closeSheet(); } } };
  $('#sb').onclick = async e => { if (!e.target.closest('[data-del]')) return; try { await APPS.anki.remove(note); delete MADE[id]; keepMade(); closeSheet(); toast(T('cardGone')); } catch (e) { cardFail(e); } };
}

// ---------- Hermeneus's page ----------
const HM = { tab: 'dict', came: null, job: 0 };
const HCSS = `header,#wod,#start,.modes,#nearby,#bhelp,[data-tool=conc]{display:none!important}body{padding-bottom:0!important}body::before{display:none!important}main,#bib{padding-top:4px!important;margin-top:0!important}.head h1{color:var(--ink)!important}`;
function hermPage() {
  return HM.page ??= new Promise((ok, no) => {
    const f = $('#hf'); f.onload = () => { const w = f.contentWindow, d = w.document; if (!w.HermTest) return no(new Error('no page')); const s = d.createElement('style'); s.textContent = HCSS; d.head.append(s); w.HermTest.share = sendFile;      // its table of occurrences goes out through this app

      // a hit in a text this app reads itself opens here; the others (the Septuagint, downloaded works) in Hermeneus's own reader, in the same sheet
      d.addEventListener('click', e => { const b = e.target.closest?.('[data-co]'); if (!b) return; const [id, i] = b.dataset.co.split(':'), own = OURS_IN[id]; if (!own) return; e.preventDefault(); e.stopPropagation(); hermHit(w, id, +i); }, true);
      // a card made in its reader (a word of the Septuagint, an expression) goes to AnkiDroid at once too, not to its own list, which does not show here
      d.addEventListener('click', e => { const x = w.HermTest.draft; if (!useAnki() || !x || !e.target.closest?.('#dkeep')) return; e.preventDefault(); e.stopPropagation(); hermCard(x, d); }, true);
      ok(w); };
    f.onerror = no; hermChoice().finally(() => { f.src = '/_herm/index.html'; });
  }).catch(e => { HM.page = null; throw e; });
}
async function hermCard(x, d) {
  const val = (q, old) => d.querySelector(q)?.value.trim() ?? old ?? '', c = Card.make({ lemma: '', form: '' }, Card.words('x'), 0, x.l, val('#dsrc', x.source)); c.ownDeck = 'Raamattu::' + T('aDeck')[x.l]; if (x.phrase) c.tags.push('expression');
  Object.assign(c.fields, { Lemma: esc((x.phrase && val('#dlem')) || x.lemma || x.form), Gloss: esc(val('#dgloss', x.gloss)), Sentence: x.sentence ?? '', Definition: x.definition ?? '' });
  try { await APPS.anki.add(c); d.querySelector('#dcancel')?.click(); toast(T('cardOk')); } catch (e) { cardFail(e); }
}
const NT_IN = { thgnt: 1 }, OURS_IN = { ...NT_IN, wlc: 1 };
// a verse by the number printed in the edition (Hebrew Ps 51:6, Joel 3:1) -> [book, chapter, verse] as this app counts them (51:4, 2:28)
async function printed(t, b, c, v) {
  for (const k of [c, c - 1, c + 1]) { const x = k > 0 && (await verses(t, b, k).catch(() => null))?.find(x => x[1] === `${c}:${v}` || k === c && x[1] === String(v)); if (x) return [b, k, x[0]]; }
  return [b, c, v];
}
async function hermHit(w, id, i) { const [b, c, v] = (await w.HermTest.readDoc('b:' + id)).v[i][0].split('.'); if (!BOOK[b]) return; hermClose(); await go(...await printed(NT_IN[id] ? 'SBL' : 'WLC', b, +c, +v)); HM.came = [S.b, S.c].join(); }
function hermLook(w) {      // our colours and light or dark
  const r = w.document.documentElement, c = getComputedStyle(document.documentElement), dark = matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = S.theme === 'auto' ? (dark ? 'dark' : 'light') : S.theme;
  for (const [a, b] of [['--bg', '--card'], ['--ink', '--ink'], ['--mut', '--mut'], ['--rule', '--rule'], ['--red', '--acc'], ['--chip', '--tint'], ['--paper', '--card'], ['--band', '--card']]) r.style.setProperty(a, c.getPropertyValue(b));
}
// The works downloaded in Hermeneus are searched here too: its page reads its own files, there is no second copy (HermeneusClient.java). Which texts are searched is chosen here
// apart from Hermeneus, under "Search in"; the first time it is the same choice as there.
async function hermChoice() {
  if (['off', 'on', 'au'].some(k => localStorage.getItem('herm-src-' + k))) return;
  const r = await fetch('/_herm/_lib/sel').catch(() => null), s = r?.ok ? await r.json().catch(() => ({})) : {}; for (const k of ['off', 'on', 'au']) if (typeof s[k] === 'string' && s[k] !== '[]') localStorage.setItem('herm-src-' + k, s[k]);
}
// what: a headword or a search; form: the word as it stands in the text, tried when the headword is not known
// The place of the word tapped, as Hermeneus knows it: [text, Gen.4.25 (as numbered in the edition), the word, which one of those written alike in the verse]
function hermPlace(at, w) {
  const V = at.e?.closest?.('[data-v]'), s = at.e?.closest?.('section')?.dataset; if (!V || !s || !BOOK[s.b]) return null;
  const heb = /^H/.test(w[1]), id = heb ? 'wlc' : BOOK[s.b].i >= NT && BOOK[s.b].i < AP ? 'thgnt' : ''; if (!id) return null;
  const no = String(V.querySelector('.n')?.dataset.l ?? V.dataset.v), bare = x => fold(x, heb ? 'hbo' : 'grc'), ws = [...V.querySelectorAll('.ws')].flatMap(e => e.words).filter(x => bare(x[0]) === bare(w[0]));
  return [id, `${s.b}.${/:/.test(no) ? no.replace(':', '.') : s.c + '.' + no}`, w[0], Math.max(0, ws.indexOf(w))];
}
// Occurrences: what Hermeneus is asked for. Its own tag at that place, so that the word tapped is always among the hits (לִי is לְ there, קָרָא "to call" is not קָרָא "to meet"); an older Hermeneus gets the dictionary word
const hermAsk = async (w, what, at) => (at && w.HermTest.tagAt && await w.HermTest.tagAt(...at).catch(() => null)) || what;
async function hermOpen(tab, what, form, nt, at) {
  const job = ++HM.job; closePop(); Object.assign(HM, { tab, what, form, nt, at }); $('#hq').value = what; for (const b of $('#hseg').children) { b.setAttribute('aria-pressed', b.dataset.h === tab); b.textContent = T(b.dataset.h === 'dict' ? 'hDict' : 'hOcc'); } $('#herm').hidden = $('#scrim').hidden = false; $('#hf').style.visibility = 'hidden';
  try {
    const w = await hermPage(), d = w.document, q = x => d.querySelector(x); if (job !== HM.job) return; hermLook(w);
    if (tab === 'dict') { for (const x of [what, form].filter(Boolean)) { await w.HermTest.lookup(x); if (q('#ents .head')) break; } w.scrollTo(0, 0); }
    else {
      if (w.HermTest.mode !== 'bible') q('#mb').click(); q('#bhits').innerHTML = q('#bbar').innerHTML = ''; const ask = await hermAsk(w, what, at); if (job !== HM.job) return; q('#q').value = ask; $('#hf').style.visibility = ''; q('#f').requestSubmit();
      for (let i = 0; i < 400 && job === HM.job && !q('#bhits').firstChild; i++) await new Promise(r => setTimeout(r, 25));      // who reads the New Testament sees its places first
      if (job === HM.job && nt) for (const k in OURS_IN) { const b = q(`#bbar [data-cg="${k}"][aria-pressed=false]`); if (b) { b.click(); break; } }
      w.scrollTo(0, 0);
    }
  } catch (e) { console.error(e); if (job === HM.job) { hermClose(); toast(T('hNo')); } return; }
  if (job === HM.job) $('#hf').style.visibility = '';
}
function hermClose() { HM.job++; $('#herm').hidden = $('#scrim').hidden = true; $('#herm').classList.remove('tall'); $('#hq').blur(); }
// the phone's Back: from an occurrence to the list it came from; in the sheet first back through Hermeneus's own pages, then closes it
function hermBack() { if ($('#herm').hidden) { const came = HM.came === [S.b, S.c].join() && $('#sheet').hidden && $('#pop').hidden && !find.open; HM.came = null; if (came) $('#herm').hidden = $('#scrim').hidden = false; return came; } const b = $('#hf').contentDocument?.querySelector('#bk'); if (b && !b.hidden && b.getClientRects().length) b.click(); else hermClose(); return true; }
$('#hseg').onclick = e => { const b = e.target.closest('[data-h]'); if (b && b.dataset.h !== HM.tab) { const x = $('#hq').value.trim() || HM.what; hermOpen(b.dataset.h, x, HM.form, HM.nt, x === HM.what ? HM.at : null); } };
$('#hform').onsubmit = e => { e.preventDefault(); const x = $('#hq').value.trim(); $('#hq').blur(); if (x) hermOpen(/\s|["*/]/.test(x) ? 'occ' : HM.tab, x, null, HM.nt); };
$('#hx').onclick = hermClose;
$('#scrim').addEventListener('click', () => { if (!$('#herm').hidden && !HOLD.done) hermClose(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#herm').hidden) hermClose(); });
{ let y0 = null; const g = $('#hgrab'), s = $('#herm');      // down: closes; up: the whole height
  g.addEventListener('pointerdown', e => { y0 = e.clientY; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointermove', e => { if (y0 !== null) s.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
  g.addEventListener('pointerup', e => { const d = e.clientY - y0; y0 = null; s.style.transform = ''; if (d < -30) s.classList.add('tall'); else if (d > 70) { if (s.classList.contains('tall') && d < 260) s.classList.remove('tall'); else hermClose(); } }); g.addEventListener('pointercancel', () => { y0 = null; s.style.transform = ''; }); }

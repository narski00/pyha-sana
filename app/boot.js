// Runs before the reading screen (mockup/app.js): finds the modules already on the phone and gives the screen their texts as window.SRC.
import { parseConf, decodeText, NUMBERING_V } from './reader/index.js';
import { OWN, head as ownHead, ownBook } from './own.js';
import { NAMES, CREDITS, langName, KIND, RECOMMENDED, abbreviations, targumOf } from './names.js';

const HOST = 'https://www.crosswire.org/ftpmirror/pub/sword/', OURS = 'https://github.com/narski00/bible-commentaries/releases/download/files/', // the commentaries CrossWire does not have
   cap = window.Capacitor;
const LOG = []; // measurements, shown in the settings
const timed = async (what, f) => { const t = performance.now(), r = await f(), ms = Math.round(performance.now() - t); if (ms > 150 || !/: \w+$/.test(what)) LOG.push([what, ms]); if (LOG.length > 60) LOG.shift(); return r; };

// ---------- the phone (ModulesPlugin.java); tests in a browser put their own object in window.NATIVE ----------
const call = (m, o = {}) => cap.nativePromise('Modules', m, o);
const phone = window.NATIVE ?? {
  list: async () => (await call('list')).names,
  download: (path, name) => call('download', { url: /^https:/.test(path) ? path : HOST + path, name }),
  update: url => call('update', { url }),
  remove: name => call('remove', { name }),
  read: async name => { const r = await fetch(cap.convertFileSrc((await call('path', { name })).path)); if (!r.ok) throw new Error(name + ': ' + r.status); return new Uint8Array(await r.arrayBuffer()); },
  // Hermeneus's page is at /_herm/ when it is installed (HermeneusClient.java); cards go to AnkiDroid (CardsPlugin.java)
  apps: async () => { const cards = (m, o = {}) => cap.nativePromise('Cards', m, o), { herm, anki } = await cards('apps'); return { herm, anki: anki && { add: async c => (await cards('add', c)).id, update: (id, fields) => cards('update', { id, fields }), remove: id => cards('remove', { id }) } }; },
  copy: text => call('copy', { text }), share: text => call('share', { text }), shareFile: (name, text) => call('shareFile', { name, text }),
  on: (event, f) => cap.nativeCallback('Modules', 'addListener', { eventName: event }, f),
};

// ---------- one module ----------
const MODS = new Map(); // key -> { name, conf, open: Promise, books, cache }
const plainLang = l => ({ no: 'nb', nn: 'nb' }[l] ?? l ?? 'en').split('-')[0];                      // as the library names it: modern Greek is not ancient
const ANCIENT = ['grc', 'hbo', 'la', 'syr', 'cop', 'got', 'gez', 'cu'], BUNDLED = new Set(['SBLGNT', 'WLC']), GONE_ = new Set(['SBLGNTApp']);
const NEVER = /\bTSK\b|cross.?ref|variant|apparatus/i; // lists of cross-references or readings get no box by themselves
const lang = l => ({ no: 'nb', nn: 'nb', he: 'hbo', el: 'grc' }[l] ?? l ?? 'en').split('-')[0];
const full = c => NAMES[c.name]?.[1] ?? c.get('Description') ?? c.name;

// Modules are unpacked and read in worker.js, away from the screen, so that scrolling never waits for them.
function worker() {
  const w = new Worker('worker.js', { type: 'module' }), waiting = new Map(); let id = 0;
  w.onmessage = ({ data: d }) => { const [ok, no] = waiting.get(d.id); waiting.delete(d.id); d.error ? no(new Error(d.error)) : ok(d.result); };
  w.onerror = e => { for (const [, no] of waiting.values()) no(new Error(e.message)); waiting.clear(); };
  const ask = (op, ...args) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); w.postMessage({ id, op, args }); });
  return { ask, end: () => w.terminate() };
}
const reader = worker(), numKey = c => 'num:' + c.name + ':' + c.get('Version');
const open = conf => timed(conf.name + ': avaus', async () => reader.ask('open', conf.name, await phone.read(conf.name), JSON.parse(localStorage.getItem(numKey(conf)) || '{}'), booksKept(conf) && [...booksKept(conf)]));

// Which books each Bible has, and by which release of ours its numbering was worked out
const booksKey = c => 'books:' + c.name + ':' + c.get('Version'), booksKept = c => { const x = JSON.parse(localStorage.getItem(booksKey(c)) || 'null'); return x?.v === NUMBERING_V ? new Set(x.books) : null; };
const keepBible = (c, { choices, books }) => { localStorage.setItem(numKey(c), JSON.stringify(choices)); localStorage.setItem(booksKey(c), JSON.stringify({ v: NUMBERING_V, books })); };
/** Bibles downloaded under an older numbering are looked at once more, in the background; until then they read as before */
async function findNumbers() {
  let some = false;
  for (const [key, m] of [...MODS]) if (m.bible && !booksKept(m.conf)) { const w = worker(); try { keepBible(m.conf, await timed(m.name + ': jaenumerointi', async () => w.ask('prepare', await phone.read(m.name), true))); if (MODS.get(key) !== m) continue; m.opening = null; await m.open; m.cache.clear(); m.books = booksKept(m.conf); some = true; } catch (e) { LOG.push(['VIRHE ' + m.name + ': ' + (e.message ?? e), 0]); } finally { w.end(); } }
  if (some && (BOOK[UI.S.b].i >= AP || UI.S.b === "Dan")) UI.draw(UI.S.v);
}

// On which verses each commentary has something (worked out once, when it is downloaded): it is offered only there.
const coverKey = c => 'cover3:' + c.name + ':' + c.get('Version'), oldKeys = c => [2, 1].map(n => coverKey(c).replace('cover3:', `cover${n}:`));
// what was worked out by the version before says on which verses, not yet who gets a box: used until the new is ready
const cover = c => JSON.parse([coverKey(c), ...oldKeys(c)].map(k => localStorage.getItem(k)).find(x => x !== null) ?? 'null');
async function findCovers() {
  for (const m of [...MODS.values()]) if (!m.bible && !m.dict && localStorage.getItem(coverKey(m.conf)) === null) { const w = worker(); try { m.cover = await timed(m.name + ': jakeet, joilla on selitys', async () => w.ask('cover', await phone.read(m.name))); localStorage.setItem(coverKey(m.conf), JSON.stringify(m.cover)); oldKeys(m.conf).forEach(k => localStorage.removeItem(k)); } catch (e) { LOG.push(['VIRHE ' + m.name + ': ' + (e.message ?? e), 0]); } finally { w.end(); } }
}

// What a search needs of each text is worked out once, in the background, and kept in the phone's own database (search.js, buildIndex), so that the first search is as quick as the next.
const shelf = mode => (shelf.db ??= new Promise((ok, no) => { const r = indexedDB.open('search', 1); r.onupgradeneeded = () => r.result.createObjectStore('texts'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })).then(db => db.transaction('texts', mode).objectStore('texts'));
const done = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), INDEXING = new Map();
const indexVersion = t => [INDEX_V, MODS.get(t)?.conf.get('Version') ?? SRC.version].join('|');
const kept = async t => { try { const x = await done((await shelf('readonly')).get(t)); return x?.v === indexVersion(t) ? x.X : null; } catch (e) { LOG.push(['VIRHE haku: ' + (e?.message ?? e), 0]); return null; } };
function makeIndex(t) {
  if (!INDEXING.has(t)) INDEXING.set(t, (async () => {
    const m = MODS.get(t), w = worker(), v = indexVersion(t);
    try {
      const X = await timed((m?.name ?? t) + ': hakemisto', async () => w.ask('index', m ? await phone.read(m.name) : null, m && JSON.parse(localStorage.getItem(numKey(m.conf)) || '{}'), t, UI.TEXTS[t].l, BOOKS.map(b => b.id).filter(b => has(t, b))));
      if (X && UI.TEXTS[t]) await done((await shelf('readwrite')).put({ v, X }, t)).catch(e => LOG.push(['VIRHE haku: ' + (e?.message ?? e), 0])); return X;
    } finally { w.end(); INDEXING.delete(t); }
  })());
  return INDEXING.get(t);
}
async function findIndexes() {
  try { for (const k of await done((await shelf('readonly')).getAllKeys())) if (!UI.TEXTS[k]) forget(k); } catch { /* no database: the index is worked out at the first search */ return; }
  for (const t of new Set([...UI.S.texts, ...Object.keys(UI.TEXTS)])) if (UI.TEXTS[t] && !await kept(t)) await makeIndex(t).catch(e => LOG.push(['VIRHE ' + t + ': ' + (e.message ?? e), 0]));
}
const forget = t => { delete INDEX[t]; shelf('readwrite').then(s => s.delete(t)).catch(() => {}); };

// ---------- what the screen asks for ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let UI = null; // the screen's own tables, given by setup()
const add = (key, conf) => {
  const bible = /text/i.test(conf.get('ModDrv')), dict = conf.get('Dictionary') ?? '', l = lang(conf.get('Lang')), n = NAMES[conf.name]?.[0] ?? conf.get('Abbreviation') ?? conf.name, d = full(conf);
  MODS.set(key, { name: conf.name, conf, bible, dict, cover: bible || dict ? null : cover(conf), books: bible ? booksKept(conf) : null, cache: new Map(), get open() { return this.opening ??= open(conf).catch(e => { this.opening = null; throw e; }); } });
  if (dict) return;
  if (bible) UI.TEXTS[key] = { s: n.length > 16 ? conf.name : n, n: d, l, ln: ['fi', 'en', 'sv'].map(u => langName(plainLang(conf.get('Lang')), u)), mod: true }; else UI.COMMS[key] = n.length > 24 ? conf.name : n;
};
const decode = s => String(s).replace(/\\par\b/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const drop = key => { MODS.delete(key); delete UI.TEXTS[key]; delete UI.COMMS[key]; };
const known = () => { try { return JSON.parse(localStorage.getItem('modules') || '{}'); } catch { return {}; } };
const fail = e => { console.error(e); UI.toast(UI.T('dlfail')); LOG.push(['VIRHE ' + (e.message ?? e), 0]); };

// The THGNT of the reader's own, in Hermeneus (own.js): there or not is looked up after the start, what was found last time holds until then
let notesOfOwn = null; const ownNotes = () => notesOfOwn ??= fetch('data/THGapp.json').then(r => r.ok ? r.json() : null).catch(() => notesOfOwn = null);      // its apparatus (tools/thgnt_apparatus.py): only read when the text is there
let tagsOfOwn = null; const ownTags = () => tagsOfOwn ??= fetch('data/THGtags.json').then(r => r.ok ? r.json() : null).catch(() => tagsOfOwn = null);      // the parsing of its own readings (tools/thgnt_tags.mjs)
const OWNED = new Map(), addOwn = () => { UI.TEXTS[OWN] = { s: 'THGNT', n: 'Tyndale House Greek New Testament', l: 'grc', ln: ['fi', 'en', 'sv'].map(u => langName('grc', u)) }; };
async function findOwn() {
  if (!SRC.apps.herm) { if (!UI.TEXTS[OWN]) return; } let h; try { h = SRC.apps.herm ? await ownHead() : null; } catch (e) { LOG.push(['VIRHE ' + (e.message ?? e), 0]); return; }
  if (!!h === !!UI.TEXTS[OWN]) return; if (h) { localStorage.setItem('own', 1); addOwn(); return; }
  localStorage.removeItem('own'); delete UI.TEXTS[OWN]; OWNED.clear(); forget(OWN); const open = UI.S.groups.some(g => textsOf(g).includes(OWN)); UI.prune(); if (open) UI.draw(UI.S.v);
}

const PACKED = new Map();      // the books of the bundled texts already read: each chapter drawn asks for its book anew
const latinDict = () => [...MODS.values()].find(m => m.dict === 'la'), lsjDict = () => [...MODS.values()].find(m => m.dict === 'grc');
const SRC = {
  LOG,
  setup(ui) {
    UI = ui; for (const k of ['KJV', 'NO30', 'SV17', 'LUT']) delete UI.TEXTS[k]; for (const k in UI.COMMS) delete UI.COMMS[k];
    Object.assign(UI.STR.fi, { upd: 'Päivitä', only: 'Tätä kohtaa ei ole tässä käännöksessä', noc: 'Valitsemasi kohta puuttuu selityksestä.', del: 'Poista', bund: 'Mukana sovelluksessa', sblA: 'SBLGNT apparaatteineen', aiN: 'Lyhyet kuvaukset on kirjoittanut tekoäly.', dling: 'Ladataan…', dlfail: 'Ei onnistunut. Onko verkkoyhteys päällä?', comm: 'Selitysteos', dled: 'ladattu', diag: 'Testin mittaukset', cred: 'Tekstit ja lisenssit', find: 'Etsi nimellä tai kielellä', coms: 'Selitysteokset', old: 'Alkukielet ja muut vanhat kielet', rec: 'Suositeltu!', church: 'Luterilaiset ja vanha kirkko', evang: 'Reformoidut ja evankelikaaliset', jew: 'Juutalaiset', rest: 'Muut' });
    Object.assign(UI.STR.en, { upd: 'Update', only: 'This version does not have this passage', noc: 'The passage you chose is not in this commentary.', del: 'Remove', bund: 'Comes with the app', sblA: 'SBLGNT with apparatus', aiN: 'The short descriptions are written by AI.', dling: 'Downloading…', dlfail: 'That did not work. Is the network on?', comm: 'Commentary', dled: 'downloaded', diag: 'Test measurements', cred: 'Texts and licences', find: 'Find by name or language', coms: 'Commentaries', old: 'Original and other ancient languages', rec: 'Recommended', church: 'Lutheran and early church', evang: 'Reformed and evangelical', jew: 'Jewish', rest: 'Other' });
    Object.assign(UI.STR.sv, { upd: 'Uppdatera', only: 'Denna översättning har inte detta ställe', noc: 'Stället du valde saknas i den här kommentaren.', del: 'Ta bort', bund: 'Följer med appen', sblA: 'SBLGNT med apparat', aiN: 'De korta beskrivningarna är skrivna av AI.', dling: 'Laddar ner…', dlfail: 'Det gick inte. Är nätet på?', comm: 'Kommentar', dled: 'nedladdad', diag: 'Testmätningar', cred: 'Texter och licenser', find: 'Sök på namn eller språk', coms: 'Kommentarer', old: 'Grundspråken och andra gamla språk', rec: 'Rekommenderas!', church: 'Lutherska och fornkyrkliga', evang: 'Reformerta och evangelikala', jew: 'Judiska', rest: 'Övriga' });
    const have = known(); for (const n of here) if (have[n] && !GONE_.has(n)) add('m:' + n, parseConf(have[n]));
    for (const n of GONE_) if (have[n] || here.includes(n)) phone.remove(n).then(() => { const h = known(); delete h[n]; localStorage.setItem('modules', JSON.stringify(h)); }).catch(e => console.error(e));
    if (localStorage.getItem('own')) addOwn();
    UI.prune();
  },
  /** The search index of a text: the one kept, else worked out now */
  index: async t => await kept(t) ?? makeIndex(t),
  has: (t, b) => { const m = MODS.get(t), rare = BOOK[b].i >= RARE; return m?.books ? m.books.has(b) : !rare; }, // until the module has been opened: perhaps
  async load(t, book) {
    const m = MODS.get(t);
    if (t === OWN) { if (!OWNED.has(book)) OWNED.set(book, ownBook(book, this.load('SBL', book), undefined, ownNotes(), ownTags()).catch(e => { OWNED.delete(book); LOG.push(['VIRHE ' + (e.message ?? e), 0]); return null; })); return OWNED.get(book); }
    if (!m) { if (!UI.TEXTS[t]) return null; const f = `data/${t}/${book}.json`; if (!PACKED.has(f)) PACKED.set(f, fetch(f).then(r => r.ok ? r.json() : null).catch(e => { PACKED.delete(f); throw e; })); return PACKED.get(f); }
    if (!m.cache.has(book)) m.cache.set(book, (async () => {
      const x = await m.open; m.books ??= new Set(x.books); return timed(`${m.name}: ${book}`, () => reader.ask('book', m.name, book, ['grc', 'hbo'].find(l => l === UI.TEXTS[t]?.l)));
    })().catch(e => { m.cache.delete(book); fail(e); return null; }));
    return m.cache.get(book);
  },
  /** Articles by name from the downloaded works by topic: [[key, number, title]]; none downloaded: nothing */
  async topics(typed) { const out = []; for (const [key, m] of MODS) if (m.conf.get('Articles')) try { await m.open; out.push(...(await reader.ask('topics', m.name, typed)).map(x => [key, ...x])); } catch (e) { fail(e); } return out; },
  async work(key, i, n, chunk) { const m = MODS.get(key); await m.open; return reader.ask('work', m.name, i, n, chunk); },
  async article(key, i) { const m = MODS.get(key); await m.open; return reader.ask('article', m.name, i); },
  /** Has the commentary anything on this verse? Until it has been worked out: perhaps */
  covers(key, b, c, v) { const x = MODS.get(key)?.cover; return !x || !!((x[b]?.[c - 1]?.charCodeAt((v - 1) / 6 | 0) || 48) - 48 >> (v - 1) % 6 & 1); },
  theme: (theme, bar) => cap?.nativePromise?.('Modules', 'theme', { theme, bar }).catch(() => { }), // the system's own bars
  /** The same for a whole chapter, for the window beside the text (reader/commentary.js); the last ones are kept */
  async chapter(key, b, c, only) {
    const m = MODS.get(key), k = [b, c, only].join('|'); if (!m) return null; m.chapters ??= new Map();
    if (!m.chapters.has(k)) {
      m.chapters.set(k, (async () => { await m.open; return timed(`${m.name}: ${b} ${c}`, () => reader.ask('chapter', m.name, b, c, only)); })().catch(e => { m.chapters.delete(k); fail(e); return null; }));
      if (m.chapters.size > 12) m.chapters.delete(m.chapters.keys().next().value);
    }
    return m.chapters.get(k);
  },
  async authors(key, b) { try { const m = MODS.get(key); await m.open; return await reader.ask('authors', m.name, b); } catch (e) { fail(e); return {}; } },
  /** Has the commentary anything on this book, and in which testaments? Until it has been worked out: perhaps */
  hasBook(key, b) { const x = MODS.get(key)?.cover; return !x || !!x[b]?.some(s => /[^0]/.test(s)); },
  testaments(key) { const x = MODS.get(key)?.cover; if (!x) return ['OT', 'NT']; const has = (from, to) => BOOKS.slice(from, to).some(b => this.hasBook(key, b.id)); return [...(has(0, NT) || has(AP) ? ['OT'] : []), ...(has(NT, AP) ? ['NT'] : [])]; },
  /** Does it get a box by itself (reader/commentary.js, measure), and how much of each testament it has */
  boxed(key) { const m = MODS.get(key); if (!m) return true; if (m.conf.get('Articles') || NEVER.test(`${m.name} ${m.conf.get('Description')}`)) return false; if (m.conf.get('Targum')) return true; return !m.cover || !!m.cover['#']?.box; },
  /** Is it a Jewish commentary? Labelled so among the others */
  jewish: key => MODS.get(key)?.conf.get('Group') === 'jewish',
  /** A targum has the Aramaic beside the English. Its names on a book; null for any other commentary */
  targum(key, b) { const c = MODS.get(key)?.conf, t = c?.get('Targum'); return t ? targumOf(t, b, UI.S.lang) : null; },
  pct: key => MODS.get(key)?.cover?.['#']?.pct ?? {},
  /** A commentary's whole name and language, for a lifted box and for a screen reader */
  about(key) { const m = MODS.get(key); return m ? `${full(m.conf)}, ${langName(plainLang(m.conf.get('Lang')), UI.S.lang)}` : UI.COMMS[key]; },
  /** What stands on a text's small box (names.js) */
  abbr(key) {
    const items = [...['KR38', 'SBL', OWN, 'WLC'].filter(k => UI.TEXTS[k] && !MODS.has(k)).map(k => ({ key: k, name: k })), ...[...MODS].filter(([, m]) => !m.dict).map(([k, m]) => ({ key: k, name: m.name, hint: m.conf.get('Abbreviation') }))];
    return abbreviations(items, UI.S.lang)[key] ?? UI.COMMS[key];
  },
  /** What the commentary has on a verse: a list of notes (worker.js); null when it cannot be read */
  async comment(key, b, c, v) {
    try { const m = MODS.get(key); await m.open; return await reader.ask('comment', m.name, b, c, v); } catch (e) { fail(e); return null; }
  },
  library,
  /** The Latin dictionary, when it has been downloaded: what a word may be (reader/latin.js), and an entry of Lewis & Short */
  hasLatin: () => !!latinDict(),
  hasLsj: () => !!lsjDict(), ...(phone.copy ? { copy: phone.copy, share: phone.share, shareFile: phone.shareFile } : {}),
  async lsj(key, head) { const m = lsjDict(); if (!m) return null; try { await m.open; return await reader.ask('lsj', m.name, key, head); } catch (e) { fail(e); return null; } },
  async latin(word, entry) { const m = latinDict(); if (!m) return null; try { await m.open; return await reader.ask(entry === undefined ? 'latin' : 'latinEntry', m.name, entry ?? word); } catch (e) { fail(e); return null; } },
  /** What the app is made of and on what terms, with the downloaded texts */
  credits() {
    const i = { fi: 0, en: 1, sv: 2 }[UI.S.lang], row = (n, t, u) => `<div class="lab">${esc(n)}</div><p>${esc(t)}${u ? `<br><span class="mut">${esc(u)}</span>` : ''}</p>`;
    const terms = c => [c.get('ShortCopyright') ?? c.get('Copyright'), c.get('DistributionLicense')].filter(Boolean).map(x => decode(x)).join('. ');
    return CREDITS.map(([n, t, u]) => row(n, t[i], u)).join('') + [...MODS.values()].map(m => row(full(m.conf), terms(m.conf), '')).join('');
  },
  async holy(url) { await phone.download(url, '_holy'); return new TextDecoder().decode(await phone.read('_holy')); },      // the church year calendar
  async release(url) { await phone.download(url, '_release'); return new TextDecoder().decode(await phone.read('_release')); },      // the newest public version
  update: url => phone.update(url),
  measurements() { return `<pre class="diag">${esc([navigator.userAgent.match(/Android [^;)]*|Chrome\/\d+/g)?.join(', ') ?? navigator.userAgent, 'ScrollTimeline: ' + (typeof ScrollTimeline === 'function'), ...LOG.map(([w, t]) => `${String(t).padStart(6)} ms  ${w}`).reverse()].join('\n'))}</pre>`; },
};

// ---------- library: CrossWire's own catalogue ----------
let CAT = null;
function untar(b) { const out = [], text = (a, n) => new TextDecoder().decode(b.subarray(a, a + n)).replace(/\0.*$/s, ''); for (let p = 0; p + 512 <= b.length && b[p];) { const size = parseInt(text(p + 124, 12), 8) || 0; if (/\.conf$/.test(text(p, 100))) out.push(b.slice(p + 512, p + 512 + size)); p += 512 + Math.ceil(size / 512) * 512; } return out; }
// The list is shown from the copy on the phone at once; a new one is fetched meanwhile, once for each start, and is used from the next opening of the library on
let FETCHED = null;
async function readList() {
  const packed = await phone.read('_catalogue'), raw = new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const list = [];
  for (const f of untar(raw)) try { const c = parseConf(f); if ((/^(z|raw)(text|com)4?$/i.test(c.get('ModDrv') ?? '') || c.get('Dictionary')) && c.get('CipherKey') === undefined && c.name !== 'FinPR' && !GONE_.has(c.name)) list.push({ c, raw: f }); } catch { /* not a module we can read */ }
  // without our own list (no such file, no network) CrossWire's is enough
  let ours = []; try { ours = JSON.parse(new TextDecoder().decode(await phone.read('_ours'))); } catch { /* not fetched yet */ }
  // a module of CrossWire's that we have mended (Biblia 1776) stands in place of theirs, as an update of it
  for (const x of ours) { const raw = new TextEncoder().encode(x.conf), c = parseConf(raw), i = list.findIndex(y => y.c.name === c.name); if (i >= 0) list.splice(i, 1); list.push({ c, raw, url: OURS + x.file, size: x.size }); }
  // eBible's Bibles (tools/ebible.mjs), downloaded from eBible itself. The list of them is ours, so it is renewed without a new version of the app
  let theirs = []; try { theirs = JSON.parse(new TextDecoder().decode(await phone.read('_ebible'))); } catch { /* not fetched yet */ }
  const names = new Set(list.map(y => y.c.name));
  for (const x of theirs) { const raw = new TextEncoder().encode(x.conf), c = parseConf(raw); if (!names.has(c.name)) list.push({ c, raw, url: x.file, size: x.size, eb: x }); }
  return { list, whole: ours.length > 0 };
}
const fetchList = () => FETCHED ??= (async () => {
  await timed('luettelon lataus', () => Promise.all([phone.download('raw/mods.d.tar.gz', '_catalogue'), phone.download(OURS + 'library.json', '_ours').catch(e => LOG.push(['oma luettelo: ' + (e.message ?? e), 0])), phone.download(OURS + 'ebible.json', '_ebible').catch(e => LOG.push(['eBiblen luettelo: ' + (e.message ?? e), 0]))]));
  const got = await readList(); if (got.whole) CAT = got.list; else FETCHED = null; return got.list;
})().catch(e => { FETCHED = null; throw e; });
async function catalogue() {
  if (CAT) return CAT;
  const had = await readList().catch(() => null); if (!had?.whole) return fetchList();
  CAT = had.list; fetchList().catch(e => LOG.push(['luettelo: ' + (e.message ?? e), 0])); return CAT;
}
async function library(wanted) {
  const { sheet, T, S, $, draw, closeSheet } = UI, back = `<button class="lnk" data-back>‹ ${T('back')}</button><input id="lf" type="text" placeholder="${T('find')}" autocomplete="off" spellcheck="false">`;
  sheet(`<p class="mut">${T('load')}</p>`, back); $('#sh').onclick = e => { if (e.target.closest('[data-back]')) $('#bTxt').onclick(); };
  const { ABOUT } = await import('./about.js').catch(e => { fail(e); return { ABOUT: {} }; }), say = k => ABOUT[k]?.[{ fi: 0, en: 1, sv: 2 }[UI.S.lang]];
  let list; try { list = (await catalogue()).filter(x => !BUNDLED.has(x.c.name) || MODS.has('m:' + x.c.name)); } catch (e) { fail(e); return $('#sb').innerHTML = `<p class="mut">${T('dlfail')}</p>`; }
  // the texts that come with the app: they can be opened, not removed
  for (const [k, l] of [['KR38', 'fi'], ['SBL', 'grc'], ['WLC', 'hbo']]) list.push({ own: k, l, c: Object.assign(new Map([['Description', ''], ['Lang', l], ['ModDrv', 'zText']]), { name: k }) });
  const name_ = x => x.own === 'SBL' ? T('sblA') : x.own ? UI.TEXTS[x.own].n : full(x.c), byName = (a, b) => !!b.own - !!a.own || name_(a).localeCompare(name_(b));
  // a language that only eBible has is folded under "other languages", under the name eBible gives it where the phone knows none
  const lname = (l, g) => { const n = langName(l, S.lang), e = g?.[0]?.eb; return n !== l || !e ? n : [...new Set([e.ln, e.en])].filter(Boolean).join(' · ') || l; };
  const first = [S.lang, 'fi', 'en', 'sv', 'nb', 'de'], groups = new Map(), busy = new Set();
  const newer = x => { if (x.own) return false; const m = MODS.get('m:' + x.c.name); return !!m && (x.c.get('Version') ?? '').localeCompare(m.conf.get('Version') ?? '', 'en', { numeric: true }) > 0; }; // not back to an older one: CrossWire's Biblia 1776, when our list cannot be read
  const isCom = x => /com/i.test(x.c.get('ModDrv')), coms = list.filter(isCom);
  for (const x of list) { x.l ??= plainLang(x.c.get('Lang')); if (!isCom(x) && !x.eb?.new) (groups.get(x.l) ?? groups.set(x.l, []).get(x.l)).push(x); }
  const at = l => { const i = first.indexOf(l); return i < 0 ? 99 : i; }, foreign = l => !first.includes(l) && groups.get(l).every(x => x.eb), order = [...groups.keys()].filter(l => !ANCIENT.includes(l) && !foreign(l)).sort((a, b) => at(a) - at(b) || langName(a, S.lang).localeCompare(langName(b, S.lang), S.lang));
  const unfolded = new Set([S.lang]), rows = new Map(); // rows: those of the folded groups, built when one is opened
  $('#sb').removeEventListener('toggle', library.fill, true); $('#sb').addEventListener('toggle', library.fill = e => { const d = e.target, l = d.dataset.l; if (l && !$('#lf')?.value.trim()) d.open ? unfolded.add(l) : unfolded.delete(l); const body = d.open && rows.get(l); if (body) { rows.delete(d.dataset.l); d.insertAdjacentHTML('beforeend', body()); } }, true);
  const about_ = x => { const t = say(x.c.name); return t ? `<div class="abt">${esc(t)}</div>` : ''; };
  const item = x => { if (x.own) return `<div class="item"><button data-open="${x.own}"><b>${esc(name_(x))}</b><div class="mut">${T('bund')}</div>${about_(x)}</button></div>`; const n = x.c.name, on = MODS.has('m:' + n), mb = (x.size ?? +x.c.get('InstallSize')) / 1e6; return `<div class="item"><button data-open="${esc(n)}"><b>${esc(full(x.c))}</b>${RECOMMENDED.includes(n) ? ` <span class="rec">${T('rec')}</span>` : ''}<div class="mut">${[isCom(x) ? langName(x.l, S.lang) : '', mb ? mb.toFixed(1) + ' Mt' : '', on ? T('dled') : ''].filter(Boolean).join(' · ')}</div>${about_(x)}</button><button class="lnk" data-dl="${esc(n)}">${busy.has(n) ? T('dling') : newer(x) ? T('upd') : on ? T('del') : T('get')}</button></div>`; };
  const show = () => {
    const q = ($('#lf')?.value ?? '').trim().toLowerCase();
    const hit = (x, name) => !q || (name + ' ' + langName(x.l, S.lang) + ' ' + x.c.name + ' ' + x.c.get('Description') + ' ' + name_(x) + (x.eb ? ` ${x.eb.ln} ${x.eb.en}` : '')).toLowerCase().includes(q), rank = x => (RECOMMENDED.indexOf(x.c.name) + 1 || 99) * 100 + at(x.l);
    rows.clear(); const fold = (id, name, n, body, built) => { if (!n) return ''; const now = unfolded.has(id) || q; if (!now && !built) rows.set(id, body); return `<details class="lg" data-l="${esc(id)}" ${now ? 'open' : ''}><summary>${esc(name)} <span class="mut">${n}</span></summary>${now || built ? body() : ''}</details>`; };
    const found = coms.filter(x => hit(x, T('coms') + ' ' + T(KIND[x.c.name] ?? 'rest'))).sort((a, b) => rank(a) - rank(b) || full(a.c).localeCompare(full(b.c)));
    const comHtml = fold('*', T('coms'), found.length, () => ['church', 'evang', 'jew', 'rest'].map(k => { const g = found.filter(x => (KIND[x.c.name] ?? 'rest') === k); return g.length ? `<div class="lab">${T(k)}</div>${g.map(item).join('')}` : ''; }).join(''));
    const html = order.map(l => { const name = langName(l, S.lang), g = groups.get(l).filter(x => hit(x, name)).sort(byName); return fold(l, name, g.length, () => g.map(item).join('')); });
    // the original languages and other ancient ones together, out of the way of those who do not need them
    const old = ANCIENT.map(l => [l, (groups.get(l) ?? []).filter(x => hit(x, T('old') + ' ' + langName(l, S.lang))).sort(byName)]).filter(g => g[1].length);
    const oldHtml = fold('**', T('old'), old.reduce((n, g) => n + g[1].length, 0), () => old.map(([l, g]) => fold('*' + l, langName(l, S.lang), g.length, () => g.map(item).join(''), true)).join(''), true); // built at once, as it is small
    // eBible's other languages: their names only, until one is opened; a search shows at most 50 of their Bibles. What nobody has looked at yet comes last.
    let room = 50; const cut = l => q ? l.slice(0, Math.max(0, room)).map(x => (room--, x)) : l;
    const far = [...groups.keys()].filter(l => !ANCIENT.includes(l) && foreign(l)).map(l => [l, lname(l, groups.get(l))]).sort((a, b) => a[1].localeCompare(b[1], S.lang)).map(([l, name]) => [l, name, cut(groups.get(l).filter(x => hit(x, name)).sort(byName))]).filter(g => g[2].length);
    const farHtml = fold('++', T('otherL'), far.length, () => far.map(([l, name, g]) => fold(l, name, g.length, () => g.map(item).join(''))).join(''));
    const fresh = cut(list.filter(x => x.eb?.new && hit(x, T('unsorted'))).sort(byName)), freshHtml = fold('??', T('unsorted'), fresh.length, () => fresh.map(item).join(''));
    $('#sb').innerHTML = `<p class="mut">${T('aiN')}</p>` + [html[0], comHtml, oldHtml, ...html.slice(1), farHtml, freshHtml].join(''); // the commentaries come after the Bibles in one's own language
  };
  if (wanted) $('#lf').value = wanted;
  show(); $('#lf').oninput = show;
  $('#sb').onclick = async e => {
    const d = e.target.closest('[data-dl]'), o = e.target.closest('[data-open]');
    const n = (d ?? o) && (d?.dataset.dl ?? o.dataset.open); if (!n || busy.has(n)) return; if (list.some(x => x.own === n) && o) { S.texts = [n]; closeSheet(); return draw(S.v); } const key = 'm:' + n, x = list.find(x => x.c.name === n), have = known(), old = MODS.get(key);
    if (o && MODS.has(key)) { if (UI.TEXTS[key]) { S.texts = [key]; closeSheet(); draw(S.v); } return; }
    try {
      if (old && !newer(x)) {
        await phone.remove(n); await reader.ask('close', n); localStorage.removeItem(coverKey(old.conf)); delete have[n]; localStorage.setItem('modules', JSON.stringify(have)); drop(key); forget(key);
        if (S.groups.some(g => textsOf(g).includes(key) || g.wins.some(w => w.com && Object.values(w.com).includes(key)))) { UI.prune(); draw(S.v); }
      } else {
        busy.add(n); show(); await timed(n + ': lataus', () => phone.download(x.url ?? `packages/rawzip/${n}.zip`, n));
        if (old) { await reader.ask('close', n); localStorage.removeItem(coverKey(old.conf)); drop(key); }
        const w = worker(); // its own, so that reading goes on meanwhile
        try {
          const bible = !isCom(x), got = await timed(n + ': tarkistus ja jaenumerointi', async () => w.ask('prepare', await phone.read(n), bible));
          if (bible) keepBible(x.c, got); else localStorage.setItem(coverKey(x.c), JSON.stringify(got.cover)); localStorage.setItem('modules', JSON.stringify({ ...known(), [n]: decodeText(x.raw) })); add(key, x.c); if (UI.TEXTS[key]) { forget(key); makeIndex(key).catch(fail); }
        } catch (err) { await phone.remove(n); if (old) { delete have[n]; localStorage.setItem('modules', JSON.stringify(have)); UI.prune(); } throw err; } finally { w.end(); }
      }
    } catch (err) { fail(err); }
    busy.delete(n); if ($('#lf')) show();
  };
}

// ---------- start ----------
// The scripts are fetched while the phone answers (index.html), all the questions are asked at once
const again = (k, f) => { const x = sessionStorage.getItem(k); if (x) f(JSON.parse(x)); phone.on?.(k, e => { sessionStorage.setItem(k, JSON.stringify(e)); f(e); }); }; // the phone tells a thing once: a page loaded anew remembers it
again('foot', e => document.documentElement.style.setProperty('--foot', e.px + 'px')); // the gesture line's height, when it lies over the page
const [here, apps, info] = await Promise.all([
  phone.list().catch(e => { console.error(e); return []; }).then(l => l.filter(n => n[0] !== '_')),
  phone.apps?.().catch(e => { console.error(e); }), // Hermeneus and AnkiDroid, if the phone has them (herm.js)
  cap?.nativePromise?.('App', 'getInfo', {}).catch(() => null),
  // where the camera is (camera() in app.js): told at once, and again when the phone is turned; the first picture waits for it, but not long
  Promise.race([new Promise(ok => { again('camera', e => { window.CAMERA = e; window.camera?.(); ok(); }); if (!phone.on) ok(); }), new Promise(ok => setTimeout(ok, 300))]),
]);
SRC.apps = apps ?? {}; SRC.build = +(info?.build ?? 0); SRC.version = info ? `${info.version} (${info.build})` : window.NATIVE ? 'test' : '';
window.SRC = SRC;
await Promise.all(['ref.js', 'bible-search.js', 'hebrew-latin.js', 'search.js', 'authors.js', 'groups.js', 'layout.js', 'card.js', 'refs.js', 'plan.js', 'planview.js', 'app.js', 'windows.js', 'news.js', 'marks.js', 'herm.js', 'holy.js', 'update.js'].map(f => new Promise((ok, no) => { const s = document.createElement('script'); s.async = false; s.src = f; s.onload = ok; s.onerror = no; document.body.append(s); }))); // run in this order

setTimeout(async () => { await findOwn(); await findNumbers(); await findIndexes(); findCovers(); }, 3000); // for commentaries downloaded before; not in the way of opening

// how long from the tap on the field until the keyboard starts to come and is up
{ let t = 0; document.querySelector('#q').addEventListener('pointerup', () => { t = Date.now(); });
  phone.on?.('keyboard', e => { if (!t) return; LOG.push([e.up ? 'näppäimistö ylhäällä' : 'näppäimistö lähtee nousemaan', Math.round(e.at - t)]); if (e.up) t = 0; }); }
if (info) welcome(info.version);      // what is new, once after an update; on a new phone the introduction
// a reading plan that somebody sent, opened with the app
phone.on?.('file', e => { planGot(e.text ?? ''); });
// Back closes what is open, then leaves the app
cap?.nativeCallback?.('App', 'addListener', { eventName: 'backButton' }, () => {
  if (UI.viewsShut() || introShut()) return; const { $, closeSheet, find, closePop } = UI, full = $('#sheet.full:not([hidden]) [data-back]'); if (hermBack()) return; if (UI.closeRef()) return; if (UI.PICK.on) return UI.PICK.drop(); if ($('#pop').className && !$('#pop').hidden) closePop(); else if (full) full.click(); else if (!$('#sheet').hidden || find.open) closeSheet(); else if (UI.EDIT.on) UI.EDIT.set(false); else if (!$('#pop').hidden) closePop(); else cap.nativePromise('App', 'minimizeApp', {});
});

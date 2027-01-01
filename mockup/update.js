// A newer version from the public releases, installed from inside the app: looked for at most once a day, offered as a line above the books
// and in the settings. Android's installer asks the reader, and takes only an app signed with the same key.
const RELEASES = 'https://api.github.com/repos/narski00/pyha-sana/releases?per_page=10', RELEASED = 'https://github.com/narski00/pyha-sana/releases/download/';

/** GitHub's list of releases -> { v, build, url } of the APK (pyha-sana-<version>-<build>.apk) with the highest build number above the app's; else null.
 *  A list, not "latest": a release marked as a beta counts too, and the one with the data does not hide the app.
 *  Versions are compared by build number: "0.5" comes after "0.36" */
function releaseOf(json, build) {
  let list = [], best = null; try { list = [JSON.parse(json)].flat().filter(r => !r.draft).flatMap(r => r.assets ?? []); } catch { return null; }
  for (const a of list) {
    const m = /^pyha-sana-([\d.]+)-(\d+)\.apk$/.exec(a.name ?? '');
    if (m && +m[2] > (best?.build ?? build) && String(a.browser_download_url).startsWith(RELEASED)) best = { v: m[1], build: +m[2], url: a.browser_download_url };
  }
  return best;
}

let updKept = null, updAsked = false;
const updToday = () => new Date().toLocaleDateString('sv');
const updStored = () => { try { updKept ??= JSON.parse(localStorage.getItem('br-upd')); } catch { } return updKept?.rel?.build > window.SRC?.build ? updKept.rel : null; };
/** The red dot on the settings: a newer version that the reader has not yet seen there today */
function updDot() { const r = window.SRC?.build ? updStored() : null; $('#bSet').classList.toggle('upd', !!r && !(S.updSeen?.build === r.build && S.updSeen.day === updToday())); }
/** The settings have been opened, with the offer in sight */
if (typeof window !== 'undefined') window.updSeen = () => { const r = window.SRC?.build ? updStored() : null; if (!r) return; S.updSeen = { build: r.build, day: updToday() }; save(); updDot(); };
const updAsk = () => SRC.release(RELEASES).then(t => { updKept = { at: Date.now(), rel: releaseOf(t, SRC.build) }; try { localStorage.setItem('br-upd', JSON.stringify(updKept)); } catch { } });
/** "Check now" in the settings */
async function updateCheck() {
  if (!window.SRC?.build) return toast(T('updNone'));
  try { await updAsk(); } catch { return toast(T('fail')); }
  if (!updStored()) return toast(T('updNone')); updDot(); if ($('#sh').dataset.opt && !$('#sheet').hidden) options();
}
if (typeof document !== 'undefined') addEventListener('visibilitychange', () => { if (!document.hidden && window.SRC) { updAsked = false; updateNow(updDot); updDot(); } });
/** The newer version, if one is known; asks again when the answer is a day old, and calls `again` when a new one is found */
function updateNow(again) {
  if (!window.SRC?.build) return null;
  updStored();
  if (!updAsked && S.updAuto !== false && !(Date.now() - updKept?.at < 864e5)) { updAsked = true; updAsk().then(() => { if (updKept.rel) again?.(); }).catch(() => { }); }      // no network, or nothing published yet
  return updStored();      // once installed it is no longer newer
}
const updateLine = again => { const r = updateNow(again); return r ? `<div class="set upd"><span>${T('newv')} ${esc(r.v)}</span><button class="lnk" data-upd>${T('upd')}</button></div>` : ''; };
/** The tap on "Update": fetched, then Android's installer */
async function updateTap(b) {
  const r = updateNow(); if (!r || b.disabled) return; b.disabled = true; b.textContent = T('loadingU');
  try { await SRC.update(r.url); } catch (e) { console.error(e); toast(T('fail')); }
  b.disabled = false; b.textContent = T('upd');
}

if (typeof module !== 'undefined') module.exports = { releaseOf, RELEASES, RELEASED };

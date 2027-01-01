// On the phone itself (unlocked, connected; ADB set to adb's path): how fast a workspace opens, and whether anything moves once its text is there. The app's own screen is photographed after each chapter read ahead.
// Everything the app keeps in localStorage is put back afterwards.
//   node app/test/phone-still.mjs [the name of a case]
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const ID = 'io.github.narski00.biblereader', adb = (...a) => execFileSync(process.env.ADB ?? 'adb', a, { maxBuffer: 5e7 }), sh = (...a) => String(adb('shell', ...a)).trim(), W = ms => new Promise(r => setTimeout(r, ms));
const mine = () => { if (!/isKeyguardShowing=false/.test(sh('dumpsys', 'window'))) throw new Error('The phone is locked: stopped'); if (!/topResumedActivity[^\n]*io\.github\.narski00\.biblereader/.test(sh('dumpsys', 'activity', 'activities'))) throw new Error('Another app is in front: stopped'); };
mine(); adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + sh('pidof', ID)); const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(x => x.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl); let id = 0; const wait = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); }; await new Promise(r => { ws.onopen = r; });
const js = async x => { const r = await new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true } })); }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result?.value; };
// the screen without the phone's own bars: width, height and four bytes a pixel after a head of 16 bytes
const shot = () => { const b = adb('exec-out', 'screencap'), w = b.readUInt32LE(0), h = b.readUInt32LE(4); return { w, h, d: b.subarray(b.length - w * h * 4) }; };
const diff = (a, z) => { let n = 0, top = 1e9, low = 0; for (let y = 160; y < a.h - 90; y++) for (let x = 0, i = y * a.w * 4; x < a.w; x++, i += 4) if (a.d[i] !== z.d[i] || a.d[i + 1] !== z.d[i + 1] || a.d[i + 2] !== z.d[i + 2]) { n++; top = Math.min(top, y); low = y; } return n && [n, top, low]; };
const one = (b, c, v, s) => [{ b, c, v, wins: s.split(' ').map(t => t === 'com' ? { com: { OT: 'm:Kretzmann', NT: 'm:Kretzmann' } } : { t }) }];
const was = await js('save(); return JSON.stringify(Object.fromEntries(Object.entries(localStorage)))'), copy = join(tmpdir(), `pyha-sana-all-settings-${Date.now()}.json`); writeFileSync(copy, was); console.log('the settings are also in', copy);
const have = await js('return Object.keys(TEXTS)'), BACK = `const old = ${was}; for (const k of Object.keys(localStorage)) if (!(k in old)) localStorage.removeItem(k); for (const k in old) localStorage.setItem(k, old[k]);`; console.log('texts:', have.join(' '));
try {
  await js(`closeSheet(); window.GATE = []; window.HELD = false; const gate = () => new Promise(r => GATE.push(r)), real = step; step = async (...a) => { if (HELD) await gate(); return real(...a); }; if (typeof painted === 'function') { const p = painted; painted = async () => { if (HELD) await gate(); else await p(); }; }`);
  for (const [name, groups] of [['eight windows', one('Gal', 2, 3, 'KR38 SBL m:KJV m:FinPR92 m:FinBiblia m:Vulgate KR38 SBL')], ['four', one('John', 6, 30, 'KR38 SBL m:KJV m:FinPR92')], ['a psalm', one('Ps', 23, 3, 'KR38 WLC m:FinPR92')], ['with a commentary', one('Rom', 8, 28, 'KR38 SBL com')]]) {
    if (process.argv[2] && process.argv[2] !== name) continue; mine(); const g = groups; g[0].wins = g[0].wins.map(w => !w.t || have.includes(w.t) ? w : { t: 'KR38' });
    const ruth = `S.groups = ${JSON.stringify(one('Ruth', 1, 1, 'KR38'))}; S.g = 0; S.layout = 'panes'; await draw(1);`, space = `window.sp = { n: 'x', fs: 15, layout: 'panes', views: { u: 'panes', w: 'panes' }, seat: {}, sizes: 0, groups: ${JSON.stringify(g)}, trees: {}, tree: {} }; S.spaces = [sp]; Object.assign(here(), ${JSON.stringify({ b: g[0].b, c: g[0].c, v: g[0].v })});`;
    await js(`${ruth} ${space} if (typeof warm === 'function') await warm(); else await SRC.warm(S.spaces.flatMap(w => w.groups.flatMap(keysOf)).flatMap(k => k.split('|')), S.b);`);
    const times = []; for (let i = 0; i < 6; i++) { await js(ruth); await W(900); times.push(Math.round(await js(`${space} const t = performance.now(); EDIT.open(sp); for (;;) if (await new Promise(r => requestAnimationFrame(() => { const on = P.every(p => p.run.childElementCount), c = new MessageChannel(); c.port1.onmessage = () => r(on); c.port2.postMessage(0); }))) return performance.now() - t;`))); await W(900); }
    await js(`${ruth}`); await W(900); await js(`HELD = true; ${space} EDIT.open(sp);`); await W(1500); let last = shot(); const first = last, moved = []; let n = 0;
    for (let quiet = 0; n < 24 && quiet < 2; n++) { const k = await js('const l = GATE.splice(0); l.forEach(f => f()); return l.length'); await W(120); quiet = k ? 0 : quiet + 1; const now = shot(), d = diff(last, now); if (d) moved.push([n, ...d]); last = now; }
    await js('HELD = false; GATE.splice(0).forEach(f => f())'); const all = diff(first, last);
    // a real finger on the first window: the others go along, and lie still afterwards
    const s = await js('const r = P[0].el.getBoundingClientRect(), d = devicePixelRatio; return [r.left + r.width / 2, r.bottom - 12, r.top + 12].map(x => Math.round(x * d))'); mine(); sh('input', 'swipe', s[0], s[1], s[0], s[2], '250'); await W(2500);
    const at = await js('return P.filter(p => !p.com).map(p => p.at ? p.at() : null)').catch(() => null), a = shot(); await W(700); const still = diff(a, shot());
    console.log(`${name}: opened in ${times.join(' ')} ms; ${n} pictures, ${moved.length} of them changed ${JSON.stringify(moved.slice(0, 8))}; the last against the first: ${all ? all[0] + ' pixels' : 'the same'}; after a swipe ${still ? still[0] + ' pixels move' : 'still'}`, JSON.stringify(await js('const y = p => { const q = p.el.getBoundingClientRect(), m = q.top + q.height / 3; let b = null; for (const x of p.run.querySelectorAll("[data-v]")) { const r = x.getBoundingClientRect(); if (r.top <= m) b = x; else break; } return b?.closest("section").dataset.c + ":" + b?.dataset.v; }; return P.map(y)')));
  }
} finally {
  await js(`${BACK} LEFT = true; location.reload()`).catch(() => { }); await W(3500); const now = await js(`return JSON.stringify([S.groups, S.spaces.length])`), old = JSON.parse(JSON.parse(was)['br-mock-3']);
  console.log('settings put back:', now === JSON.stringify([old.groups, old.spaces.length])); ws.close(); adb('forward', '--remove', 'tcp:9222');
}
process.exit(0);

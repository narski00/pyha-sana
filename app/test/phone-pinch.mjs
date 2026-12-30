// Pinches on the phone (unlocked, connected; ADB set to adb's path) and says how smooth it was. The reader's own windows and settings are put back afterwards.
//   node app/test/phone-pinch.mjs
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const ID = 'io.github.narski00.biblereader', adb = (...a) => execFileSync(process.env.ADB ?? 'adb', a, { maxBuffer: 5e7 }), sh = (...a) => String(adb('shell', ...a)).trim(), W = ms => new Promise(r => setTimeout(r, ms));
const mine = () => { if (!/topResumedActivity[^\n]*io\.github\.narski00\.biblereader/.test(sh('dumpsys', 'activity', 'activities'))) throw new Error('Another app is in front: stopped'); };
sh('am', 'start', '-W', '-n', ID + '/.MainActivity'); await W(2500); mine(); adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + sh('pidof', ID));
const page = (await (await fetch('http://127.0.0.1:9222/json', { signal: AbortSignal.timeout(3000) })).json()).find(x => x.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); }; const cmd = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? '!! ' + r.exceptionDetails.exception?.description : r.result?.value; };
const was = await js(`save(); return localStorage.getItem('br-mock-3')`); if (!was?.startsWith('{')) throw new Error('The settings could not be read: stopped'); writeFileSync(join(tmpdir(), 'pyha-sana-settings.json'), was);      // a copy, should the cable come loose midway
try {
  const [top, H] = await js(`const r = document.querySelector('#panes').getBoundingClientRect(); return [r.top, r.height]`), touch = (type, d) => cmd('Input.dispatchTouchEvent', { type, touchPoints: d ? [{ x: 100, y: top + H * (.5 - d / 2), id: 0 }, { x: 300, y: top + H * (.5 + d / 2), id: 1 }] : [] });
  const frames = f => { const s = [...f].sort((a, b) => a - b), q = x => Math.round(s[Math.min(s.length - 1, s.length * x | 0)]); return `${s.length} frames, median ${q(.5)}, 95 % ${q(.95)}, slowest ${q(1)} ms`; };
  for (const [name, texts, fs] of [['one text', ['KR38'], 19], ['three windows', ['KR38', 'SBL', 'KR38'], 19], ['three windows, small text', ['KR38', 'SBL', 'KR38'], 11], ['six windows', ['KR38', 'SBL', 'KR38', 'SBL', 'KR38', 'SBL'], 15]]) {
    await js(`closeSheet(); S.layout = 'panes'; S.groups = [{ b: 'John', c: 6, v: 30, wins: ${JSON.stringify(texts)}.map(t => ({ t })) }]; S.g = 0; S.fs = ${fs}; await draw(30)`); await W(2500);
    for (const [way, a, z] of [['smaller', .84, .56], ['larger', .56, .84]]) {
      mine(); await js(`window.F = []; window.RUN = true; let l = performance.now(); (function f() { const t = performance.now(); F.push(t - l); l = t; if (RUN) requestAnimationFrame(f); })()`);
      await touch('touchStart', a); for (let i = 1; i <= 40; i++) { await touch('touchMove', a + (z - a) * i / 40); await W(8); } const during = await js(`const f = F.slice(2); F = []; return f`);
      await touch('touchEnd'); await W(900); const after = await js(`RUN = false; return F`); console.log(`${name}, ${way}: ${frames(during)} | after letting go: ${frames(after)} | size ${await js(`return fsOf(P[0]).toFixed(1) + ', windows ' + P.length`)}`);
    }
  }
} finally { await js(`localStorage.setItem('br-mock-3', ${JSON.stringify(was)}); location.reload()`); await W(2500); console.log('settings put back:', await js(`return localStorage.getItem('br-mock-3') !== null && JSON.stringify(S.groups) === JSON.stringify(${JSON.stringify(JSON.parse(was).groups)})`)); ws.close(); adb('forward', '--remove', 'tcp:9222'); }

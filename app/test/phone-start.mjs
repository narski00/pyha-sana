// Cold starts on the phone (unlocked, connected; ADB set to adb's path): how long from the start until the text last read is on the screen, step by step.
// The app is stopped and opened anew each time; the reader's own windows and settings are put back afterwards.
//   node app/test/phone-start.mjs [rounds, 3] [one | downloaded | five | notes: only that]
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const ID = 'io.github.narski00.biblereader', adb = (...a) => execFileSync(process.env.ADB ?? 'adb', a, { maxBuffer: 5e7 }), sh = (...a) => String(adb('shell', ...a)).trim(), W = ms => new Promise(r => setTimeout(r, ms)), N = +process.argv[2] || 3;
const ready = () => { if (!/isKeyguardShowing=false/.test(sh('dumpsys', 'window')) || !/mWakefulness=Awake/.test(sh('dumpsys', 'power'))) throw new Error('The phone is locked: stopped'); };
const mine = () => { ready(); if (!/topResumedActivity[^\n]*io\.github\.narski00\.biblereader/.test(sh('dumpsys', 'activity', 'activities'))) throw new Error('Another app is in front: stopped'); };
// the kept picture laid out once more over the real page: how many verses it shows, and how far the farthest stands from its real place
const OFF = `(() => { const w = JSON.parse(localStorage.getItem('br-was')); if (w?.s !== localStorage.getItem('br-mock-3')) return null; const e = document.createElement('div'); e.id = 'was'; e.className = w.cls; e.style.top = w.top + 'px'; e.innerHTML = w.html; $('#app').append(e); let n = 0, far = 0, bad = 0;
  [...e.querySelectorAll('.pane')].forEach((q, i) => { const box = P[i].el.getBoundingClientRect(); for (const x of q.querySelectorAll('[data-v],h2,.note')) { const a = x.getClientRects(), s = x.closest('section'), y = [...P[i].run.querySelectorAll('section[data-b="' + s.dataset.b + '"][data-c="' + s.dataset.c + '"] ' + (x.dataset.v ? '[data-v="' + x.dataset.v + '"]' : x.matches('h2') ? 'h2' : '.note'))], b = y.map(z => z.getClientRects()); if (!a.length || a[0].top > box.bottom || a[a.length - 1].bottom < box.top) continue; n++;
    const d = Math.min(...b.map(b => b.length !== a.length ? 1e6 : Math.max(...[...a].map((r, k) => Math.max(Math.abs(r.top - b[k].top), Math.abs(r.left - b[k].left), Math.abs(r.width - b[k].width)))))); if (!(d < 1e5)) bad++; else far = Math.max(far, d); } });
  const q = [w.q === $('#q').value, w.t === $('#bTxt').textContent]; e.remove(); return { n, far: Math.round(far * 100) / 100, bad, q, size: JSON.stringify(w).length, same: w.s === localStorage.getItem('br-mock-3') }; })()`;
let ws, id = 0; const wait = new Map();
const cmd = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result?.value; };
async function connect() {
  adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + sh('pidof', ID)); const page = (await (await fetch('http://127.0.0.1:9222/json', { signal: AbortSignal.timeout(5000) })).json()).find(x => x.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl); ws.onmessage = e => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); }; await new Promise(r => { ws.onopen = r; });
}
/** One cold start: milliseconds from the moment the phone was told to open the app. The page is asked afterwards, so that the asking does not slow it */
async function cold() {
  ready(); ws?.close(); sh('input', 'keyevent', 'KEYCODE_HOME'); await W(6000); sh('am', 'force-stop', ID); await W(400);      // out of sight first, as a reader leaves it; the browser writes what is stored to the disk within five seconds
  const t0 = +sh(`date +%s%3N; am start -W -n ${ID}/.MainActivity >/dev/null`).split('\n')[0]; await W(2200); mine(); await connect();
  const r = await js(`const get = type => new Promise(ok => { const o = new PerformanceObserver(l => ok(l.getEntries())); o.observe({ type, buffered: true }); setTimeout(() => ok([]), 300); });
    const L = await get('largest-contentful-paint'), M = (await get('layout-shift')).flatMap(e => e.sources.map(s => [Math.round(e.startTime), s.node?.className ?? s.node?.nodeName, Math.round(s.currentRect.y - s.previousRect.y), Math.round(s.currentRect.x - s.previousRect.x)]));
    const R = performance.getEntriesByType('resource').map(e => [e.name.replace(/^https?:..[^/]*/, '').slice(-40), Math.round(e.startTime), Math.round(e.responseEnd)]);
    return { from: performance.timeOrigin, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, L: L.map(e => [Math.round(e.startTime), e.size, e.element?.closest('.pane') || !e.element && e.size > 5000 ? 'text' : e.element?.id || e.element?.className || e.element?.nodeName]), M, R, log: SRC.LOG, off: ${OFF}, marks: performance.getEntriesByType('mark').map(e => [e.name, Math.round(e.startTime)]) }`);
  r.page = Math.round(r.from - t0); r.text = r.L.filter(l => l[2] === 'text'); r.shown = r.page + (r.text.at(-1)?.[0] ?? NaN); r.first = r.page + (r.text[0]?.[0] ?? NaN); return r;
}
const mark = (r, n) => r.page + (r.marks.find(m => m[0] === n)?.[1] ?? NaN), mid = l => [...l].sort((a, b) => a - b)[l.length >> 1];
ready(); sh('am', 'start', '-W', '-n', ID + '/.MainActivity'); await W(2500); mine(); await connect();
const was = await js(`save(); return localStorage.getItem('br-mock-3')`); if (!was?.startsWith('{')) throw new Error('The settings could not be read: stopped'); const copy = join(tmpdir(), `pyha-sana-settings-${Date.now()}.json`); writeFileSync(copy, was); console.log('the settings are also in', copy);
const all = {};
try {
  const have = await js(`return Object.keys(TEXTS)`);
  for (const [name, texts] of [['one window', ['KR38']], ['one window, downloaded', ['m:FinPR92']], ['five windows', ['KR38', 'SBL', 'm:FinPR92', 'm:FinBiblia', 'm:Vulgate']], ['with notes', ['KR38', 'com']]].filter(x => !process.argv[3] || x[0].includes(process.argv[3]))) {
    if (!texts.every(t => t === 'com' || have.includes(t))) { console.log(name + ': the texts are not on this phone'); continue; }
    await js(`closeSheet(); S.layout = 'panes'; S.groups = [{ b: 'John', c: 6, v: 30, wins: ${JSON.stringify(texts)}.map(t => t === 'com' ? { com: { OT: 'm:Kretzmann', NT: 'm:Kretzmann' } } : { t }) }]; S.g = 0; await draw(30)`); await W(1500);
    const l = []; for (let i = 0; i < N; i++) l.push(await cold()); all[name] = l;
    if (l[0].marks.length) console.log(`${name}: the kept picture ${mid(l.map(x => mark(x, 'picture')))} (${l.map(x => mark(x, 'picture')).join(' ')}), the real page ${mid(l.map(x => mark(x, 'real')))} ms; the two compared: ${JSON.stringify(l.map(x => x.off))}`);
    console.log(`${name}: page begins ${mid(l.map(x => x.page))}, something shown ${mid(l.map(x => x.page + x.fcp | 0))}, first text ${mid(l.map(x => x.first))}, last text ${mid(l.map(x => x.shown))} (${l.map(x => x.shown).join(' ')}) ms; moved: ${JSON.stringify(l.at(-1).M)}`);
  }
} finally {
  await js(`localStorage.setItem('br-mock-3', ${JSON.stringify(was)}); location.reload()`).catch(() => { }); await W(3000);
  console.log('settings put back:', await js(`return JSON.stringify(S.groups) === JSON.stringify(${JSON.stringify(JSON.parse(was).groups)})`)); await W(6000); ws.close(); adb('forward', '--remove', 'tcp:9222');
  writeFileSync(process.env.OUT ?? join(tmpdir(), 'pyha-sana-start.json'), JSON.stringify(all));
}

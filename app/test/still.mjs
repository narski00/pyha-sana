// After a workspace opens, not one pixel may change: the screen is compared with itself, picture by picture, while chapters are read ahead, in Chrome at the Pixel 7's pixel density.
// Places asked of the page (getClientRects) do not show this: letters are painted on whole pixels, so a line can jump a pixel though its place changed by a hundredth.
//   node app/build_web.mjs; node app/test/still.mjs [1/3 | 2/3 | 3/3: a third of the cases, to run at the same time with another PORT | the name of a case | speed: only how long an opening takes] [folder for pictures]
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { inflateSync } from 'node:zlib'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { unzip } from '../../reader/src/zip.js';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = +(process.env.PORT || 8797), W = ms => new Promise(r => setTimeout(r, ms)), PART = process.argv[2] ?? 'all', DIR = process.argv[3];
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch({ args: ['--force-device-scale-factor=2.625'] }), pg = await (await b.newContext({ viewport: { width: 411, height: 914 }, hasTouch: true, isMobile: true })).newPage(); let bad = 0; pg.on('pageerror', e => { bad++; console.log('FAIL page error', String(e.stack ?? e).slice(0, 300)); });
const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 0, mobile: true });      // 0: the browser's own, which it was started with. A density that is only emulated is laid out in css px, not in the screen's pixels as on a phone
const js = x => pg.evaluate(`(async()=>{${x}})()`);
function png(buf) {      // 8 bits, RGB or RGBA, not interlaced: what Chrome writes
  let p = 8, w, h, n; const d = []; while (p < buf.length) { const l = buf.readUInt32BE(p), t = buf.toString('latin1', p + 4, p + 8), x = buf.subarray(p + 8, p + 8 + l); if (t === 'IHDR') { w = x.readUInt32BE(0); h = x.readUInt32BE(4); n = x[9] === 6 ? 4 : 3; } else if (t === 'IDAT') d.push(x); p += l + 12; }
  const r = inflateSync(Buffer.concat(d)), s = w * n, o = Buffer.alloc(s * h);
  for (let y = 0; y < h; y++) { const f = r[y * (s + 1)], a = y * (s + 1) + 1, z = y * s; for (let i = 0; i < s; i++) { const L = i >= n ? o[z + i - n] : 0, U = y ? o[z + i - s] : 0, C = y && i >= n ? o[z + i - s - n] : 0; let q = 0; if (f === 1) q = L; else if (f === 2) q = U; else if (f === 3) q = (L + U) >> 1; else if (f === 4) { const e = L + U - C, A = Math.abs(e - L), B = Math.abs(e - U), D = Math.abs(e - C); q = A <= B && A <= D ? L : B <= D ? U : C; } o[z + i] = r[a + i] + q; } }
  return { w, h, n, o };
}
const shot = async () => { const f = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'); return { f, get px() { return this.was ??= png(f); } }; };
const diff = (A, Z) => { if (A.f.equals(Z.f)) return 0; const a = A.px, z = Z.px; let n = 0, lo = 1e9, hi = -1; const rows = new Map(); for (let i = 0; i < a.o.length; i += a.n) if (Math.max(Math.abs(a.o[i] - z.o[i]), Math.abs(a.o[i + 1] - z.o[i + 1]), Math.abs(a.o[i + 2] - z.o[i + 2])) > 8) { n++; const y = (i / a.n / a.w) | 0; rows.set(y, (rows.get(y) ?? 0) + 1); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (process.env.ROWS && n) { const l = [...rows.keys()].sort((p, q) => p - q), g = []; for (const y of l) if (g.length && y - g.at(-1)[1] < 4) g.at(-1)[1] = y; else g.push([y, y]); console.log('rows', JSON.stringify(g)); } return n ? [n, lo, hi] : 0; };
const MODS = ['FinPR92', 'KJV', 'FinBiblia', 'Vulgate', 'JFB', 'LXX'].filter(n => existsSync(`external/modules/_zips/${n}.zip`)), confs = {};
for (const n of MODS) { const z = await unzip(new Uint8Array(readFileSync(`external/modules/_zips/${n}.zip`))), k = [...z.keys()].find(k => /\.conf$/.test(k)); confs[n] = new TextDecoder().decode(z.get(k)); }
const w = l => l.split(' ').map(t => t === 'com' ? { com: { OT: 'm:JFB', NT: 'm:JFB' } } : { t }), one = (b, c, v, l) => [{ b, c, v, wins: w(l) }];
const SPACE = (groups, layout) => `const sp = { n: 'x', fs: 15, layout: '${layout}', views: { u: '${layout}', w: '${layout}' }, seat: {}, sizes: 0, groups: ${JSON.stringify(groups)}, trees: {}, tree: {} }; S.spaces = [sp]; Object.assign(here(), ${JSON.stringify({ b: groups[0].b, c: groups[0].c, v: groups[0].v })});`;
const CASES = [
  ['eight windows', one('Gal', 2, 3, 'KR38 SBL m:KJV m:FinPR92 m:FinBiblia m:Vulgate KR38 SBL')], ['eight, a psalm', one('Ps', 23, 3, 'KR38 WLC m:KJV m:FinPR92 m:FinBiblia m:Vulgate m:LXX WLC')], ['four', one('John', 6, 30, 'KR38 SBL m:KJV m:FinPR92')], ['three', one('Rom', 8, 28, 'KR38 SBL m:FinPR92')], ['two', one('Isa', 53, 4, 'KR38 WLC')], ['one', one('John', 3, 16, 'KR38')],
  ['the first page', one('Gen', 1, 1, 'KR38 WLC m:KJV')], ['the last page', one('Rev', 22, 15, 'KR38 SBL m:KJV')], ['with a commentary', one('Rom', 8, 28, 'KR38 SBL com')], ['verses side by side', one('John', 6, 30, 'KR38 SBL m:KJV'), 'level'], ['verse by verse', one('John', 6, 30, 'KR38 SBL m:KJV'), 'rows'],
  ['windows apart', [...one('John', 6, 30, 'KR38 SBL'), ...one('Ps', 23, 2, 'WLC m:KJV')]],
];
try {
  await pg.goto(`http://localhost:${PORT}/`); await js(`localStorage.setItem('stub', ${JSON.stringify(JSON.stringify(MODS))}); localStorage.setItem('modules', ${JSON.stringify(JSON.stringify(confs))}); location.reload()`); await W(1500); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0&&P[0].run.childElementCount>0'); await W(1500);
  await js(`closeSheet(); if (devicePixelRatio !== 2.625 || grid() !== 2.625) throw Error('not laid out as on a phone: ' + devicePixelRatio + ' ' + grid()); const real = step; window.GATE = []; window.HELD = false; step = async (...a) => { if (HELD) await new Promise(r => GATE.push(r)); return real(...a); }; const shown_ = painted; painted = async () => { if (HELD) await new Promise(r => GATE.push(r)); else await shown_(); };`);
  const third = /^(\d)\/(\d)$/.exec(PART), FAST = ['eight windows', 'eight, a psalm', 'four', 'windows apart', 'with a commentary'];
  // a real download works out the verse numbers of a Bible at once; here the app does it afterwards, in the background, and then forgets what it has read: not in the middle of the measuring
  if (PART === 'speed') for (let n = 0; n < 200 && !await js(`return ${JSON.stringify(MODS)}.every(m => !/Text/i.test(JSON.parse(localStorage.modules)[m]) || Object.keys(localStorage).some(k => k.startsWith('books') && k.includes(':' + m + ':')))`); n++) await W(200);
  for (const [i, [name, groups, layout = 'panes']] of CASES.entries()) {
    if (third ? i % third[2] !== third[1] - 1 : PART === 'speed' ? !FAST.includes(name) : PART !== 'all' && PART !== name) continue; await js(`closeSheet(); S.groups = ${JSON.stringify(one('Ruth', 1, 1, 'KR38'))}; S.g = 0; S.layout = 'panes'; await draw(1)`); await W(400);
    // how long it takes, at a phone's speed (the processor slowed four times): until the first picture with text in every window, and how many pictures without text come before it
    if (PART === 'speed') { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const times = []; let blank = 0; await js(`${SPACE(groups, layout)} await warm()`);
    for (let i = 0; i < 4; i++) {
      const r = await js(`${SPACE(groups, layout)} const t = performance.now(); let n = 0; EDIT.open(sp); for (;;) { const on = await new Promise(r => requestAnimationFrame(() => { const on = P.every(p => p.run.childElementCount); const c = new MessageChannel(); c.port1.onmessage = () => r(on); c.port2.postMessage(0); })); if (on) break; n++; } return [performance.now() - t, n]`);
      times.push(Math.round(r[0])); blank = Math.max(blank, r[1]); await W(1200); await js(`S.groups = ${JSON.stringify(one('Ruth', 1, 1, 'KR38'))}; S.g = 0; S.layout = 'panes'; await draw(1)`); await W(900);
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); console.log('     ', name + ': opened in', times.join(' '), 'ms (its texts read beforehand, as the app does); pictures without text:', blank); continue; }
    // opened as a workspace is, and stopped before each new chapter
    await js(`HELD = true; ${SPACE(groups, layout)} EDIT.open(sp)`);
    for (let i = 0; i < 200 && !await js('return GS.every(R => R.all.every(p => p.run.childElementCount)) && GATE.length >= GS.length'); i++) await W(20);
    await js('await document.fonts.ready'); const cut = await js('return P.filter(p => p.cut).length'), first = await shot(); let was = first; const moved = []; let n = 0, quiet = 0; if (DIR) writeFileSync(`${DIR}/first.png`, first.f);
    for (; n < 90 && quiet < 6; n++) { const k = await js('const l = GATE.splice(0); l.forEach(f => f()); return l.length'); await W(k ? 30 : 120); quiet = k ? 0 : quiet + 1; const now = await shot(), d = diff(was, now); if (d) { moved.push([n, ...d]); if (DIR) writeFileSync(`${DIR}/step-${n}.png`, now.f); } was = now; }
    await js('HELD = false; GATE.splice(0).forEach(f => f())'); const all = diff(first, was);
    // and it is the passage that is there, in every window that has it, with chapters on both sides
    const seen = await js(`return GS.flatMap(R => R.P.map(p => { const e = p.run.querySelector('section[data-b="' + R.g.b + '"][data-c="' + R.g.c + '"] [data-v="' + R.g.v + '"]'), q = p.el.getBoundingClientRect(), r = e?.getBoundingClientRect(); return !e || r.top < q.bottom && r.bottom > q.top; }))`), few = await js('return P.some(p => !p.com && p.run.childElementCount < 3)'); if (moved.length || seen.includes(false) || few) { bad++; if (!moved.length) console.log('FAIL', name, 'passage in sight:', JSON.stringify(seen), few ? 'too few chapters' : ''); }
    console.log(moved.length ? 'FAIL' : 'ok  ', `${name}: ${cut} windows begun with a part of the chapter; ${n} pictures, ${moved.length} of them changed; the last against the first: ${all ? all[0] + ' pixels' : 'the same'}`, JSON.stringify(moved.slice(0, 12)), JSON.stringify(await js('return P.map(p => p.run.childElementCount)')));
  }
} finally { await b.close(); server.kill(); }
process.exit(bad ? 1 : 0);

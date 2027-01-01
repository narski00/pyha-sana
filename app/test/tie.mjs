// Windows that go together, scrolled by real touch: the others follow from the first picture on, without a jump, stop at the same verse, and lie still afterwards (1 Jan 2027: they are tied only while something moves).
//   node app/build_web.mjs; node app/test/tie.mjs
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = +(process.env.PORT || 8794), W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch({ args: ['--force-device-scale-factor=2.625'] }), pg = await (await b.newContext({ viewport: { width: 411, height: 914 }, hasTouch: true, isMobile: true })).newPage(); let bad = 0;
const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 0, mobile: true });
pg.on('pageerror', e => { bad++; console.log('FAIL page error', String(e.stack ?? e).slice(0, 300)); }); const js = x => pg.evaluate(`(async()=>{${x}})()`), ok = (n, x, more) => { if (!x) bad++; console.log(x ? 'ok  ' : 'FAIL', n, JSON.stringify(more)); };
// one gesture; meanwhile each picture tells where the leader and the others are. T: the finger's points
async function drag(x, from, to, steps, rest = 0) {
  await js(`window.F = []; window.GO = true; const at = p => { const s = p.run.querySelector('section[data-b="' + P[0].R.g.b + '"]') ?? p.run.firstElementChild; return s.getBoundingClientRect().top; }; window.K0 = P.map(p => [...p.run.children].find(s => s.dataset.c == p.R.g.c)); (function f() { F.push([performance.now(), ...K0.map(s => s.getBoundingClientRect().top)]); if (GO) requestAnimationFrame(f); })()`);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] });
  for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: from + (to - from) * i / steps }] }); await W(16); } if (rest) await W(rest);
  const tied = await js('return P[0].R.on'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  let last = null; for (let i = 0; i < 60; i++) { await W(100); const y = await js('return JSON.stringify(P.map(p => p.pos()))'); if (y === last && !await js('return P[0].R.on')) break; last = y; }
  const r = await js(`GO = false; const w = P.map(p => p.where()), f = F; return { same: w.every(x => x.b === w[0].b && x.c === w[0].c && Math.abs(x.v - w[0].v) <= 1), at: w.map(x => x.c + ':' + x.v), on: P[0].R.on, anims: P.map(p => !!p.anim), moved: f.at(-1).slice(1).map((y, i) => Math.round(y - f[0][i + 1])),
    back: f[0].slice(1).map((_, i) => { let most = 0; for (let k = 1; k < f.length; k++) most = Math.max(most, (f[k][i + 1] - f[k - 1][i + 1]) * ${to < from ? 1 : -1}); return +most.toFixed(2); }) }`); return { tied, ...r };
}
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0&&P[0].run.childElementCount>0'); await W(1200);
  for (const [name, layout, wins] of [['three windows', 'panes', ['KR38', 'SBL', 'KR38']], ['verses side by side', 'level', ['KR38', 'SBL']]]) {
    await js(`closeSheet(); S.layout = '${layout}'; S.tree = {}; S.fs = 15; S.groups = [{ b: 'John', c: 6, v: 30, wins: ${JSON.stringify(wins)}.map(t => ({ t })) }]; S.g = 0; await draw(30)`); await W(2500);
    const y = await js(`return P.map(p => { const r = p.el.getBoundingClientRect(); return [r.left + 60, r.top + 20, r.bottom - 20]; })`); ok(`${name}: untied at rest`, !await js('return P[0].R.on || P.some(p => p.anim)'), null);
    for (const [what, i, up] of [['the first window upwards', 0, 1], ['the second, which followed', 1, 1], ['the second downwards', 1, 0], ['the last, a fling', wins.length - 1, 1]]) {
      const [x, a, z] = y[i], r = await drag(x, up ? z : a, up ? a : z, /fling/.test(what) ? 4 : 14, /fling/.test(what) ? 0 : 120);
      // back: how far a window went against the movement between two pictures; the letting go may round by a pixel of the screen
      ok(`${name}: ${what}`, r.same && !r.on && !r.anims.includes(true) && r.tied && r.moved.every(m => Math.sign(m) === (up ? -1 : 1) && Math.abs(m) > 60) && r.back.every(m => m < .8), r); await W(500);
    }
    // a tap moves nothing and ties nothing
    const was = await js('return JSON.stringify(P.map(p => p.el.scrollTop))'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: y[1][0], y: (y[1][1] + y[1][2]) / 2 }] }); await W(40); const on = await js('return P[0].R.on'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(500);
    ok(`${name}: a tap`, !on && was === await js('return JSON.stringify(P.map(p => p.el.scrollTop))'), on);
    // moved by other means (a mouse, a key, a script)
    await js(`P[0].touched = true; lead(P[0]); P[0].el.scrollTop += 400`); await W(900); const r = await js('const w = P.map(p => p.where()); return w.map(x => x.c + ":" + x.v)'); ok(`${name}: moved by a script`, r.every(x => Math.abs(x.split(':')[1] - r[0].split(':')[1]) <= 1), r);
  }
} finally { await b.close(); server.kill(); }
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);

// The very first opening of a workspace with Greek after a page start: letters that come late (the signs of the SBLGNT too) must not move the text (1 Jan 2027). Nothing is held back; the place of the verse is read in every frame.
//   node app/build_web.mjs; node app/test/first-open.mjs
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = +(process.env.PORT || 8795), W = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
for (const [theme, fs, b, c, v, texts] of [['dark', 22, 'Rom', 8, 28, 'KR38 SBL KR38 SBL KR38'], ['auto', 15, 'John', 6, 30, 'KR38 SBL'], ['auto', 15, 'Ps', 23, 3, 'KR38 WLC']]) {
  const br = await chromium.launch({ args: ['--force-device-scale-factor=2.625'] });
  try {
    const pg = await (await br.newContext({ viewport: { width: 411, height: 914 }, hasTouch: true, isMobile: true })).newPage(), cdp = await pg.context().newCDPSession(pg), js = x => pg.evaluate(`(async()=>{${x}})()`); await cdp.send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 0, mobile: true });
    await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0&&P[0].run.childElementCount>0'); await W(1200);
    const r = await js(`closeSheet(); S.fs = ${fs}; S.theme = '${theme}'; const sp = { n: 'x', fs: ${fs}, layout: 'panes', views: { u: 'panes', w: 'panes' }, seat: {}, sizes: 0, groups: [{ b: '${b}', c: ${c}, v: ${v}, wins: ${JSON.stringify(texts.split(' ').map(t => ({ t })))} }], trees: {}, tree: {} }; S.spaces = [sp]; Object.assign(here(), { b: '${b}', c: ${c}, v: ${v} }); EDIT.open(sp);
      const seen = [], t = performance.now(); while (performance.now() - t < 2500) { await new Promise(r => requestAnimationFrame(r)); seen.push(P.map(p => { const x = p.run.querySelector('section[data-b="${b}"][data-c="${c}"] [data-v="${v}"]'); return x ? x.getClientRects()[0].top - p.el.getBoundingClientRect().top : null; })); }
      return [P.length, P.map((_, i) => { const l = seen.map(x => x[i]).filter(x => x !== null && x !== undefined); return l.length ? Math.round((Math.max(...l) - Math.min(...l)) * 100) / 100 : -1; })]`);
    const ok = r[0] === texts.split(' ').length && r[1].every(x => x >= 0 && x < .1); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', `${b} ${c}:${v}, ${texts}: the verse moved by at most`, JSON.stringify(r[1]), 'px');
  } finally { await br.close(); }
}
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);

// The text stays still while chapters are read ahead after eight windows are opened (30 Dec 2026), at the Pixel 7's pixel density.
//   node app/build_web.mjs; node app/test/shake.mjs
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = 8798, W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 411, height: 914 }, hasTouch: true, isMobile: true })).newPage(); let bad = 0;
const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 2.625, mobile: true });
const js = x => pg.evaluate(`(async()=>{${x}})()`);
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0'); await W(900);
  for (const [bk, c] of [['Ps', 23], ['Gal', 2]]) {
    const r = await js(`closeSheet(); S.layout='panes'; S.tree={}; S.fs=15; S.groups=[{b:'${bk}',c:${c},v:3,wins:['KR38','${bk === 'Ps' ? 'WLC' : 'SBL'}','KR38','${bk === 'Ps' ? 'WLC' : 'SBL'}','KR38','${bk === 'Ps' ? 'WLC' : 'SBL'}','KR38','${bk === 'Ps' ? 'WLC' : 'SBL'}'].map(t=>({t}))}]; S.g=0;
      const seen=[]; let go=true; const frame=()=>{ const t=performance.now(); seen.push([t, P.map(p=>p.run.querySelector('section[data-b="${bk}"][data-c="${c}"] [data-v="3"]')?.getClientRects()[0].top)]); if(go) requestAnimationFrame(()=>setTimeout(frame,0)); };
      const d=draw(3); frame(); await d; await new Promise(r=>setTimeout(r,3000)); go=false;
      // the first 200 ms after the text appears are left out: it is still being put in its place
      return P.map((p,i)=>{ let l=seen.filter(f=>f[1][i]!==undefined); l=l.filter(f=>f[0]>l[0][0]+200).map(f=>f[1][i]); return { far: +Math.max(...l.map(y=>Math.abs(y-l.at(-1)))).toFixed(2), chapters: p.run.childElementCount }; })`);
    const ok = r.every(x => x.far !== null && x.far <= .2 && x.chapters > 2); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', `${bk} ${c}: the text stays while chapters are read ahead`, JSON.stringify(r));
  }
} finally { await b.close(); server.kill(); }
process.exit(bad ? 1 : 0);

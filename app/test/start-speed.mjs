// How long the page itself takes at a start, in Chrome with the processor slowed four times: until the kept picture, and until the real page (what Android and the browser engine need before that is not in it: phone-start.mjs).
//   node app/test/start-speed.mjs [folder of another copy of the project, to compare with] [the beginning of a layout's name]
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { unzip } from '../../reader/src/zip.js';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), W = ms => new Promise(r => setTimeout(r, ms)), N = 9, mid = l => [...l].sort((a, b) => a - b)[l.length >> 1];
const MODS = ['FinPR92', 'KJV', 'FinBiblia'], confs = {}; for (const n of MODS) { const z = await unzip(new Uint8Array(readFileSync(`external/modules/_zips/${n}.zip`))); confs[n] = new TextDecoder().decode(z.get([...z.keys()].find(k => /\.conf$/.test(k)))); }
// one copy and the other by turns, so that whatever else the computer does meanwhile falls on both
const copies = []; for (const [k, root] of [process.argv[2], '.'].entries()) { if (!root) continue; const PORT = 8790 - k;
  const server = spawn(process.execPath, ['app/test/server.mjs'], { cwd: root, env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
  const b = await chromium.launch({ args: ['--force-device-scale-factor=2.625'] }), pg = await (await b.newContext({ viewport: { width: 411, height: 914 }, hasTouch: true, isMobile: true })).newPage(), cdp = await pg.context().newCDPSession(pg), js = x => pg.evaluate(`(async()=>{${x}})()`);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 0, mobile: true });
  const there = () => pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0&&P[0].run.childElementCount>0&&performance.getEntriesByName("real").length>0');
  await pg.goto(`http://localhost:${PORT}/`); await W(1000); await js(`localStorage.setItem('stub', ${JSON.stringify(JSON.stringify(MODS))}); localStorage.setItem('modules', ${JSON.stringify(JSON.stringify(confs))}); location.reload()`); await W(1500); await there();
  copies.push({ name: k ? 'this copy ' : 'the other', b, cdp, js, there, server }); }
try {
  for (const [name, wins] of [['one window', ['KR38']], ['one downloaded', ['m:FinPR92']], ['five windows', ['KR38', 'SBL', 'm:FinPR92', 'm:FinBiblia', 'm:KJV']]]) for (const pic of [true, false]) { if (process.argv[3] && !name.startsWith(process.argv[3])) continue;
    for (const c of copies) { await c.js(`closeSheet(); S.groups = [{ b: 'John', c: 6, v: 30, wins: ${JSON.stringify(wins)}.map(t => ({ t })) }]; S.g = 0; await draw(30)`); await W(800); await c.js('keepPicture()'); c.l = []; }
    for (let i = 0; i < N; i++) for (const { l, js, cdp, there } of copies) { if (!pic) await js(`localStorage.removeItem('br-was')`); await js('LEFT = true'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Page.reload'); await W(200); await there(); l.push(await js(`const m = n => Math.round(performance.getEntriesByName(n)[0]?.startTime ?? NaN); return [m('picture'), m('real')]`)); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await W(200); }
    for (const { name: who, l } of copies) console.log(who, name + (pic ? ': the picture ' + mid(l.map(x => x[0])) + ', the real page ' : ', no picture kept: the page ') + mid(l.map(x => x[1])) + ' ms', JSON.stringify(l.map(x => x[1])));
  }
} finally { for (const c of copies) { await c.b.close(); c.server.kill(); } }
process.exit(0);

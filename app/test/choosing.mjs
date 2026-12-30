// The page for choosing, the button of the views, verses side by side, a commentary that lacks the passage and the library's explanations, in the real page, in Chrome without a window.
//   node app/build_web.mjs; node app/test/choosing.mjs [folder for screenshots]
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = 8798, shots = process.argv[2], W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs', 'external/commentaries/_zips'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 411, height: 860 }, hasTouch: true, isMobile: true, colorScheme: 'light' })).newPage(), errors = []; let bad = 0; pg.on('pageerror', e => errors.push(String(e)));
const js = x => pg.evaluate(`(async()=>{${x}})()`), ok = (name, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', name, JSON.stringify(more).slice(0, 700)); }, shot = async n => { if (shots) await pg.screenshot({ path: join(shots, n + '.png') }); };
const touch = async (x, y, ms = 60, to) => { const c = await pg.context().newCDPSession(pg), at = (x, y) => [{ x, y }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x, y) }); await W(ms); if (to) for (let i = 1; i <= 8; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x + (to[0] - x) * i / 8, y + (to[1] - y) * i / 8) }); await W(30); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(500); };
const mid = q => js(`const e=${q};if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`), tap = async (q, ms) => { const m = await mid(q); if (!m) throw Error('not there: ' + q); await touch(...m, ms); };
const go = async (wins, more = '', bk = 'Rom', c = 8, v = 5) => { await js(`closeSheet(); S.groups=${JSON.stringify([{ b: bk, c, v, wins }])}; S.g=0; S.tree={}; ${more} await draw(S.v)`); await W(900); };
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0'); await W(900);
  ok('KR alone: no button of the views', await js('return $("#bPar").hidden')); await shot('plain');
  // the library
  await js(`await SRC.library(); document.querySelectorAll('details.lg').forEach(d=>d.open=true)`); await W(300);
  const lib = await js(`const l=[...document.querySelectorAll('#sb .item')];return {own:l.filter(e=>e.querySelector('[data-open=KR38],[data-open=SBL],[data-open=WLC]')).map(e=>e.innerText),n:l.length,told:l.filter(e=>e.querySelector('.abt')).length,app:!!document.querySelector('[data-dl=SBLGNTApp]')}`);
  ok('the bundled texts are listed, with explanations, the apparatus is not', lib.own.length === 3 && !lib.app && lib.told > 5 && lib.own.some(t => /SBLGNT apparaatteineen/.test(t) && /Mukana sovelluksessa/.test(t)), lib); await shot('library');
  const coms = (await js(`return [...document.querySelectorAll('[data-dl]')].map(e=>e.dataset.dl)`)).filter(n => ['Kretzmann', 'TyndaleNotes', 'Jacobs'].includes(n));
  for (const n of coms) { await js(`document.querySelector('[data-dl=${n}]').click()`); await pg.waitForFunction(`!!JSON.parse(localStorage.modules||'{}')['${n}']`).catch(() => console.log('not downloaded', n)); } await W(800); console.log('commentaries', coms);
  // a commentary with only the New Testament, at the Old
  await go([{ t: 'KR38' }, { t: 'WLC' }], '', 'Ps', 23, 1); await js(`choose()`); await W(300); await shot('choose');
  ok('no "+", no row for the views', await js(`return !document.querySelector('.plus,[data-more],[data-set=layout]')`));
  const nt = coms.includes('Jacobs') ? 'm:Jacobs' : null; if (nt) {
    await js(`if(!document.querySelector('[data-t="${nt}"]'))document.querySelector('[data-aside]').click();`); await W(200); await js(`document.querySelector('[data-t="${nt}"]').click()`); await W(900); await js('closeSheet()'); await W(400);
    const m = await js(`const p=P.find(p=>p.com);return {com:p.win.com,name:p.el.querySelector('.tag').innerText,miss:p.el.querySelector('.miss')?.innerText,notes:p.run.querySelectorAll('.note p').length}`); await shot('lacks');
    ok('a commentary without the Old Testament says so, no other stands in', m.com.OT === nt && m.com.NT === nt && /Hupsista/.test(m.miss ?? ''), m);
    await go([{ t: 'KR38' }, { com: { OT: nt, NT: nt } }]); const z = await js(`const p=P.find(p=>p.com);return {miss:!!p.el.querySelector('.miss'),t:p.run.innerText.trim().slice(0,60)}`); ok('and has its text in the New', !z.miss && z.t.length > 20, z);
  }
  // Muut: one open at a time, a commentary dragged there and back
  await go([{ t: 'KR38' }, { t: 'SBL' }]); await js('S.open={};choose()'); await W(300); const has = await js(`return !!document.querySelector('[data-aside]')`); ok('Muut is there', has);
  if (has) {
    const fromKey = await js(`return document.querySelector('.coms .tiles:not(.aside) .tile.cm [data-t]').dataset.t`), q = `document.querySelector('[data-t="${fromKey}"]')`, a = await mid(q), z = await mid(`document.querySelector('[data-aside]')`); await touch(...a, 480, z); await shot('dragged');
    ok('a commentary dragged onto Muut goes there', await js(`return S.aside.includes('${fromKey}')&&!${q}`), fromKey); await tap(`document.querySelector('[data-aside]')`); await shot('muut');
    const s = await js(`const f=[...document.querySelectorAll('.tiles.aside')];return {in:!!${q}?.closest('.aside'),mixed:f.some(t=>t.querySelector('.cm')&&t.querySelector('.tile:not(.cm)')),n:f.length}`); ok('it stands there, never among the versions', s.in && !s.mixed, s);
    if (await js(`return !!document.querySelector('[data-works]')`)) { await tap(`document.querySelector('[data-works]')`); ok('opening the workspaces closes Muut', await js(`return document.querySelector('[data-aside]').getAttribute('aria-expanded')==='false'&&document.querySelector('[data-works]').getAttribute('aria-expanded')==='true'`)); await tap(`document.querySelector('[data-aside]')`); }
    const near = await js(`const n=document.querySelector('.coms .tiles:not(.aside) .tile.cm:not(:has([data-t="${fromKey}"]))')||document.querySelector('.nocom');const r=n.getBoundingClientRect();return [r.x+4,r.y+r.height/2]`); await touch(...await mid(q), 480, near); ok('and dragged out again', await js(`return !S.aside.includes('${fromKey}')&&!${q}.closest('.aside')`));
  }
  // very many: small boxes that a finger still hits, all in sight
  await js(`window.KEPT=Object.keys(TEXTS);for(let i=0;i<34;i++)TEXTS['x'+i]={...TEXTS.KR38,n:'Bible '+i};S.aside=[];S.open={};S.order=[];choose()`); await W(400); await shot('many');
  const many = await js(`const l=[...document.querySelectorAll('.tiles.sq .tile')].map(e=>e.getBoundingClientRect());return {n:l.length,w:Math.min(...l.map(r=>r.width)),h:Math.min(...l.map(r=>r.height)),scroll:$('#sb').scrollHeight-$('#sb').clientHeight,cols:cols.now}`); ok('forty boxes become small, and can be hit', many.w >= 45.9 && many.h >= 36 && many.cols > 3 && many.scroll < 40, many);
  await js(`for(const k in TEXTS)if(!KEPT.includes(k))delete TEXTS[k];closeSheet()`);
  // the button of the views
  await go([{ t: 'KR38' }, { t: 'SBL' }], `S.layout='panes';`); ok('two texts: the button is there', await js('return !$("#bPar").hidden')); const seen = [];
  for (let i = 0; i < 3; i++) { await tap(`$('#bPar')`); await W(700); seen.push(await js('return S.layout')); if (i === 1) await shot('level'); } ok('a tap goes on to the next view', seen.join() === 'rows,level,panes', seen);
  await tap(`$('#bPar')`, 650); ok('a hold shows the three', await js(`return !$('#views').hidden&&$('#views').children.length===3&&S.layout==='panes'`)); await shot('views'); await tap(`document.querySelector('[data-view=level]')`); await W(900);
  // verses side by side: level, throughout and after changes
  const level = () => js(`const [a,b]=P.map(p=>[...p.run.children].map(s=>[...s.querySelectorAll('.lvl')].map(e=>[s.dataset.c+'.'+e.firstElementChild.dataset.v,e.getBoundingClientRect().top])).flat());const m=new Map(b),off=[];let n=0,far=0;for(const [v,y] of a)if(m.has(v)&&!(n&&a.at(-1)===0)){n++;const d=Math.abs(y-m.get(v));if(d>1.5&&off.length<6)off.push([v,Math.round(y-m.get(v))]);far=Math.max(far,d);}return {off,n,far:Math.round(far*10)/10,side:P[0].el.getBoundingClientRect().top===P[1].el.getBoundingClientRect().top}`);
  let l = await level(); ok('every verse begins level', l.n > 30 && l.far < 1.5 && l.side, l);
  await js(`P[0].el.scrollTop+=1500`); await W(900); l = await level(); ok('also after scrolling', l.far < 1.5 && l.n > 30, l); await js(`S.fs+=4;document.documentElement.style.setProperty('--fs',S.fs+'px');await draw(S.v)`); await W(900); l = await level(); ok('and with larger letters', l.far < 1.5, l); await shot('level-large');
  await go([{ t: 'WLC' }, { t: 'KR38' }], '', 'Joel', 3, 1); await W(500); l = await level(); ok('where the numbering differs (Joel)', l.far < 1.5 && l.n > 5, l); await shot('level-joel');
  // the bar: nothing moves
  await go([{ t: 'KR38' }, { t: 'SBL' }], `S.layout='panes';S.fs=19;`); const top = () => js(`return P.map(p=>{const s=p.run.querySelector('.v[data-v="5"]');return Math.round(s.getBoundingClientRect().top)})`), t0 = await top(); await js('bar(false)'); await W(700); const t1 = await top(); for (let i = 0; i < 14; i++) { await touch(200, 700, 40, [200, 610]); } await W(500);
  const line = await js(`return P.map(p=>{const l=geo(p).list,y=common(p)-p.base+p.pos(),e=l.find(e=>e.y>=y);return [e.c+'.'+e.v,Math.round(e.y-y)]})`); ok('after some scrolling with the bar hidden both have the same verse at the common line, the topmost too', line[0][0] === line[1][0], line);
  await go([{ t: 'KR38' }, { t: 'SBL' }], `bar(false);`); await js('bar(true)'); await W(700); const t2 = await top(); ok('the text stands still when the bar goes and comes', t0.every((y, i) => Math.abs(y - t1[i]) < 3), [t0, t1, t2]);
} catch (e) { bad++; console.log('FAIL', String(e.stack ?? e).slice(0, 900)); }
ok('no errors', !errors.length, errors); await b.close(); server.kill(); process.exit(bad ? 1 : 0);

// The wishes of 29 Dec 2026 (version 0.36) in the real page, in Chrome without a window.
//   node app/build_web.mjs; node app/test/wishes36.mjs [folder for screenshots] [names of the parts to run]
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = 8799, [shots, ...only] = process.argv.slice(2), W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs', 'external/commentaries/_zips'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 411, height: 860 }, hasTouch: true, isMobile: true, colorScheme: 'light' })).newPage(), errors = []; let bad = 0; pg.on('pageerror', e => errors.push(String(e)));
const js = x => pg.evaluate(`(async()=>{${x}})()`), ok = (name, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', name, JSON.stringify(more).slice(0, 600)); }, shot = async n => { if (shots && shots !== '-') await pg.screenshot({ path: join(shots, n + '.png') }); };
const cdp = await pg.context().newCDPSession(pg), ev = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const touch = async (x, y, to, { ms = 60, during } = {}) => { await ev('touchStart', x, y); await W(ms); if (to) { for (let i = 1; i <= 8; i++) { await ev('touchMove', x + (to[0] - x) * i / 8, y + (to[1] - y) * i / 8); await W(40); } if (during) await during(); } await ev('touchEnd'); await W(500); };
const mid = q => js(`const e=${q};if(!e)return null;if(e.closest("#sb"))e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`), tap = async (q, o) => { const m = await mid(q); if (!m) throw Error('not there: ' + q); await touch(...m, null, o); };
const go = async (wins, more = '', bk = 'Rom', c = 8, v = 5) => { await js(`closeSheet(); EDIT.set(false); S.groups=${JSON.stringify([{ b: bk, c, v, wins }])}; S.g=0; S.tree={}; S.bar=true; ${more} await draw(S.v)`); await W(1100); };
const part = async (name, f) => { if (only.length && !only.includes(name)) return; try { await f(); } catch (e) { ok(name + ' ran', false, String(e)); } };
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0'); await W(900);
  await part('psalms', async () => {      // 1: verses side by side are level also under a psalm's title
    for (const fs of [15, 21]) for (const c of [51, 52, 54, 60]) {
      await go([{ t: 'KR38' }, { t: 'WLC' }], `S.layout='level'; S.fs=${fs};`, 'Ps', c, 1);
      const far = await js(`const l=P.map(p=>{const s=p.run.querySelector('section[data-b="Ps"][data-c="${c}"]'), m=new Map(), top=s.getBoundingClientRect().top; for(const e of s.querySelectorAll('.lvl')){const v=e.firstElementChild.dataset.v; m.set(v,[...m.get(v)??[], e.querySelector('.v').getClientRects()[0].top-top]);} return m;});
        let far=0, at=''; for(const [v,a] of l[0]){const b=l[1].get(v)??[]; const n=a.length===b.length?a.length:Math.min(1,b.length); for(let i=0;i<n;i++){const d=Math.abs(a[i]-b[i]); if(d>far){far=d;at=v+'/'+i;}}} return {far,at,parts:[...l[0].values()].filter(x=>x.length>1).length}`);
      // by the baseline of the first line: the two scripts have their own heights above it
      const base = await js(`const l=P.map(p=>{const s=p.run.querySelector('section[data-b="Ps"][data-c="${c}"]'), m=new Map(), top=s.getBoundingClientRect().top; for(const e of s.querySelectorAll('.lvl')){const i=document.createElement('i'); i.style.cssText='display:inline-block;width:0;height:0'; const v=e.firstElementChild; v.prepend(i); m.set(v.dataset.v,[...m.get(v.dataset.v)??[], i.getBoundingClientRect().top-top]); i.remove();} return m;});
        let far=0, at=''; for(const [v,a] of l[0]){const b=l[1].get(v)??[]; const n=a.length===b.length?a.length:Math.min(1,b.length); for(let i=0;i<n;i++){const d=Math.abs(a[i]-b[i]); if(d>far){far=d;at=v+'/'+i;}}} return {far,at}`);
      ok(`Ps ${c}, size ${fs}: level`, base.far <= 2, { base, tops: far });
    }
    await js('S.fs=17;S.layout="panes"');
  });
  await part('adding', async () => {      // F2: with only a commentary open a Bible can be added
    await js(`await SRC.library(); document.querySelectorAll('details.lg').forEach(d=>d.open=true)`); await W(300);
    await js(`document.querySelector('[data-dl=Jacobs]')?.click()`); await pg.waitForFunction(`!!JSON.parse(localStorage.modules||'{}').Jacobs`); await W(800);
    await go([{ com: { OT: 'm:Jacobs', NT: 'm:Jacobs' } }]); await js('choose()'); await W(300); await tap(`document.querySelector('#sb [data-t=KR38]')`); await W(700);
    const t = await js('return keysOf(here())'); ok('a Bible is added beside a commentary alone', t.join() === 'KR38', t); await js('closeSheet()');
  });
  await part('jump', async () => {      // F1: while a border is dragged and let go the verse being read stays
    for (const [name, wins] of [['below', [{ t: 'KR38' }, { t: 'SBL' }]], ['beside', [{ t: 'KR38' }, { t: 'SBL' }]]]) {
      await go(wins, name === 'beside' ? `S.layout='panes'; S.tree={u2:{d:'r',k:[0,0],f:[.5,.5]}};` : `S.layout='panes';`);
      await js(`P[0].el.scrollTop+=200; P[0].touched=true`); await W(900);
      // the verse on the common line: how far that line is from it (0: the line still crosses it)
      await js(`for(const p of P){const r=p.el.getBoundingClientRect(); p.line0=common(p); p.probe=[...p.run.querySelectorAll('[data-v]')].find(e=>e.getBoundingClientRect().bottom>r.top+p.line0)}`);
      const at = () => js(`return P.map(p=>{const y=p.el.getBoundingClientRect().top+common(p), r=p.probe.getBoundingClientRect(); return Math.round(Math.max(0,r.top-y,y-r.bottom))})`);
      const d = await js(`const r=document.querySelector('.div:not(.x)').getBoundingClientRect();return [r.x+r.width/2, r.y+r.height/2]`); let during;
      await touch(d[0], d[1], name === 'below' ? [d[0], d[1] + 150] : [d[0] + 90, d[1]], { during: async () => { during = await at(); await shot('drag-' + name); } }); await W(600);
      const after = await at(); ok(`the verse stays while the border ${name} moves`, Math.max(...after) < 30, { during, after });
    }
  });
  await part('label', async () => {      // F3: the 1/2 label is not under the finger
    await go([{ t: 'KR38' }, { t: 'SBL' }], `S.layout='panes';`);
    const d = await js(`const r=document.querySelector('.div:not(.x)').getBoundingClientRect(), R=$('#panes').getBoundingClientRect();return [r.x+r.width/2, r.y+r.height/2, R.y+R.height/3]`); let e;
    await touch(d[0], d[1], [d[0], d[2] + 2], { during: async () => { e = await js(`const n=document.querySelector('#panes em');if(!n)return null;const r=n.getBoundingClientRect();return {t:n.textContent,top:r.top,bottom:r.bottom}`); await shot('label'); } });
    ok('the label stands clear of the finger', e && /1\/3/.test(e.t) && (e.bottom < d[2] - 20 || e.top > d[2] + 20), [e, d[2]]);
  });
  await part('bar', async () => {      // F4: the bar of a chosen verse goes when the search is opened or the passage left
    await go([{ t: 'KR38' }]); const pick = () => js(`const e=P[0].run.querySelector('[data-v="6"]'); PICK.verse(e); return !!PICK.on`);
    const has = await js('return Object.keys(PICK)'); console.log(has.join());
    await js(`P[0].run.querySelector('[data-v="6"] button.n').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}))`);
    const n = await mid(`P[0].run.querySelector('[data-v="6"] button.n')`); await touch(n[0], n[1]); await W(300);
    const on = await js('return !!PICK.on'); await tap(`$('#q')`); const still = await js('return !!PICK.on'); ok('the search takes the bar away', on && !still, { on, still }); await js('closeSheet()'); await W(300);
    await js(`PICK.verse('Rom', 8, 7, 'KR38')`); await W(300); const on2 = await js('return !!PICK.on'); await js('await go("John",1,1)'); ok('and going elsewhere does', on2 && !await js('return !!PICK.on'), on2);
  });
  await part('small', async () => {
    await go([{ t: 'KR38' }, { t: 'SBL' }], `S.aside=['WLC'];`); await js('S.texts=["KR38","WLC"]; await draw(S.v); S.open={}; choose()'); await W(400);      // S1
    const t = await js(`return document.querySelector('[data-aside] b')?.textContent`); ok('“Muut” says how many are open there', /^\+ ?1$/.test(t ?? ''), t); await shot('muut');
    // S2: hold and drag moves a work space; the pencil renames
    await js(`S.spaces=[{n:'A',layout:'panes',groups:[{wins:[{t:'KR38'}]}],tree:{}},{n:'B',layout:'panes',groups:[{wins:[{t:'SBL'}]}],tree:{}}]; S.open={works:true}; choose()`); await W(400);
    const a = await mid(`document.querySelector('[data-sp="0"]')`), z = await mid(`document.querySelector('[data-sp="1"]')`); await touch(a[0], a[1], [z[0], z[1] + 20], { ms: 600 });
    const l = await js('return S.spaces.map(w=>w.n).join()'), open = await js(`return !$('#sheet').hidden && !!document.querySelector('[data-sp]')`); ok('held and dragged, a work space changes places', l === 'B,A' && open, [l, open]);
    const c = await mid(`document.querySelector('[data-sp="0"]')`); await touch(c[0], c[1], null, { ms: 700 }); ok('held and let go, nothing happens', await js(`return !$('#wn') && !!document.querySelector('[data-sp]')`));
    const pen = await mid(`document.querySelector('[data-pen="0"]')`); if (pen) await touch(...pen); ok('the pencil renames', await js(`return !!$('#wn')`)); await js('closeSheet()');
  });
  const names = () => js('return S.groups.flatMap(g=>g.wins).map(same).join()'), boxes = () => js('return P.map(p=>[p.el.offsetLeft,p.el.offsetTop,p.el.offsetWidth,p.el.offsetHeight].join(" ")).join("|")');
  const three = [{ t: 'KR38' }, { t: 'SBL' }, { t: 'WLC' }], odd = `S.layout='panes'; S.views={}; S.seat={}; S.held=null; S.spaces=[]; S.tree={u3:{d:'c',k:[0,{d:'r',k:[0,0],f:[.3,.7]}],f:[.6,.4]}};`;
  const turn = async wide => { await cdp.send('Emulation.setDeviceMetricsOverride', { width: wide ? 860 : 411, height: wide ? 411 : 860, deviceScaleFactor: 1, mobile: true }); await W(1200); };
  const more = async () => { if (await js('return Object.keys(TEXTS).length>4')) return; await js(`await SRC.library(); document.querySelectorAll('details.lg').forEach(d=>d.open=true)`); await W(300); for (const n of ['BSB', 'DRC']) { await js(`document.querySelector('[data-dl=${n}]')?.click()`); await pg.waitForFunction(`!!JSON.parse(localStorage.modules||'{}')['${n}']`); await W(800); } await js('closeSheet()'); console.log(await js('return Object.keys(TEXTS).join()')); };
  await part('turned', async () => {      // L1
    await go(three, odd); const u = [await names(), await boxes()]; await turn(true); await js(`setView('level')`); await W(600); await js(`P.length; S.groups[0].wins.reverse(); await draw(S.v)`); await W(600); const w = [await names(), await boxes(), await js('return S.layout')];
    await turn(false); ok('arranging turned leaves upright as it was', String([await names(), await boxes()]) === String(u) && await js('return S.layout') === 'panes', [u, await names(), await boxes()]);
    await turn(true); ok('and turned as it was', String([await names(), await boxes(), await js('return S.layout')]) === String(w), [w, await names(), await boxes()]); await turn(false);
  });
  await part('views', async () => {      // to verse by verse and back; verses side by side arranged turned
    await go([{ t: 'KR38' }, { t: 'SBL' }], `S.layout='panes'; S.views={}; S.seat={}; S.held=null; S.tree={u2:{d:'c',k:[0,0],f:[.3,.7]}};`);
    const before = await boxes(); await js(`await setView('rows'); await setView('panes')`); await W(600); ok('there and back, the windows are as they were', await boxes() === before, [before, await boxes()]);
    await go(three, `S.layout='level'; S.views={u:'level'}; S.seat={}; S.held=null; S.spaces=[]; S.tree={};`); const u = await names();
    await turn(true); await js(`S.groups[0].wins.reverse(); await draw(S.v)`); await W(500); const w = await names(); await turn(false); ok('what is arranged turned in verses side by side stays there', await names() === u, [u, await names()]);
    await turn(true); ok('and is there when turned again', await names() === w, [w, await names()]); await turn(false); await js('S.layout="panes"; S.views={}; S.seat={}');
  });
  await part('swap', async () => {      // L5
    await more(); await go(three, odd); const before = await boxes(); await js('S.aside=[]; S.boxed=[]; S.open={aside:true};choose()'); await W(300);
    const box = k => tap(`document.querySelector('#sb [data-t="${k}"]')`);
    await box('SBL'); await W(500); await box('m:BSB'); await W(700); console.log(await names());
    ok('one taken away and another added: the same arrangement', await boxes() === before && (await names()).split(',')[1] !== 'SBL', [before, await boxes(), await names()]);
    await js('closeSheet()'); await go(three, odd); await js('S.open={aside:true};choose()'); await W(300); await box('m:DRC'); await W(700); await box('SBL'); await W(700);
    ok('added first, then one taken away: the same', await boxes() === before, [before, await boxes(), await names()]); await js('closeSheet()');
  });
  await part('added', async () => {      // L6, L7
    await more(); await go([{ t: 'KR38', fs: 15 }, { t: 'SBL', fs: 20 }, { t: 'WLC', fs: 15 }], odd); await js(`S.open={}; S.texts=['KR38','SBL','WLC','m:BSB']; await draw(S.v)`); await W(900);
    const b = await js('return P.map(p=>[p.el.offsetTop,p.el.offsetWidth,p.el.offsetHeight])'), size = await js(`return S.groups[0].wins.map(w=>w.t+':'+(w.fs??S.fs)).join()`);
    ok('the largest window is halved, the new one after it', (await names()) === "KR38,m:BSB,SBL,WLC" && Math.abs(b[0][1] - b[1][1]) < 3 && Math.abs(b[1][0] - b[0][2]) < 3, [b, await names()]);
    ok('and gets the most common size', size.includes('m:BSB:15'), size);
  });
  await part('double', async () => {      // L8
    await go([{ t: 'KR38' }, { t: 'SBL' }], `S.layout='panes';`); const m = await mid(`P[1].el.querySelector('.tag')`); await ev('touchStart', ...m); await W(50); await ev('touchEnd'); await W(90); await ev('touchStart', ...m); await W(50); await ev('touchEnd'); await W(700);
    ok('double tap on a name opens the choosing page for that window', await js('return !$("#sheet").hidden && choose.p===P[1]'), await js('return [$("#sheet").hidden, EDIT.on, P.indexOf(choose.p), String(TAG.el?.className), TAG.t]')); await js('closeSheet()');
    await go([{ t: 'KR38' }, { t: 'SBL' }], `S.layout='rows';`); const n = await mid(`[...P[0].run.querySelectorAll('.t > .l:first-child')].find(e=>{const r=e.getBoundingClientRect();return r.top>150&&r.bottom<700&&r.width&&e.parentElement.dataset.i==='1'})`); await ev('touchStart', ...n); await W(50); await ev('touchEnd'); await W(90); await ev('touchStart', ...n); await W(50); await ev('touchEnd'); await W(700);
    ok('and in verse by verse', await js('return !$("#sheet").hidden && choose.p?.win?.t') === 'SBL'); await js('closeSheet(); S.layout="panes"');
  });
  await part('edit', async () => {      // L3, work spaces
    await go(three, 'S.aside=[];' + odd); const before = await boxes(); await js('EDIT.set(true)'); await W(400); await shot('edit');
    ok('views, save and reset in the edit mode', await js('return !$("#eviews").hidden && $("#eviews").children.length===3 && !!$("#esave").textContent && !!$("#ewand").getAttribute("aria-label")'));
    await tap(`$('#esave')`); await js(`$('#wn').value='Oma'`); await tap(`$('#sb [data-wk]')`); ok('saved as a new work space', await js('return S.spaces.map(w=>w.n).join()') === 'Oma');
    await tap(`$('#ewand')`); await W(600); const reset = await boxes(); ok('reset gives even windows', reset !== before && await js('return P.every(p=>p.el.offsetWidth>150&&p.el.offsetHeight>150)'), reset);
    await js('EDIT.set(false); EDIT.open(S.spaces[0])'); await W(900); ok('the work space brings its arrangement back', await boxes() === before, [before, await boxes()]);
    await js('S.open={};choose()'); await W(300); await js(`S.tree={}; S.texts=['KR38','SBL']; await draw(S.v); choose.base=null; closeSheet(); choose()`); await W(600); await tap(`document.querySelector('#sb [data-t=WLC]')`); await W(900);
    ok('the number changes and a work space has just these: its arrangement', await boxes() === before, [before, await boxes(), await names()]); await js('closeSheet(); S.spaces=[]');
  });
  await part('looks', async () => {      // S3, S4
    await js(`await SRC.library(); document.querySelectorAll('details.lg').forEach(d=>d.open=true)`); await W(300);
    for (const n of ['Fathers', 'Targum']) { await js('document.querySelector("[data-dl=' + n + ']")?.click()'); await pg.waitForFunction('!!JSON.parse(localStorage.modules||"{}").' + n).catch(() => console.log('not downloaded', n)); await W(800); }
    await js('closeSheet()');
    await go([{ t: 'KR38' }, { com: { OT: 'm:Fathers', NT: 'm:Fathers' } }]); await W(1500); await shot('fathers'); await tap(`document.querySelector('.fsw button')`); await W(700); ok('the button in the window opens the list of authors', await js('return !$("#sheet").hidden && !!document.querySelector("#sb [data-f]")')); await shot('fathers-list'); await js('closeSheet()');
    await go([{ t: 'KR38' }, { com: { OT: 'm:Targum', NT: 'm:Targum' } }], '', 'Ruth', 1, 1); await W(1500); await shot('targum'); ok('the aleph is small', await js('return document.querySelector(".alw .al i")?.offsetHeight') <= 20);
  });
  await part('settings', async () => {      // 6: one line for each setting; the plan can be changed, and seen whole
    await go([{ t: 'KR38' }], 'S.open={}; S.plans=[];'); await js('options()'); await W(500); await shot('settings-closed');
    ok('the groups closed', await js('return $("#sb").querySelectorAll("[data-grp][aria-expanded=false]").length===4 && !$("#sb .set")'));
    for (const g of ['gread', 'grefs', 'orig', 'ginfo']) { await tap('$("#sb [data-grp=' + g + ']")'); }
    const rows = await js('return [...$("#sb").querySelectorAll(".set")].map(e=>[e.querySelector("button").textContent, Math.round(e.offsetHeight), e.scrollWidth>e.clientWidth])'); ok('one line each', rows.length >= 7 && rows.every(r => r[1] < 60 && !r[2]), rows); await shot('settings-open');
    await tap('$("#sb [data-why=nums]")'); ok('a tap on a name explains it', await js('return !!$("#sb .why")'));
    await tap('$("#sb [data-set=theme][data-val=dark]")'); ok('and the settings still change', await js('return S.theme') === 'dark'); await js('S.theme="auto"; look()');
    await tap('$("#sb [data-plan]")'); await W(700); await tap('$("#sb [data-pgo]")'); await W(900); await shot('plan-running');
    await js('S.plans[0].done=20; S.plans[0].from=dayAfter(planToday(),-20); S.plans[0].to=dayAfter(planToday(),344); await planReady(); await planSheet(0)'); await W(700);
    await tap('$("#sb [data-pwhole]")'); await W(900); const whole = await js('return [$("#sb").querySelectorAll(".pday").length, $("#sb").querySelectorAll(".pday.past").length, !!$("#sb .pday.now"), $("#sb .lab")?.textContent]'); ok('the whole plan day by day', whole[0] === 365 && whole[1] === 20 && whole[2], whole); await shot('plan-whole');
    await tap('$("#sh [data-back]")'); await W(700); const first = await js('return PLAN.on[0].made.t.flat().length');
    await tap('$("#sb [data-pedit]")'); await W(900); await shot('plan-change'); await tap('$("#sb [data-pm=NT]")'); await W(900);
    await tap('$("#sb [data-pace=\\"ps:month\\"]")'); await W(900); await tap('$("#sb [data-psaveit]")'); await W(900);
    const p = await js('const p=S.plans[0]; return {was:p.was, done:p.done, ps:p.ps, n:Object.keys(p.gone??{}).length, t:PLAN.on[0].made.t.flat().length, day:PLAN.on[0].day.map(x=>x.b+x.c)}'); ok('a begun plan is changed, what is read kept', p.was === 20 && p.done === 0 && p.ps === 'month' && p.n > 20 && p.t < first && p.day.some(x => /^Ps/.test(x)), p); await shot('plan-changed');
    await js('closeSheet(); S.plans=[]; await planReady(); await draw(S.v)');
  });
  await part('pinch', async () => {      // two fingers: smaller and larger, the verses stay (broke in the first build of 0.36)
    await go([{ t: 'KR38' }, { t: 'SBL' }], 'S.layout="panes"; S.fs=19;', 'John', 1, 18);
    const at = 'return P.map(p=>{const y=p.el.getBoundingClientRect().top+line(p), x=[...p.run.querySelectorAll("[data-v]")].find(x=>x.getBoundingClientRect().bottom>y); return x.closest("section").dataset.c+":"+x.dataset.v}).join(" ")', was = await js(at);
    const two = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: d ? [{ x: 120, y: 450 - d / 2, id: 0 }, { x: 200, y: 450 + d / 2, id: 1 }] : [] }), pinch = async (a, b) => { await two('touchStart', a); for (let i = 1; i <= 15; i++) { await two('touchMove', a + (b - a) * i / 15); await W(30); } await two('touchEnd'); await W(1200); };
    await pinch(500, 300); const small = await js('return S.fs'); await pinch(300, 500); const big = await js('return S.fs'), now = await js(at);
    ok('pinching makes the text smaller and larger', small < 17 && big > small + 2, [small, big]); ok('the verses stay', now === was, [was, now]); await js('S.fs=19; save()');
  });
  await part('pair', async () => {      // a pair added from the choosing page goes to the end of windows alike in size
    await go([{ t: 'KR38' }, { t: 'SBL' }], 'S.layout="panes"; S.spaces=[];'); await js('S.open={}; S.texts=[...S.texts,"WLC"]; await draw(S.v)'); await W(600); ok('the new window is the last', await js('return S.texts.at(-1)') === 'WLC', await js('return S.texts'));
  });
  ok('no errors', !errors.length, errors);
} finally { await b.close(); server.kill(); }
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);

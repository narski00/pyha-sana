// The faults and small wishes of 30 Dec 2026, in Chrome without a window.
//   node app/build_web.mjs; node app/test/wishes30.mjs
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = 8796, W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 411, height: 860 }, hasTouch: true, isMobile: true })).newPage(), errors = []; let bad = 0; pg.on('pageerror', e => errors.push(String(e)));
const js = x => pg.evaluate(`(async()=>{${x}})()`), ok = (name, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', name, JSON.stringify(more).slice(0, 500)); };
const cdp = await pg.context().newCDPSession(pg);
const go = async (wins, more = '') => { await js(`closeSheet(); EDIT.set(false); S.groups=[{b:'Rom',c:8,v:1,wins:${JSON.stringify(wins)}}]; S.g=0; S.tree={}; S.seat={}; S.layout='panes'; ${more} await draw(1)`); await W(900); };
const part = async (name, f) => { try { await f(); } catch (e) { ok(name + ' ran', false, String(e)); } };
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0'); await W(900);
  await part('name', async () => {      // the frame of the workspace's name stays inside the box: outside it the sheet's edges cut it off
    await go([{ t: 'KR38' }, { t: 'SBL' }], 'S.spaces=[];'); await js(`choose(); S.open={works:true}; choose(); document.querySelector('[data-spn]').click()`); await W(400);
    const o = await js(`const s=getComputedStyle(document.querySelector('#wn')); return [s.outlineStyle, parseFloat(s.outlineOffset)+parseFloat(s.outlineWidth)]`);
    ok('the frame of the name box is inside it', o[0] === 'solid' && o[1] <= 0, o);
  });
  const find = async q => { await js(`closeSheet(); document.querySelector('#q').focus()`); await W(300); await js(`const q=document.querySelector('#q'); q.value=${JSON.stringify(q)}; q.blur(); q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))`); await W(1500); await pg.waitForFunction(`!/Etsitään/.test(document.querySelector('#fb').textContent)`); await W(3000);
    return js(`const offer=[...document.querySelectorAll("#offer button")].map(e=>e.textContent); const m={}; for(const e of document.querySelectorAll('#fb .res')) (m[e.dataset.t]??=[]).push(e.querySelector('b').textContent); return {offer, m, chips:[...document.querySelectorAll('#fb [data-in]')].map(e=>e.textContent)}`); };
  await part('search', async () => {      // Latin letters find Greek and Hebrew whether or not such a text is open
    await go([{ t: 'KR38' }]); let r = await find('erastos'); ok('erastos: the Greek verses with only a Finnish text open', r.m.SBL?.length === 3, r);
    await go([{ t: 'KR38' }, { t: 'SBL' }]); r = await find('erastos'); ok('erastos: and with the Greek text open', r.m.SBL?.length === 3 || r.offer.some(x => /SBL.*3/.test(x)), r);
    await go([{ t: 'KR38' }]); r = await find('ei'); ok('ei: the Greek is offered above the Finnish hits', r.offer.some(x => /SBLGNT: ει/.test(x)) && r.m.KR38?.length && !r.m.SBL, {offer:r.offer,chips:r.chips});
    await go([{ t: 'KR38' }]); r = await find('rakkaus'); ok('a Finnish word brings no guessed Hebrew or Greek', r.m.KR38?.length > 0 && !r.m.SBL && !r.m.WLC, {offer:r.offer});
    r = await find('rauha'); ok('rauha: no Hebrew in the list', r.m.KR38?.length > 0 && !r.m.WLC, {offer:r.offer,chips:r.chips});
    r = await find('uskko'); ok('a slip of the finger brings no Hebrew', !r.m.WLC, r);
    r = await find('erastos'); await js("document.querySelector('#fb .res[data-t=SBL]').click()"); await W(900); ok('a Greek hit opens in the reader\'s own text', (await js('return keysOf(here()).join()')) === 'KR38');
    await go([{ t: 'KR38' }]); r = await find('bereshit'); ok('a Hebrew word in Latin letters', r.m.WLC?.length > 0, r.chips);
    await js('closeSheet()');
  });
  const pinch = async el => { const [x, y] = await js(`const r=${el}.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]`), at = d => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(30) }); for (let d = 34; d <= 75; d += 5) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d) }); await W(40); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(900); };
  await part('pinch', async () => {      // verse by verse and side by side a pinch in one window changes all
    for (const [view, wins] of [['level', [{ t: 'KR38' }, { t: 'SBL' }]], ['rows', [{ t: 'KR38' }, { t: 'SBL' }, { t: 'WLC' }]], ['panes', [{ t: 'KR38' }, { t: 'SBL' }]]]) {
      await go(wins, `S.layout='${view}'; S.fs=17;`); const before = await js('return P.map(fsOf)'); await pinch('P[0].el'); const after = await js('return P.map(fsOf)');
      ok(`${view}: a pinch in the first window`, after[0] > before[0] + 1 && (view === 'panes' ? after.slice(1).every((f, i) => f === before[i + 1]) : after.every(f => f === after[0])), { before, after });
    }
    await js('S.fs=17; S.layout="panes"');
  });
  await part('library', async () => {      // it says at once that it is loading
    await go([{ t: 'KR38' }]); const t = await js(`choose(); SRC.library(); return document.querySelector('#sb').textContent`); ok('the library says Ladataan at once', t.trim() === 'Ladataan…', t.slice(0, 60)); await W(3000); await js('closeSheet()');
  });
  await part('closed', async () => {      // a window closed by mistake can be had back
    const wins = () => js('return S.groups.flatMap(g=>g.wins.map(w=>w.t))'), back = () => js(`const b=document.querySelector('#toast:not([hidden]) button'); const t=document.querySelector('#toast').textContent; b?.click(); return b ? t : null`);
    for (const [how, act] of [['two fingers held', 'aside(P[1])'], ['dragged or binned', 'shut([P[1]])'], ['Sulje ikkuna', `choose(P[1]); document.querySelector('#sb [data-x], #sh [data-x]').click()`]]) {
      await go([{ t: 'KR38' }, { t: 'SBL' }, { t: 'WLC' }]); await js(`P[1].win.fs=21; $('#toast').hidden=true; ${act}`); await W(600); const gone = await wins(), said = await back(); await W(800); const after = await wins(), fs = await js('return P[1].win.fs');
      ok(`${how}: the window can be had back`, gone.length === 2 && said === 'Ikkuna poistettuKumoa' && after.join() === 'KR38,SBL,WLC' && fs === 21, { gone, said, after, fs });
    }
    await go([{ t: 'KR38' }, { t: 'SBL' }]); await js("shut([P[1]])"); await js("await go('Ps',23,1)"); await W(900); await back(); await W(900); const at = await js('return [here().b, here().c, S.groups.flatMap(g=>g.wins.map(w=>w.t)).join()]'); ok('Kumoa leaves the reading where it is', at.join(' ') === 'Ps 23 KR38,SBL', at);
    await go([{ t: 'KR38' }, { t: 'SBL' }]); await js("EDIT.set(true); shut([P[1]])"); await W(600); const hit = await js("const t=document.querySelector('#toast').getBoundingClientRect(); return [...document.querySelectorAll('#eside button, #ebin, #edit button:not(.card button)')].filter(e=>{const r=e.getBoundingClientRect(); return r.width && !e.closest('#cards') && r.top<t.bottom && r.bottom>t.top && r.left<t.right && r.right>t.left}).map(e=>e.id)"); ok('the notice covers no button of edit mode', !hit.length, hit); await js('EDIT.set(false)');
    ok('the button of edit mode says what it saves', (await js(`EDIT.set(true); const t=$('#esave').textContent; EDIT.set(false); return t`)) === 'Tallenna työpöytä');
  });
  ok('no errors', !errors.length, errors);
} finally { await b.close(); server.kill(); }
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);

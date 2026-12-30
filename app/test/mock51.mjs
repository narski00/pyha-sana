// The mock-up items of 30 Dec 2026 (mockup/wishes30.html), in Chrome without a window.
//   node app/build_web.mjs; node app/test/mock51.mjs [part]
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = 8797, W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 411, height: 860 }, hasTouch: true, isMobile: true })).newPage(), errors = []; let bad = 0; pg.on('pageerror', e => errors.push(String(e)));
const js = x => pg.evaluate(`(async()=>{${x}})()`), ok = (name, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', name, JSON.stringify(more).slice(0, 500)); };
const cdp = await pg.context().newCDPSession(pg);
const go = async (wins, more = '') => { await js(`closeSheet(); EDIT.set(false); S.groups=[{b:'Rom',c:8,v:1,wins:${JSON.stringify(wins)}}]; S.g=0; S.tree={}; S.seat={}; S.layout='panes'; ${more} await draw(1)`); await W(900); };
const part = async (name, f) => { if (process.argv[2] && process.argv[2] !== name) return; try { await f(); } catch (e) { ok(name + ' ran', false, String(e)); } };
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0'); await W(900);
  const tap = async sel => { await js(`document.querySelector(${JSON.stringify(sel)}).click()`); await W(600); };
  const cards = () => js(`return [...document.querySelectorAll('#cards .card>button:first-child')].map(e=>e.textContent)`), sizes = () => js(`return P.map(p=>Math.round(fsOf(p)))`);
  await part('edit', async () => {
    await go([{ t: 'KR38' }, { t: 'WLC|SBL' }], 'S.fs=17;S.spaces=[];delete S.inUse;'); await js('EDIT.set(true)'); await W(500);
    let c = await cards(); ok('a card names both translations of a pair', /WLC\S* \/ SBL/.test(c.join('|')), c);
    ok('undo is off before anything is changed', await js(`return document.querySelector('#eundo').disabled`));
    const xy = await js(`const r=document.querySelector('.card[data-i="0"] .sz').getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]`); await pg.touchscreen?.tap(...xy); if (!pg.touchscreen) for (const type of ['touchStart', 'touchEnd']) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: xy[0], y: xy[1] }] }); await W(700);
    ok('a tap on the number opens the strip below it', await js(`const f=document.querySelector('#efloat'), r=f.getBoundingClientRect(), z=document.querySelector('.card[data-i="0"] .sz').getBoundingClientRect(); return !f.hidden && r.top>=z.bottom && r.top-z.bottom<10 && r.height<=36 && document.querySelector('#sheet').hidden`));
    await tap('#efloat [data-s="1"]'); await tap('#efloat [data-s="1"]'); let s = await sizes(); ok('+ makes that window’s text larger', s[0] === 19 && s[1] === 17, s);
    await tap('#efloat [data-all]'); s = await sizes(); ok('the symbol gives all windows that size', s.join() === '19,19', s);
    await tap('#eundo'); s = await sizes(); ok('undo: as when the cards were opened', s.join() === '17,17' && await js('return EDIT.on'), s);
    await js(`shut([P[1]])`); await W(600); await tap('#eundo'); ok('undo brings back a window thrown away', (await js(`return S.groups.flatMap(g=>g.wins).map(w=>w.t).join()`)) === 'KR38,WLC|SBL');
    const shot = async n => { if (process.env.SHOTS) fs.writeFileSync(process.env.SHOTS + '/' + n + '.png', Buffer.from((await cdp.send('Page.captureScreenshot')).data, 'base64')); }; await tap('.card[data-i="0"] .sz'); await shot('edit'); await tap('#cards'); await tap('#ewand'); ok('the wand arranges and can be undone', await js(`return EDIT.on`));
    await tap('#cards'); ok('a tap elsewhere closes the strip', await js(`return document.querySelector('#efloat').hidden`)); await js('EDIT.set(false)');
  });
  await part('spaces', async () => {
    await go([{ t: 'KR38' }, { t: 'SBL' }], 'S.fs=17;S.spaces=[];delete S.inUse;delete S.sig;'); await js(`EDIT.set(true)`); await W(300); await tap('#esave'); await js(`document.querySelector('#wn').value='Perus'`); await tap('[data-wk]'); await js('EDIT.set(false)');
    const look = () => js(`closeSheet(); S.open={works:true}; choose(); await new Promise(r=>setTimeout(r,500)); const i=document.querySelector('.works .item'); return [i.className, !!i.querySelector('[data-spsave]'), getComputedStyle(i).borderTopStyle]`);
    let r = await look(); ok('the workspace in use has a red frame', r.join() === 'item use,false,solid', r);
    await js(`closeSheet(); P[0].win.fs=23; await draw(1)`); r = await look(); ok('changed: dashed, with a save button', r.join() === 'item use ch,true,dashed', r);
    if (process.env.SHOTS) fs.writeFileSync(process.env.SHOTS + '/spaces.png', Buffer.from((await cdp.send('Page.captureScreenshot')).data, 'base64')); await tap('[data-spsave]'); ok('saving asks first', await js(`return !!document.querySelector('[data-wo]') && S.spaces[0].groups[0].wins[0].fs===undefined`)); await tap('[data-wo]'); r = await look(); ok('saved: solid again', r.join() === 'item use,false,solid', r);
    await js(`closeSheet(); S.spaces.push({...S.spaces[0], n:'Toinen'}); S.open={works:true}; choose()`); await W(300); await tap('[data-sp="1"]'); r = await look(); ok('a workspace just opened is unchanged', await js(`return document.querySelectorAll('.works .item.use').length===1 && !document.querySelector('.works .item.ch')`));
    await go([{ t: 'KR38|SBL' }, { t: 'WLC' }]); await js(`choose(P[0])`); await W(400); const h = await js(`return document.querySelector('#sb .vh .lab').textContent`); ok('the choosing page names both', /\//.test(h), h);
  });
  const touch = async sel => { const xy = await js(`const r=document.querySelector(${JSON.stringify(sel)}).getClientRects()[0]; return [r.x+r.width/2,r.y+r.height/2]`); for (const type of ['touchStart', 'touchEnd']) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: xy[0], y: xy[1] }] }); await W(900); };
  const shot = async n => { if (process.env.SHOTS) fs.writeFileSync(process.env.SHOTS + '/' + n + '.png', Buffer.from((await cdp.send('Page.captureScreenshot')).data, 'base64')); };
  const find = async q => { await js(`closeSheet(); document.querySelector('#q').focus()`); await W(300); await js(`const q=document.querySelector('#q'); q.value=${JSON.stringify(q)}; q.blur(); q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))`); await W(1500); await pg.waitForFunction(`!/Etsitään/.test(document.querySelector('#fb').textContent)`); await W(3000);
    return js(`const offer=[...document.querySelectorAll("#offer button")].map(e=>e.textContent); const m={}; for(const e of document.querySelectorAll('#fb .res')) (m[e.dataset.t]??=[]).push(e.querySelector('b').textContent); return {offer, m, chips:[...document.querySelectorAll('#fb [data-in]')].map(e=>e.textContent)}`); };
  await part('word', async () => {
    await go([{ t: 'SBL' }], 'S.fs=19;'); await js("await go('Gal',2,16)"); await W(1200);
    const xy = await js(`const e=[...document.querySelectorAll('#panes [data-v="16"]')].flatMap(v=>[...v.querySelectorAll('.ws')]).find(e=>/δικαιοῦται/.test(e.textContent)), n=document.createTreeWalker(e,4); let t; while((t=n.nextNode())) { const i=t.data.indexOf('δικαιοῦται'); if(i>=0){const r=document.createRange(); r.setStart(t,i); r.setEnd(t,i+10); const q=r.getClientRects()[0]; return [q.x+q.width/2,q.y+q.height/2];} }`); for (const type of ['touchStart', 'touchEnd']) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: xy[0], y: xy[1] }] }); await W(6000);
    const b = await js("return [...document.querySelectorAll('#pop [data-occ]')].map(e=>e.textContent)"); ok('the popup offers all forms and this form, with numbers', b.length === 2 && /· \d+/.test(b[0]) && /· \d+/.test(b[1]) && parseInt(b[0].split('· ')[1]) > parseInt(b[1].split('· ')[1]), b); await shot('word'); ok('the dictionary and the two links stand on one row at 411 px', await js('return new Set([...document.querySelectorAll("#pop .lks button")].map(x=>Math.round(x.getBoundingClientRect().top))).size===1'));
    await tap('#pop [data-occ="1"]'); await W(4000); const n = await js("return [document.querySelector('#q').value, document.querySelectorAll('#fb .res').length]"); ok('a link searches in the app', /δικαιοῦται/.test(n[0]) && n[1] > 0, n);
  });
  await part('hits', async () => {
    await go([{ t: 'KR38' }]); await find('erastos'); ok('a Greek hit has a button for the translation', await js("return document.querySelectorAll('#fb [data-tr]').length===3"));
    await tap('#fb [data-tr]'); const tr = await js("return document.querySelector('#fb .trv:not([hidden])')?.textContent"); ok('it unfolds the verse in the translation', /Erastu/.test(tr), tr);
    await touch('#fb .res [data-wi] mark'); const gl = await js("return [!document.querySelector('#pop').hidden, document.querySelector('#pop .gl')?.textContent, !document.querySelector('#find').hidden]"); ok('a tap on a word of a hit: its gloss, the list stays', gl[0] && gl[1] && gl[2], gl); await shot('hits');
    await js('closePop()'); await tap('#fb .res b'); await W(900); const r = await js("return [document.querySelector('#find').hidden, document.querySelector('#ret').textContent]"); ok('the verse opens, with the way back', r[0] && /hakuun/.test(r[1]), r);
    await tap('#ret'); const l = await js("return [!document.querySelector('#find').hidden, document.querySelector('#q').value, document.querySelectorAll('#fb .res').length, !document.querySelector('#fb .trv').hidden]"); ok('back: the list as it was', l[0] && l[1] === 'erastos' && l[2] === 3 && l[3], l);
  });
  await part('refs', async () => {
    const look = () => js("const s=P[0].el, a=[...s.querySelectorAll('.xr')].filter(x=>x.offsetParent&&x.getClientRects().length); const p=s.querySelector('.t'); return {n:a.length, margin:a.filter(x=>x.classList.contains('xm')).length, text:a[0]?.textContent, paras:s.querySelectorAll('section[data-b=Gal][data-c=\"2\"] p.t').length}");
    await go([{ t: 'KR38' }], "S.refs=true;S.xr='page';S.fs=17;"); await js("await go('Gal',2,15)"); await W(1200); let r = await look(); ok('as before: no references in the text', r.n === 0, r); const paras = r.paras;
    await js("S.xr='after'; await draw(15)"); await W(1200); r = await look(); ok('after the verse, the paragraphs as they were', r.n > 3 && !r.margin && r.paras === paras, r); await shot('after');
    await js("S.xr='margin'; await draw(15)"); await W(1200); r = await look(); ok('in the margin, the paragraphs as they were', r.n > 3 && r.margin === r.n && r.paras === paras, r); await shot('margin');
    await js("for (const b of document.querySelectorAll('#panes .xr.xm button')) { const r = b.getBoundingClientRect(); if (r.top > 120 && r.bottom < 700) { b.id = 'xrt'; break; } }"); await touch('#xrt'); ok('a tap on a reference opens the passage', await js("return !document.querySelector('#ref').hidden")); await js('closeRef()');
    await go([{ t: 'KR38' }, { t: 'SBL' }], "S.layout='panes';"); await js("await go('Gal',2,15)"); await pg.setViewportSize?.({ width: 300, height: 860 }); await W(1500); r = await look();
    await js("S.xr='page'; await draw(15)");
  });
  await part('setting', async () => {
    await go([{ t: 'KR38' }]); await js("S.refs=true;S.open={grp:1,refsGrp:true}; S.open.from=1; await options()"); await W(400);
    const g = await js("const b=[...document.querySelectorAll('#sb [data-grp]')]; for (const x of b) { document.querySelector('#sb [data-grp=\"'+x.dataset.grp+'\"]')?.click(); await new Promise(r=>setTimeout(r,200)); if (document.querySelector('#sb [data-set=xr]')) break; } return [...document.querySelectorAll('#sb [data-set=xr]')].map(e=>e.textContent)");
    ok('the setting has three choices', g.length === 3, g); await js("document.querySelector('#sb [data-val=margin]').click()"); await W(900); ok('and takes effect', await js("return S.xr==='margin' && !!document.querySelector('#panes .xr.xm')")); await js("S.xr='page'; closeSheet(); await draw(1)");
  });
  await part('papyrus', async () => { const t = await js("return [witness('𝔓⁴⁶'), witness('𝔓⁶⁶*')]"); ok('a papyrus is told with its date', /Papyrus 46, n\. 200–225 jKr\./.test(t[0]) && /Papyrus 66, n\./.test(t[1]), t); });
  await part('faults', async () => {
    await go([{ t: 'KR38' }, { t: 'WLC' }]); await find('חָנֵּנִי אֱלֹהִים'); await js("const h=[...document.querySelectorAll('#fb .res[data-t=WLC]')].find(e=>/51:/.test(e.querySelector('b').textContent)); h.id='ps'; h.closest('.hrow').scrollIntoView({block:'center'})"); await js("let n=document.querySelector('#ps').closest('.hrow').nextElementSibling; while(n&&!n.dataset.tr) n=n.nextElementSibling; n.click()"); await W(900);
    const tr = await js("return document.querySelector('#fb .trv:not([hidden])')?.textContent"); ok('a psalm’s hit unfolds the whole verse, not only the title', tr?.length > 80, tr);
    await touch('#ps [data-wi] mark'); ok('and its words open their gloss', await js("return !document.querySelector('#pop').hidden"));
    await js("closePop(); find.search('\"ὁ\"')"); await W(6000); ok('a word of one letter is searched', (await js("return document.querySelectorAll('#fb .res').length")) > 0);
    await go([{ t: 'WLC' }], "S.refs=true; S.xr='after';"); await js("await go('Ps',51,1)"); await W(1500);
    const x = await js("const l=[...P[0].el.querySelectorAll('section[data-c=\"51\"] .xr')]; return [l.map(e=>e.closest('[data-v]').dataset.v), getComputedStyle(l[0]).direction]"); ok('Hebrew: references read left to right, once a verse', x[1] === 'ltr' && new Set(x[0]).size === x[0].length, x); await js("S.xr='page'");
    await go([{ t: 'KR38' }, { t: 'SBL' }], 'S.fs=20;S.spaces=[];delete S.inUse;delete S.sig;'); await js('EDIT.set(true)'); await W(300); await tap('#esave'); await js("document.querySelector('#wn').value='Iso'"); await tap('[data-wk]'); await js('EDIT.set(false); S.fs=15; await draw(1); EDIT.open(S.spaces[0])'); await W(900); ok('a workspace keeps the size of text', (await js('return S.fs')) === 20);
    await js('EDIT.set(true)'); await W(500); const xy = await js("const r=document.querySelector('.card[data-i=\"0\"] .sz').getBoundingClientRect(), q=document.querySelector('.card[data-i=\"1\"]').getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,q.x+q.width/2,q.y+q.height/2]");
    const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await send('touchStart', xy[0], xy[1]); for (let i = 1; i <= 8; i++) { await send('touchMove', xy[0] + (xy[2] - xy[0]) * i / 8, xy[1] + (xy[3] - xy[1]) * i / 8); await W(50); } await send('touchEnd'); await W(900);
    ok('a card is dragged by its number', (await js('return P.map(p=>p.win.t).join()')) === 'SBL,KR38', await js('return P.map(p=>p.win.t).join()')); await js('EDIT.set(false)');
  });
  ok('no errors', !errors.length, errors);
} finally { await b.close(); }
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);

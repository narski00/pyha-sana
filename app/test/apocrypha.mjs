// The Apocrypha in three parts with their notes, in the real page, in Chrome without a window.
//   node app/build_web.mjs; node app/test/apocrypha.mjs [folder for screenshots]
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('../../mockup/try/browser.js'), PORT = 8799, shots = process.argv[2], W = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['app/test/server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); process.on('exit', () => server.kill()); await W(700);
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 411, height: 860 }, hasTouch: true, isMobile: true, colorScheme: 'light' })).newPage(), errors = []; let bad = 0; pg.on('pageerror', e => errors.push(String(e)));
const js = x => pg.evaluate(`(async()=>{${x}})()`), ok = (name, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', name, JSON.stringify(more).slice(0, 900)); }, shot = async n => { if (shots) await pg.screenshot({ path: join(shots, n + '.png') }); };
const open = async () => { await js(`closeSheet(); $('#q').blur(); $('#q').focus()`); await W(900); };
const parts = () => js(`return [...$('#fb').querySelectorAll('.lab')].filter(l=>l.querySelector('[data-ap]')).map(l=>[l.textContent.trim(),[...l.nextElementSibling.children].map(k=>k.dataset.b)])`);
const note = async k => { await js(`const e=$('#fb [data-ap="${k}"]');e.scrollIntoView({block:'start'})`); await W(200); await js(`$('#fb [data-ap="${k}"]').click()`); await W(300); return js(`return $('#pop').hidden?'':$('#pop').innerText`); };
try {
  await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction('typeof S!=="undefined"&&window.SRC&&P.length>0'); await W(900);
  await open(); let p = await parts(); ok('KR 33/38 alone: only its twelve', p.length === 1 && p[0][1].length === 12, p);
  await js(`closeSheet(); await SRC.library(); document.querySelectorAll('details.lg').forEach(d=>d.open=true); document.querySelector('[data-dl=LXX]').click()`);
  await pg.waitForFunction(`!!JSON.parse(localStorage.modules||'{}').LXX`, null, { timeout: 90000 }); await W(1500);
  await open(); p = await parts(); await shot('parts');
  ok('with the Septuagint: three parts', p.map(x => x[0]).join('|') === 'Vanhan testamentin apokryfikirjat|Muut idän kirkkojen kirjat|Septuagintan liite', p);
  ok('each book in its part', p[0]?.[1].length === 12 && p[1]?.[1].every(x => ['1Esd', '3Macc', 'AddPs', '4Macc'].includes(x)) && p[1][1].at(-1) === '4Macc' && p[2]?.[1].every(x => ['PssSol', 'Odes'].includes(x)), p);
  let t = await note(0); await shot('note-luther');
  ok('the first note has Biblia 1776 and Luther', /ei ole Hebrean Bibliassa/.test(t) && /Biblia 1776/.test(t) && /hyviä lukea/.test(t) && /Oma suomennoksemme/.test(t), t);
  t = await note(0); ok('a second tap closes it', t === '', t);
  t = await note(1); ok('the eastern books', /eivätkä Rooman/.test(t) && /liitteenä/.test(t), t); await shot('note-east');
  t = await note(2); ok('the appendix', /Salomon psalmit/.test(t) && /Manassen rukous/.test(t), t); await shot('note-lxx');
  await js(`$('#fb').scrollTop -= 40`); await W(300); ok('scrolling closes the note', await js(`return $('#pop').hidden`));
  await note(2); await js(`$('#q').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); ok('and a touch of the search field', await js(`return $('#pop').hidden`));
  await note(2); await js('closeSheet()'); ok('so does leaving the page', await js(`return $('#pop').hidden`));
  for (const [l, re] of [['en', /useful and good to read/], ['sv', /nyttiga och goda att läsa/]]) { await js(`S.lang='${l}'; await draw(S.v)`); await open(); t = await note(0); ok('in ' + l, re.test(t), t); await shot('note-' + l); }
} catch (e) { bad++; console.log('FAIL', String(e.stack ?? e).slice(0, 900)); }
ok('no errors', !errors.length, errors); await b.close(); server.kill(); process.exit(bad ? 1 : 0);

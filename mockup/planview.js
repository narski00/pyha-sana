'use strict';
/* The reading plans on the screen. Nothing of them shows until one is begun (settings). Then: a line for each above the list of books, and in the text, where a passage of the day ends, the way on to the next.
   The arithmetic is in plan.js. S.plans: the plans; open: which passages of the day (their numbers) have been read. PLAN.on: the same plans worked out, { p, made, now, day }, in the same order. */
const PLAN = { on: [], made: new Map(), ends: new Map() };
const planToday = () => PLAN.today ?? isoDay(new Date());
/** The plans worked out; each again only when it has changed */
async function planReady() {
  if (S.plan) { S.plans = [S.plan]; delete S.plan; } S.plans ??= [];      // there used to be one
  if (S.plans.filter(planUpgrade).length) save();
  const D = S.plans.length ? await planData() : null; if (!D) { PLAN.ends = new Map(); return PLAN.on = []; }
  // from here on without a pause: two windows drawn at once would each add their links to the same list (seen 26 Dec: "Ps 1 ›" twice)
  PLAN.on = S.plans.map(p => {
    const key = JSON.stringify([p.o, p.t, p.from, p.to, p.wd, p.at, p.ps, p.pr, p.psAt, p.prAt, p.gone, p.was]), made = PLAN.made.get(key) ?? planMade(p, D); PLAN.made.set(key, made);
    let now = planNow(p, planToday()); while (!now.over && !planDay(made, p.done).length) { p.done++; now = planNow(p, planToday()); }      // a day on which nothing falls is no day
    return { p, made, now, day: now.over ? [] : planDay(made, p.done) };
  });
  const ends = PLAN.ends = new Map(); PLAN.on.forEach((x, k) => x.day.forEach((y, i) => { const at = `${y.b}.${y.c2}.${y.v2}`; ends.set(at, [...(ends.get(at) ?? []), [k, i]]); })); return PLAN.on;
}
const planData = () => PLAN.data ??= fetch('data/plan.json').then(r => r.ok ? r.json() : null).catch(() => { PLAN.data = null; return null; });
const planParts = () => ({ OT: T('ot'), NT: T('nt'), PS: T('psalms'), PR: bname('Prov'), AP: T('pAP') });
/** The name given to it. Without one: a ready-made plan has its name; one's own is called by what is read: "VT 1× · UT 3×" */
const planTitle = p => { if (p.name) return p.name; if (!p.t) return T('po')[p.o]?.[0] ?? T('plan'); const n = planTimes(p.t), s = { OT: T('otl'), NT: T('ntl'), PS: bname('Ps', true), PR: bname('Prov', true), AP: T('pAP') }; return Object.keys(s).filter(k => n[k]).map(k => `${s[k]} ${n[k]}×`).join(' · '); };
/** "Luuk 7:24–8:21", with the numbers that KR 1933/38 prints when it is being read */
async function planName(x) {
  const n = bname(x.b, 1); if (x.whole) return `${n} ${x.c}${x.c2 > x.c ? '–' + x.c2 : ''}`;
  const lab = async (c, v) => { const l = S.texts[0] === 'KR38' ? (await verses('KR38', x.b, c)).find(y => y[0] === v)?.[1] ?? v : v; return /:/.test(l) ? String(l) : `${c}:${l}`; }, a = await lab(x.c, x.v), z = await lab(x.c2, x.v2);
  return `${n} ${a}–${a.split(':')[0] === z.split(':')[0] ? z.split(':')[1] : z}`;
}
const planRead = (k, i) => (S.plans[k].open ?? []).includes(i), planLeft = (k, i) => PLAN.on[k].day.findIndex((x, j) => j !== i && !planRead(k, j));
/** In the text, after the last verse of a passage */
async function planEnd(b, c, v) {
  if (S.plansOn === false) return ''; let h = ''; for (const [k, i] of PLAN.ends.get(`${b}.${c}.${v}`) ?? []) { if (planRead(k, i)) continue; const n = planLeft(k, i); h += `<button class="pend" data-plan="${k}.${i}">${n < 0 ? T('pdone') + ' ✓' : esc(await planName(PLAN.on[k].day[n])) + ' ›'}</button>`; } return h;
}
/** A passage has been read to its end: on to the next, or the day is done */
async function planNext(at) {
  const [k, i] = at.split('.').map(Number), x = PLAN.on[k]?.day[i]; if (!x) return; const n = planLeft(k, i), p = S.plans[k];
  if (n < 0) return planDayDone(k); const next = PLAN.on[k].day[n]; p.open = [...new Set([...(p.open ?? []), i])]; save(); await planReady(); return go(next.b, next.c, next.v);
}
/** The day is read; it can be taken back at once. again: draws the page anew */
async function planDayDone(k, again) {
  const p = S.plans[k], was = { done: p.done, open: p.open }, ends = document.querySelectorAll(`.pend[data-plan^="${k}."]`); p.done++; p.open = []; save(); ends.forEach(e => { e.style.visibility = 'hidden'; }); await planReady(); again?.();
  toast(T(planNow(p, planToday()).over ? 'pall' : 'pday'), T('undo'), async () => { Object.assign(p, was); save(); ends.forEach(e => { e.style.visibility = ''; }); await planReady(); again?.(); });
}
const planDate = (s, o = { weekday: 'short', day: 'numeric', month: 'numeric' }) => dayOf(s).toLocaleDateString(S.lang, o);
/** Passages, each with its tick and the way to it. attr: of the ticks; on: is it read? */
const planChips = async (day, attr, k, on) => `<div class="chips pcs">${(await Promise.all(day.map(async (x, i) => { const n = esc(await planName(x)); return `<span${on(i) ? ' class="read"' : ''}><button class="ptk" ${attr}="${k}.${i}" role="checkbox" aria-checked="${on(i)}" aria-label="${T('pdone')}: ${n}">${TICK}</button><button data-pi="${[x.b, x.c, x.v]}">${n}</button></span>`; }))).join('')}</div>`;
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3"/></svg>';
/** On the search page: one line with the next passage of the day and how many more there are; open, all of it. The pencil: the plan itself */
async function planLine() {
  await planReady(); if (!PLAN.on.length) return `<div class="pline"><button class="pfold" data-pnew>${T('plan')}</button><span class="pr"><button class="lnk" data-pnew>${T('pbegin')} ›</button></span></div>`;
  const open = !!S.open?.planOpen, left = PLAN.on.flatMap(({ day }, k) => day.map((x, i) => ({ x, k, i })).filter(y => !planRead(k, y.i))), next = left[0];
  let cue = ''; if (!open && next) { const n = esc(await planName(next.x)); cue = `<span class="chips pcs"><span><button class="ptk" data-pt="${next.k}.${next.i}" role="checkbox" aria-checked="false" aria-label="${T('pdone')}: ${n}">${TICK}</button><button data-pi="${[next.x.b, next.x.c, next.x.v]}">${n}</button></span></span>${left.length > 1 ? `<span class="more">+${left.length - 1}</span>` : ''}`; }
  return `<div class="pline"><button class="pfold" data-fold="planOpen" aria-expanded="${open}">${T('plan')} ${open ? '▾' : '▸'}</button><span class="pr">${cue}<button class="pgear" data-pgear aria-label="${T('pmore')}">${PEN}</button></span></div>${open ? await planBlock() : ''}`;
}
/** Above the list of books: every plan, or the one asked for */
async function planBlock(only) {
  await planReady(); return (await Promise.all(PLAN.on.map(async ({ p, now, day }, k) => {
    if (only !== undefined && k !== only) return ''; const name = PLAN.on.length > 1 && only === undefined ? esc(planTitle(p)) + ' · ' : '';
    if (now.over) return `<button class="lab plab" data-pset="${k}">${name}${T('pall')} ›</button>`;
    const head = now.before ? `${T('pstart')} ${planDate(p.from)}` : now.late ? T('plate')(now.late) : now.today ? `${T('ptoday')} ${(p.was ?? 0) + p.done + 1}/${(p.was ?? 0) + now.n}` : T('pthen');
    return `<div class="plan"><button class="lab plab" data-pset="${k}">${name}${head} ›</button><button class="lnk" data-pdone="${k}">${T('pdone')}</button></div>${await planChips(day, 'data-pt', k, i => planRead(k, i))}${now.late ? `<button class="lnk" data-panew="${k}">${T('panew')} ›</button>` : ''}`;
  }))).join('');
}
/** Taps on what planBlock drew; true when it was one */
async function planTap(e, again) {
  const at = s => e.target.closest(`[data-${s}]`)?.getAttribute(`data-${s}`), x = at('pi'), t = at('pt'), u = at('pu'), set = at('pset'), done = at('pdone'), anew = at('panew');
  if (e.target.closest('[data-pnew]')) { closeSheet(); planSheet(); return true; }
  if (e.target.closest('[data-pgear]')) { closeSheet(); if (PLAN.on.length > 1) planHome(); else planSheet(0); return true; }
  if (x) { const [b, c, v] = x.split(','); closeSheet(); go(b, +c, +v); return true; }
  if (t) {      // a tick put or taken away; the last one ends the day
    const [k, i] = t.split('.').map(Number), p = S.plans[k]; if (!planRead(k, i) && planLeft(k, i) < 0) { await planDayDone(k, again); return true; }
    p.open = planRead(k, i) ? p.open.filter(j => j !== i) : [...(p.open ?? []), i]; save(); await planReady(); draw(S.v); again(); return true;
  }
  if (u) { const [k, i] = u.split('.').map(Number), p = S.plans[k]; p.done--; p.open = planDay(PLAN.on[k].made, p.done).map((_, j) => j).filter(j => j !== i); save(); await planReady(); draw(S.v); again(); return true; }      // the day before is opened again
  if (set) { closeSheet(); planSheet(+set); return true; }
  if (done) { await planDayDone(+done, again); return true; }
  if (anew) { S.plans[anew] = planAnew(S.plans[anew], PLAN.on[anew].made, planToday()); save(); await planReady(); again(); return true; }
  return false;
}
/** All the plans, and the way to a new one; without any, straight to a new one */
async function planHome() {
  if (!(await planReady()).length) return planSheet();
  sheet(await planBlock() + `<div><button class="lnk" data-pnew>+ ${T('pnew')}</button></div><div><button class="lnk" data-pin>${T('pin')}</button></div>`, `<button class="lnk" data-back>‹ ${T('back')}</button><div class="lem">${T('plan')}</div>`);
  $('#sh').onclick = e => { if (e.target.closest('[data-back]')) toSearch(); }; $('#sb').onclick = e => { if (e.target.closest('[data-pnew]')) planSheet(); else if (e.target.closest('[data-pin]')) planOpen(); else planTap(e, planHome); };
}
/** A file that somebody sent: chosen from the phone's files, or opened with the app from another one (boot.js) */
function planOpen() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json'; i.onchange = async () => { const f = i.files[0]; if (f) planGot(f.size < 2e5 ? await f.text() : ''); }; i.click(); }
async function planGot(text) { const D = await planData(), d = D && planFrom(text, D); if (!d) return toast(T(D ? 'pbad' : 'fail')); await planSheet(undefined, d); toast(T('pgot')); }
/** To another app: the plan as a file, or in words how far one is */
async function planSend(p) { const text = planFile(p, planTitle(p)), name = (planTitle(p).normalize('NFD').replace(/[^\w -]/g, '').trim() || 'plan').slice(0, 40) + '.json'; return sendFile(name, text); }
/** A file to another app; in a browser it is saved */
async function sendFile(name, text) { if (window.SRC?.shareFile) return SRC.shareFile(name, text).catch(() => toast(T('fail'))); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: name.endsWith('.csv') ? 'text/csv' : 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
async function planTell(p, days) { const text = T('ptell')(planTitle(p), (p.was ?? 0) + p.done, (p.was ?? 0) + days); if (window.SRC?.share) SRC.share(text); else if (navigator.share) navigator.share({ text }).catch(() => {}); else { await navigator.clipboard?.writeText(text); toast(T('copied')); } }
/** Beginning a plan (k left out); for one that is on, how it goes and what may still be changed */
async function planSheet(k, d) {
  await planReady(); if (k === undefined && !d) planSheet.more = false; const edit = d?.edit, on = k !== undefined, W = PLAN.on[k], today = planToday(), D = await planData(); if (!D) return toast(T('fail')); if (!on) d ??= { o: 'best', from: today, wd: [0, 1, 2, 3, 4, 5, 6], to: dayAfter(today, 364), done: 0 };
  const p = on ? S.plans[k] : d, base = on || edit !== undefined ? today : p.from, now = W?.now, M = on ? W.made : planMade(edit !== undefined ? planChanged(d) : p, D), wdName = i => planDate(dayAfter('2026-11-01', i), { weekday: 'short' });      // 1 Nov 2026 is a Sunday
  const chars = M.t.reduce((n, t, k) => n + t.slice(edit === undefined ? p.at?.[k] ?? 0 : 0).reduce((m, x) => m + (x[3] === 3 && x[4] === 1 ? D[x[0]].s.reduce((a, s) => a + s[3], 0) / D[x[0]].n.length : x[4]), 0), 0), min = Math.max(1, Math.round(chars / M.days / 7.5));
  const tracks = p.t ?? ORDERS[p.o], N = on ? null : planTimes(tracks), own = !!d?.mine, thin = on ? 0 : Array.from({ length: M.days }, (_, i) => planDay(M, i).length).filter(n => !n).length;
  const field = (k, l, v, type = 'date', more = '') => `<label class="pf"><span>${l}</span><input type="${type}" data-pf="${k}" value="${v}" ${more}></label>`;
  const rest = on && !now.over && !now.late ? (await Promise.all([1, 2, 3, 4, 5, 6].map(async j => { const i = p.done + j; if (i >= M.days) return ''; return `<div class="pday"><span class="mut">${planDate(endOf(p.from, i + 1, p.wd))}</span><span>${esc((await Promise.all(planDay(M, i).map(planName))).join(' · '))}</span></div>`; }))).join('') : '';
  const before = on && p.done && !now.over ? `<div class="lab mut">${T('pprev')}</div>${await planChips(planDay(M, p.done - 1), 'data-pu', k, () => true)}` : '';
  const first = on ? '' : (await Promise.all(planDay(M, 0).map(planName))).join(' · '), y = !$('#sheet').hidden && $('#sb [data-wd], #sb [data-pmore]') && planSheet.k === k ? $('#sb').scrollTop : 0; planSheet.k = k;
  // the end: a date or a number of days, whichever is easier; both count every day of the calendar
  const ends = `<div class="pf two"><span>${T('pto')}</span><div><input type="date" data-pf="to" value="${p.to}" min="${base}" aria-label="${T('pto')}"><i>${T('por')}</i><input type="number" data-pf="n" value="${Math.max(1, daysTo(base, p.to))}" min="1" max="3660" inputmode="numeric" aria-label="${T('pn')}"><i>${T('pdays')}</i></div></div>`;
  // one row for each part; the Psalms may instead be read one a day, and a pace of its own is shown as what it comes to
  const times = (x, n) => `<span class="pm" role="group" aria-labelledby="st${x}"><button data-pm="${x}" aria-label="−" ${n === 0 || x === 'PS' && p.ps === 'one' ? 'disabled' : ''}>−</button><b>${n === '≈' ? '≈' + Math.max(1, Math.round(M.days / (x === 'PR' ? 31 : p.ps === 'month' ? 30 : PSALM_DAYS.length))) : n}×</b><button data-pp="${x}" aria-label="+" ${n >= 9 || x === 'PS' && p.ps === 'one' ? 'disabled' : ''}>+</button></span>`;
  const parts = () => Object.entries(planParts()).map(([x, l]) => `<div class="st"><span id="st${x}">${esc(l)}</span>${x === 'PS' ? `<label class="day">${T('pdaily')}<input type="checkbox" role="switch" data-daily ${p.ps === 'one' ? 'checked' : ''}></label>` : ''}${times(x, x === 'PS' && p.ps && p.ps !== 'no' || x === 'PR' && p.pr && p.pr !== 'no' ? '≈' : N[x])}</div>`).join('');
  const named = () => field('name', T('pname'), esc(p.name ?? ''), 'text', `maxlength="60" placeholder="${esc(planTitle({ ...p, name: '' }))}"`);
  const week = () => `<div class="seg wd">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button data-wd="${i}" aria-pressed="${p.wd.includes(i)}">${esc(wdName(i))}</button>`).join('')}</div>`;
  const about = () => `<p class="mut">${T('pmin')(min)}${first ? `<br>${T('pfirst')}: ${esc(first)}` : ''}${thin ? `<br><b>${esc(T('pthin')(thin))}</b>` : ''}</p>`;
  const more = () => `<button class="fold grp" data-pmore aria-expanded="${!!planSheet.more}">${T('pmore')}</button>${planSheet.more ? `${parts()}<div class="st"><span>${T('pord')}</span><button class="lnk" data-pord>${esc(own ? T('pown') : T('po')[p.o][0])} ›</button></div>${week()}` : ''}`;
  sheet((on ? now.over ? '' : `${before}${await planBlock(k)}${rest}<button class="fold" data-pwhole>${T('pwhole')} ›</button><button class="fold" data-pedit>${T('pchange')} ›</button>` : (edit !== undefined ? `<p class="mut">${T('pchangeN')}</p>` : `<button class="lnk" data-pin>${T('pin')}</button>`) + `<div class="pfs">${named()}</div><div class="chips made">${['best', 'both', 'nt'].map(o => `<button data-po="${o}" aria-pressed="${!p.t && p.o === o}">${esc(T('po')[o][0])}</button>`).join('')}</div>${p.t ? '' : `<p class="mut">${esc(T('po')[p.o][1])}</p>`}${more()}<div class="pfs">${edit !== undefined ? '' : field('from', T('pfrom'), p.from)}${ends}</div>${about()}`)
    + (on && !now.over ? `<div class="pfs">${named()}${ends}</div>${week()}${about()}` : '')
    + (on ? `<div class="wa"><button data-psend>${T('psend')}</button>${now.before ? '' : `<button data-ptell>${T('ptellB')}</button>`}</div>${S.plans.length === 1 ? `<div><button class="lnk" data-pnew>+ ${T('pnew')}</button></div>` : ''}<button class="lnk" data-pstop>${T('pstop')}</button>` : edit !== undefined ? `<button class="fold" data-pwhole>${T('psee')}</button><button class="go" data-psaveit>${T('pchangeB')}</button>` : `<button class="fold" data-pwhole>${T('psee')}</button><button class="go" data-pgo>${T('pgo')}</button>`), `<button class="lnk" data-back>‹ ${T('back')}</button><div class="lem">${on ? esc(planTitle(p)) : edit !== undefined ? T('pchange') : T('pnew')}${on && !now.over ? ` <span class="mut">${(p.was ?? 0) + p.done}/${(p.was ?? 0) + M.days}</span>` : ''}</div>`);
  $('#sb').scrollTop = y; $('#sh').onclick = e => { if (e.target.closest('[data-back]')) edit !== undefined ? planSheet(edit) : S.plans.length > 1 ? planHome() : !on && S.plans.length ? planSheet(0) : toSearch(); };
  // a change to a plan that is on spreads the rest anew; one not yet begun is only drawn again
  const set = async o => { if (on) { S.plans[k] = planAnew({ ...p, ...o }, M, today); save(); planSheet(k); } else planSheet(undefined, { ...d, ...o }); };
  $('#sb').onchange = e => { const { pf } = e.target.dataset, v = e.target.value;
    if ('daily' in e.target.dataset) return set(e.target.checked ? { ps: 'one' } : { ps: undefined, ...(N.PS ? {} : { t: planSet(p.o, tracks, 'PS', 1) }) });
    if (pf === 'name') { p.name = v.replace(/\s+/g, ' ').trim(); return on ? save() : undefined; } if (!pf || !v) return;      // the name changes nothing else, and the page stays, as the next tap may already be on its way
    if (pf === 'n') return set({ to: dayAfter(base, Math.min(3660, Math.max(1, Math.round(+v) || 1)) - 1) });
    if (pf === 'to') return v < base ? planSheet(k, d) : set({ to: v }); set({ from: v, to: dayAfter(v, daysTo(p.from, p.to) - 1) }); };
  $('#sb').onclick = async e => {
    const w = e.target.closest('[data-wd]')?.dataset.wd; if (w) { const l = p.wd.includes(+w) ? p.wd.filter(x => x !== +w) : [...p.wd, +w]; if (l.length) set({ wd: l }); return; }
    const at = s => e.target.closest(`[data-${s}]`)?.getAttribute(`data-${s}`), po = at('po'), more = at('pp'), less = at('pm');
    if (po) return set({ o: po, t: undefined, mine: false, off: [] });
    if (e.target.closest('[data-pmore]')) { planSheet.more = !planSheet.more; return planSheet(k, d); }
    if ((more === 'PS' || less === 'PS') && p.ps && p.ps !== 'one') return set({ ps: undefined, ...(N.PS ? {} : { t: planSet(p.o, tracks, 'PS', 1) }) });
    // Proverbs at a pace of their own (a plan from before, or one received): − or + makes them a part like the others
    if ((more === 'PR' || less === 'PR') && p.pr) return set({ pr: undefined, ...(N.PR ? {} : { t: planSet(p.o, tracks, 'PR', 1) }) });
    if (e.target.closest('[data-pwhole]')) return planAll(k, d); if (e.target.closest('[data-pedit]')) { const x = S.plans[k]; planSheet.more = true; return planSheet(undefined, { ...x, edit: k, mine: !!x.t, off: [], to: x.to < today ? dayAfter(today, 30) : x.to }); }
    if (e.target.closest('[data-psaveit]')) { if (!planMade(planChanged(d), D).t.length && !d.ps && !d.pr) return toast(T('pnone')); S.plans[edit] = planChanged(d); save(); await planReady(); draw(S.v); return planSheet(edit); }
    if (more || less) { const x = more ?? less, t = planSet(p.o, tracks, x, N[x] + (more ? 1 : -1)); if (t.length) set({ off: [], t: own || t.join() !== ORDERS[p.o].join() ? t : undefined }); return; }
    if (e.target.closest('[data-pord]')) { planOrder.books = Object.values(PLAN_PARTS).flat().filter(b => D[b]); planOrder.adding = -1; return planOrder(d); }
    if (e.target.closest('[data-pgo]')) { if (!tracks.length || !M.t.length && !['one', 'month'].includes(p.ps) && !['one', 'month'].includes(p.pr)) return toast(T('pnone')); const { mine, off, ...x } = d; S.plans.push({ ...x, open: [] }); save(); await planReady(); draw(S.v); return planSheet(S.plans.length - 1); }
    if (e.target.closest('[data-pin]')) return planOpen(); if (e.target.closest('[data-psend]')) return planSend(p); if (e.target.closest('[data-ptell]')) return planTell(p, M.days);
    if (e.target.closest('[data-pstop]')) { if (!planSheet.sure) { planSheet.sure = true; e.target.closest('button').textContent = T('psure'); setTimeout(() => { planSheet.sure = false; }, 6000); return; } planSheet.sure = false; S.plans.splice(k, 1); save(); await planReady(); draw(S.v); return S.plans.length ? planHome() : options(); }
    planTap(e, () => planSheet(k));
  };
}
/** The plan that is on as the draft d would change it */
function planChanged(d) { const k = d.edit; return planChange(S.plans[k], PLAN.on[k].made, { name: d.name, o: d.o, t: d.t, ps: d.ps, pr: d.pr, wd: d.wd, to: d.to }, planToday()); }
/** The whole plan, day by day: by month, today in sight, the days read faint. k: a plan that is on; else the draft d */
async function planAll(k, d) {
  const D = await planData(), on = k !== undefined, p = on ? S.plans[k] : d.edit !== undefined ? planChanged(d) : d, M = on ? PLAN.on[k].made : planMade(p, D), today = planToday();
  const short = x => bname(x.b, 1) + ' ' + (x.whole ? x.c + (x.c2 > x.c ? '–' + x.c2 : '') : `${x.c}:${x.v}–${x.c2 > x.c ? x.c2 + ':' : ''}${x.v2}`);
  let h = '', month = '', s = p.from, seen = false;
  for (let i = 0; i < M.days; i++, s = dayAfter(s)) {
    for (let j = 0; j < 8 && !p.wd.includes(dayOf(s).getDay()); j++) s = dayAfter(s);
    const l = planDay(M, i), m = planDate(s, { month: 'long', year: 'numeric' }); if (!l.length) continue; if (m !== month) { month = m; h += `<div class="lab">${esc(m)}</div>`; }
    const now = !seen && (on ? i >= p.done && s >= today : s >= today); seen ||= now;
    h += `<button class="pday${on && i < p.done ? ' past' : ''}${now ? ' now' : ''}" data-pd="${[l[0].b, l[0].c, l[0].v]}"><span class="mut">${planDate(s)}</span><span>${esc(l.map(short).join(' · '))}</span></button>`;
  }
  sheet(h, `<button class="lnk" data-back>‹ ${T('back')}</button><div class="lem">${T('pwhole')}</div>`);
  const n = $('#sb .now'); if (n) $('#sb').scrollTop = Math.max(0, n.offsetTop - $('#sb').offsetTop - 120);
  $('#sh').onclick = e => { if (e.target.closest('[data-back]')) planSheet(k, d); };
  $('#sb').onclick = e => { const x = e.target.closest('[data-pd]')?.dataset.pd; if (x) { const [b, c, v] = x.split(','); closeSheet(); go(b, +c, +v); } };
}
/** The order of the books in a plan not yet begun: each row is a track, and what lies in the bin (d.off) is not read; from there it can be dragged back. Dragged as the boxes of the translations are (SORTS in app.js) */
function planOrder(d, rows = (d.t ?? ORDERS[d.o]).map(t => t.split(' '))) {
  const y = $('#sb .bk') ? $('#sb').scrollTop : 0;
  sheet(`<p class="mut">${T('pordh')}</p>` + rows.map((r, i) => `<div class="lab">${i + 1}. ${T('prow')}</div><div class="bk">${r.map(b => `<span data-bk="${b}">${esc(bname(b, true))}</span>`).join('')}</div><button class="lnk" data-padd="${i}" aria-expanded="${planOrder.adding === i}">+ ${T('paddb')}</button>${planOrder.adding === i ? `<div class="chips">${planOrder.books.map(b => `<button data-pick="${b}">${esc(bname(b, true))}</button>`).join('')}</div>` : ''}`).join('') + `<button class="lnk" data-prow>+ ${T('prown')}</button><div class="bin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5"/></svg><div class="bk trash" data-say="${T('pbin')}">${(d.off ?? []).map(b => `<span data-bk="${b}">${esc(bname(b, true))}</span>`).join('')}</div></div>`, `<button class="lnk" data-back>‹ ${T('back')}</button><div class="lem">${T('pord')}</div>`);
  $('#sb').scrollTop = y; const read = () => [...document.querySelectorAll('#sb .bk:not(.trash)')].map(k => [...k.children].map(x => x.dataset.bk)), tracks = l => l.filter(r => r.length).map(r => r.join(' '));
  planOrder.keep = () => { const t = tracks(read()); d = { ...d, t, mine: true, off: [...document.querySelectorAll('#sb .trash [data-bk]')].map(x => x.dataset.bk) }; if (t.join() === ORDERS[d.o].join()) { delete d.t; d.mine = false; } };
  $('#sh').onclick = e => { if (e.target.closest('[data-back]')) planSheet(undefined, d); };
  $('#sb').onclick = e => {
    if (e.target.closest('[data-prow]') && read().every(r => r.length)) { planOrder.adding = -1; planOrder(d, [...read(), []]); $('#sb').scrollTop = 1e6; return; }
    const add = e.target.closest('[data-padd]')?.dataset.padd, pick = e.target.closest('[data-pick]')?.dataset.pick;
    if (add !== undefined) { planOrder.adding = planOrder.adding === +add ? -1 : +add; return planOrder(d, read()); }
    if (pick) { const l = read(); l[planOrder.adding].push(pick); planOrder.adding = -1; planOrder({ ...d, off: (d.off ?? []).filter(b => b !== pick) }, l); planOrder.keep(); }
  };
}

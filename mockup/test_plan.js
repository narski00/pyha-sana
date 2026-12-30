// node --test mockup/test_plan.js: the reading plan's days
const test = require('node:test'), assert = require('node:assert'), path = require('node:path'), P = require('./plan.js'), D = require(path.join(__dirname, '../app/plan.json'));
// 'PP' below: the Psalms and Proverbs, which are two parts since 0.36, taken together
const both = (o, t, k, n) => k === 'PP' ? P.planSet(o, P.planSet(o, t, 'PS', n), 'PR', n) : P.planSet(o, t, k, n), times = t => { const { PS, PR, ...x } = P.planTimes(t); return { OT: x.OT, NT: x.NT, PP: Math.max(PS, PR), AP: x.AP }; };
const plan = (o, x = {}) => ({ o, from: '2027-01-01', to: '2027-12-31', wd: [1, 2, 3, 4, 5, 6], done: 0, ...x });
test('every verse of the books is read, in order and as often as it should', () => {
  for (const o in P.ORDERS) for (const x of [{}, { to: '2027-03-31' }, { to: '2029-12-31', wd: [0, 1, 2, 3, 4, 5, 6] }]) {
    const M = P.planMade(plan(o, x), D), n = {}; for (let i = 0; i < M.days; i++) for (const d of P.planDay(M, i)) for (let c = d.c; c <= d.c2; c++) for (let v = c === d.c ? d.v : 1; v <= (c === d.c2 ? d.v2 : D[d.b].n[c - 1]); v++) { const k = [d.b, c, v].join('.'); n[k] = (n[k] ?? 0) + 1; }
    const want = {}; for (const t of P.ORDERS[o]) for (const b of t.split(' ')) D[b].n.forEach((m, c) => { for (let v = 1; v <= m; v++) { const k = [b, c + 1, v].join('.'); want[k] = (want[k] ?? 0) + 1; } }); assert.deepEqual(n, want, o);
  }
});
test('days are even, and stop where a story ends', () => {
  const M = P.planMade(plan('best'), D); assert.equal(M.days, 313); let bad = 0, all = 0;
  for (const k of [0, 1]) { const len = [], c = M.cut[k], t = M.t[k]; for (let i = 0; i < M.days; i++) { len.push(t.slice(c[i], c[i + 1]).reduce((n, x) => n + x[4], 0)); if (i) { all++; if (!t[c[i]][3]) bad++; } } const avg = len.reduce((a, b) => a + b) / len.length; assert.ok(Math.max(...len) < 1.9 * avg && Math.min(...len) > .2 * avg, `${Math.min(...len)} ${avg} ${Math.max(...len)}`); }
  assert.equal(bad, 0, `${bad} of ${all} days end in the middle of a story`);
  assert.deepEqual(P.planDay(M, 0).map(x => [x.b, x.c, x.c2, x.whole]), [['Gen', 1, 2, true], ['Luke', 1, 1, true], ['Ps', 1, 1, true]]);
});
test('missed days: how far behind, and the rest spread out anew without losing or repeating anything', () => {
  const p = plan('best', { done: 3 }), M = P.planMade(p, D);
  assert.deepEqual([P.planNow(p, '2027-01-05').late, P.planNow(p, '2027-01-05').today], [0, true]); assert.equal(P.planNow(p, '2027-01-04').ahead, true); assert.equal(P.planNow(p, '2027-01-09').late, 4); assert.equal(P.planNow(p, '2027-01-10').late, 5); assert.equal(P.planNow(p, '2026-12-30').before, true);
  const q = P.planAnew(p, M, '2027-01-11'), N = P.planMade(q, D); assert.equal(P.planNow(q, '2027-01-11').late, 0); assert.equal(q.was, 3); assert.equal(q.to, '2027-12-31'); const a = P.planDay(M, 3)[0], b = P.planDay(N, 0)[0]; assert.deepEqual([a.b, a.c, a.v], [b.b, b.c, b.v]); assert.equal(N.cut[0].at(-1), M.t[0].length);
  assert.ok(P.planAnew(p, M, '2028-02-01').to > '2028-02-01');      // the end has passed: as many days as were left
});
test('Sirach stands between the two rounds of Proverbs only when the Apocrypha are read too, and is then read once', () => {
  const set = (t, k, n) => both('best', t, k, n), count = t => t.join(' ').split(' ').filter(b => b === 'Sir').length, best = P.ORDERS.best, ap = set(best, 'AP', 1), rest = P.PLAN_PARTS.AP.filter(b => b !== 'Sir').join(' ');
  assert.equal(count(best), 0); assert.equal(best[3], 'Prov Prov'); assert.deepEqual(ap, [...best.slice(0, 3), 'Prov Sir Prov', rest]); assert.deepEqual(set(ap, 'AP', 0), best);
  assert.equal(count(set(ap, 'AP', 2)), 2); assert.deepEqual(set(set(ap, 'AP', 2), 'AP', 1), ap);
  const once = set(ap, 'PP', 1); assert.deepEqual(once.slice(3), ['Prov', P.PLAN_PARTS.AP.join(' ')]); assert.deepEqual(set(once, 'PP', 2), ap); assert.deepEqual(set(set(best, 'PP', 1), 'AP', 1).slice(3), once.slice(3)); assert.equal(count(set(ap, 'PP', 0)), 1);
  const M = P.planTracks(ap, D)[3]; assert.deepEqual([M.length, M[30][0], M[31].slice(0, 2), M[81][0], M[82].slice(0, 2)], [113, 'Prov', ['Sir', 1], 'Sir', ['Prov', 1]]); assert.deepEqual(M.filter(x => !x[3]).map(x => x[1]), [42, 45]);
  assert.equal(count(both('both', both('both', P.ORDERS.both, 'PP', 2), 'AP', 1)), 1);
});
test('two windows drawn at once: a link stands once', async () => {
  const fs = require('node:fs'), vm = require('node:vm'), c = { S: { plans: [plan('best')] }, save() { }, fetch: async () => ({ ok: true, json: async () => D }), console, document: { addEventListener() { } }, window: {} }; vm.createContext(c);
  for (const f of ['plan.js', 'planview.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), c);
  const l = await vm.runInContext(`Promise.all([planReady(), planReady(), planReady()]).then(() => [...PLAN.ends.values()].map(x => x.length))`, c); assert.ok(l.length > 1 && l.every(n => n === 1), String(l));
});
test('weekdays and dates, also over the change to summer time', () => { assert.equal(P.readingDays('2027-01-01', '2027-12-31', [1, 2, 3, 4, 5, 6]), 313); assert.equal(P.readingDays('2027-03-27', '2027-03-29', [0, 1, 2, 3, 4, 5, 6]), 3); assert.equal(P.endOf('2027-01-01', 313, [1, 2, 3, 4, 5, 6]), '2027-12-31'); });
test('no day of any plan stops in the middle of a story, however slow the plan; the Apocrypha too', () => {
  const ap = 'Jdt Wis Tob Sir Bar 1Macc 2Macc EsthAp Sus Bel PrAzar PrMan', plans = [...Object.keys(P.ORDERS).map(o => plan(o)), plan('nt', { to: '2029-12-31' }), plan('', { t: [ap] }), plan('', { t: [ap, 'Ps', 'Gen Matt'], to: '2028-12-31' })];
  for (const p of plans) { const M = P.planMade(p, D); M.t.forEach((t, k) => { for (const i of M.cut[k]) assert.ok(i === t.length || t[i][3] > 0, `${p.o} ${t[i]}`); assert.equal(M.cut[k].at(-1), t.length); }); }
  assert.equal(D['1Macc'].n.length, 16); assert.ok(D.John.s.find(x => x[0] === 8 && x[1] === 1)[2] === 0);      // the woman caught in adultery begins in 7:53
});
test('parts read a chosen number of times: the ready-made plans, more, less, none', () => {
  const T = times, set = both; assert.deepEqual(T(P.ORDERS.best), { OT: 1, NT: 2, PP: 2, AP: 0 }); assert.deepEqual(T(P.ORDERS.both), { OT: 1, NT: 1, PP: 1, AP: 0 });
  for (const o of ['best', 'both', 'nt']) for (const k of ['OT', 'NT', 'PP', 'AP']) for (const n of [0, 1, 3]) {
    const was = P.ORDERS[o], t = set(o, was, k, n), all = t.join(' ').split(' ').filter(Boolean); assert.deepEqual(T(t), { ...T(was), [k]: n }, `${o} ${k} ${n}`);
    for (const b of P.PLAN_PARTS[k] ?? ['Ps', 'Prov']) assert.equal(all.filter(x => x === b).length, n);
    if (t.length) P.planMade(plan(o, { t }), D);
  }
  for (const n of [1, 2]) assert.deepEqual(set('best', set('best', P.ORDERS.best, 'PP', n === 1 ? 1 : 0), 'PP', 2), P.ORDERS.best);
  assert.deepEqual(set('best', set('best', P.ORDERS.best, 'NT', 1), 'NT', 2), P.ORDERS.best); assert.deepEqual(set('both', P.ORDERS.both, 'PP', 2).slice(2), ['Ps Ps', 'Prov Prov']);
});
test('a plan sent as a file and opened again; what does not belong to a plan is left out', () => {
  const p = plan('best', { name: 'x', t: ['Matt Mark', 'Ps'], wd: [0, 1, 2], done: 5, open: [1], at: [3, 4], from: '2027-02-01', start: '2027-01-01' }), q = P.planFrom(P.planFile(p, 'Seurakunnan paasto'), D);
  assert.deepEqual(q, { name: 'Seurakunnan paasto', o: 'best', t: ['Matt Mark', 'Ps'], mine: true, from: '2027-01-01', to: '2027-12-31', wd: [0, 1, 2], done: 0 }); P.planMade(q, D);
  const bad = o => P.planFrom(JSON.stringify({ ...JSON.parse(P.planFile(p, 'a')), ...o }), D); assert.deepEqual(bad({ t: ['Matt Nope constructor'], o: 'constructor', wd: [1, 1, 9, 'x'], name: 5 }), { name: '', o: 'best', t: ['Matt'], mine: true, from: '2027-01-01', to: '2027-12-31', wd: [1], done: 0 });
  for (const o of [{ from: '2027-13-01' }, { to: '2026-01-01' }, { to: '9999-01-01' }, { wd: [] }, { wd: 5 }, { t: ['Nope'] }, { t: [] }, { pyhaSana: 'x' }]) assert.equal(bad(o), null, JSON.stringify(o)); for (const s of ['', 'null', '[]', '{', '5']) assert.equal(P.planFrom(s, D), null);
});
test('forty days are forty days of the calendar', () => {
  assert.equal(P.daysTo('2027-02-10', '2027-03-21'), 40); assert.equal(P.daysTo('2027-03-20', '2027-04-02'), 14);      // over the change to summer time
  const M = P.planMade(plan('nt', { from: '2027-02-10', to: '2027-03-21' }), D); assert.equal(M.days, 34);      // without the six Sundays
});

test('the Psalms and Proverbs each at a pace of their own', () => {
  const p = { o: 'both', from: '2027-01-30', to: '2027-12-31', wd: [0, 1, 2, 3, 4, 5, 6], done: 0, ps: 'month', pr: 'one' }, M = P.planMade(p, D), of = (i, b) => P.planDay(M, i).filter(x => x.b === b).map(x => [x.c, x.c2]);
  assert.deepEqual(of(0, 'Ps'), [[146, 150]]); assert.deepEqual(of(2, 'Ps'), [[1, 5]]); assert.deepEqual(of(0, 'Prov'), [[1, 1]]); assert.deepEqual(of(32, 'Prov'), [[2, 2]]);
  assert.ok(!M.t.flat().some(x => x[0] === 'Ps' || x[0] === 'Prov'));
});
test('a plan changed after it has begun: what is read stays read, nothing is lost or read twice', () => {
  const p = { o: 'both', from: '2027-01-01', to: '2027-12-31', wd: [0, 1, 2, 3, 4, 5, 6], done: 100 }, M = P.planMade(p, D), key = x => x.slice(0, 3).join('.');
  const read = M.t.flatMap((l, k) => l.slice(0, M.cut[k][100]).map(key)), q = P.planChange(p, M, { t: ['Matt Mark Luke John', 'Gen Exod'] }, '2027-04-11'), N = P.planMade(q, D), left = N.t.flat().map(key);
  assert.equal(q.done, 0); assert.equal(q.was, 100); assert.ok(!left.some(k => read.includes(k))); const whole = P.planTracks(['Matt Mark Luke John', 'Gen Exod'], D).flat().map(key);
  assert.deepEqual([...left, ...read.filter(k => whole.includes(k))].sort(), whole.sort());
  for (let i = 0; i < N.days; i++) for (const x of P.planDay(N, i)) assert.ok(x.c2 >= x.c, JSON.stringify(x));
  const again = P.planChange({ ...q, done: 10 }, N, {}, '2027-04-21'); assert.equal(again.was, 110);
});
test('from a pace of their own to the tracks and back, no psalm is read twice or skipped', () => {
  const p = { o: 'both', from: '2027-01-01', to: '2027-12-31', wd: [0, 1, 2, 3, 4, 5, 6], done: 100, ps: 'one' }, M = P.planMade(p, D), q = P.planChange(p, M, { ps: undefined }, '2027-04-11'), N = P.planMade(q, D);
  const left = N.t.flat().filter(x => x[0] === 'Ps').map(x => x[1]); assert.equal(Math.min(...left), P.PSALM_DAYS[100][0]);      // 100 days: the long psalms took more than one
  const t = { ...p, o: 'psalm', ps: undefined }, K = P.planMade(t, D), seen = []; for (let i = 0; i < 100; i++) for (const x of P.planDay(K, i)) if (x.b === 'Ps') seen.push(x.c2);
  const r = P.planChange(t, K, { ps: 'one' }, '2027-04-11'); assert.equal(P.planDay(P.planMade(r, D), 0).find(x => x.b === 'Ps').c, seen.at(-1) % 150 + 1);
});
test('a psalm a day: the long psalms in parts, every verse once; a plan begun with it goes on where it was', () => {
  const p = plan('nt', { ps: 'one', from: '2027-01-01', to: '2027-12-31', wd: [0, 1, 2, 3, 4, 5, 6] }), M = P.planMade(p, D), ps = i => P.planDay(M, i).find(x => x.b === 'Ps');
  assert.equal(P.PSALM_DAYS.length, 156); const n = {}; for (let i = 0; i < 156; i++) { const x = ps(i); assert.equal(x.c, x.c2); for (let v = x.v; v <= x.v2; v++) n[x.c + '.' + v] = (n[x.c + '.' + v] ?? 0) + 1; }
  assert.equal(Object.keys(n).length, D.Ps.n.reduce((a, b) => a + b)); assert.ok(Object.values(n).every(x => x === 1)); assert.deepEqual([ps(156).c, ps(156).v], [1, 1]);
  for (const done of [18, 19, 121, 123, 200]) { const q = P.planChange({ ...p, done }, M, {}, '2027-08-01'), x = P.planDay(P.planMade(q, D), 0).find(x => x.b === 'Ps'); assert.deepEqual([x.c, x.v], [ps(done).c, ps(done).v], String(done)); }
});
test('a psalm a day saved before the long psalms were divided goes on at the same psalm, once', () => {
  for (const [done, was] of [[0, 0], [100, 0], [149, 0], [160, 30]]) {
    const p = { o: 'nt', ps: 'one', from: '2027-01-01', to: '2027-12-31', wd: [0, 1, 2, 3, 4, 5, 6], done, was, psAt: 0 }, old = (was + done) % 150 + 1;
    assert.ok(P.planUpgrade(p)); assert.equal(P.planDay(P.planMade(p, D), done).find(x => x.b === 'Ps').c, old, String(done)); assert.ok(!P.planUpgrade(p));
  }
});

'use strict';
/* The reading plan: which passages belong to which day. The stops lie just before a section heading (tools/plan.py), for a story should be read to its end. Without a screen; what it looks like is in planview.js.
   A plan = { o: order, or t: its own tracks (as in ORDERS), from, to: 'YYYY-MM-DD', wd: [weekdays read, 0 = Sunday], done: days read, at: [where each track went on when the rest was last spread out anew], open: passages of the next day already read } */
const PLAN_B = s => s.split(' '), OT_ALL = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal',
  NT_ALL = 'Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev', NT_END = 'Matt Heb Jas 1Pet 2Pet Jude John 1John 2John 3John Rev';
/** The orders. A track is a list of books read a piece a day, all tracks side by side; 'Ps' and 'Prov' alone in a track go psalm by psalm, chapter by chapter, and so does Sirach between two rounds of Proverbs (betweenProverbs). The user's own order is the first ("Raamatun lukusuunnitelma 2027") */
const ORDERS = {
  best: ['Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs Job Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal 1Chr 2Chr Ezra Neh Esth',
    `Luke Acts Gal 1Thess 2Thess 1Cor 2Cor Rom Mark Eph Col Phlm Phil 1Tim Titus 2Tim ${NT_END} Luke Acts Rom Gal 1Cor 2Cor 1Thess 2Thess Mark Eph Phil Col Phlm 1Tim 2Tim Titus ${NT_END}`, 'Ps Ps', 'Prov Prov'],
  both: [OT_ALL, NT_ALL], psalm: [OT_ALL.replace(' Ps ', ' '), NT_ALL, 'Ps Ps'], nt: [NT_ALL],
};
// The parts that can be read a chosen number of times
const PLAN_AP = 'Jdt Wis Tob Sir Bar 1Macc 2Macc EsthAp Sus Bel PrAzar PrMan', PLAN_PARTS = { OT: PLAN_B(OT_ALL).filter(x => x !== 'Ps' && x !== 'Prov'), NT: PLAN_B(NT_ALL), PS: ['Ps'], PR: ['Prov'], AP: PLAN_B(PLAN_AP) };
/** A track of Proverbs with Sirach between its rounds */
const wise = r => r.includes('Sir') && r.includes('Prov') && r.every(b => b === 'Prov' || b === 'Sir');
/** In the user's own order, when the Apocrypha are read too, Sirach stands between the first two rounds of Proverbs instead of among the others; with the Proverbs read once or not at all it is back in its place */
function betweenProverbs(rows) {
  const own = rows.find(r => r.length > 1 && r.every(b => b === 'Prov')), from = rows.find(r => r !== own && r.includes('Sir')); if (own && from) { from.splice(from.indexOf('Sir'), 1); own.splice(1, 0, 'Sir'); }
}
function amongApocrypha(rows) {
  const r = rows.find(wise); if (!r) return; r.splice(r.indexOf('Sir'), 1); const to = rows.find(x => x !== r && x.some(b => PLAN_PARTS.AP.includes(b))), i = to?.findIndex(b => PLAN_PARTS.AP.indexOf(b) > PLAN_PARTS.AP.indexOf('Sir'));
  if (to) to.splice(i < 0 ? to.length : i, 0, 'Sir'); else rows.push(['Sir']);
}
/** How many times each part is read in these tracks */
const planTimes = t => { const all = t.flatMap(PLAN_B); return Object.fromEntries(Object.entries(PLAN_PARTS).map(([k, l]) => [k, Math.max(...l.map(x => all.filter(y => y === x).length))])); };
/** The tracks with a part read n times. What is there keeps its order: once more goes to the end of its track (in the order o), once less is taken from the end; Psalms and Proverbs read more than once get tracks of their own */
function planSet(o, t, part, n) {
  let rows = t.map(PLAN_B), now = planTimes(t)[part]; const l = PLAN_PARTS[part], N = x => rows.flat().filter(y => y === x).length, mix = o === 'best' && ['AP', 'PS', 'PR'].includes(part); if (mix) amongApocrypha(rows);
  for (; now > n; now--) for (const x of l) if (N(x) >= now) { const r = rows.findLast(r => r.includes(x)); r.splice(r.lastIndexOf(x), 1); }
  for (; now < n; now++) {
    if (part === 'PS' || part === 'PR') { for (const x of l) { const own = rows.find(r => r.length && r.every(y => y === x)), k = N(x); if (own) own.push(x); else { rows = rows.map(r => r.filter(y => y !== x)); rows.push(Array(k + 1).fill(x)); } } continue; }
    const best = o === 'best', two = PLAN_B(ORDERS.best[1]), add = part === 'NT' && best ? (now % 2 ? two.slice(l.length) : two.slice(0, l.length)) : part === 'OT' && best ? PLAN_B(ORDERS.best[0]) : l;
    const r = rows.map(r => [r, r.filter(y => l.includes(y)).length]).sort((a, b) => b[1] - a[1])[0]; if (r?.[1]) r[0].push(...add); else rows[part === 'OT' ? 'unshift' : 'push']([...add]);
  }
  if (mix) betweenProverbs(rows); return rows.filter(r => r.length).map(r => r.join(' '));
}
const PACES = ['one', 'month', 'no'];
const PSALM_PARTS = { 18: [1, 26], 78: [1, 37], 89: [1, 27], 119: [1, 49, 89, 137] };
/** The Psalms one a day, the long ones in parts: [chapter, first verse] */
const PSALM_DAYS = Array.from({ length: 150 }, (_, i) => (PSALM_PARTS[i + 1] ?? [1]).map(v => [i + 1, v])).flat();
/** A plan saved before the long psalms were divided (psalm a day counted 150 days) goes on at the psalm it had come to. Once; true when it was changed */
function planUpgrade(p) {
  if (p.pv) return false;
  if (p.ps === 'one') { const at = (p.was ?? 0) + (p.done ?? 0), n = (at + (p.psAt ?? 0)) % 150 + 1, len = PSALM_DAYS.length; p.psAt = ((PSALM_DAYS.findIndex(x => x[0] === n) - at) % len + len) % len; }
  p.pv = 2; return true;
}
/** The pieces of each track: [book, chapter, verse, how good a stop there is before it (0-3), length] */
function planTracks(t, D) {
  return t.map(t => { const l = PLAN_B(t), single = wise(l) || l.every(b => b === 'Ps' || b === 'Prov');
    // where Sirach's chapter begins in the middle of a matter (42, 45) there is no stop
    return l.flatMap(b => single ? D[b].n.flatMap((n, i) => ((b === 'Ps' && PSALM_PARTS[i + 1]) || [1]).map(v => [b, i + 1, v, b === 'Sir' && i && !D.Sir.s.some(s => s[0] === i + 1 && s[1] === 1 && s[2]) ? 0 : 3, 1])) : D[b].s.map(([c, v, q, len], i) => [b, c, v, i ? q : 4, len])); });
}
const STOP = [Infinity, .22, .08, 0, -.12];      // what a stop costs, in shares of a day's reading; in the middle of a story (0) there is none, however uneven the days become
/** Where the days begin in a track, from piece `at` on: days + 1 numbers. All the stops are weighed together: each day near its even share, no day pushing the rest, and a day without anything only when nothing else will do */
function planCut(t, at, days) {
  const sum = [0]; for (let i = at; i < t.length; i++) sum.push(sum.at(-1) + t[i][4]); const n = sum.length - 1, avg = sum[n] / days, ok = [0], back = []; if (!n) return Array(days + 1).fill(at);
  for (let i = 1; i <= n; i++) if (i === n || STOP[t[at + i][3]] < Infinity) ok.push(i);
  let was = [[0, 0]], lo = 0;      // the stops that may end the day before: [piece, what it has cost so far]
  for (let d = 1; d <= days; d++) {
    const want = d * avg, now = [], from = new Map(); while (lo < ok.length - 1 && sum[ok[lo + 1]] <= want - 1.5 * avg) lo++;
    for (let k = d === days ? ok.length - 1 : lo; k < ok.length; k++) {
      const i = ok[k], off = (sum[i] - want) / avg; let c = Infinity, best = 0;
      for (const [j, w] of was) { if (j > i) break; const x = w + ((sum[i] - sum[j]) / avg - 1) ** 2 + (i === j ? 1 : i < n ? STOP[t[at + i][3]] : 0); if (x < c) { c = x; best = j; } }
      if (c < Infinity) { now.push([i, c + off * off]); from.set(i, best); } if (off > 1.5) break;
    }
    back.push(from); was = now;
  }
  const out = [n]; for (let d = days - 1; d >= 0; d--) out.unshift(back[d].get(out[0])); return out.map(i => at + i);
}
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dayOf = s => { const [y, m, d] = s.split('-'); return new Date(+y, m - 1, +d, 12); }, dayAfter = (s, n = 1) => { const d = dayOf(s); d.setDate(d.getDate() + n); return isoDay(d); };
/** How many days are read from the one day to the other, both counted */
function readingDays(from, to, wd) { let n = 0; for (let s = from, i = 0; s <= to && i < 4000; s = dayAfter(s), i++) if (wd.includes(dayOf(s).getDay())) n++; return n; }
/** The day on which the n-th reading falls */
function endOf(from, n, wd) { let s = from; for (let i = 0; i < 4000; i++, s = dayAfter(s)) if (wd.includes(dayOf(s).getDay()) && --n <= 0) return s; return s; }
/** How many calendar days from the one to the other, both counted */
const daysTo = (from, to) => Math.round((dayOf(to) - dayOf(from)) / 864e5) + 1;
/** Everything worked out: tracks, where each day begins in them */
function planMade(p, D) {
  // a book with a pace of its own (ps: the Psalms, pr: Proverbs) is not among the tracks
  const rows = (p.t ?? ORDERS[p.o]).map(r => PLAN_B(r).filter(b => !(b === 'Ps' && p.ps) && !(b === 'Prov' && p.pr)).join(' ')).filter(Boolean), gone = { ...p.gone }, days = Math.max(1, readingDays(p.from, p.to, p.wd));
  // each piece knows the one that follows it in the whole track, so that a passage ends there also when that one has been read already (gone)
  const t = planTracks(rows, D).map(l => { l.forEach((x, i) => x[5] = l[i + 1]); return l.filter(x => !(gone[pieceKey(x)] > 0 && gone[pieceKey(x)]--)); });
  return { t, days, D, cut: t.map((x, i) => planCut(x, p.at?.[i] ?? 0, days)), ps: p.ps, pr: p.pr, psAt: p.psAt ?? 0, prAt: p.prAt ?? 0, from: p.from, wd: p.wd, was: p.was ?? 0 };
}
const pieceKey = x => x[0] + '.' + x[1] + '.' + x[2];
/** The passages of day i (from 0): { b, c, v, c2, v2, whole: whole chapters }, a book at a time */
function planDay({ t, cut, D, ps, pr, psAt, prAt, days, from, wd, was }, i) {
  const out = []; t.forEach((l, k) => {
    for (let a = cut[k][i], z = cut[k][i + 1]; a < z;) {
      const b = l[a][0]; let e = a + 1; while (e < z && l[e] === l[e - 1][5] && l[e][0] === b && (l[e][1] > l[e - 1][1] || l[e][1] === l[e - 1][1] && l[e][2] > l[e - 1][2])) e++;
      const n = l[e - 1][5], same = n && n[0] === b && (n[1] > l[a][1] || n[1] === l[a][1] && n[2] > l[a][2]), [c2, v2] = !same ? [D[b].n.length, D[b].n.at(-1)] : n[2] > 1 ? [n[1], n[2] - 1] : [n[1] - 1, D[b].n[n[1] - 2]];
      out.push({ b, c: l[a][1], v: l[a][2], c2, v2, whole: l[a][2] === 1 && v2 === D[b].n[c2 - 1] }); a = e;
    } });
  // one a day, or by the month: the Psalms in thirty days, five a day, and Proverbs by the date
  if ((ps || pr) && i < days) {
    const whole = (b, c, c2 = c) => out.push({ b, c, v: 1, c2, v2: D[b].n[c2 - 1], whole: true }), date = () => dayOf(endOf(from, i + 1, wd)).getDate();
    if (ps === 'one') {
      const k = (was + i + psAt) % PSALM_DAYS.length, [c, v] = PSALM_DAYS[k], z = PSALM_DAYS[k + 1], v2 = z?.[0] === c ? z[1] - 1 : D.Ps.n[c - 1];
      out.push({ b: 'Ps', c, v, c2: c, v2, whole: v === 1 && v2 === D.Ps.n[c - 1] });
    } else if (ps === 'month') { const k = Math.min(29, date() - 1); whole('Ps', k * 5 + 1, k * 5 + 5); }
    if (pr === 'one') whole('Prov', (was + i + prAt) % 31 + 1); else if (pr === 'month') whole('Prov', date());
  }
  return out;
}
/** Where things stand on a day: { late: reading days behind, over: all read, next: the day's number (from 0), today: whether a reading belongs to this day } */
function planNow(p, today) {
  const n = readingDays(p.from, p.to, p.wd), due = today < p.from ? 0 : readingDays(p.from, today, p.wd), reads = today >= p.from && p.wd.includes(dayOf(today).getDay());
  return { n, over: p.done >= n, next: p.done, late: Math.max(0, Math.min(due, n) - p.done - (reads && today <= p.to ? 1 : 0)), today: reads && p.done < due, ahead: p.done >= due, before: today < p.from };
}
/** The rest spread out evenly from today on */
function planAnew(p, M, today) {
  const left = p.done, at = M.cut.map(c => c[Math.min(left, M.days)]); let to = p.to; if (!readingDays(today, to, p.wd)) to = endOf(today, Math.max(1, M.days - left), p.wd);
  return { ...p, start: p.start ?? p.from, at, from: today, to, done: 0, was: (p.was ?? 0) + left, open: [] };
}
/** A plan that has begun, changed (q: books, order, times, pace, days): what has been read stays read, the rest is spread anew from today */
function planChange(p, M, q, today) {
  const gone = { ...p.gone }, n = Math.min(p.done, M.days); M.t.forEach((l, k) => { for (const x of l.slice(0, M.cut[k][n])) gone[pieceKey(x)] = (gone[pieceKey(x)] ?? 0) + 1; });
  // the Psalms and Proverbs read at their own pace count as read too; and one a day goes on after the last one read
  const last = { Ps: 0, Prov: 0 }, at = {};
  for (let i = 0; i < n; i++) for (const x of planDay(M, i)) {
    if (!(x.b in last)) continue; last[x.b] = x.b === 'Ps' ? PSALM_DAYS.filter(([c, v]) => c < x.c2 || c === x.c2 && v <= x.v2).length : x.c2;
    if (x.b === 'Ps' ? M.ps : M.pr) for (let c = x.c; c <= x.c2; c++) for (const v of x.b === 'Ps' && PSALM_PARTS[c] || [1]) { if (c === x.c && v < x.v || c === x.c2 && v > x.v2) continue; const k = x.b + '.' + c + '.' + v; gone[k] = (gone[k] ?? 0) + 1; }
  }
  for (const [key, b, len] of [['ps', 'Ps', PSALM_DAYS.length], ['pr', 'Prov', 31]]) if (key in q && q[key] === 'one' && p[key] !== 'one') at[key + 'At'] = ((last[b] - (p.was ?? 0) - n) % len + len) % len;
  const wd = q.wd ?? p.wd; let to = q.to ?? p.to; if (!readingDays(today, to, wd)) to = endOf(today, Math.max(1, M.days - n), wd);
  return { ...p, ...q, ...at, gone, at: undefined, start: p.start ?? p.from, from: today, to, done: 0, was: (p.was ?? 0) + n, open: [], pv: 2 };
}
/** A plan as a small file for another person: what is read and when, not how far one has come */
const planFile = (p, name) => JSON.stringify({ pyhaSana: 'plan', v: 1, name, o: p.o, ...(p.t ? { t: p.t } : {}), ...(p.ps ? { ps: p.ps } : {}), ...(p.pr ? { pr: p.pr } : {}), from: p.start ?? p.from, to: p.to, wd: p.wd });
/** The plan in a file that somebody sent, or null. Only what a plan may hold is taken from it. books: those that can be read */
function planFrom(text, books) {
  let x; try { x = JSON.parse(text); } catch { return null; } const date = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && isoDay(dayOf(s)) === s;
  if (x?.pyhaSana !== 'plan' || !date(x.from) || !date(x.to) || x.to < x.from || daysTo(x.from, x.to) > 3660 || !Array.isArray(x.wd)) return null;
  const wd = [...new Set(x.wd)].filter(d => Number.isInteger(d) && d >= 0 && d < 7), o = typeof x.o === 'string' && Object.hasOwn(ORDERS, x.o) ? x.o : 'best'; if (!wd.length) return null;
  const t = Array.isArray(x.t) ? x.t.slice(0, 40).filter(r => typeof r === 'string').map(r => r.split(' ').filter(b => Object.hasOwn(books, b)).slice(0, 700).join(' ')).filter(Boolean) : undefined; if (t && !t.length) return null;
  return { name: typeof x.name === 'string' ? x.name.replace(/\s+/g, ' ').trim().slice(0, 60) : '', o, ...(t ? { t, mine: true } : {}), ...Object.fromEntries(['ps', 'pr'].filter(k => PACES.includes(x[k])).map(k => [k, x[k]])), from: x.from, to: x.to, wd, done: 0 };
}
if (typeof module !== 'undefined') module.exports = { planUpgrade, PSALM_DAYS, daysTo, planFile, planFrom, ORDERS, planTimes, planSet, PLAN_PARTS, planTracks, planCut, planMade, planDay, planNow, planAnew, planChange, readingDays, endOf, isoDay };

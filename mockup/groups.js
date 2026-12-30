// Windows stand in groups: a group is at one passage and scrolls together, its windows joined by whole chains. Only the groups' own rules here, no screen,
// so that they can be tested (node --test mockup/test_groups.mjs).
// A pair 'WLC|SBL' is one text of two: the first half in the Old Testament and the Apocrypha, the second in the New. keysOf: what the windows hold, pairs as pairs; textsOf: the texts read at the group's passage
const half = (k, b) => { const h = k.split('|'); return h.length < 2 ? k : h[BOOK[b].i >= NT && BOOK[b].i < AP ? 1 : 0]; }, halfAt = (k, part) => { const h = k.split('|'); return h.length < 2 ? k : h[part === 'NT' ? 1 : 0]; };
const keysOf = g => g.wins.filter(w => w.t).map(w => w.t), textsOf = g => keysOf(g).map(k => half(k, g.b));
/** Boxes for these texts or commentaries, two that are a pair in one, at the place of whichever comes first */
const boxList = (keys, pairs) => { const l = pairs.map(p => [p, p.split('|')]).filter(([, h]) => h.every(x => keys.includes(x))), done = new Set(); return keys.flatMap(k => { const p = l.find(([, h]) => h.includes(k)); if (!p) return [k]; if (done.has(p[0])) return []; done.add(p[0]); return [p[0]]; }); };
/** Two become a pair, also in the windows open; says whether any window changed */
function makePair(S, key, com) {
  const [a, z] = key.split('|'); let did = false; (com ? S.cpairs : S.pairs).push(key);
  for (const g of S.groups) { let first = null; g.wins = g.wins.filter(w => { if (com ? !(w.com && (w.com.OT === a || w.com.NT === z)) : ![a, z].includes(w.t)) return true; did = true; if (first) return false; first = w; if (com) w.com = { OT: a, NT: z }; else w.t = key; return true; }); }
  return did;
}
/** And two again: a window goes on with the one it was showing */
function partPair(S, key, com) {
  const k = com ? 'cpairs' : 'pairs'; S[k] = S[k].filter(p => p !== key); let did = false;
  if (com) { const [a, z] = key.split('|'); for (const g of S.groups) for (const w of g.wins) if (w.com?.OT === a && w.com.NT === z) { const x = half(key, g.b); w.com = { OT: x, NT: x }; did = true; } return did; }
  for (const g of S.groups) { for (const w of g.wins) if (w.t === key) { w.t = half(key, g.b); did = true; } g.wins = g.wins.filter((w, i, l) => !w.t || l.findIndex(x => x.t === w.t) === i); }
  S.par = (S.par ?? []).flatMap(x => x === key ? key.split('|') : [x]); for (const g of S.par) for (const w of g.wins ?? []) if (w.t === key) w.t = half(key, g.b); return did;
}
// a new list of Bibles in a group; the windows that stay keep their places, the commentaries too
function setTexts(g, l) {
  // joined windows may hold the same Bible twice: the first of them stays
  const old = g.wins.filter((w, i, all) => !w.t || all.findIndex(x => x.t === w.t) === i), keep = l.map(t => old.find(w => w.t === t) ?? { t }), out = []; let i = 0, left = old.filter(w => w.t && l.includes(w.t)).length;
  if (!left) { const at = old.findIndex(w => w.t); g.wins = old.filter(w => w.com); g.wins.splice(at < 0 ? 0 : at, 0, ...keep); return; }
  for (const w of old) if (w.com) out.push(w); else if (l.includes(w.t)) { out.push(keep[i++]); if (!--left) out.push(...keep.slice(i)); }
  g.wins = out;
}
/** Settings saved before there were groups (b, c, v, texts) become one group. */
function migrate(S) {
  if (!Array.isArray(S.groups) || !S.groups.length) S.groups = [{ b: S.b, c: S.c, v: S.v, wins: (S.texts?.length ? S.texts : ['KR38']).map(t => ({ t })) }];
  // an empty window, as a fault saved them on 23 Dec 2026
  for (const g of S.groups) g.wins = g.wins.filter(w => w && (w.t || w.com));
  S.groups = S.groups.filter(g => g.wins.length); if (!S.groups.length) S.groups = [{ b: 'Luke', c: 1, v: 1, wins: [{ t: 'KR38' }] }];
  delete S.b; delete S.c; delete S.v; delete S.texts; S.g = Math.max(0, Math.min(S.g || 0, S.groups.length - 1));
  // a commentary window holds its own choice for each testament; saved earlier there was one for the whole app
  for (const w of S.groups.flatMap(g => g.wins)) if (w.com === true) w.com = { ...S.com };
  return S;
}
// How many windows lie on the screen: verse by verse, a group's Bibles share one
const MOST = 8;
const count = (groups, rows) => groups.reduce((n, g) => n + (rows ? Math.min(1, keysOf(g).length) : keysOf(g).length) + g.wins.filter(w => w.com).length, 0);
const passage = g => ({ b: g.b, c: g.c, v: g.v });
const same = w => w.t ?? '+' + JSON.stringify(w.com);      // two windows with the same in them
/** A broken chain: the windows from number i on become a group of their own, at the same passage. */
function parted(S, g, i) {
  const k = S.groups.indexOf(g); if (k < 0 || i <= 0 || i >= g.wins.length) return;
  const h = { ...passage(g), wins: g.wins.splice(i) }; S.groups.splice(k + 1, 0, h); return h;
}
/** A chain made whole: two neighbouring groups become one, at the passage of the one last scrolled (from). Gives back the passage left behind, or null. */
function join(S, g, h, from) {
  const other = from === h ? g : h, left = passage(other), at = passage(from), i = S.groups.indexOf(h); if (i < 0 || !S.groups.includes(g)) return null;
  g.wins.push(...h.wins); Object.assign(g, at); S.groups.splice(i, 1); S.g = S.groups.indexOf(g);
  return left.b === at.b && left.c === at.c ? null : left;
}
/** A window closed; a group without windows goes too */
function close(S, g, i) {
  g.wins.splice(i, 1); if (!g.wins.length) S.groups.splice(S.groups.indexOf(g), 1);
  S.g = Math.max(0, Math.min(S.g, S.groups.length - 1));
}
const remember = (recent, p) => [[p.b, p.c, p.v], ...recent.filter(r => r[0] !== p.b || r[1] !== p.c)].slice(0, 5);
// Broken chains are not remembered when the app is opened again: the windows are joined at the group touched last (S.g), the same window never twice.
// The passages left behind go to the recent ones.
function joinAll(S) {
  if (S.groups.length < 2) return;
  const at = S.groups[S.g] ?? S.groups[0], wins = [], seen = new Set(); if (!S.recent) S.recent = [];
  for (const g of S.groups) for (const w of g.wins) { const k = same(w); if (!seen.has(k)) { seen.add(k); wins.push(w); } }
  for (const g of S.groups) if (g !== at && (g.b !== at.b || g.c !== at.c)) S.recent = remember(S.recent, g);
  S.groups = [{ ...passage(at), wins }]; S.g = 0;
}
/** Takes out the windows of texts that are not there (removed, or not yet known). At least the default text stays. */
function prune(S, has, fallback = 'KR38', hasCom = () => true) {
  // a commentary removed takes its window along; of a pair the other half stays
  for (const g of S.groups) g.wins = g.wins.filter(w => { if (!w.com) return true; const l = [w.com.OT, w.com.NT].filter(Boolean), k = l.filter(hasCom); if (k.length && k.length < l.length) w.com = { OT: k[0], NT: k[0] }; return !l.length || k.length > 0; });
  for (const g of S.groups) g.wins = g.wins.filter(w => { if (w.t?.includes('|')) w.t = w.t.split('|').every(has) ? w.t : w.t.split('|').find(has) ?? w.t; return w.com || w.t.split('|').every(has); });
  const here = S.groups[S.g]; S.groups = S.groups.filter(g => g.wins.length);
  if (!S.groups.length || !S.groups.some(g => keysOf(g).length)) { const g = here ?? { b: 'Luke', c: 1, v: 1 }; S.groups = [{ b: g.b, c: g.c, v: g.v, wins: [{ t: fallback }, ...(S.groups[0]?.wins ?? [])] }]; }
  S.g = Math.max(0, S.groups.indexOf(here));
}
const one = w => ({ ...w, ...w.com && { com: { ...w.com } } });
const copy = groups => groups.map(g => ({ ...passage(g), wins: g.wins.map(one) }));
/** The tap with two fingers: to one window, keeping what was open (S.par); or back to it. keep: the window tapped, else the first Bible of the current group.
 *  Says whether it did anything. */
function toOne(S, has, keep) {
  const own = S.groups.find(g => g.wins.includes(keep)), g = own ?? S.groups[S.g], w = own ? keep : g.wins.find(w => w.t) ?? g.wins[0];
  if (S.groups.length > 1 || g.wins.length > 1) { S.par = copy(S.groups); S.groups = [{ ...passage(g), wins: [one(w)] }]; S.g = 0; return true; }
  let par = S.par; if (par?.length && typeof par[0] === 'string') par = [{ ...passage(g), wins: par.map(t => ({ t })) }];      // as saved before there were groups
  par = par?.length ? copy(par).map(x => ({ ...x, wins: x.wins.filter(w => w.com || w.t.split('|').every(has)) })).filter(x => x.wins.length) : [];
  const k = par.findIndex(x => x.wins.some(y => same(y) === same(w))); if (k < 0 || par.length === 1 && par[0].wins.length < 2) return false;
  Object.assign(par[k], passage(g)); S.groups = par; S.g = k; return true;
}
/** The windows in a new order on the screen. units: the window objects of each place (more than one: a group's Bibles that share one, verse by verse). Each keeps
 *  its passage; neighbours of one group stay one group. */
function reorder(S, units) {
  const of = new Map(S.groups.flatMap(g => g.wins.map(w => [w, g]))); let last; S.groups = [];
  for (const w of units.flat()) { const g = of.get(w); if (g !== last) S.groups.push({ ...passage(g), wins: [] }); S.groups.at(-1).wins.push(w); last = g; }
}
/** Windows closed for good (the hold with two fingers): the tap with two fingers does not bring them back either. The last one stays. Says whether it did. */
function shutOff(S, wins) {
  const g = S.groups.find(g => g.wins.includes(wins[0])); if (!g || S.groups.flatMap(g => g.wins).length <= wins.length) return false;
  for (const w of wins) close(S, g, g.wins.indexOf(w)); S.par = []; S.used = (S.used ?? []).filter(t => !wins.some(w => w.t === t)); return true;
}
/** Notes in the order they are read, on a verse and in the window beside the text alike: the authors the reader has numbered first, in that order */
function orderNotes(l, first) {
  const rank = n => { const i = n.a ? first.indexOf(n.a) : -1; return i < 0 ? 999 : i; };
  return l.map((n, i) => [n, i]).sort((p, q) => rank(p[0]) - rank(q[0]) || p[1] - q[1]).map(p => p[0]);
}
/** Those of one author together: [[note, ...], ...]; a note without an author stands alone */
function byAuthor(l) {
  const authors = new Map(), out = []; for (const n of l) if (n.a && authors.has(n.a)) authors.get(n.a).push(n); else { const g = [n]; if (n.a) authors.set(n.a, g); out.push(g); }
  return out;
}
/** Is this commentary, or this pair of two, the one chosen for a commentary window at a book of the testament part? */
const showsCom = (w, key, part) => !!w.com && w.com[part] === halfAt(key, part);
/** A commentary into a window, for the whole Bible: where it has nothing the window says so, and no other one stands in (28 Dec 2026). Only a pair made by the
 *  reader has one for each testament. A window that showed a Bible shows the commentary instead. */
function putCom(S, w, key) { delete w.t; w.com = { OT: halfAt(key, 'OT'), NT: halfAt(key, 'NT') }; S.com = { ...w.com }; }
/** Settings from before that: a window went on with the older choice in the testament that the new one lacks. It keeps the one it shows now */
function oneCom(S) { for (const g of S.groups) for (const w of g.wins) if (w.com && w.com.OT !== w.com.NT && !(S.cpairs ?? []).includes(w.com.OT + '|' + w.com.NT)) { const p = BOOK[g.b].i >= NT && BOOK[g.b].i < AP ? 'NT' : 'OT', k = w.com[p] ?? w.com.OT ?? w.com.NT; w.com = { OT: k, NT: k }; } }
/** A commentary chosen for a group. Its box tapped: it is the one the group shows, or its window closes when it was this one already. Its circle (add):
 *  its window opens beside the others, or closes. 'full': no room for a window. */
function take(S, g, key, part, rows, add) {
  const coms = g.wins.filter(w => w.com), there = coms.find(w => showsCom(w, key, part));
  if (there) { if (count(S.groups, rows) > 1) close(S, g, g.wins.indexOf(there)); return 'closed'; }
  if (add || !coms.length) {
    if (count(S.groups, rows) >= MOST) return 'full';
    const w = {}, at = coms.length ? g.wins.indexOf(coms.at(-1)) + 1 : g.wins.findLastIndex(w => w.t) + 1; g.wins.splice(at || g.wins.length, 0, w); putCom(S, w, key); return 'opened';
  }
  for (const w of coms.slice(1)) g.wins.splice(g.wins.indexOf(w), 1);
  putCom(S, coms[0], key); return 'set';
}
if (typeof module !== 'undefined') module.exports = { half, keysOf, boxList, makePair, partPair, textsOf, setTexts, migrate, MOST, count, parted, join, close, remember, joinAll, prune, toOne, orderNotes, byAuthor, take, putCom, oneCom, showsCom, reorder, shutOff };

// How the windows share the screen: splits within splits. Only the rules, no screen, so that they can be tested (node --test mockup/test_layout.js).
// A layout is 0 (one window) or { d, k, f }: d 'c' the parts k lie one above another, 'r' side by side; f how much of the room each has (fractions, together 1).
// The windows are the leaves in the order one reads them. A part never has the same direction as what it lies in (tidyTree).
// v, only while the borders at a cross are set free: the heights (c) in each column by itself, one list for each.
const added = (l, n) => l.slice(0, n).reduce((a, x) => a + x, 0), leaves = t => t ? t.k.reduce((n, x) => n + leaves(x), 0) : 1, midOf = l => l.reduce((a, x) => a + x, 0) / l.length;
const line_ = (n, d, f) => n < 2 ? 0 : { d, k: Array(n).fill(0), f: f ?? Array(n).fill(1 / n) };
// two neighbouring parts split alike: their borders meet in a cross. Only the first two of several share it: at the next the cross is a T
const sameCut = (t, j) => j > 0 && !!t.k[j] && !!t.k[j - 1] && t.k[j].k.length === t.k[j - 1].k.length, crossAtFirst = (t, j) => sameCut(t, j) && !sameCut(t, j - 1);
const even = t => !!t && t.k.length > 1 && t.k.every((x, j) => !j || sameCut(t, j));
/** The borders at a cross in line (unless they are free), and nothing left over from a time when they were */
function inLine(t, loose) {
  if (!t) return t;
  if (t.v && !loose) { t.f = t.f.map((_, j) => midOf(t.v.map(l => l[j]))); delete t.v; }
  const same = l => { const m = l[0].f.map((_, i) => midOf(l.map(x => x.f[i]))); if (l.some(x => x.f.some((y, i) => Math.abs(y - m[i]) > 1e-9))) l.forEach(x => x.f.forEach((_, i) => x.f[i] = m[i])); };
  if (t.v) same(t.k); else if (!loose) t.k.forEach((_, j) => { if (crossAtFirst(t, j)) same([t.k[j - 1], t.k[j]]); });
  t.k.forEach(x => inLine(x, loose)); return t;
}
/** The lists of fractions that move together with those of part j of t */
const tied = (t, j, loose) => t.v ? t.k.map(x => x.f) : loose ? [t.k[j].f] : crossAtFirst(t, j) ? [t.k[j - 1].f, t.k[j].f] : crossAtFirst(t, j + 1) ? [t.k[j].f, t.k[j + 1].f] : [t.k[j].f];
/** Where everything lies in a box. leaf: a box for each window; line: the border before each window but the first, { t, j } between parts j - 1 and j of t (c: only in that
 *  column); more: the other parts of borders set free; box: of every split. view: the fractions as they are to be shown. */
function lay(t, box, view = f => f, parts = false, out = { leaf: [], line: [], more: [], box: new Map() }) {
  if (!t) { out.leaf.push(box); return out; }
  out.box.set(t, box); const col = t.d === 'c', cut = (b, down, f, i, n = 1) => { const a = added(f, i), s = added(f, i + n) - a; return down ? { ...b, y: b.y + a * b.h, h: s * b.h } : { ...b, x: b.x + a * b.w, w: s * b.w }; };
  if (!t.v) {
    const f = view(t.f), split = parts && even(t);
    t.k.forEach((x, j) => {
      const b = cut(box, col, f, j);
      if (j) { const at = { t, j, down: !col }, whole = col ? { ...b, h: 0 } : { ...b, w: 0 }; if (split) x.k.forEach((_, c) => (c ? out.more : out.line).push({ ...at, c, ...cut(whole, !col, view(x.f), c) })); else out.line.push({ ...at, ...whole }); }
      lay(x, b, view, parts, out);
    });
    return out;
  }
  t.k.forEach((x, j) => {      // each column with heights of its own
    out.box.set(x, box); const spot = c => cut(cut(box, !col, view(x.f), c), col, view(t.v[c]), j), edge = (b, down) => down ? { ...b, h: 0 } : { ...b, w: 0 };
    x.k.forEach((y, c) => { const b = spot(c); if (j) (c ? out.more : out.line).push({ t, j, c, down: !col, ...edge(b, col) }); if (c) out.line.push({ t: x, j: c, down: col, ...edge(b, !col) }); lay(y, b, view, parts, out); });
  });
  return out;
}
/** The handles where borders meet: { t, j, c, kind }: between parts j - 1 and j of t, at border c inside them. 'cross'; 'tee': only the part after it has the other border
 *  that moves; 'three': three windows, where one border ends on the other (side: the part it is in) */
function knobs(t, out = [], top = t) {
  if (!t) return out;
  if (t === top && leaves(t) === 3 && t.k.length === 2) { const j = t.k[0] ? 0 : 1; return [{ t, j: 1, c: 1, kind: 'three', side: j }]; }
  t.k.forEach((x, j) => { if (sameCut(t, j)) for (let c = 1; c < x.k.length; c++) out.push({ t, j, c, kind: crossAtFirst(t, j) ? 'cross' : 'tee' }); }); t.k.forEach(x => knobs(x, out, top)); return out;
}
const copyTree = t => t ? { d: t.d, k: t.k.map(copyTree), f: [...t.f], ...t.v && { v: t.v.map(l => [...l]) } } : t;
// numbers instead of the leaves, and back: the order in which the windows now lie
const numbered = (t, n = { i: 0 }) => t ? { ...t, k: t.k.map(x => numbered(x, n)) } : ['w', n.i++];
const isLeaf = Array.isArray, order_ = t => isLeaf(t) ? [t[1]] : t.k.flatMap(order_), bare = t => isLeaf(t) ? 0 : { ...t, k: t.k.map(bare) };
/** One part alone is no split, and a split within one of the same direction is only more parts of it */
function tidyTree(t) {
  if (!t || isLeaf(t)) return t; const k = [], f = [], all = added(t.f, t.f.length) || 1;
  t.k.map(tidyTree).forEach((x, j) => { const s = t.f[j] / all; if (x && !isLeaf(x) && x.d === t.d) x.k.forEach((y, i) => { k.push(y); f.push(s * x.f[i]); }); else { k.push(x); f.push(s); } });
  return k.length === 1 ? k[0] : { d: t.d, k, f };
}
const lifted = (t, a) => isLeaf(t) ? (t[1] === a ? null : t) : (() => { const l = t.k.map(x => lifted(x, a)), k = l.filter(Boolean); return k.length ? { d: t.d, k, f: t.f.filter((_, j) => l[j]) } : null; })();
/** Window a taken out: the others take its room in proportion */
function without(t, a) { const x = lifted(numbered(inLine(copyTree(t))), a); return x ? bare(tidyTree(x)) : 0; }
/** Window a let go on window b. side 'mid': they change places; 'left', 'right', 'top', 'bottom': a gets that half of b; with b null, that edge of the whole screen.
 *  Gives { tree, order }: order[i] is the old number of the window that is now the i-th. */
function moved(t, a, b, side) {
  const n = numbered(inLine(copyTree(t)));
  if (side === 'mid') { const order = order_(n); [order[a], order[b]] = [order[b], order[a]]; return { tree: bare(n), order }; }
  const d = side === 'left' || side === 'right' ? 'r' : 'c', after = side === 'right' || side === 'bottom', w = ['w', a], put = (x, s) => ({ d, k: after ? [x, w] : [w, x], f: after ? [1 - s, s] : [s, 1 - s] });
  const rest = tidyTree(lifted(n, a)), into = x => isLeaf(x) ? (x[1] === b ? put(x, .5) : x) : { ...x, k: x.k.map(into) };
  const out = tidyTree(b === null ? put(rest, !isLeaf(rest) && rest.d === d ? 1 / (rest.k.length + 1) : .34) : into(rest)); return { tree: bare(out), order: order_(out) };
}
/** One window more, at the end: as the layout goes on */
const grown = t => t ? { ...copyTree(t), k: [...t.k.map(copyTree), 0], f: [...t.f.map(x => x * t.k.length / (t.k.length + 1)), 1 / (t.k.length + 1)] } : 0;
/** Two in a row, one above another; turned: two in a column, side by side. An odd one has the whole of the last row */
const pairsOf = (n, wide) => { const r = Math.ceil(n / 2); return tidyTree({ d: wide ? 'r' : 'c', k: Array.from({ length: r }, (_, i) => n % 2 && i === r - 1 ? 0 : line_(2, wide ? 'c' : 'r')), f: Array(r).fill(1 / r) }); };
/** The topmost windows give or get px of height (the bar comes or goes), the others keep theirs. h: the height before */
function topped(t, h, px) {
  if (!t) return; if (t.d === 'r') return t.k.forEach(x => topped(x, h, px));
  const first = Math.max(60, t.f[0] * h + px) / h; topped(t.k[0], t.f[0] * h, px);
  for (const l of t.v ?? [t.f]) { const p = l.map(x => x * h); p[0] = Math.max(60, p[0] + px); const all = added(p, p.length); p.forEach((x, j) => l[j] = x / all); }
  return first;
}
/** Verses side by side: sizes is, for each window, [inner number, ...] for each of its parts. Where a number has several parts (a psalm's title and the verses that
 *  share it) and all the windows that have it have equally many, each part gets a number of its own (5, 5.001, ...) and they are evened one by one. */
function apart(sizes) {
  const many = sizes.map(w => w.reduce((m, [v]) => m.set(v, (m.get(v) ?? 0) + 1), new Map())), alike = v => new Set(many.map(m => m.get(v)).filter(Boolean)).size === 1;
  for (const w of sizes) { let last, k = 0; for (const e of w) { const v = e[0]; k = v === last ? k + 1 : 0; last = v; if (k && alike(v)) e[0] = v + k / 1000; } }
  return sizes;
}
/** Window i halved across its longer side (W, H: the size of the screen), the new one after it */
function halved(t, i, W, H) {
  const b = lay(t, { x: 0, y: 0, w: W, h: H }).leaf[i], put = x => isLeaf(x) ? (x[1] === i ? { d: b.h > b.w ? 'c' : 'r', k: [x, ['w', -1]], f: [.5, .5] } : x) : { ...x, k: x.k.map(put) };
  return bare(tidyTree(put(numbered(inLine(copyTree(t))))));
}
/** The size of text of a new window: the most common among the others, or if all differ their average */
function usualSize(l) { const n = new Map(); for (const x of l) n.set(x, (n.get(x) ?? 0) + 1); const [x, k] = [...n].sort((a, b) => b[1] - a[1])[0]; return k > 1 || l.length === 1 ? x : Math.round(l.reduce((a, y) => a + y, 0) / l.length); }
/** Settings from before there were splits (S.arr, S.grid, S.cut, layouts 'side' and 'grid') */
function oldLayouts(S) {
  if (S.tree) return; S.tree = {}; const rows = (l, g) => tidyTree({ d: 'c', k: l.map((n, r) => line_(n, 'r', g?.w?.[r]?.slice())), f: g?.h?.slice() ?? l.map(() => 1 / l.length) });
  const per = (n, wide) => !wide ? 2 : n === 3 ? 3 : Math.ceil(n / 2), split = (n, p) => Array.from({ length: Math.ceil(n / p) }, (_, i) => Math.min(p, n - i * p)), ok = t => t && leaves(t) > 1;
  const cut = S.cut > .1 && S.cut < .9 ? S.cut : .5; S.tree.u2 = line_(2, S.layout === 'side' ? 'r' : 'c', [cut, 1 - cut]); S.tree.w2 = line_(2, 'r', [cut, 1 - cut]);
  for (const o of ['u', 'w']) for (let n = 3; n <= 6; n++) { const l = S.arr?.[o + n] ?? (S.layout === 'grid' ? split(n, per(n, o === 'w')) : null), t = l && rows(l, S.grid?.[l]); if (ok(t) && leaves(t) === n) S.tree[o + n] = t; }
  if (S.layout !== 'rows') S.layout = 'panes'; delete S.arr; delete S.grid; delete S.cut;
}
/** Two texts, each { list: [{ k: verse, y }], at: Map of k -> the same }: place in the one -> place in the other. X, Y: the verses that both have, in the same order */
function between(A, B) {
  const X = [], Y = []; for (const e of A.list) { const f = B.at.get(e.k); if (f && (!X.length || e.y > X.at(-1) + 1 && f.y > Y.at(-1) + 1)) { X.push(e.y); Y.push(f.y); } }
  const n = X.length - 1, f = x => { if (n < 0) return x; if (x <= X[0]) return Y[0] + x - X[0]; if (x >= X[n]) return Y[n] + x - X[n]; let l = 0, h = n; while (h - l > 1) { const m = (l + h) >> 1; if (X[m] <= x) l = m; else h = m; } return Y[l] + (x - X[l]) * (Y[h] - Y[l]) / (X[h] - X[l]); };
  return Object.assign(f, { X, Y });
}
if (typeof module !== 'undefined') module.exports = { between, added, leaves, line_, sameCut, crossAtFirst, even, inLine, tied, apart, halved, usualSize, lay, knobs, copyTree, without, moved, grown, pairsOf, topped, oldLayouts, tidyTree };

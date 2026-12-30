const test = require('node:test'), assert = require('node:assert'), L = require('./layout.js');
const box = { x: 0, y: 0, w: 100, h: 100 }, r = (...k) => ({ d: 'r', k, f: k.map(() => 1 / k.length) }), c = (...k) => ({ d: 'c', k, f: k.map(() => 1 / k.length) });
const spots = t => L.lay(t, box).leaf.map(b => [b.x, b.y, b.w, b.h].map(Math.round).join());
const sumsTo1 = t => !t || (assert.ok(Math.abs(L.added(t.f, 9) - 1) < 1e-9), t.k.forEach(sumsTo1));

test('let go on the lower half of a column: only that column is split', () => {
  const m = L.moved(r(0, 0, 0), 0, 2, 'bottom'); assert.deepEqual(m.order, [1, 2, 0]); assert.deepEqual(spots(m.tree), ['0,0,50,100', '50,0,50,50', '50,50,50,50']); sumsTo1(m.tree);
});
test('two windows: beside each other and back', () => {
  let m = L.moved(c(0, 0), 1, 0, 'right'); assert.deepEqual([m.order, spots(m.tree)], [[0, 1], ['0,0,50,100', '50,0,50,100']]);
  m = L.moved(m.tree, 0, 1, 'bottom'); assert.deepEqual([m.order, spots(m.tree)], [[1, 0], ['0,0,100,50', '0,50,100,50']]);
  assert.deepEqual(L.moved(c(0, 0), 0, 1, 'mid').order, [1, 0]);
});
test('the edge of the screen: along all the others', () => {
  const m = L.moved(r(0, 0, 0), 1, null, 'bottom'); assert.deepEqual(m.order, [0, 2, 1]); assert.deepEqual(spots(m.tree), ['0,0,50,66', '50,0,50,66', '0,66,100,34']);
  assert.deepEqual(spots(L.moved(r(0, 0, 0), 0, null, 'right').tree), ['0,0,33,100', '33,0,33,100', '67,0,33,100']);
});
test('a border before every window but the first; every move keeps all windows', () => {
  const deep = r(0, c(0, r(0, 0)), 0), p = L.lay(deep, box); assert.equal(p.line.length, 4); assert.equal(p.leaf.length, 5);
  for (const t of [deep, c(r(0, 0), r(0, 0)), c(0, 0, 0), r(c(0, 0), 0)]) { const n = L.leaves(t); for (let a = 0; a < n; a++) for (const b of [null, ...Array(n).keys()]) if (b !== a) for (const s of b === null ? ['left', 'top'] : ['left', 'right', 'top', 'bottom', 'mid']) {
    const m = L.moved(t, a, b, s); assert.equal(L.leaves(m.tree), n); assert.deepEqual([...m.order].sort(), [...Array(n).keys()]); sumsTo1(m.tree); assert.equal(L.lay(m.tree, box).leaf.reduce((x, q) => x + q.w * q.h, 0).toFixed(3), '10000.000'); }
    for (let a = 0; a < n; a++) { const w = L.without(t, a); assert.equal(L.leaves(w), n - 1); sumsTo1(w); } }
});
test('handles: a cross for four, a cross and a T for six, one T for three', () => {
  const k = t => L.knobs(t).map(x => x.kind); assert.deepEqual(k(c(r(0, 0), r(0, 0))), ['cross']); assert.deepEqual(k(c(r(0, 0), r(0, 0), r(0, 0))), ['cross', 'tee']); assert.deepEqual(k(c(r(0, 0, 0), r(0, 0, 0))), ['cross', 'cross']);
  assert.deepEqual(L.knobs(c(0, r(0, 0))).map(x => [x.kind, x.side]), [['three', 1]]); assert.deepEqual(L.knobs(r(c(0, 0), 0)).map(x => [x.kind, x.side]), [['three', 0]]);
  assert.deepEqual(k(r(0, 0, 0)), []); assert.deepEqual(k(c(0, 0)), []); assert.deepEqual(k(r(0, 0, c(0, 0))), []);
});
test('the borders at a cross move together, the third row by itself; free, each alone', () => {
  const t = c(r(0, 0), r(0, 0), r(0, 0)); assert.equal(L.tied(t, 0).length, 2); assert.equal(L.tied(t, 1).length, 2); assert.equal(L.tied(t, 2).length, 1); assert.equal(L.tied(t, 0, true).length, 1);
  t.k[0].f = [.4, .6]; L.inLine(t); assert.deepEqual(t.k[1].f.map(x => +x.toFixed(2)), [.45, .55]); assert.deepEqual(t.k[2].f, [.5, .5]);
});
test('borders set free: each column has heights of its own, until they are bound again', () => {
  const t = c(r(0, 0), r(0, 0)); t.v = [[.3, .7], [.6, .4]]; assert.deepEqual(spots(t), ['0,0,50,30', '50,0,50,60', '0,30,50,70', '50,60,50,40']);
  const p = L.lay(t, box); assert.equal(p.line.length, 3); assert.equal(p.more.length, 1); L.inLine(t); assert.equal(t.v, undefined); assert.deepEqual(t.f.map(x => +x.toFixed(2)), [.45, .55]);
});
test('the bar comes: only the topmost windows give room', () => {
  const t = c(r(0, 0), 0); L.topped(t, 1000, -50); assert.deepEqual(t.f.map(x => Math.round(x * 950)), [450, 500]); const u = r(c(0, 0), 0); L.topped(u, 1000, -50); assert.deepEqual(u.k[0].f.map(x => Math.round(x * 950)), [450, 500]);
});
test('the old settings', () => {
  const S = { layout: 'grid', cut: .4, arr: { u3: [1, 2] }, grid: { '1,2': { h: [.6, .4], w: [[1], [.3, .7]] } } }; L.oldLayouts(S); assert.equal(S.layout, 'panes'); assert.deepEqual(spots(S.tree.u3), ['0,0,100,60', '0,60,30,40', '30,60,70,40']);
  assert.deepEqual(spots(S.tree.u4), ['0,0,50,50', '50,0,50,50', '0,50,50,50', '50,50,50,50']); assert.deepEqual(spots(S.tree.u2), ['0,0,100,40', '0,40,100,60']); assert.equal(S.arr, undefined); JSON.parse(JSON.stringify(S));
});
test('many windows: two in a row, none lower than a quarter of the screen up to eight', () => {
  const box = { x: 0, y: 0, w: 1, h: 1 };
  for (let n = 5; n <= 8; n++) for (const wide of [false, true]) {
    const t = L.pairsOf(n, wide), l = L.lay(t, box).leaf; assert.equal(L.leaves(t), n); assert.equal(l.length, n);
    assert.ok(l.every(b => (wide ? b.w : b.h) > .24)); assert.ok(Math.abs(l.reduce((a, b) => a + b.w * b.h, 0) - 1) < 1e-9);
  }
});

'use strict';
// node --test mockup/test_groups.js: the rules of the windows' groups (groups.js)
const test = require('node:test'), assert = require('node:assert/strict'), G = require('./groups.js');

test('settings from before there were groups become one group, nothing lost', () => {
  const S = G.migrate({ b: 'Rom', c: 8, v: 28, texts: ['KR38', 'SBL'], marks: [['John', 3, 16]], par: ['KR38', 'SBL'] });
  assert.deepEqual(S.groups, [{ b: 'Rom', c: 8, v: 28, wins: [{ t: 'KR38' }, { t: 'SBL' }] }]);
  assert.deepEqual(S.marks, [['John', 3, 16]]);
  for (const k of ['b', 'c', 'v', 'texts']) assert.equal(k in S, false);
});

test('a new list of Bibles keeps the commentary window', () => {
  const g = { wins: [{ t: 'KR38' }, { com: true }] };
  G.setTexts(g, ['KJV', 'KR38']);
  assert.deepEqual(g.wins, [{ t: 'KJV' }, { t: 'KR38' }, { com: true }]);
  assert.deepEqual(G.textsOf(g), ['KJV', 'KR38']);
});

const state = () => ({ g: 0, recent: [], groups: [{ b: 'Rom', c: 1, v: 1, wins: [{ t: 'KR38' }, { t: 'KJV' }, { com: true }] }] });
test('a broken chain makes two groups at the same passage; a whole one joins them where one last scrolled', () => {
  const S = state(), [g] = S.groups, h = G.parted(S, g, 1);
  assert.deepEqual(S.groups.map(x => x.wins.length), [1, 2]);
  Object.assign(h, { b: 'Gen', c: 15, v: 1 });
  assert.deepEqual(G.join(S, g, h, h), { b: 'Rom', c: 1, v: 1 });
  assert.deepEqual([S.groups.length, g.b, g.c, g.wins.length], [1, 'Gen', 15, 3]);
});

test('windows are counted; verse by verse the Bibles of a group share one', () => {
  assert.equal(G.count(state().groups, false), 3);
  assert.equal(G.count(state().groups, true), 2);
});

test('closing the last window of a group removes the group', () => {
  const S = state(), h = G.parted(S, S.groups[0], 2); S.g = 1; G.close(S, h, 0);
  assert.equal(S.groups.length, 1); assert.equal(S.g, 0);
});

test('opened again, the chains are whole: no window twice, the other passages among the recent ones', () => {
  const S = state(), h = G.parted(S, S.groups[0], 2); Object.assign(h, { b: 'Gen', c: 15 }); S.groups.push({ b: 'Ps', c: 2, v: 1, wins: [{ t: 'KR38' }] }); S.g = 1;
  G.joinAll(S);
  assert.deepEqual(S.groups, [{ b: 'Gen', c: 15, v: 1, wins: [{ t: 'KR38' }, { t: 'KJV' }, { com: true }] }]);
  assert.deepEqual(S.recent.map(r => r[0] + r[1]), ['Ps2', 'Rom1']);
});

test('two fingers: one window, and back to what was open', () => {
  const S = state(), has = () => true;
  assert.equal(G.toOne(S, has), true); assert.deepEqual(S.groups[0].wins, [{ t: 'KR38' }]);
  Object.assign(S.groups[0], { b: 'John', c: 3 });
  assert.equal(G.toOne(S, has), true); assert.deepEqual([S.groups[0].b, S.groups[0].wins.length], ['John', 3]);
  assert.equal(G.toOne(S, has, S.groups[0].wins[1]), true); assert.deepEqual(S.groups[0].wins, [{ t: 'KJV' }]); // the window tapped stays
  assert.equal(G.toOne(S, has), true); assert.equal(S.groups[0].wins.length, 3);
  const old = { g: 0, par: ['KR38', 'KJV'], groups: [{ b: 'Gen', c: 1, v: 1, wins: [{ t: 'KR38' }] }] };      // saved before there were groups
  assert.equal(G.toOne(old, has), true); assert.deepEqual(G.textsOf(old.groups[0]), ['KR38', 'KJV']);
  assert.equal(G.toOne({ g: 0, par: [], groups: [{ b: 'Gen', c: 1, v: 1, wins: [{ t: 'KR38' }] }] }, has), false);
});

test('a removed text goes from the windows; the default one stays when nothing is left', () => {
  const S = state(); G.prune(S, t => t !== 'KR38'); assert.deepEqual(S.groups[0].wins, [{ t: 'KJV' }, { com: true }]);
  G.prune(S, () => false); assert.deepEqual(G.textsOf(S.groups[0]), ['KR38']);
});

test('x before a passage means a window of its own; a word beginning with x is still a word', () => {
  const { typed } = require('./ref.js');
  for (const s of ['xgen 1:1', 'x gen 1:1', 'Xjoh 1 14', 'xlk1']) assert.equal(typed(s).own, true, s);
  assert.deepEqual([typed('xgen 1:1').books[0].id, typed('xgen 1:1').c, typed('xgen 1:1').v], ['Gen', 1, 1]);
  for (const s of ['gen 1:1', 'xylofoni', 'xx']) assert.equal(typed(s).own, false, s);
});

test('a circle opens a commentary beside the others; a box leaves only that one', () => {
  const S = G.migrate({ groups: [{ b: 'John', c: 1, v: 1, wins: [{ t: 'KR38' }, { com: true }] }], com: { OT: 'K', NT: 'K' } }), g = S.groups[0];
  assert.deepEqual(g.wins[1].com, { OT: 'K', NT: 'K' });      // saved when there was one choice for the app
  assert.equal(G.take(S, g, 'J', 'NT', false, true), 'opened'); assert.deepEqual(g.wins.map(w => w.com?.NT), [undefined, 'K', 'J']); assert.equal(g.wins[1].com.NT, 'K');
  assert.equal(G.take(S, g, 'K', 'NT', false, true), 'closed'); assert.deepEqual(g.wins.map(w => w.com?.NT), [undefined, 'J']);
  G.take(S, g, 'K', 'NT', false, true); assert.equal(G.take(S, g, 'M', 'NT'), 'set'); assert.deepEqual(g.wins.map(w => w.com?.NT), [undefined, 'M']);
});

test('windows change places, each keeping its passage', () => {
  const S = state(), [k, j, c] = S.groups[0].wins;
  G.reorder(S, [[c], [j], [k]]); assert.deepEqual(S.groups.map(g => g.wins), [[c, j, k]]);
  const h = G.parted(S, S.groups[0], 2); Object.assign(h, { b: 'Gen', c: 15 }); G.reorder(S, [[k], [j], [c]]);
  assert.deepEqual(S.groups.map(g => [g.b, g.wins]), [['Gen', [k]], ['Rom', [j, c]]]);
});

test('two fingers held: the window is closed for good', () => {
  const S = state(), has = () => true, [k, j, c] = S.groups[0].wins; S.used = [k.t, j.t];
  assert.equal(G.toOne(S, has, k), true); assert.equal(G.toOne(S, has), true); assert.equal(S.groups[0].wins.length, 3);      // the short tap: to one, and back
  const [K, J, C] = S.groups[0].wins; assert.equal(G.shutOff(S, [J]), true); assert.deepEqual(S.groups[0].wins, [K, C]); assert.deepEqual(S.used, [k.t]);
  G.shutOff(S, [C]); assert.equal(G.toOne(S, has), false);      // nothing to come back to
  assert.equal(G.shutOff(S, [K]), false); assert.equal(S.groups[0].wins.length, 1);
});

test('the commentary chosen holds for the whole Bible; no other one stands in where it has nothing', () => {
  const S = { groups: [{ b: 'John', c: 1, v: 1, wins: [{ t: 'KR38' }] }], g: 0, com: {} }, g = S.groups[0], com = () => g.wins.filter(w => w.com).length;
  assert.equal(G.take(S, g, 'K', 'NT'), 'opened'); assert.deepEqual(S.com, { OT: 'K', NT: 'K' }); assert.equal(com(), 1);
  assert.equal(G.take(S, g, 'J', 'NT'), 'set'); assert.deepEqual(S.com, { OT: 'J', NT: 'J' });
  assert.equal(G.take(S, g, 'a|b', 'NT'), 'set'); assert.deepEqual(S.com, { OT: 'a', NT: 'b' }); G.take(S, g, 'J', 'NT');      // only a pair has one for each testament
  assert.equal(G.take(S, g, 'J', 'NT'), 'closed'); assert.equal(com(), 0); assert.equal(S.com.NT, 'J');
  g.wins = [...'abcdefgh'].map(t => ({ t })); assert.equal(G.take(S, g, 'K', 'NT'), 'full'); assert.equal(com(), 0); assert.equal(S.com.NT, 'J');
});

test('the same Bible in two joined windows, then only that one chosen: no empty window', () => {
  const g = { wins: [{ t: 'KR38' }, { com: { NT: 'k' } }, { t: 'KR38' }] };
  G.setTexts(g, ['KR38']); assert.deepEqual(g.wins, [{ t: 'KR38' }, { com: { NT: 'k' } }]);
  const h = { wins: [{ t: 'KR38' }, { t: 'KR38' }] }; G.setTexts(h, ['KR38', 'SBL']); assert.deepEqual(h.wins, [{ t: 'KR38' }, { t: 'SBL' }]);
});

test('an empty window saved by an earlier fault is dropped at the start', () => {
  const S = G.migrate({ g: 1, com: {}, groups: [{ b: 'Rom', c: 8, v: 1, wins: [{ t: 'KR38' }, null] }, { b: 'Gen', c: 1, v: 1, wins: [null] }] });
  assert.deepEqual(S.groups, [{ b: 'Rom', c: 8, v: 1, wins: [{ t: 'KR38' }] }]); assert.equal(S.g, 0);
  assert.equal(G.migrate({ com: {}, groups: [{ b: 'Rom', c: 8, v: 1, wins: [null] }] }).groups[0].wins.length, 1);
});
Object.assign(globalThis, { NT: 39, AP: 66, BOOK: { Gen: { i: 0 }, Rom: { i: 44 }, Tob: { i: 70 } } });
test('a pair is one window: its half follows the passage, and it can be made and parted with windows open', () => {
  assert.deepEqual(['Gen', 'Rom', 'Tob'].map(b => G.half('WLC|SBL', b)), ['WLC', 'SBL', 'WLC']);
  assert.deepEqual(G.boxList(['A', 'SBL', 'B', 'WLC'], ['WLC|SBL', 'X|B']), ['A', 'WLC|SBL', 'B']);
  const S = { pairs: [], cpairs: [], par: ['KJV', 'WLC|SBL'], g: 0, groups: [{ b: 'Rom', c: 1, v: 1, wins: [{ t: 'WLC' }, { t: 'KJV' }, { t: 'SBL' }] }] };
  assert.equal(G.makePair(S, 'WLC|SBL'), true); assert.deepEqual(G.keysOf(S.groups[0]), ['WLC|SBL', 'KJV']); assert.deepEqual(G.textsOf(S.groups[0]), ['SBL', 'KJV']);
  assert.equal(G.partPair(S, 'WLC|SBL'), true); assert.deepEqual([S.pairs, G.keysOf(S.groups[0]), S.par], [[], ['SBL', 'KJV'], ['KJV', 'WLC', 'SBL']]);
  S.groups[0].wins = [{ t: 'WLC|SBL' }]; G.prune(S, k => k !== 'SBL'); assert.deepEqual(G.keysOf(S.groups[0]), ['WLC']);
});
test('commentaries make a pair too: one for each testament, in one window', () => {
  const w = { com: { OT: 'a', NT: 'a' } }, S = { com: {}, pairs: [], cpairs: [], groups: [{ b: 'Rom', wins: [w] }] }; G.putCom(S, w, 'k|l'); assert.deepEqual(w.com, { OT: 'k', NT: 'l' });
  assert.equal(G.showsCom(w, 'k|l', 'NT'), true); assert.equal(G.showsCom(w, 'z|l', 'OT'), false);
  S.cpairs = ['k|l']; assert.equal(G.partPair(S, 'k|l', true), true); assert.deepEqual([S.cpairs, w.com], [[], { OT: 'l', NT: 'l' }]);      // parted: the half in sight stays
});
test('a commentary removed takes its window along; settings from before keep the one in sight', () => {
  const S = { com: {}, cpairs: ['x|y'], groups: [{ b: 'Rom', c: 1, v: 1, wins: [{ t: 'KR38' }, { com: { OT: 'a', NT: 'b' } }, { com: { OT: 'x', NT: 'y' } }] }] };
  G.oneCom(S); assert.deepEqual(S.groups[0].wins.slice(1), [{ com: { OT: 'b', NT: 'b' } }, { com: { OT: 'x', NT: 'y' } }]);
  G.prune(S, () => true, 'KR38', k => k === 'x'); assert.deepEqual(S.groups[0].wins, [{ t: 'KR38' }, { com: { OT: 'x', NT: 'x' } }]);
});

// node --test mockup/test_sync.js: linked windows agree at every verse, and the way back is the same (27 Dec 2026)
const test = require('node:test'), assert = require('node:assert/strict'), { between } = require('./layout.js');
const text = l => { const list = l.map(([k, y]) => ({ k, y })); return { list, at: new Map(list.map(e => [e.k, e])) }; };
const A = text([['0', 0], ['1', 12], ['2', 60], ['3', 60], ['4', 200], ['6', 260]]), B = text([['0', 0], ['1', 12], ['2', 90], ['3', 130], ['4', 131], ['5', 300], ['6', 400]]);
test('a verse at the line in one is at the line in the other', () => { const f = between(A, B); assert.equal(f(12), 12); assert.equal(f(60), 90); assert.equal(f(200), 131); assert.equal(f(260), 400); assert.equal(f(36), 51); });
test('there and back again', () => { const f = between(A, B), g = between(B, A); for (let x = -50; x < 400; x += 7) assert.ok(Math.abs(g(f(x)) - x) < 1e-6, x); });
test('nothing in common: no harm', () => { assert.equal(between(A, text([]))(5), 5); });

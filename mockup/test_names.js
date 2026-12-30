// The page's scripts share one set of names: a function in one must not hide another's. node --test mockup/test_names.js
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
test('no name is made twice at the top of the scripts', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), files = [...html.matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]), made = {}; assert.ok(files.length > 8);
  for (const f of files) { const s = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, ''); for (const m of s.matchAll(/^(?:async )?(?:function|const|let|var|class)\s*\*?\s*([\w$]+)/gm)) (made[m[1]] ??= []).push(f); }
  assert.deepEqual(Object.entries(made).filter(([, l]) => l.length > 1).map(([n, l]) => n + ': ' + l), []);      // nor twice in one (hold, 30 Dec 2026: the pinch broke)
});
test('what is new is written for this version, in every language', () => {
  const { NEWS } = require('./news.js'), v = /versionName "([^"]+)"/.exec(fs.readFileSync(path.join(__dirname, '../app/android/app/build.gradle'), 'utf8'))[1];
  assert.equal(NEWS.v, v); for (const l of ['fi', 'en', 'sv']) { assert.equal(NEWS[l].length, NEWS.fi.length); assert.ok(NEWS[l].every(([a, b]) => a && b)); }
});
test('all the scripts together can be read as one: no const or let made twice, wherever on the line', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), files = [...html.matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]);
  assert.doesNotThrow(() => new (require('node:vm').Script)(`(async function () {${files.map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n;')}\n})`));
});

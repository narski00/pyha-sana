const test = require('node:test'), assert = require('node:assert'), U = require('./update.js');
const answer = (name, url = U.RELEASED + 'v0.5/' + name) => JSON.stringify({ tag_name: 'v0.5', assets: [{ name: 'notes.txt', browser_download_url: U.RELEASED + 'v0.5/notes.txt' }, { name, browser_download_url: url }] });
test('a newer version: by build number, only our own releases', () => {
  assert.deepEqual(U.releaseOf(answer('pyha-sana-0.5-80.apk'), 77), { v: '0.5', build: 80, url: U.RELEASED + 'v0.5/pyha-sana-0.5-80.apk' });
  assert.equal(U.releaseOf(answer('pyha-sana-0.5-80.apk'), 80), null); assert.equal(U.releaseOf(answer('pyha-sana-0.5-80.apk'), 81), null);
  assert.equal(U.releaseOf(answer('pyha-sana-0.5-80.apk', 'https://example.org/pyha-sana-0.5-80.apk'), 77), null);
  assert.equal(U.releaseOf('{"message":"Not Found"}', 77), null); assert.equal(U.releaseOf('<html>', 77), null);
});
test('of a list of releases the highest build, drafts aside, beta or not', () => {
  const rel = (b, extra) => ({ ...extra, assets: [{ name: `pyha-sana-0.5-${b}.apk`, browser_download_url: U.RELEASED + 'x/' + b }] });
  assert.equal(U.releaseOf(JSON.stringify([{ assets: [{ name: 'data-14.tgz' }] }, rel(80, { prerelease: true }), rel(90, { draft: true }), rel(79)]), 77).build, 80);
});

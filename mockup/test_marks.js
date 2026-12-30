// node --test mockup/test_marks.js: marks and sentences (the parts without a screen)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, 'marks.js'), 'utf8').split("\n{\n")[0].split("\r\n{\r\n")[0];
const { sentencesOf, inRange, markAt, markName, S } = new Function(`const S = { marks: [] }, bname = b => b, COMMS = {}, abbr = k => k, shortAuthor = a => a; ${src}; return { sentencesOf, inRange, markAt, markName, S };`)();
test('sentences: an abbreviation or a verse number ends none', () => {
  const cut = s => sentencesOf(s).map(([a, z]) => s.slice(a, z));
  assert.deepEqual(cut('V. 14. And as Moses lifted up. See Rom. 3, 16. He said so, cf. Matt. 5.\nNew paragraph. End'), ['V. 14. And as Moses lifted up.', 'See Rom. 3, 16.', 'He said so, cf. Matt. 5.', 'New paragraph.', 'End']);
});
test('passages, also over a chapter’s end', () => {
  S.marks = [['Isa', 52, 13, 53, 12], ['John', 3, 16]]; assert.ok(markAt('Isa', 53, 1)); assert.ok(!markAt('Isa', 53, 13)); assert.ok(!markAt('Isa', 52, 12)); assert.ok(markAt('John', 3, 16)); assert.ok(!markAt('John', 3, 17));
  assert.equal(markName(S.marks[0]), 'Isa 52:13–53:12'); assert.equal(markName(S.marks[1]), 'John 3:16'); assert.equal(markName(['John', 3, 16, 3, 18]), 'John 3:16–18');
});

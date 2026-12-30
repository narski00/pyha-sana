// Compares whole modules, slot by slot, with a dump made by another reader (tools/dump_pysword.py), and checks that
// parsing loses no text. Usage: node tools/compare.js <dump folder> [Module ...]
import fs from 'node:fs';
import path from 'node:path';
import { openModule, allText, versification } from '../src/index.js';
import { MODULES, nodeFiles, confOf, installed } from './node-files.js';
import { strip } from './strip.js';

const [dumps, ...only] = process.argv.slice(2);
const squeeze = s => s.replace(/\s+/g, '');
let bad = 0;
for (const name of only.length ? only : installed()) {
  try {
    const mod = await openModule(confOf(name), nodeFiles(path.join(MODULES, name)));
    const r = { compared: 0, filled: 0, differ: 0, lost: 0, missing: 0 }, ex = [];
    const file = path.join(dumps, name + '.jsonl');
    if (fs.existsSync(file)) for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      if (!line) continue;
      const [b, c, v, other] = JSON.parse(line), mine = await mod.raw(b, c, v);
      r.compared++;
      if (mine || other) r.filled++;
      if (mine !== (other ?? '')) { r.differ++; if (ex.length < 3) ex.push([b, c, v, other?.slice(0, 80), mine.slice(0, 80)]); }
    } else r.compared = 'no dump';
    // What chapter() returns must cover every filled slot and hold all of its characters.
    let entries = 0;
    for (const b of mod.books()) for (let c = 1; c <= b.chapters.length; c++) {
      const covered = new Set(), n = b.chapters[c - 1];
      for (const e of await mod.chapter(b.osis, c)) {
        entries++;
        const { testament } = b, a = mod.v11n.slot(e.from.book, e.from.chapter, e.from.verse), z = mod.v11n.slot(e.to.book, e.to.chapter, e.to.verse);
        for (let s = a; s <= z; s++) covered.add(s);
        const want = squeeze(strip(await mod.rawSlot(testament, a))), got = squeeze(allText(e.items));
        if (want !== got) { r.lost++; if (ex.length < 6) { let i = 0; while (want[i] === got[i]) i++; ex.push(['LOST', JSON.stringify(e.from), want.slice(Math.max(0, i - 20), i + 40), got.slice(Math.max(0, i - 20), i + 40)]); } }
      }
      for (let v = 0; v <= n; v++) { const s = b.chapterStart[c - 1] + v; if (mod.locate(b.testament, s) && !covered.has(s)) r.missing++; }
    }
    bad += r.differ + r.lost + r.missing;
    const idx = ['ot', 'nt'].map(t => mod.parts[t] ? `${mod.parts[t].index.byteLength / mod.record}/${mod.v11n.size[t]}` : '-').join(' ');
    console.log(name, mod.conf.get('ModDrv'), mod.v11n.name, JSON.stringify(r), 'entries', entries, 'index', idx, mod.warnings.length ? `warnings ${mod.warnings.length}: ${mod.warnings.slice(0, 3).join(' | ')}` : '', mod.unknownTags.size ? 'unknown ' + JSON.stringify([...mod.unknownTags]) : '');
    for (const e of ex) console.log('   ', JSON.stringify(e));
  } catch (e) { bad++; console.log(name, 'FAILED', e.stack.split('\n').slice(0, 3).join(' ')); }
}
console.log('problems:', bad);

// Times opening modules and reading chapters. Works in Node (node tools/bench.js) and in a browser (tools/bench.html).
import { openModule, detectNumbering, memoryFiles, unzip } from '../src/index.js';

const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
export async function bench(name, conf, files, say) {
  const now = () => performance.now(), r = {};
  let t = now();
  const mod = await openModule(conf, files);
  r.open = now() - t;
  const book = mod.v11n.byName.get('Ps') && mod.parts.ot ? 'Ps' : 'Matt', ch = book === 'Ps' ? 119 : 5;
  t = now(); await mod.chapter(book, ch); r[`${book} ${ch} first`] = now() - t;
  const again = [];
  for (let i = 0; i < 9; i++) { t = now(); await mod.chapter(book, ch); again.push(now() - t); }
  r['again (median)'] = med(again);
  // 40 jumps to other books: nearly always a new block to decompress
  const books = mod.books(), jumps = [];
  for (let i = 0; i < 40; i++) {
    const b = books[(i * 17 + 5) % books.length];
    t = now(); await mod.chapter(b.osis, 1 + (i * 7) % b.chapters.length); jumps.push(now() - t);
  }
  r['jump median'] = med(jumps); r['jump worst'] = Math.max(...jumps);
  t = now(); let n = 0;
  for (const b of books) for (let c = 1; c <= b.chapters.length; c++) n += (await mod.chapter(b.osis, c)).length;
  r['whole module'] = now() - t; r.entries = n;
  if (!mod.commentary) { t = now(); await detectNumbering(mod); r['detect numbering'] = now() - t; }
  say(name + '  ' + Object.entries(r).map(([k, v]) => `${k} ${k === 'entries' ? v : v.toFixed(1)}`).join(' | '));
}
export async function benchZip(name, bytes, say) {
  const t = performance.now(), files = await unzip(bytes), ms = performance.now() - t;
  const conf = [...files].find(([p]) => p.endsWith('.conf'))[1];
  await bench(`${name} (unzip ${ms.toFixed(0)})`, conf, memoryFiles(files), say);
}
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('bench.js')) {
  const { MODULES, nodeFiles, confOf } = await import('./node-files.js');
  for (const n of process.argv.slice(2)) {
    globalThis.gc?.();
    const before = process.memoryUsage();
    await bench(n, confOf(n), nodeFiles(MODULES + '/' + n), console.log);
    globalThis.gc?.();
    const m = process.memoryUsage();
    console.log(`   memory kept after use: ${((m.heapUsed + m.arrayBuffers - before.heapUsed - before.arrayBuffers) / 1e6).toFixed(1)} MB; process ${(m.rss / 1e6).toFixed(0)} MB`);
  }
}

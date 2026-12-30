// Unpacks zips in external/modules/_zips, each into its own folder. Usage: node tools/unpack.js [Module ...]
import fs from 'node:fs';
import path from 'node:path';
import { unzip } from '../src/index.js';
const root = path.join(import.meta.dirname, '../../external/modules');
for (const f of fs.readdirSync(path.join(root, '_zips'))) {
  const name = f.replace(/\.zip$/, '');
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  const files = await unzip(new Uint8Array(fs.readFileSync(path.join(root, '_zips', f))));
  for (const [p, bytes] of files) {
    const to = path.resolve(root, name, p);
    if (!to.startsWith(path.resolve(root, name) + path.sep)) throw new Error('Unsafe path: ' + p);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, bytes);
  }
  console.log(name, files.size, 'files');
}

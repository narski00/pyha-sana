// Local server for tools/bench.html: node tools/serve.js [port]. Serves only this folder and external/modules/_zips, on this computer.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const here = path.join(import.meta.dirname, '..'), zips = path.join(here, '../external/modules/_zips');
http.createServer((q, a) => {
  if (q.method === 'POST') { q.pipe(process.stdout, { end: false }); q.on('end', () => a.end()); return; } // results from bench.html
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), [root, rel] = p.startsWith('/zips/') ? [zips, p.slice(6)] : [here, p.slice(1)];
  const f = path.resolve(root, rel);
  if (!f.startsWith(path.resolve(root) + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { a.writeHead(404).end(); return; }
  a.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(a);
}).listen(+(process.argv[2] ?? 8123), '127.0.0.1', () => console.log('listening'));

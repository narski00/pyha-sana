// app/www in a desktop browser at http://localhost:8792, with a stand-in for the phone's download code.
//   node app/build_web.mjs; node app/test/server.mjs [more folders with module zips; they come before CrossWire's, as in the app]
// Hermeneus's page, if external/hermeneus has it (assets/public of its APK), is at /_herm/, as the phone would serve it from the installed app.
// or the folder in HERM (hermeneus/site of a worktree, to try the two together).
// The works downloaded in it are at /_herm/_lib/, from external/hermeneus-lib (made by opening /_herm/index.html itself, see WRITE).
// Modules come from external/modules/_zips; the catalogue (mods.d.tar.gz) is fetched from CrossWire once.
import { createServer } from 'node:http'; import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'; import { fileURLToPath } from 'node:url'; import { join, dirname, extname, normalize } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), WWW = join(ROOT, 'app', 'www'), ZIPS = join(ROOT, 'external', 'modules', '_zips'), CAT = join(ZIPS, '_catalogue.tgz'), HERM = normalize(process.env.HERM || join(ROOT, 'external', 'hermeneus')), LIB = join(ROOT, 'external', 'hermeneus-lib');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const STUB = `<script>{const G=()=>JSON.parse(localStorage.getItem('stub')||'[]'),P=l=>localStorage.setItem('stub',JSON.stringify(l));window.NATIVE={apps:async()=>({herm:(await fetch('/_herm/pack.js')).ok,anki:{add:async c=>(console.log('card',c),String(Date.now())),update:async(n,f)=>console.log('card changed',n,f),remove:async n=>console.log('card removed',n)}}),list:async()=>G(),remove:async n=>P(G().filter(x=>x!==n)),
download:async(p,n)=>{const r=await fetch('/sword/'+n);if(!r.ok)throw Error('HTTP '+r.status);P([...new Set([...G(),n])])},read:async n=>new Uint8Array(await(await fetch('/sword/'+n)).arrayBuffer())}}</script>`;
// stands in for Hermeneus's own app.js and WorksPlugin, when its page is opened by itself
const WRITE = `if(parent===window&&typeof Library!=='undefined'){const put=(f,u)=>fetch('_lib/'+f,{method:'PUT',body:u});window.MOVED=Library.useFiles({write:put,commit:(m,k)=>put('manifest?keep='+k.join(),m)})}`;
createServer(async (q, r) => {
  const at = new URL(q.url, 'http://x'), p = decodeURIComponent(at.pathname);
  try {
    let b; if (p === '/sword/_catalogue') b = await readFile(CAT).catch(async () => { const x = Buffer.from(await (await fetch('https://www.crosswire.org/ftpmirror/pub/sword/raw/mods.d.tar.gz')).arrayBuffer()); await writeFile(CAT, x); return x; });
    else if (p === '/sword/_ebible') b = await readFile(join(ROOT, 'external', 'ebible', 'ebible.json'));
    else if (p === '/sword/_holy') b = Buffer.from(await (await fetch('https://www.luterilainen.net/kirkkovuosi-kalenteri/lista/?ical=1')).arrayBuffer());
    else if (/^\/sword\/[\w+-]+$/.test(p)) { for (const d of [...process.argv.slice(2), ZIPS]) if ((b = await readFile(join(d, p.slice(7) + '.zip')).catch(() => null))) break; if (!b && /eb$/.test(p)) { const x = await fetch('https://ebible.org/sword/zip/' + p.slice(7) + '.zip'); if (x.ok) b = Buffer.from(await x.arrayBuffer()); } if (!b) throw 0; }      // eBible's, as the phone would fetch it
    else if (p.startsWith('/_herm/_lib/')) { const f = p.slice(12); if (!/^(manifest|sel|thgnt|[tx]\d+)$/.test(f)) throw 0;
      if (q.method === 'PUT') { const l = []; for await (const c of q) l.push(c); await mkdir(LIB, { recursive: true }); await writeFile(join(LIB, f), Buffer.concat(l)); if (f === 'manifest') { const k = at.searchParams.get('keep').split(','); for (const x of await readdir(LIB)) if (/^[tx]\d+$/.test(x) && !k.includes(x)) await rm(join(LIB, x)); } b = ''; }
      else { b = await readFile(f === 'thgnt' ? join(ROOT, '..', 'classics-reading-tools', 'external', 'hermeneus-own', 'THGNT.herm') : join(LIB, f)); const n = at.searchParams.get('n'), o = +at.searchParams.get('o'); if (n !== null) { b = b.subarray(o, o + +n); if (b.length < +n) throw 0; } } }
    else if (p.startsWith('/_web/')) { const f = normalize(join(HERM, p.slice(6))); if (!f.startsWith(HERM) || p.endsWith('/app.js')) throw 0; b = await readFile(f); }      // Hermeneus as on the web: its works in IndexedDB
    else if (p === '/_herm/app.js') b = WRITE;
    else if (p === '/_herm/library.js') b = String(await readFile(join(HERM, 'library.js'))).replace("location.protocol === 'https:' && ", '');
    else if (p.startsWith('/_herm/')) { const f = normalize(join(HERM, p.slice(7))); if (!f.startsWith(HERM)) throw 0; b = await readFile(f); }
    else { const f = normalize(join(WWW, p === '/' ? 'index.html' : p)); if (!f.startsWith(WWW)) throw 0; b = await readFile(f); if (p === '/') b = String(b).replace('<script type="module"', STUB + '$&'); }
    r.writeHead(200, { 'content-type': TYPE[p === '/' ? '.html' : extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b);
  } catch { r.writeHead(404); r.end(); }
}).listen(+(process.env.PORT || 8792), '127.0.0.1', function () { console.log('http://localhost:' + this.address().port); });

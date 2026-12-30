// Puts the app's web part together in app/www: the mock-up's screen, the module reader, boot.js, fonts, and the bundled texts (app/data, not in git).
//   node app/build_web.mjs
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const APP = dirname(fileURLToPath(import.meta.url)), ROOT = dirname(APP), OUT = join(APP, 'www');
mkdirSync(OUT, { recursive: true });
for (const f of ['ref.js', 'bible-search.js', 'hebrew-latin.js', 'search.js', 'authors.js', 'groups.js', 'layout.js', 'card.js', 'refs.js', 'plan.js', 'planview.js', 'app.js', 'windows.js', 'news.js', 'marks.js', 'herm.js', 'holy.js', 'update.js']) cpSync(join(ROOT, 'mockup', f), join(OUT, f));
for (const f of ['boot.js', 'own.js', 'worker.js', 'names.js', 'about.js']) cpSync(join(APP, f), join(OUT, f)); cpSync(join(ROOT, 'reader', 'src'), join(OUT, 'reader'), { recursive: true, filter: f => !f.endsWith('sermons.js') }); cpSync(join(APP, 'fonts'), join(OUT, 'fonts'), { recursive: true });
// what boot.js reads by way of reader/index.js
const IMPORTED = new Set(); (function follow(f) { if (IMPORTED.has(f)) return; IMPORTED.add(f); for (const [, g] of readFileSync(join(ROOT, 'reader', 'src', f), 'utf8').matchAll(/(?:from|import)\s*['"]\.\/([\w-]+\.js)['"]/g)) follow(g); })('index.js');
let h = readFileSync(join(ROOT, 'mockup', 'index.html'), 'utf8');
const swap = (a, b) => { if (!a.test(h)) throw new Error('index.html has changed: ' + a); h = h.replace(a, b); };
// Every file fetched one after another costs time at the start: the list of fonts stands in the page itself, with the letters that nearly every page needs, and the scripts are asked for at once,
// not when the one before has been read, but after the kept picture of the page (#was)
// (one file holds all the weights of a letter: written once, for all of them)
const faces = new Map(); for (const [f] of readFileSync(join(APP, 'fonts', 'fonts.css'), 'utf8').matchAll(/@font-face \{[^}]*\}/g)) { const k = f.replace(/font-weight: \d+;/, 'font-weight: *;'), w = +/font-weight: (\d+)/.exec(f)?.[1]; faces.set(k, [...faces.get(k) ?? [], w]); }
const EVERY = /^(Figtree-latin-1|Literata-latin-13|NotoSerif-greek-23|NotoSerif-greek-ext-22|NotoSerifHebrew-hebrew-26)\.woff2$/, fonts = [...faces].map(([k, w]) => k.replace('*', w.length > 1 ? Math.min(...w) + ' ' + Math.max(...w) : w[0])).join('\n').replace(/url\(([^)]+)\)/g, (_, f) => `url(${EVERY.test(f) ? 'data:font/woff2;base64,' + readFileSync(join(APP, 'fonts', f), 'base64') : 'fonts/' + f})`);
const scripts = [...h.matchAll(/<script src="([\w-]+\.js)"><\/script>/g)].map(m => m[1]), modules = ['boot.js', 'own.js', 'names.js', ...readdirSync(join(ROOT, 'reader', 'src')).filter(f => IMPORTED.has(f)).map(f => 'reader/' + f)];
swap(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, () => `<style>${fonts}</style>`);
swap(/<title>[^<]*<\/title>/, '<title>Pyhä Sana</title>'); swap(/<meta name="claude:search"[^>]*>\s*/, '');
swap(/<div id="note">[\s\S]*?<\/div>\s*(?=<div id="app">)/, '');
swap(/(<script src="[\w-]+\.js"><\/script>\s*)+/, () => [...modules.map(f => `<link rel="modulepreload" href="${f}">`), ...scripts.map(f => `<link rel="preload" as="script" href="${f}">`), '<script type="module">await window.SHOWN; await import("./boot.js");</script>\n'].join('\n'));
if (existsSync(join(APP, 'data'))) cpSync(join(APP, 'data'), join(OUT, 'data'), { recursive: true }); else console.warn('app/data is missing: see app/README.md');
cpSync(join(APP, 'plan.json'), join(OUT, 'data', 'plan.json'));      // where the reading plan may stop (tools/plan.py)
cpSync(join(APP, 'refs'), join(OUT, 'data', 'refs'), { recursive: true });      // the cross-references, in git (tools/references.py)
// a kept picture of the page (#was) holds only for the version that made it
const made = createHash('sha256').update(h); for (const f of readdirSync(OUT, { recursive: true }).sort()) if (/\.(js|json)$/.test(f)) made.update(readFileSync(join(OUT, f))); swap(/<html /, `<html data-made="${made.digest('hex').slice(0, 12)}" `);
writeFileSync(join(OUT, 'index.html'), h);
console.log('www:', readdirSync(OUT).join(' '));

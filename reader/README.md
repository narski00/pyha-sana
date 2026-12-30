# SWORD module reader

Reads CrossWire/eBible module files in plain JavaScript, with no dependencies and no Node-only calls in `src/`. It answers whether the
app can read modules itself, without JSword: **yes, on a desktop. Not yet run on a phone.**

```js
import { openModule, unzip, memoryFiles, detectNumbering } from './src/index.js';
const files = await unzip(zipBytes);                       // Map path -> bytes; unsafe paths are refused
const mod = await openModule(files.get('mods.d/finpr.conf'), memoryFiles(files));
await mod.chapter('Ps', 51);                               // [{ from, to, text, items }]
const numbering = await detectNumbering(mod);              // once, at install; keep numbering.choices
numbering.fromStandard('Ps', 51, 1);                       // [{ chapter, verse }] in this module
```
In the app, `files` can be any object with `read(path)` and, to save memory, `readRange(path, start, length)`.

| File | What |
|---|---|
| `src/conf.js`, `zip.js`, `inflate.js` | .conf, zip, DecompressionStream with an own inflate as fallback, LZSS |
| `src/module.js` | zText, zText4, zCom, zCom4, RawText, RawText4, RawCom, RawCom4; linked entries as ranges |
| `src/markup.js` | OSIS, ThML, GBF to items (text, title, note, break, number, image); item list at the top of the file |
| `src/versification.js`, `canons.js` | book/chapter/verse tables of 18 versifications |
| `src/numbering.js`, `mapping-data.js`, `pivot-lengths.js` | which verses belong side by side |

Not supported: dictionaries (zLD, RawLD), RawGenBook, RawFiles, locked modules, BZIP2 and XZ. All are refused with an error.
Oddities in files are listed in `mod.warnings` and `mod.unknownTags`.

## Checks
- `npm test`: small made-up files, no downloads needed.
- `node tools/unpack.js`, then `node tools/compare.js <dumps>`: whole modules against pysword (`tools/dump_pysword.py`), and that no
  characters are lost in parsing. Zips go to `external/modules/_zips` (git-ignored).
- `node tools/bench.js FinPR KJV`; in a browser: `node tools/serve.js`, open `http://127.0.0.1:8123/tools/bench.html?m=FinPR,KJV`.

Result 22 Dec 2026, 31 public-domain or openly licensed modules (KJV is GPL): 30 compared with pysword, 998,430 index slots, 839,466 with text.
68 differ, all from damage in the modules: Barnes has 60 entries with bytes that are not UTF-8 (pysword puts a replacement sign, we read them as
Latin-1), Rieger 8 whose file ends too early (pysword gives nothing, we give what is there and warn). Lost in parsing: 0.
Nestle1904 (LZSS) cannot be read by pysword: its block sizes and UTF-8 are right, but no independent comparison was made.

## Versification tables: source and licence
`canons.js` is generated from pysword 0.2.8 (MIT, `LICENSE-pysword.txt`). **Caveat:** pysword made its tables with a script from
libsword's `canon_*.h`, which is GPL-2, so the MIT label may not cover their origin. The content is verse counts, i.e. facts, but this is not legal
advice: settle it before a public release. The alternative is JSword's tables (LGPL-2.1+). All 18 tables were compared with
JSword's and are identical. No code from libsword or JSword is used.
Checked 22 Dec 2026 against an independent, openly licensed set, [versification-specification](https://github.com/Copenhagen-Alliance/versification-specification)
(data CC BY-SA 4.0), protocanonical books: `nrsv` 66 of 66 books identical, `leningrad` and `mt` 39 of 39, `kjv` 64 of 66 (3 John and Revelation, by the last verse of
one chapter), `synodal` 62, `vulg` 61, `lxx` 26 of 66. So the common tables could be replaced from there if needed; the Septuagint, Vulgate, Synodal and the rarer ones could not
as they are. A module can be read only with exactly the table it was made with.

## Matching verses between Bibles
Two data sets were compared:
- **JSword's `.properties`** (LGPL-2.1+): one mapping per versification, applied according to what the module declares.
- **STEPBible TVTMS** (CC BY 4.0): per passage, how the English, Hebrew, Latin and Greek traditions number it, with tests to find
  out which one a given Bible follows. `mapping-data.js` is a compact form of it (35 KB). Attribution to STEPBible.org must be shown in the app.

**The declared versification cannot be trusted.** Norsk (declared KJV) and Swe1917 (NRSVA) have Hebrew numbers in the Psalms; verses that do not fit
the index are joined to the chapter's last verse. Mapping by declaration would put 988 psalm verses in each beside the wrong verse.
`numbering.js` therefore compares verse lengths with a pivot text (BSB, CC0) and chooses a tradition per passage.
- OSHB against KJV by shared Strong's numbers: all 23,213 verses match with TVTMS and with JSword; without mapping 1,924 do not.
- GerBoLut and VulgClementine: 128 and 517 verses where JSword's mapping disagrees with ours. The passages looked up in the text (a sample) all favoured ours.
- Norsk and Swe1917 were checked by eye at 12 references only.

Limits: the 66 books only; Greek-tradition Bibles (LXX, Synodal) are little checked; a few very complicated Greek cells (Exodus 35-40) are skipped.

FinPR (KR 1933/38) and FinBiblia sit in English slots and print the Bible's own number inside the verse, `{51:3}` or `(H51:3)`. These come out
as `number` items: the app should show those numbers, since they are the ones Finnish readers know.

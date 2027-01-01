// Opens a SWORD Bible or commentary (zText, zText4, zCom, zCom4, RawText, RawText4, RawCom, RawCom4) and reads chapters.
//
// `files` is any object with:  read(path) -> Promise<Uint8Array | null>
//                 and optionally readRange(path, start, length) -> Promise<Uint8Array>  (saves memory for big modules)
import { parseConf, decodeText } from './conf.js';
import { versification } from './versification.js';
import { unzlib, unlzss } from './inflate.js';
import { parseMarkup, plainText } from './markup.js';
import { mended } from './mends.js';

const KEEP_BLOCKS = 4; // uncompressed blocks (usually a book each) kept in memory per module

const strict = new TextDecoder('utf-8', { fatal: true });
const validUtf8 = bytes => { try { strict.decode(bytes); return true; } catch { return false; } };

/** A `files` object over a Map of path -> bytes, e.g. from unzip(). Paths are matched without regard to case. */
export function memoryFiles(map) {
  const lower = new Map([...map].map(([k, v]) => [k.toLowerCase(), v])), get = async p => { const v = lower.get(p.toLowerCase()); return typeof v === 'function' ? v() : v; };
  return {
    read: async p => await get(p) ?? null,
    readRange: async (p, start, length) => (await get(p)).subarray(start, start + length),
  };
}

export async function openModule(confInput, files) {
  const conf = parseConf(confInput);
  const driver = (conf.get('ModDrv') ?? '').toLowerCase();
  const m = driver.match(/^(z|raw)(text|com)(4?)$/);
  if (!m) throw new Error(`${conf.name}: driver ${conf.get('ModDrv')} is not supported`);
  if (conf.get('CipherKey') !== undefined) throw new Error(`${conf.name}: locked modules are not supported`);
  const mod = new Module(conf, files, m[1] === 'z', m[2] === 'com', m[3] === '4');
  await mod.load();
  return mended(mod);
}

// Rahlfs prints two texts of some books, and the module both of them in each verse. One is the text, the other (alt) can be shown beside it. The second is
// Theodotion in Daniel, which church and KR 1933/38 follow; elsewhere the first: in Tobit KR's short text, in Judges Alexandrinus, in Joshua Vaticanus.
const SECOND = new Set(['Dan', 'Sus', 'Bel']);
function oneText({ text, items }, book) {
  if (!items.some(i => i.type === 'variant')) return { text, items };
  const of = n => items.flatMap(i => i.type !== 'variant' ? [i] : i.n === n ? i.items : []), a = of('x-1'), b = of('x-2'), full = l => /\p{L}/u.test(plainText(l));
  const [first, other] = SECOND.has(book) ? [b, a] : [a, b], use = full(first) ? first : other;
  return { text: plainText(use), items: use, ...use === first && full(other) ? { alt: other } : {} };
}

class Module {
  constructor(conf, files, zipped, commentary, wide) {
    Object.assign(this, { conf, name: conf.name, files, zipped, commentary, wide });
    this.v11n = versification(conf.get('Versification'));
    this.markup = conf.get('SourceType') ?? '';
    this.compression = (conf.get('CompressType') ?? 'LZSS').toUpperCase();
    this.dir = (conf.get('DataPath') ?? '').replace(/^\.\//, '').replace(/\/*$/, '/');
    if (this.dir.split('/').includes('..')) throw new Error(`${conf.name}: unsafe DataPath`);
    this.parts = {};      // ot/nt -> { index: DataView, blocks: DataView, data: path }
    this.blocks = new Map();
    this.warnings = [];   // anything odd about the files or the text ends up here instead of vanishing
    this.unknownTags = new Map();
  }

  warn(text) { if (!this.warnings.includes(text)) this.warnings.push(text); }

  async load() {
    const view = b => b && new DataView(b.buffer, b.byteOffset, b.byteLength);
    // The first letter of the extension tells the block type (b, c, v); trust BlockType= first, then look for the others.
    const letters = [...new Set([(this.conf.get('BlockType') ?? 'CHAPTER')[0].toLowerCase(), 'b', 'c', 'v'])];
    this.record = this.zipped ? (this.wide ? 12 : 10) : (this.wide ? 8 : 6);
    await Promise.all(['ot', 'nt'].map(async t => {
      if (this.zipped) {
        for (const l of letters) {
          const [index, blocks] = await Promise.all([this.files.read(`${this.dir}${t}.${l}zv`), this.files.read(`${this.dir}${t}.${l}zs`)]);
          if (index && blocks) { this.parts[t] = { index: view(index), blocks: view(blocks), data: `${this.dir}${t}.${l}zz` }; break; }
        }
      } else {
        const index = await this.files.read(`${this.dir}${t}.vss`);
        if (index) this.parts[t] = { index: view(index), data: this.dir + t };
      }
      const count = this.parts[t] && this.parts[t].index.byteLength / this.record;
      if (count > this.v11n.size[t]) this.warn(`${t}: index has ${count} entries, versification ${this.v11n.name} only ${this.v11n.size[t]}`);
    }));
    if (!this.parts.ot && !this.parts.nt) throw new Error(`${this.name}: no data files in ${this.dir}`);
  }

  /** Where a slot's text is: [block, start, length] (block 0 for uncompressed modules), or null. */
  locate(testament, slot) {
    const p = this.parts[testament], at = slot * this.record;
    if (!p || at + this.record > p.index.byteLength) return null;
    const u32 = o => p.index.getUint32(at + o, true);
    const last = o => this.wide ? u32(o) : p.index.getUint16(at + o, true);
    const loc = this.zipped ? [u32(0), u32(4), last(8)] : [0, u32(0), last(4)];
    return loc[2] ? loc : null;
  }

  /** Books that have any text, in the module's order: [{ osis, testament, chapters: [verse counts] }]. */
  books() {
    return this.v11n.books.filter(b => {
      const end = b.chapterStart.at(-1) + b.chapters.at(-1);
      for (let s = b.start; s <= end; s++) if (this.locate(b.testament, s)) return true;
      return false;
    });
  }

  async block(testament, n) {
    const key = testament + n;
    let b = this.blocks.get(key);
    if (b) this.blocks.delete(key); else b = this.readBlock(testament, n);
    this.blocks.set(key, b); // newest last
    if (this.blocks.size > KEEP_BLOCKS) this.blocks.delete(this.blocks.keys().next().value);
    try { return await b; } catch (e) { this.blocks.delete(key); throw e; }
  }

  async readBlock(testament, n) {
    const p = this.parts[testament];
    if ((n + 1) * 12 > p.blocks.byteLength) throw new Error(`${this.name}: block ${n} does not exist`);
    const [offset, packed, size] = [0, 4, 8].map(o => p.blocks.getUint32(n * 12 + o, true));
    const bytes = await this.bytes(p.data, offset, packed);
    if (this.compression === 'ZIP') return unzlib(bytes, size);
    if (this.compression === 'LZSS') return unlzss(bytes, size);
    throw new Error(`${this.name}: compression ${this.compression} is not supported`);
  }

  async bytes(path, start, length) {
    let out;
    if (this.files.readRange) out = await this.files.readRange(path, start, length);
    else {
      this.whole ??= new Map();
      if (!this.whole.has(path)) this.whole.set(path, this.files.read(path));
      out = (await this.whole.get(path)).subarray(start, start + length);
    }
    if (out.length !== length) this.warn(`${path}: ${length} bytes expected at ${start}, only ${out.length} there`);
    return out;
  }

  /** The text of a slot exactly as stored, with its markup. */
  async rawSlot(testament, slot) {
    const loc = this.locate(testament, slot);
    if (!loc) return '';
    const [n, start, length] = loc;
    let bytes;
    if (this.zipped) {
      const block = await this.block(testament, n);
      if (start + length > block.length) this.warn(`${testament} ${slot}: text runs past the end of its block`);
      bytes = block.subarray(start, start + length);
    } else bytes = await this.bytes(this.parts[testament].data, start, length);
    // Without Encoding= the text is Latin-1 by the SWORD rules, but some such modules hold UTF-8: decided entry by entry.
    const declared = /utf-?8/i.test(this.conf.get('Encoding') ?? ''), text = decodeText(bytes, declared);
    if (declared && !validUtf8(bytes)) this.warn(`${testament} ${slot}: some bytes are not UTF-8, read as Latin-1`);
    return text;
  }

  async raw(book, chapter, verse) {
    const slot = this.v11n.slot(book, chapter, verse);
    return slot === null ? '' : this.rawSlot(this.v11n.byName.get(book).testament, slot);
  }

  /**
   * The entries of a chapter in order: [{ from, to, text, items }] with from/to = { book, chapter, verse }.
   * Verse 0 is the chapter's introduction (headings before verse 1); chapter 1 also starts with the book's introduction.
   * An entry stored for several verses (linked verses, common in commentaries) comes once, with its whole range.
   */
  async chapter(book, chapter) {
    const b = this.v11n.byName.get(book);
    if (!b || !(chapter >= 1 && chapter <= b.chapters.length)) return [];
    const first = b.chapterStart[chapter - 1], slots = chapter === 1 ? [b.start] : [];
    for (let s = first; s <= first + b.chapters[chapter - 1]; s++) slots.push(s);
    const out = [], carry = {};
    let seen = -1;
    for (const s of slots) {
      if (s <= seen || !this.locate(b.testament, s)) continue;
      const e = await this.slotEntry(b.testament, s, carry);
      seen = e.last;
      out.push(e.entry);
    }
    return out;
  }

  /** The entry for one verse (for a commentary: also when it is stored for a range of verses), or null. */
  async entry(book, chapter, verse) {
    const slot = this.v11n.slot(book, chapter, verse), t = this.v11n.byName.get(book)?.testament;
    return slot === null || !this.locate(t, slot) ? null : (await this.slotEntry(t, slot, {})).entry;
  }

  async slotEntry(testament, slot, carry) {
    const loc = this.locate(testament, slot).join();
    const same = s => this.locate(testament, s)?.join() === loc;
    let a = slot, z = slot;
    while (a > 0 && same(a - 1)) a--;
    while (same(z + 1)) z++;
    const parsed = parseMarkup(await this.rawSlot(testament, slot), this.markup, carry, this.unknownTags);
    return { last: z, entry: { from: this.v11n.ref(testament, a), to: this.v11n.ref(testament, z), ...oneText(parsed, this.v11n.ref(testament, a).book) } };
  }
}

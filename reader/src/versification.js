// Book/chapter/verse tables of the SWORD versifications, and where each verse sits in a module's verse index.
// Index layout per testament: 0 module heading, 1 testament heading, then for each book: its introduction, and for
// each chapter: its introduction (verse 0) and its verses.
import { CANONS } from './canons.js';

const cache = new Map();
const kjvChapters = new Map([...CANONS.kjv.ot, ...CANONS.kjv.nt].map(([b, ...ch]) => [b, ch]));

export function versification(name = 'KJV') {
  const key = name.toLowerCase().replace(/^synodalp$/, 'kjv');      // eBible's modules name it, but their index is laid out as KJV's
  if (!Object.hasOwn(CANONS, key)) throw new Error('Unknown versification: ' + name);
  if (!cache.has(key)) cache.set(key, new Versification(name, CANONS[key]));
  return cache.get(key);
}

class Versification {
  constructor(name, canon) {
    this.name = name;
    this.books = []; // { osis, testament, chapters: [verse counts], start, chapterStart: [slot of verse 0] }
    this.size = {};
    for (const testament of ['ot', 'nt']) {
      let slot = 2;
      for (const entry of canon[testament]) {
        const osis = typeof entry === 'string' ? entry : entry[0];
        const chapters = typeof entry === 'string' ? kjvChapters.get(entry) : entry.slice(1);
        const book = { osis, testament, chapters, start: slot++, chapterStart: [] };
        for (const n of chapters) { book.chapterStart.push(slot); slot += n + 1; }
        this.books.push(book);
      }
      this.size[testament] = slot;
    }
    this.byName = new Map(this.books.map(b => [b.osis, b]));
  }

  /** Slot of a verse; chapter 0 = book introduction, verse 0 = chapter introduction. null if there is no such verse. */
  slot(osis, chapter, verse) {
    const b = this.byName.get(osis);
    if (!b) return null;
    if (chapter === 0) return b.start;
    return verse >= 0 && verse <= b.chapters[chapter - 1] ? b.chapterStart[chapter - 1] + verse : null;
  }

  /** The reverse: slot -> { book, chapter, verse }, or null for the module and testament headings. */
  ref(testament, slot) {
    const b = this.books.findLast(x => x.testament === testament && x.start <= slot);
    if (!b || slot < 2) return null;
    const c = b.chapterStart.findLastIndex(s => s <= slot);
    return c < 0 ? { book: b.osis, chapter: 0, verse: 0 } : { book: b.osis, chapter: c + 1, verse: slot - b.chapterStart[c] };
  }
}

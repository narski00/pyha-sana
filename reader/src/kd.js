// Faults of CrossWire's Keil & Delitzsch, put right as it is shown (the module stays as it is):
// Greek that was read in the wrong code page, and Hebrew phrases whose words stand in reverse order (which: kd-data.js, made by tools/kd_hebrew.mjs).
import { KD } from './kd-data.js';

export const PHRASE = /[\u0591-\u05c7\u05d0-\u05f4]+(?:[ \u05be][\u0591-\u05c7\u05d0-\u05f4]+)+/g;
/** Consonants and single spaces only: how a phrase is compared */
export const bare = s => s.replace(/\u05be/g, ' ').replace(/[^א-ת ]/g, '').replace(/ +/g, ' ').trim();

// A word of two or more Latin-1 letters and no plain ones is Greek in Windows' code page (κώμη stands as êùìç, with its accents added apart)
const LATIN1 = c => c >= '\u00b6' && c <= '\u00fe' && c !== '\u00b7';
const parts = c => { if (c <= '\u00ff') return [c, '']; const d = c.normalize('NFD'), two = (d[0] + (d[1] ?? '')).normalize('NFC'); return two.length === 1 && LATIN1(two) ? [two, d.slice(2)] : [d[0], d.slice(1)]; };
let GREEK;
const greek = word => {
  const p = [...word].map(parts); if (p.filter(([b]) => LATIN1(b)).length < 2 || p.some(([b]) => /[a-z]/i.test(b))) return word;
  GREEK ??= new TextDecoder('windows-1253');
  return p.map(([b, marks]) => (LATIN1(b) ? GREEK.decode(new Uint8Array([b.charCodeAt(0)])) : b) + marks).join('').normalize('NFC');
};

// The words in reverse order. Words joined by a maqaf stand right already, and stay together
export const turn = s => s.split(' ').reverse().join(' ');

/** Job stands in two volumes, of which the first (chapters 1-13) is reversed */
export const kdPart = (book, chapter) => book === 'Job' && chapter <= 13 ? 'Job-1' : book;

export function mendKd(raw, { book, chapter }) {
  const [turned, other] = KD[kdPart(book, chapter)] ?? [0, []], odd = new Set(other);
  return raw.replace(PHRASE, s => { const w = bare(s); return s.includes(' ') && !!turned !== odd.has(w) ? turn(s) : s; })
    .replace(/[\p{L}\p{M}\u00b6-\u00fe]+/gu, greek);
}

'use strict';
// An Anki card for a Greek, Hebrew or Latin word, in the same form as Hermeneus's cards (note type "Reading mining": Lemma, Gloss, Definition, Sentence, Source; the same decks and tags), so that both apps fill one collection.
(root => {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const MOST = 45;      // words: a longer sentence (Ephesians 1) is cut at commas and semicolons around the word
  const DECK = { grc: ['Reading::Greek', 'greek'], hbo: ['Reading::Hebrew', 'hebrew'], la: ['Reading::Latin', 'latin'] };
  // lang: grc, hbo, la. The words round number i of ws (the text's own arrays: [word, key, parsing, gloss, what follows]): its sentence, in Hebrew its verse
  function range(ws, i, lang) {
    const heb = lang === 'hbo', la = lang === 'la', end = heb ? /׃/ : la ? /[.?!]/ : /[.;;]/, part = heb ? end : la ? /[,:;.?!—]/ : /[,·.;;—]/, at = (re, j) => re.test((ws[j][0] ?? '') + (ws[j][4] ?? ''));
    const grow = (re, a, b, lo, hi) => { while (a > lo && !at(re, a - 1)) a--; while (b < hi && !at(re, b)) b++; return [a, b]; };
    const [lo, hi] = grow(end, i, i, 0, ws.length - 1); if (heb || hi - lo < MOST) return [lo, hi];
    let [a, b] = grow(part, i, i, lo, hi);
    for (let more = true; more;) {
      more = false;
      if (a > lo) { const [x] = grow(part, a - 1, a - 1, lo, hi); if (b - x < MOST) { a = x; more = true; } }
      if (b < hi) { const [, y] = grow(part, b + 1, b + 1, lo, hi); if (y - a < MOST) { b = y; more = true; } }
    }
    return [a, b];
  }
  const sentence = (ws, i, lang) => { const [a, b] = range(ws, i, lang); return ws.slice(a, b + 1).map((w, j) => (a + j === i ? `<b>${esc(w[0])}</b>` : esc(w[0])) + esc(w[4])).join('').replace(/\s+/g, ' ').trim(); };
  // running text (a Latin verse) as such words
  const words = s => [...s.matchAll(/([\p{L}\p{M}]+)([^\p{L}\p{M}]*)/gu)].map(m => [m[1], '', '', '', m[2]]);
  // the headword: the first when the dictionary gives several ("Μωϋσῆς, Μωσῆς")
  const headword = s => String(s ?? '').split(/,\s*|=/)[0].trim();
  // word: { form, parse, lemma, gloss, dict: name of the dictionary, entry: its html }
  function make(word, ws, i, lang, source) {
    const lemma = headword(word.lemma) || word.form;
    return { lang, deck: DECK[lang][0], tags: [DECK[lang][1]], fields: {
      Lemma: esc(lemma), Gloss: esc(word.gloss), Sentence: sentence(ws, i, lang), Source: esc(source),
      Definition: `<div class="parse"><b>${esc(word.form)}</b>: ${esc(word.parse)}</div>` + (word.entry ? `<hr><div class="lemma"><b>${esc(lemma)}</b></div><div class="dict">${esc(word.dict)}</div>${word.entry}` : '') } };
  }
  const API = { range, sentence, headword, words, make };
  if (typeof module !== 'undefined') module.exports = API; else root.Card = API;
})(globalThis);

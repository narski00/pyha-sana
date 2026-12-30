// OSIS, ThML and GBF markup -> a flat list of items. Modules hold fragments, not whole documents: elements may open in one
// verse and close in another, so this is a forgiving tokenizer and not an XML parser.
//
// Items:
//   { type: 'text', text, style?: ['added', 'jesus', ...], word?: { strong: ['H7225'], morph, lemma }, ref?, generated? }
//   { type: 'title', kind, canonical, items }      canonical: part of the Bible text, e.g. "A Psalm of David"
//   { type: 'note', kind, n, items }
//   { type: 'break', kind: 'para' | 'line' | 'stanza' | 'item' | 'row' | 'cell' | 'rule', level? }
//   { type: 'number', text, chapter?, verse }      the number a verse has in the printed Bible, where the module gives it
//   { type: 'image', src }
//   { type: 'variant', n, items }      one of two texts of the same verse (x-1, x-2); module.js keeps one
// Text of an element that is not known here is kept as plain text, and the element's name is counted in `unknown`.

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00A0', lsquo: '‘', rsquo: '’', sbquo: '‚', ldquo: '“', rdquo: '”', bdquo: '„', ndash: '–', mdash: '—', hellip: '…', dagger: '†', Dagger: '‡', bull: '•', OElig: 'Œ', oelig: 'œ', Scaron: 'Š', scaron: 'š' };
'iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml'
  .split(' ').forEach((n, i) => { ENTITIES[n] = String.fromCharCode(161 + i); });

export function decodeEntities(s) {
  return !s.includes('&') ? s : s.replace(/&(?:#(\d+)|#[xX]([\da-fA-F]+)|(\w+));/g, (all, dec, hex, name) => {
    if (name) return Object.hasOwn(ENTITIES, name) ? ENTITIES[name] : all;
    const code = parseInt(dec ?? hex, dec ? 10 : 16);
    return code > 0 && code <= 0x10FFFF ? String.fromCodePoint(code) : all;
  });
}

// The second form of attributes is for damaged tags, such as <a href="#x> with a missing quotation mark.
const TAG = /<!--[\s\S]*?-->|<(\/?)([A-Za-z][\w:.]*)((?:"[^"<]*"|'[^'<]*'|[^<>"'])*|[^<>]*)>/g;

function attributes(s) {
  const a = {};
  for (const [, k, d, q] of s.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[k] = decodeEntities(d ?? q);
  return a;
}

const strongs = s => [...(s ?? '').matchAll(/strong:([GH])0*(\d+)(\w*)/gi)].map(([, l, n, x]) => l.toUpperCase() + n + x);

// Elements that carry nothing we need besides their text.
const PLAIN = new Set(['div', 'chapter', 'verse', 'milestone', 'seg', 'list', 'table', 'figure', 'caption', 'catchword', 'name', 'abbr', 'closer', 'speaker',
  'salutation', 'signed', 'font', 'a', 'ul', 'ol', 'dl', 'dd', 'span', 'scripture', 'citation', 'added', 'pb', 'index', 'date', 'tbody', 'thead', 'center', 'mentioned', 'und', 'bibltitle']);
const STYLE = { transchange: 'added', divinename: 'divineName', foreign: 'foreign', inscription: 'inscription', i: 'italic', em: 'italic', b: 'bold', strong: 'bold', u: 'underline', sup: 'super', sub: 'sub', small: 'small' };
const BREAK = { p: 'para', br: 'line', lb: 'line', l: 'line', lg: 'stanza', item: 'item', li: 'item', dt: 'item', row: 'row', tr: 'row', cell: 'cell', td: 'cell', th: 'cell', hr: 'rule', blockquote: 'para' };
const GBF_STYLE = { FI: 'italic', FB: 'bold', FO: 'quotation', FR: 'jesus', FU: 'underline', FS: 'super', FV: 'sub' };

export function parseMarkup(raw, sourceType = '', carry = {}, unknown = new Map()) {
  const gbf = /^gbf$/i.test(sourceType);
  const root = [];
  // Each open element: { tag, items (where its content goes), style, word, ref }
  let stack = [{ tag: '', items: root, style: [], word: null, ref: null }];
  const top = () => stack[stack.length - 1];
  const push = (tag, change) => stack.push({ ...top(), closing: null, tag, ...change });
  const pop = tag => {
    const i = stack.findLastIndex(f => f.tag === tag);
    if (i <= 0) return;
    const closing = stack[i].closing;
    stack.length = i;
    closing?.();
  };
  const brk = (kind, level) => top().items.push(level ? { type: 'break', kind, level: +level } : { type: 'break', kind });

  const add = (text, extra) => {
    const f = top();
    if (!text) return;
    const item = { type: 'text', text };
    const style = carry.jesus && !f.style.includes('jesus') ? [...f.style, 'jesus'] : f.style;
    if (style.length) item.style = style;
    if (f.word) item.word = f.word;
    if (f.ref) item.ref = f.ref;
    f.items.push(Object.assign(item, extra));
  };

  // {51:2} (FinPR) and (H51:2) (FinBiblia): the verse's number in the printed Bible
  const addText = s => {
    let at = 0;
    for (const m of s.matchAll(/\{(\d+):(\d+)\}|\(H ?(\d+):(\d+)\)/g)) {
      add(s.slice(at, m.index));
      top().items.push({ type: 'number', text: m[0], chapter: +(m[1] ?? m[3]), verse: +(m[2] ?? m[4]) });
      at = m.index + m[0].length;
    }
    add(s.slice(at));
  };

  const container = (tag, item) => { top().items.push(item); push(tag, { items: item.items, style: [], word: null, ref: null }); };

  const open = (tag, a, empty) => {
    if (BREAK[tag]) {
      if (!a.eID) brk(BREAK[tag], a.level);
      if (!empty) push(tag, {});
    } else if (STYLE[tag]) { if (!empty) push(tag, { style: [...top().style, STYLE[tag]] }); }
    else switch (tag) {
      case 'w': {
        const word = {}, s = strongs(a.lemma);
        if (s.length) word.strong = s;
        if (a.morph) word.morph = a.morph;
        const lemma = (a.lemma ?? '').split(/\s+(?=[\w.]+:)/).filter(x => x && !/^strong:/i.test(x)).map(x => x.replace(/^lemma[\w.]*:/, '')).join(' ');
        if (lemma) word.lemma = lemma;
        if (a.type === 'x-ketiv') word.ketiv = true;
        if (empty) { if (s.length) top().items.push({ type: 'text', text: '', word }); } // e.g. a Greek article with no English word
        else push(tag, { word });
        break;
      }
      case 'hi': {
        const s = { italic: 'italic', bold: 'bold', super: 'super', sub: 'sub', underline: 'underline', 'small-caps': 'smallCaps', acrostic: 'acrostic', emphasis: 'italic' }[a.type] ?? (a.type || a.rend || 'hi');
        if (!empty) push(tag, { style: [...top().style, s] });
        break;
      }
      case 'q': {
        const jesus = a.who === 'Jesus';
        if (a.eID === undefined && jesus && (a.sID !== undefined || empty)) carry.jesus = true;
        // No marker attribute: the program has to add the quotation mark. marker="": the text already has it.
        if (!empty || a.sID !== undefined || a.eID !== undefined) add(a.marker ?? '"', { generated: true });
        if (a.eID !== undefined && jesus) carry.jesus = false;
        if (!empty) push(tag, { style: jesus ? [...top().style, 'jesus'] : top().style, closing: () => add(a.marker ?? '"', { generated: true }) });
        break;
      }
      case 'reference': case 'scripref':
        if (!empty) push(tag, { ref: a.osisRef ?? a.passage ?? '' });
        break;
      case 'note': case 'title':
        if (empty) break;
        container(tag, tag === 'note' ? { type: 'note', kind: a.type ?? '', n: a.n ?? '', items: [] }
          : { type: 'title', kind: a.type ?? '', canonical: a.canonical === 'true', items: [] });
        break;
      case 'rdg': case 'rdggroup': {
        const last = top().items.at(-1);
        if (last?.type === 'text' && /\S$/.test(last.text)) add(' ');
        if (!empty) push(tag, {});
        break;
      }
      case 'sync': { // ThML: number after the word
        const last = top().items.findLast(x => x.type === 'text' && x.text.trim());
        if (last && /strong/i.test(a.type ?? '') && a.value) last.word = { ...last.word, strong: [...(last.word?.strong ?? []), a.value.replace(/^([GH])0+/, '$1')] };
        else if (last && /morph/i.test(a.type ?? '') && a.value) last.word = { ...last.word, morph: a.value };
        break;
      }
      default:
        if (/^h[1-6]$/.test(tag)) { if (!empty) container(tag, { type: 'title', kind: tag, canonical: false, items: [] }); break; }
        if (tag === 'div' && a.type === 'x-p' && a.eID === undefined) brk('para');
        else if (tag === 'milestone') {
          if (a.type === 'x-p') brk('para');
          else if (a.type === 'x-versemarker') top().items.push({ type: 'number', text: '', chapter: +a.cnum, verse: +a.vnum });
          else if (a.type === 'x-usfm-va') top().items.push({ type: 'number', text: '', verse: a.n });
          else if (a.type === 'x-usfm-ca') top().items.push({ type: 'number', text: '', chapter: a.n });
          else if (a.marker) add(a.marker, { generated: true });
        }
        if ((tag === 'figure' || tag === 'img') && a.src) top().items.push({ type: 'image', src: a.src });
        else if (tag === 'div' && /^(sechead|title)$/i.test(a.class ?? '')) { container(tag, { type: 'title', kind: a.class, canonical: false, items: [] }); break; }
        else if (tag === 'seg' && a.type === 'x-variant' && !empty) { container(tag, { type: 'variant', n: a.subType ?? '', items: [] }); break; }
        if (!PLAIN.has(tag) && tag !== 'img') unknown.set(tag, (unknown.get(tag) ?? 0) + 1);
        if (!empty) push(tag, {});
    }
  };

  const gbfTag = name => {
    const last = () => top().items.findLast(x => x.type === 'text' && x.text.trim());
    if (GBF_STYLE[name]) push(name.toLowerCase(), { style: [...top().style, GBF_STYLE[name]] });
    else if (name === 'RF' || name === 'RB') { if (name === 'RF') container('rf', { type: 'note', kind: '', n: '', items: [] }); }
    else if (name === 'TS' || name === 'TT' || name === 'TB' || name === 'TH') container(name.toLowerCase(), { type: 'title', kind: name, canonical: name === 'TH', items: [] });
    else if (/^[A-Z][a-z]$/.test(name)) pop(name.toLowerCase());
    else if (/^W[GH]\d/.test(name)) { const w = last(); if (w) w.word = { ...w.word, strong: [...(w.word?.strong ?? []), name[1] + name.slice(2).replace(/^0+/, '')] }; }
    else if (/^WT/.test(name)) { const w = last(); if (w) w.word = { ...w.word, morph: name.slice(2) }; }
    else if (name === 'CM' || name === 'CP') brk('para');
    else if (name === 'CL') brk('line');
    else unknown.set(name, (unknown.get(name) ?? 0) + 1);
  };

  let at = 0;
  for (const m of raw.matchAll(TAG)) {
    if (m.index > at) addText(decodeEntities(raw.slice(at, m.index)));
    at = m.index + m[0].length;
    if (!m[2]) continue; // comment
    if (gbf) { gbfTag(m[2]); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) pop(tag);
    else open(tag, m[3] ? attributes(m[3]) : {}, m[3].endsWith('/') || tag === 'br' || tag === 'hr');
  }
  if (at < raw.length) addText(decodeEntities(raw.slice(at)));
  return { text: plainText(root), items: root };
}

/** The running text: without notes, headings and printed numbers. Psalm titles are in `items` as canonical titles. */
export function plainText(items) {
  let s = '';
  for (const i of items) s += i.type === 'text' ? i.text : i.type === 'break' || i.type === 'title' || i.type === 'number' ? ' ' : '';
  return s.replace(/\s+/g, ' ').trim();
}

/** All text including notes, headings and number markers, for checking that nothing is lost and for searching. */
export function allText(items) {
  return items.map(i => i.items ? allText(i.items) : i.generated ? '' : i.text ?? '').join('');
}

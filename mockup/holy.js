// The texts of the next Sunday or feast above the books, from the church year calendar of luterilainen.net. Fetched at most weekly and kept,
// so that they are there without a network too. Saints' days are left out.
const HOLY_URL = 'https://www.luterilainen.net/kirkkovuosi-kalenteri/lista/?ical=1', HOLY_WEEK = 7 * 864e5;

/** The calendar as [{ d: 'yyyy-mm-dd', n: name, r: [psalm, first and second reading, gospel] }] by date, each of the four as the list of its alternatives ("tai") */
// a passage: book, chapter, verses, and the further verses of the same chapter ("72:1–3 8–12", "116:12 (–13)")
const HOLY_REF = /(?:[1-5]\. ?)?\p{Lu}[\p{L}. ]*?\.? ?\d+(?::\d+(?:\s?[–-]\s?\d+(?::\d+)?)?(?:\s+(?:\(\s?[–-]?\s?\d+(?:[–-]\d+)?\)|\d+(?:[–-]\d+)?)(?![\d.:]))*)?/uy;
// the next of the alternatives; Palm Sunday's other psalm has its antiphon before it
const HOLY_OR = /\s+tai\s+(?:Antifoni:.*?Psalmi:\s*)?/y;
function holyRead(ics) {
  const plain = s => s.replace(/\\n/g, ' ').replace(/\\([,;\\])/g, '$1').replace(/\s+/g, ' ').trim(), out = [];
  for (const e of ics.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1)) {
    const d = /\nDTSTART[^:\n]*:(\d{4})(\d\d)(\d\d)/.exec(e), n = plain(/\nSUMMARY:(.*)/.exec(e)?.[1] ?? ''), text = plain(/\nDESCRIPTION:(.*)/.exec(e)?.[1] ?? '');
    if (!d || !n || /muistopäiv/i.test(n)) continue;
    // the colon is sometimes left out, and the words may stand in the introduction too: the first that a passage follows
    const at = (re, i) => { re.lastIndex = i; return re.exec(text); };
    const r = [/Psalmi:\s*/g, /1\. lukukappale:?\s*/g, /2\. lukukappale:?\s*/g, /Evankeliumi:?\s*/g].map(label => {
      for (const l of text.matchAll(label)) {
        const all = []; for (let m = at(HOLY_REF, l.index + l[0].length); m;) { all.push(m[0]); const or = at(HOLY_OR, m.index + m[0].length); m = or && at(HOLY_REF, or.index + or[0].length); }
        if (all.length) return all;
      }
      return [];
    }).filter(x => x.length);
    if (r.length) out.push({ d: `${d[1]}-${d[2]}-${d[3]}`, n, r });
  }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

/** The next holy day with its texts, today's included */
const holyNext = (list, today) => list?.find(x => x.d >= today);

let holyKept = null, holyBusy = false;
/** The calendar as kept on the phone; an old one is fetched again in the background, and `again` called when the new one is there */
function holyList(again) {
  try { holyKept ??= JSON.parse(localStorage.getItem('br-holy')); } catch { }
  if (window.SRC?.holy && !holyBusy && !(Date.now() - holyKept?.at < HOLY_WEEK)) {
    holyBusy = true;      // once; without a network the next time the app is opened
    SRC.holy(HOLY_URL).then(t => { const list = holyRead(t); if (!list.length) return; holyKept = { at: Date.now(), list }; try { localStorage.setItem('br-holy', JSON.stringify(holyKept)); } catch { } holyBusy = false; again?.(); }).catch(() => { });
  }
  return holyKept?.list;
}

/** The lines above the books: the next holy day and its passages, each a way there; folded away it stays so. '' without the app, or switched off */
function holyBlock(again) {
  if (!window.SRC || S.holy === false) return '';
  const next = holyNext(holyList(again), new Date().toLocaleDateString('sv')); if (!next || next.d !== new Date().toLocaleDateString('sv')) return '';
  const open = !!S.open?.holyOpen, link = x => {
    const [, from, to] = /^(.*?\d+:\d+|.*\d+)(.*)$/.exec(x), q = parseRef(from), b = q.books[0]?.id;
    return b && q.c ? `<button class="lnk" data-h="${b},${q.c},${q.v || 1}">${esc(`${bname(b, true)} ${q.c}${q.v ? ':' + q.v : ''}${to}`)}</button>` : `<span>${esc(x)}</span>`;
  };
  return `<div class="holy"><button data-fold="holyOpen" aria-expanded="${open}"><b>${esc(next.n)}</b></button>${open ? `${next.r.map(alts => `<div class="hrefs">${alts.map(link).join(`<span>${T('por')}</span>`)}</div>`).join('')}<small>luterilainen.net</small>` : ''}</div>`;
}

if (typeof module !== 'undefined') module.exports = { holyRead, holyNext, HOLY_URL };

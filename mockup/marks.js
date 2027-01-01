/* Marking, copying and sharing. A long press chooses a verse, in a commentary a sentence; a tap on another one stretches the choice to it. A small bar does the rest.
   S.marks, one list, the newest first: [b, c, v] a verse (as the bookmarks always were), [b, c, v, c2, v2] a passage,
   [b, c, v, 0, 0, { k: commentary, a: author, q: the text, w: whole work, t: article }] a piece of a commentary, found again by its words. */
const PICK = { on: null };      // { b, from: [c, v], a: [c, v], z: [c, v], t: text } or { com: element, at: context, from, a, z (characters) }
const inRange = (m, c, v) => { const x = c * 1000 + v; return x >= m[1] * 1000 + m[2] && x <= (m[3] || m[1]) * 1000 + (m[4] || m[2]); };
const markAt = (b, c, v) => S.marks.find(m => !m[5] && m[0] === b && inRange(m, c, v));
const markName = m => `${bname(m[0], 1)}${m[0] === 'AddPs' ? ':' : ` ${m[1]}:`}${m[2]}${m[3] && (m[3] !== m[1] || m[4] !== m[2]) ? '–' + (m[3] !== m[1] ? m[3] + ':' : '') + m[4] : ''}`;
const markChip = (m, long) => m[5] ? `${m[5].a ? shortAuthor(m[5].a) : COMMS[m[5].k] ? abbr(m[5].k) : m[5].n ?? ''}${m[0] ? ' · ' + markName(m) : long && m[5].a && m[5].n ? ' · ' + m[5].n : ''}` : markName(m);

// ---------- the words of a commentary: its text as one string, with a line break between paragraphs ----------
const BLOCKS = 'P,DIV,LI,BLOCKQUOTE,H1,H2,H3,H4,TR,BR';
function flatText(el) {
  const nodes = []; let s = ''; const brk = () => { if (s && !s.endsWith('\n')) s += '\n'; };
  (function go(n) { for (const x of n.childNodes) if (x.nodeType === 3) { nodes.push({ n: x, at: s.length }); s += x.data.replace(/\s/g, ' '); } else if (x.nodeType === 1) { const b = BLOCKS.includes(x.tagName) && x.matches(BLOCKS); if (b) brk(); go(x); if (b) brk(); } })(el);
  return { s, nodes };
}
function flatRange({ nodes }, a, z) {
  const r = document.createRange(), i = nodes.findLastIndex(x => x.at <= a), j = nodes.findLastIndex(x => x.at < z); if (i < 0 || j < 0) return null;
  r.setStart(nodes[i].n, Math.min(a - nodes[i].at, nodes[i].n.length)); r.setEnd(nodes[j].n, Math.min(z - nodes[j].at, nodes[j].n.length)); return r;
}
/** Where the sentences begin and end. An abbreviation (Rom. 3:16, cf. Matt. 5) ends none */
const SHORT = /(?:^|[\s(])(?:[A-Z]|[1-3]?(?:Gen|Ex|Exod|Lev|Num|Deut|Josh|Judg|Sam|Kings|Chron|Neh|Ps|Prov|Eccl|Isa|Is|Jer|Lam|Ezek|Dan|Hos|Mic|Hab|Zech|Mal|Matt|Mk|Lk|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Heb|Jas|Pet|Rev|Apoc)|cf|cp|viz|i\.\s?e|e\.\s?g|v|vv|ver|ch|chap|p|pp|St|Dr|Mr|sq|seq|etc|no|vol)\.["'”’)]*\s*$|(?:^|\s)(?:[Vv]v?|[Vv]er)\.\s?\d+(?:[-–,]\s?\d+)?[a-z]?\.\s*$/;
function sentencesOf(s) {
  const out = []; for (const line of s.matchAll(/[^\n]+/g)) { let from = null; const l = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(line[0])];
    l.forEach((x, i) => { from ??= x.index; const t = line[0].slice(from, x.index + x.segment.length); if (i < l.length - 1 && SHORT.test(t) || !t.trim()) return; const a = line.index + from + t.search(/\S/); out.push([a, a + t.trim().length]); from = null; }); }
  return out;
}

{
  const L = { mark: new (window.Highlight ?? Set)(), sel: new (window.Highlight ?? Set)() }, can = !!window.CSS?.highlights; if (can) { CSS.highlights.set('mark', L.mark); CSS.highlights.set('sel', L.sel); }
  const bar = document.createElement('div'); bar.id = 'pick'; bar.hidden = true; bar.setAttribute('role', 'toolbar'); $('#app').append(bar);

  // ---------- painting ----------
  const inPick = (b, c, v) => { const p = PICK.on, x = c * 1000 + v; return !!p && !p.com && p.b === b && x >= p.a[0] * 1000 + p.a[1] && x <= p.z[0] * 1000 + p.z[1]; };
  const verses_ = (root, k) => { for (const s of root.matches?.('section') ? [root] : root.parentNode?.matches?.('section') ? [root.parentNode] : root.querySelectorAll('section')) { if (s.classList.contains('notes')) continue; const b = s.dataset.b, c = +s.dataset.c, l = S.marks.filter(m => !m[5] && m[0] === b && c >= m[1] && c <= (m[3] || m[1]));
    if (!l.length && !k && !PICK.on) continue; for (const e of s.querySelectorAll('[data-v]')) { const v = +e.dataset.v; e.classList.toggle('hl', l.some(m => inRange(m, c, v))); const on = inPick(b, c, v), row = e.classList.contains('row'); if (!row) tint(e, on, s.now?.[0]); else e.querySelectorAll('.t').forEach(t => tint(t, on, textAtSpot(t, s))); } } };
  const tint = (e, on, t) => { e.classList.toggle('sel', on && t === PICK.on.t); e.classList.toggle('sel2', on && t !== PICK.on.t); };      // the text that is copied clearly, the same verse in the others faintly; a mark is on the verse, in them all
  const context = com => {      // which commentary, and where, a piece of it stands
    const s = com.closest('section.notes'), a = com.closest('.au')?.dataset.a, own = com.closest('[data-own]')?.dataset.own.split('.');      // own: the note's own place, when a whole passage is open
    if (!s) return com.closest('#sheet') && sheet.at ? { ...sheet.at, ...own && { c: +own[0], v: +own[1] }, a: a ?? sheet.at.a } : null;
    return { k: s.key, b: s.dataset.b, c: +s.dataset.c, v: +(com.closest('.note')?.dataset.v || 1), a };
  };
  const notes_ = root => {
    const l = S.marks.filter(m => m[5]); if (!l.length || !can) return;
    for (const com of root.matches?.('.com') ? [root] : root.querySelectorAll('.com')) { const x = context(com); if (!x) continue; let f = null;
      for (const m of l) if (m[5].k === x.k) { const i = (f ??= flatText(com)).s.indexOf(m[5].q), r = i >= 0 && flatRange(f, i, i + m[5].q.length); if (r) { r.of = m; L.mark.add(r); } } }
  };
  const paint = () => { L.mark.clear(); verses_($('#panes'), true); notes_($('#panes')); notes_($('#sb')); };
  const seen = new MutationObserver(l => { for (const x of l) for (const n of x.addedNodes) if (n.nodeType === 1) { if (x.target.closest('#panes')) verses_(n); notes_(n); } for (const r of L.mark) if (!r.startContainer.isConnected) L.mark.delete(r); });
  for (const e of ['#panes', '#sb']) seen.observe($(e), { childList: true, subtree: true });

  // ---------- choosing ----------
  const same = (m, b, c, v) => m && m[0] === b && inRange(m, c, v);
  function show() {
    const p = PICK.on; verses_($('#panes'), true); L.sel.clear(); if (!p) { bar.hidden = true; return; }
    if (p.com) { const r = flatRange(p.f, p.a, p.z); if (r && can) L.sel.add(r); else if (r) { getSelection().removeAllRanges(); getSelection().addRange(r); } }
    if (p.hit) { const r = flatRange(p.f, p.a, p.z); if (r && can) L.sel.add(r); bar.className = ''; bar.innerHTML = `<button data-c>${T('copy')}</button><button data-s>${T('share')}</button><button data-x aria-label="${T('close')}">×</button>`; bar.hidden = false; $('#toast').hidden = true; return; }
    const was = marked_();
    bar.className = ''; bar.innerHTML = `<button data-m>${T(was ? 'unmark1' : 'mark1')}</button><button data-c>${T('copy')}</button><button data-s>${T('share')}</button>${p.com ? '' : `<button data-o>${T('openv')}</button>`}${p.la ? `<button data-l lang="la">${esc(p.la.word)} ›</button>` : ''}<button data-x aria-label="${T('close')}">×</button>`; bar.hidden = false; $('#toast').hidden = true;
    if (!p.la && bar.scrollWidth > bar.clientWidth) bar.className = 'wide';      // no room ("Poista merkintä" on a narrow phone): the mark on a row of its own
  }
  const marked_ = () => { const p = PICK.on; return p.com ? S.marks.find(m => m[5] && m[5].k === p.at.k && m[5].q === p.f.s.slice(p.a, p.z)) : markOf(p.b, p.a, p.z); };
  const markOf = (b, a, z) => S.marks.find(m => !m[5] && m[0] === b && String([m[1], m[2], m[3] || m[1], m[4] || m[2]]) === String([a, z]));
  /** Chooses a verse; one that is marked brings its whole mark. stretch: the choice reaches from where it began to here. to: up to this verse */
  function pickVerse(b, c, v, t, stretch, to) {
    const p = PICK.on; closePop(); wayBack(null);
    if (stretch && p && !p.com && p.b === b) { if (String(p.a) === String([c, v]) && String(p.z) === String([c, v])) return drop(); const x = [[p.from[0], p.from[1]], [c, v]].sort((a, z) => a[0] - z[0] || a[1] - z[1]); p.a = x[0]; p.z = x[1]; }
    else if (to) PICK.on = { b, t, from: [c, v], a: [c, v], z: to };
    else { const m = markAt(b, c, v); PICK.on = { b, t, from: m ? [m[1], m[2]] : [c, v], a: m ? [m[1], m[2]] : [c, v], z: m ? [m[3] || m[1], m[4] || m[2]] : [c, v] }; }
    show(); return true;
  }
  function pickWords(com, x, y, stretch) {
    const at = context(com), r = document.caretRangeFromPoint?.(x, y); if (!at || !r || !com.contains(r.startContainer)) return false; let p = PICK.on;
    const f = p?.com === com ? p.f : flatText(com), n = f.nodes.find(q => q.n === r.startContainer); if (!n) return false;
    const o = n.at + r.startOffset, s = (p?.com === com ? p.s : sentencesOf(f.s)), i = s.findLastIndex(q => q[0] <= o); if (i < 0) return false; closePop();
    if (stretch && p?.com === com) { if (p.i === i && p.j === i) return drop(); p.i = Math.min(p.from, i); p.j = Math.max(p.from, i); p.a = s[p.i][0]; p.z = s[p.j][1]; p.la = null; }
    else { p = PICK.on = { com, at, f, s, from: i, i, j: i, a: s[i][0], z: s[i][1] }; const m = S.marks.find(m => m[5]?.k === at.k && (k => k >= 0 && o >= k && o <= k + m[5].q.length)(f.s.indexOf(m[5].q))); if (m) { p.a = f.s.indexOf(m[5].q); p.z = p.a + m[5].q.length; p.i = s.findIndex(q => q[0] >= p.a); p.from = p.i; p.j = s.findLastIndex(q => q[1] <= p.z); }
      if (window.SRC?.hasLatin()) { const w = latinAt(x, y); if (w) SRC.latin(w.word).then(d => { if (d && PICK.on === p) { p.la = w; show(); } }); } }
    show(); return true;
  }
  const drop = () => { PICK.on = null; show(); return true; };
  // the window's own text; with several in one window the one under the finger
  const textAtSpot = (e, sec) => { const t = e.closest('.t'), row = t?.closest('.row'); return sec.now[row ? +t.dataset.i : 0] ?? sec.now[0]; };
  function pickAt(e, x, y, stretch) {
    if (x || y) e = document.elementFromPoint(x, y) ?? e;      // the browser moves a finger's target to a button nearby, such as the next verse's number
    const com = e.closest('.com'); if (com) return pickWords(com, x, y, stretch);
    // between two lines or beside them: the verse nearest to the finger
    const in_ = e.closest('[data-v]'), v = in_ ?? [[0, -7], [0, 7], [0, -14], [0, 14], [-14, 0], [14, 0]].map(d => document.elementFromPoint(x + d[0], y + d[1])?.closest('[data-v]')).find(n => n && e.contains(n)), s = v?.closest('#panes section'); if (!s || s.classList.contains('notes')) return false;
    return pickVerse(s.dataset.b, +s.dataset.c, +v.dataset.v, textAtSpot(in_ ? e : v, s), stretch);
  }
  /** Marks verses, or takes their mark away; what was marked wholly inside them is part of it now */
  function toggle(b, a, z) {
    const was = markOf(b, a, z), lo = a[0] * 1000 + a[1], hi = z[0] * 1000 + z[1];
    S.marks = was ? S.marks.filter(m => m !== was) : [String(a) === String(z) ? [b, ...a] : [b, ...a, ...z], ...S.marks.filter(o => o[5] || o[0] !== b || o[1] * 1000 + o[2] < lo || (o[3] || o[1]) * 1000 + (o[4] || o[2]) > hi)]; save(); return was;
  }
  Object.assign(PICK, { at: pickAt, verse: pickVerse, drop, paint, toggle, marked: markOf });
  // while something is chosen, a tap chooses
  const taps = e => { if (!PICK.on || HOLD.done) return; const t = e.target; if (t.closest('.tag, .al, .lk, .div, summary, .lnk, .src')) return; if (pickAt(t, e.detail ? HOLD.x : 0, e.detail ? HOLD.y : 0, true)) { e.stopPropagation(); e.preventDefault(); } };
  $('#panes').addEventListener('click', taps, true); $('#sb').addEventListener('click', taps, true);

  // ---------- the bar ----------
  bar.onclick = async e => {
    const p = PICK.on, b = e.target.closest('button'); if (!b || !p) return;
    if ('x' in b.dataset) return drop(); if ('l' in b.dataset) { const w = p.la; drop(); return latin(w); }
    if (p.hit) { const x = { vs: [['', p.f.s.slice(p.a, p.z)]], ref: p.ref, name: p.name }; drop(); return 's' in b.dataset ? send('share', compose(x)) : copied(x); }
    if ('o' in b.dataset) return verse(p.b, ...p.a, 'T', String(p.a) === String(p.z) ? null : { c: p.z[0], v: p.z[1], t: p.t });
    if ('m' in b.dataset) {
      const was = marked_(); if (!p.com) toggle(p.b, p.a, p.z); else if (was) S.marks = S.marks.filter(m => m !== was);
      else { const { k, b, c, v, a, w, t, n } = p.at; S.marks = [[b ?? '', c ?? 0, v ?? 0, 0, 0, { k, a, w, t, n, q: p.f.s.slice(p.a, p.z) }], ...S.marks]; }
      save(); drop(); paint(); if (!was) toast(T('marked'), T('mall'), () => PICK.list()); return;
    }
    const x = await piece(p); drop(); if ('s' in b.dataset) return send('share', compose(x)); copySheet(x);
  };

  // ---------- copying ----------
  const send = async (how, text) => { try { if (window.SRC?.[how]) await SRC[how](text); else if (how === 'share' && navigator.share) await navigator.share({ text }); else await navigator.clipboard.writeText(text); return true; } catch (e) { if (e?.name !== 'AbortError') toast(T('cfail')); return false; } };
  /** What is chosen, in pieces: the verses with their printed numbers, the place, the name of the translation */
  async function piece(p) {
    if (p.com) { const { k, b, c, v, a, n } = p.at, m = n || targum(k, b)?.n || COMMS[k], mt = 'mt' in p.com.dataset && T('mt'); return { vs: [['', p.f.s.slice(p.a, p.z).replace(/\n/g, '\n\n')]], ref: b ? verseRef(b, c, v, 1) : '', name: [a, n || !a ? m : '', mt].filter(Boolean).join(', '), com: true }; }
    const vs = []; for (let c = p.a[0]; c <= p.z[0]; c++) for (const [v, l, w] of await verses(p.t, p.b, c)) if (c * 1000 + v >= p.a[0] * 1000 + p.a[1] && c * 1000 + v <= p.z[0] * 1000 + p.z[1]) vs.push([l, plainOf(w), c]);
    return { vs: vs.map(([l, w, c]) => [ownNumber(l, c).v, w]), ref: vs.length ? `${bname(p.b, 1)}${p.b === 'AddPs' ? ':' : ' '}${placeOf(vs.map(x => [x[2], x[0]])).replace(p.b === 'AddPs' ? /1:/g : /^$/, '')}` : '', name: tname(p.t) };
  }
  const CP = () => ({ ref: true, name: true, nums: false, quo: false, ...S.copy });
  function compose(x) {
    const o = CP(), body = x.vs.map(([l, t]) => (o.nums && x.vs.length > 1 ? l + ' ' : '') + t).join(' '), [a, z] = S.lang === 'en' ? ['“', '”'] : ['”', '”'];
    // quotation marks around quotation marks: the inner ones become single
    const said = o.quo ? a + body.replace(/[“”„"]/g, S.lang === 'en' ? '’' : '’') + z : body, from = [o.ref && x.ref, o.name && x.name].filter(Boolean); return said + (from.length ? '\n' + (x.com ? from.reverse() : from).join(', ') : '');
  }
  /** Copied at once, as last time; the switches change what was copied */
  function copySheet(x) {
    const put = async () => { const t = compose(x), ok = await send('copy', t); if (!$('#rt .cpv')) return; $('#rt .cpv').textContent = t; $('#rh').textContent = ok ? T('copied') + ' ✓' : T('cfail'); };
    const o = CP(), on = [['ref', 'cRef'], ['name', x.com ? 'cWork' : 'cName'], ...x.vs.length > 1 ? [['nums', 'cNums']] : [], ['quo', 'cQuo']];
    closePop(); $('#rt').innerHTML = `<div class="cpv"></div>${on.map(([k, n]) => swi(`data-cp="${k}"`, T(n), '', o[k])).join('')}`; $('#rx').setAttribute('aria-label', T('close'));      // over the page or the sheet, which stay where they are
    $('#ref').className = 'copy'; $('#ref').hidden = $('#rdim').hidden = false; $('#ref').focus({ preventScroll: true }); $('#rt').scrollTop = 0; openRef.by = null;
    $('#rt').onchange = e => { const k = e.target.dataset.cp; if (k) { S.copy = { ...CP(), [k]: e.target.checked }; save(); put(); } }; put();
  }

  /** From the search results: copied at once, as last time, and said below */
  const copied = async x => { const t = compose(x); if (await send('copy', t)) toast(`${T('copied')}: ${t.length > 90 ? t.slice(0, 88) + '…' : t}`); };
  PICK.copy = async p => copied(await piece(p));
  // a long press on a word of a result and a drag choose a part of it, by whole words
  { const box = $('#fb'); let H = null, t = 0, done = 0;
    const wordAt = (x, y) => { const r = document.caretRangeFromPoint?.(x, y), n = r && H.f.nodes.find(q => q.n === r.startContainer); if (!n) return null; const o = n.at + r.startOffset; return H.words.findLast(w => w[0] <= o) ?? H.words[0]; };
    box.addEventListener('pointerdown', e => {
      clearTimeout(t); if (PICK.on?.hit) { drop(); done = Date.now(); } const hit = e.isPrimary && !e.button && e.target.closest('.res'), el = hit && hit.querySelector(':scope > span'); H = null; if (!el) return;
      const h = { el, x: e.clientX, y: e.clientY, id: e.pointerId, live: false }; H = h;
      t = setTimeout(() => {
        h.f = flatText(el); h.words = [...h.f.s.matchAll(/[\p{L}\p{M}\p{N}’']+/gu)].map(m => [m.index, m.index + m[0].length]); const w = wordAt(h.x, h.y); if (!w) return void (H = null);
        h.live = true; h.from = w; navigator.vibrate?.(12); const at = hit.closest('.hrow'); PICK.on = { hit: true, f: h.f, a: w[0], z: w[1], ref: hit.querySelector('b').firstChild.data.trim(), name: tname(at.querySelector('[data-cpv]').dataset.cpv.split(',')[0]) }; show();
      }, 480);
    });
    box.addEventListener('pointermove', e => { if (!H || e.pointerId !== H.id) return; if (!H.live) { if (Math.hypot(e.clientX - H.x, e.clientY - H.y) > 9) { clearTimeout(t); H = null; } return; } const w = PICK.on?.hit && wordAt(e.clientX, e.clientY); if (w) { PICK.on.a = Math.min(H.from[0], w[0]); PICK.on.z = Math.max(H.from[1], w[1]); show(); } });
    for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { clearTimeout(t); if (H?.live) done = Date.now(); H = null; });
    box.addEventListener('touchmove', e => { if (H?.live) e.preventDefault(); }, { passive: false });      // the list stays while words are chosen
    box.addEventListener('contextmenu', e => { if (e.target.closest('.res')) e.preventDefault(); });
    box.addEventListener('scroll', () => { if (PICK.on?.hit && !H?.live) drop(); }, { passive: true });
    box.addEventListener('click', e => { if (Date.now() - done < 350) { done = 0; e.preventDefault(); e.stopPropagation(); } }, true); }

  // ---------- the list ----------
  /** Goes to what a mark is on */
  PICK.open = async m => {
    const x = m[5]; if (!x) return go(m[0], m[1], m[2]);
    const find_ = () => { for (const r of L.mark) if (r.of === m && $('#sb').contains(r.startContainer)) { r.startContainer.parentElement.closest('details')?.setAttribute('open', ''); const y = r.getBoundingClientRect().top - $('#sb').getBoundingClientRect().top; $('#sb').scrollTop += y - 80; return; } };
    if (!COMMS[x.k]) return toast(T('gone')); if (x.w) { await work(x.k, x.w[0], x.w[1], PICK.list); return find_(); } if (x.t !== undefined) { await topic(x.k, x.t, PICK.list); return find_(); }
    await go(m[0], m[1], m[2]); await verse(m[0], m[1], m[2], x.k); if (x.a) { const d = [...document.querySelectorAll('#sb .au')].find(d => d.dataset.a === x.a); if (d) d.open = true; } await new Promise(r => setTimeout(r, 60)); find_();
  };
  PICK.list = async () => {
    const say = async m => m[5] ? m[5].q : ((await verses((await shown(m[0], m[1], [S.texts[0] ?? 'KR38']))[0], m[0], m[1])).filter(y => inRange(m, m[1], y[0])).map(y => typeof y[2] === 'string' ? y[2] : y[2].map(w => w[0] + w[4]).join('')).join(' '));
    const draw_ = async () => { const l = S.marks, t = await Promise.all(l.map(say)); sheet(l.map((m, i) => `<div class="hrow mkr"><button class="hit" data-i="${i}"><b>${esc(markChip(m, true))}</b><span>${esc(t[i].slice(0, 180))}</span></button><button class="own" data-del="${i}" aria-label="${T('unmark1')}: ${esc(markChip(m))}">×</button></div>`).join('') || `<p class="mut">${T('mhelp')}</p>`, `<div class="lem">${T('marks')}</div>`);
      $('#sb').onclick = e => { const d = e.target.closest('[data-del]'), i = e.target.closest('[data-i]'); if (d) { const y = $('#sb').scrollTop; S.marks = S.marks.filter(m => m !== l[+d.dataset.del]); save(); paint(); draw_().then(() => { $('#sb').scrollTop = y; }); } else if (i) PICK.open(l[+i.dataset.i]); }; };
    await draw_();
  };
  paint();
}

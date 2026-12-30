// Greek texts other than the New Testament that came with the app: which dictionary word a word is, and its parsing. No screen in here (app/worker.js).
// The table lexX.json is made by tools/lxx.py, which also explains it.
import { unzlib } from './inflate.js';

/** A form as the table has it: small letters, a grave is an acute, no sign for a dropped vowel */
export const formKey = w => w.normalize('NFD').replace(/\u0300/g, '\u0301').replace(/[\u2019\u02bc\u1fbd'\u0313]$/, '').toLowerCase().replace(/ς/g, 'σ').normalize('NFC');
/** The key of the entry for a word: number is what the text itself gives, '' when it gives none */
export function entryKey(X, number, form, code) {
  if (number) return X?.alias[number] ?? number;
  const f = X?.forms[formKey(form)]; return Array.isArray(f) ? f[code[0] === 'V' ? 0 : 1] : f ?? '';
}
/** Packard's codes of the Septuagint (VAI-AAI3S, N2-NSM, RD-DSM) as the New Testament's (V-AAI-3S, N-NSM, D-DSM) */
export function morphOf(code, form = '') {
  const s = code.split(' ')[0]; if (!/^packard:/i.test(s)) return s.replace(/^[\w-]+:/, '');
  const [kind, rest = ''] = s.slice(8).split('+')[0].split('-'), k = kind[0], ends = /^[NGDAV][SDP][MFN]?$/.test(rest) ? '-' + rest : '';
  if (k === 'V') { const [t, v, m, ...n] = rest; if (!m) return ''; return `V-${{ X: 'R', Y: 'L' }[t] ?? t}${v}${m === 'D' ? 'M' : m}${n.length ? '-' + n.join('') : ''}`; }
  if (k === 'R') return ({ A: 'T', D: 'D', R: 'R', I: 'I', P: 'P', X: 'R' }[kind[1]] ?? 'P') + ends;
  if (k === 'N') return 'N' + ends + (/^\p{Lu}/u.test(form) ? (ends ? '' : '-') + '-P' : '');
  return k === 'A' ? 'A' + ends : k === 'M' ? 'NUM' : { C: 'CONJ', D: 'ADV', P: 'PREP', X: 'PRT', I: 'INJ' }[k] ?? '';
}
/** The big dictionary (tools/lsj.mjs): entry(key, headword) -> its html, or null */
export function openGreek(files) {
  const get = n => [...files].find(([k]) => k.endsWith('/' + n))?.[1], json = b => JSON.parse(new TextDecoder().decode(b)), meta = json(get('meta.json')), memo = new Map();
  const read = n => memo.get(n) ?? memo.set(n, unzlib(get(n + '.z'), meta.size[n]).then(json)).get(n);
  return { async entry(key, head) { const ix = await read('index'), n = ix[key] ?? ix[headKey(head)]; return n === undefined ? null : (await read('e' + (n / meta.per | 0)))[n % meta.per]; } };
}
export const headKey = h => h.split(',')[0].trim().normalize('NFD').replace(/[^\p{L}]/gu, '').toLowerCase().replace(/ς/g, 'σ');

// Two texts of the same thing in one language, verse by verse, by their words: runs of four letters, the rare ones counting most.
export const grams = s => { const m = new Map(); for (const w of s.toLowerCase().replace(/w/g, 'v').replace(/x/g, 'ks').replace(/[^\p{L}]+/gu, ' ').trim().split(' ')) if (w.length > 1) { const x = `^${w}$`; for (let i = 0; i === 0 || i + 4 <= x.length; i++) { const g = x.slice(i, i + 4); m.set(g, (m.get(g) || 0) + 1); } } return m; };
/** Verses are [chapter, verse, text]; same: what an equal number is worth. The best way through both texts in order, one to three verses against one to three: [[verses of A], [verses of B]] */
export function align(A, B, same = .03) {
  const df = new Map(), N = A.length + B.length, mem = new Map(); for (const x of [...A, ...B]) for (const g of grams(x[2]).keys()) df.set(g, (df.get(g) || 0) + 1);
  const vec = (X, t, i, k) => { const q = `${t}${i},${k}`; let m = mem.get(q); if (!m) { m = grams(X.slice(i, i + k).map(x => x[2]).join(' ')); let n = 0; for (const [g, c] of m) { const w = (1 + Math.log(c)) * Math.log(1 + N / df.get(g)); m.set(g, w); n += w * w; } m.n = Math.sqrt(n) || 1; mem.set(q, m); } return m; };
  const cos = (a, b) => { if (a.size > b.size) [a, b] = [b, a]; let s = 0; for (const [g, w] of a) s += w * (b.get(g) ?? 0); return s / a.n / b.n; };
  const best = new Map([['0,0', [0]]]), steps = [[1, 1, 0], [1, 0, -.1], [0, 1, -.1], [1, 2, -.12], [2, 1, -.12], [1, 3, -.2], [3, 1, -.2], [2, 2, -.25]];
  for (let i = 0; i <= A.length; i++) for (let m = Math.round(i * B.length / A.length), j = Math.max(0, m - 70); j <= Math.min(B.length, m + 70); j++) {
    const at = best.get(`${i},${j}`); if (!at) continue;
    for (const [a, b, p] of steps) {
      if (i + a > A.length || j + b > B.length) continue; let s = at[0] + p;
      if (a && b) s += cos(vec(A, 'a', i, a), vec(B, 'b', j, b)) * (a + b) / 2 + (a * b === 1 && A[i][0] === B[j][0] && A[i][1] === B[j][1] ? same : 0);
      const k = `${i + a},${j + b}`; if (!(best.get(k)?.[0] >= s)) best.set(k, [s, i, j]);
    }
  }
  const out = []; for (let i = A.length, j = B.length; i || j;) { const [, y, x] = best.get(`${i},${j}`); let to = x, end = j; if (i - y === 1) { const s = (f, t) => cos(vec(A, 'a', y, 1), vec(B, 'b', f, t - f)); while (end - to > 1 && s(to + 1, end) > s(to, end)) to++; while (end - to > 1 && s(to, end - 1) > s(to, end)) end--; }      // a verse that only happened to stand beside, without anything of it here, is left out
    out.unshift([A.slice(y, i), B.slice(to, end)]); i = y; j = x; } return out;
}

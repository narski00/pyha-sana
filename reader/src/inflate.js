// Decompression: the platform's DecompressionStream when it exists, otherwise a small inflate of our own
// (also used when the native one refuses a stream, e.g. because of trailing bytes). LZSS is for a few old modules.

async function native(bytes, format) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** zlib data -> bytes. `size` is the expected length; a different length is an error, never a silent cut. */
export async function unzlib(bytes, size) {
  let out = null;
  if (typeof DecompressionStream !== 'undefined') {
    try { out = await native(bytes, 'deflate'); } catch { /* own inflate below */ }
  }
  return checked(out ?? inflateRaw(bytes.subarray(2), size), size);
}

/** Raw deflate data (zip entries) -> bytes. */
export async function unrawdeflate(bytes, size) {
  let out = null;
  if (typeof DecompressionStream !== 'undefined') {
    try { out = await native(bytes, 'deflate-raw'); } catch { /* own inflate below */ }
  }
  return checked(out ?? inflateRaw(bytes, size), size);
}

function checked(out, size) {
  if (size !== undefined && out.length !== size) throw new Error(`Decompressed ${out.length} bytes, expected ${size}`);
  return out;
}

// --- inflate (RFC 1951), canonical Huffman decoding by code length ---
const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

function huffman(lengths) {
  const count = new Uint16Array(16), offs = new Uint16Array(16), symbol = new Uint16Array(lengths.length);
  for (const l of lengths) count[l]++;
  count[0] = 0;
  for (let i = 1; i < 15; i++) offs[i + 1] = offs[i] + count[i];
  lengths.forEach((l, s) => { if (l) symbol[offs[l]++] = s; });
  return { count, symbol };
}
let fixed;

export function inflateRaw(src, sizeHint = src.length * 4) {
  let out = new Uint8Array(Math.max(sizeHint, 64)), o = 0, p = 0, bitBuf = 0, bitCnt = 0;
  const room = n => {
    if (o + n <= out.length) return;
    const bigger = new Uint8Array(Math.max(out.length * 2, o + n)); bigger.set(out); out = bigger;
  };
  const bits = n => {
    while (bitCnt < n) {
      if (p >= src.length) throw new Error('Compressed data ends too early');
      bitBuf |= src[p++] << bitCnt; bitCnt += 8;
    }
    const v = bitBuf & ((1 << n) - 1); bitBuf >>>= n; bitCnt -= n; return v;
  };
  const decode = h => {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len < 16; len++) {
      code |= bits(1);
      const c = h.count[len];
      if (code - c < first) return h.symbol[index + code - first];
      index += c; first = (first + c) << 1; code <<= 1;
    }
    throw new Error('Bad Huffman code');
  };
  for (let last = 0; !last;) {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      bitBuf = bitCnt = 0;
      const n = src[p] | src[p + 1] << 8; p += 4;
      if (p + n > src.length) throw new Error('Compressed data ends too early');
      room(n); out.set(src.subarray(p, p + n), o); p += n; o += n;
      continue;
    }
    if (type === 3) throw new Error('Bad deflate block');
    let lit, dist;
    if (type === 1) {
      fixed ??= {
        lit: huffman(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)),
        dist: huffman(new Array(30).fill(5)),
      };
      ({ lit, dist } = fixed);
    } else {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Array(19).fill(0), ls = [];
      for (let i = 0; i < nc; i++) cl[ORDER[i]] = bits(3);
      const ch = huffman(cl);
      while (ls.length < nl + nd) {
        const s = decode(ch);
        if (s < 16) ls.push(s);
        else {
          const v = s === 16 ? ls[ls.length - 1] : 0;
          let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7);
          while (r--) ls.push(v);
        }
      }
      lit = huffman(ls.slice(0, nl)); dist = huffman(ls.slice(nl));
    }
    for (;;) {
      const s = decode(lit);
      if (s === 256) break;
      if (s < 256) { room(1); out[o++] = s; continue; }
      const n = LEN_BASE[s - 257] + bits(LEN_EXTRA[s - 257]);
      const ds = decode(dist), d = DIST_BASE[ds] + bits(DIST_EXTRA[ds]);
      if (d > o) throw new Error('Bad distance');
      room(n);
      for (let i = 0; i < n; i++, o++) out[o] = out[o - d];
    }
  }
  return out.subarray(0, o);
}

/** LZSS with a 4096-byte ring buffer, matches of 3-18 bytes (CompressType=LZSS). */
export function unlzss(src, size) {
  const ring = new Uint8Array(4096).fill(32), out = new Uint8Array(size);
  let r = 4096 - 18, p = 0, o = 0;
  while (p < src.length && o < size) {
    const flags = src[p++];
    for (let b = 0; b < 8 && p < src.length && o < size; b++) {
      if (flags >> b & 1) { out[o++] = ring[r] = src[p++]; r = r + 1 & 4095; continue; }
      const lo = src[p++], hi = src[p++], at = lo | (hi & 0xf0) << 4, n = (hi & 15) + 3;
      for (let i = 0; i < n && o < size; i++) { out[o++] = ring[r] = ring[at + i & 4095]; r = r + 1 & 4095; }
    }
  }
  return checked(out.subarray(0, o), size);
}

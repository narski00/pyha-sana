// Unpacks a module zip into a Map of path -> bytes. Paths that could leave the target folder are refused.
import { unrawdeflate } from './inflate.js';

const MAX_TOTAL = 300e6; // against zip bombs

export function safePath(name) {
  const p = name.replace(/\\/g, '/').replace(/^(\.\/)+/, '');
  if (p.startsWith('/') || /[:\0]/.test(p) || p.split('/').some(s => s === '..')) throw new Error('Unsafe path in zip: ' + name);
  return p;
}

/** `later(name)`: for these files the Map holds a function that unpacks the file when it is asked for (memoryFiles knows them) */
export async function unzip(bytes, later = () => false) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let e = bytes.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Not a zip file');
  const files = new Map();
  let p = dv.getUint32(e + 16, true), total = 0;
  for (let n = dv.getUint16(e + 10, true); n > 0; n--) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('Damaged zip directory');
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), size = dv.getUint32(p + 24, true);
    const nameLen = dv.getUint16(p + 28, true), local = dv.getUint32(p + 42, true);
    const name = safePath(new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen)));
    p += 46 + nameLen + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
    if (name.endsWith('/')) continue;
    if ((total += size) > MAX_TOTAL) throw new Error('Zip is too large');
    const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
    const data = bytes.subarray(start, start + csize);
    if (method !== 0 && method !== 8) throw new Error('Unsupported zip method ' + method);
    const unpack = async () => method === 8 ? unrawdeflate(data, size) : data.slice();
    if (later(name)) { let got; files.set(name, () => got ??= unpack()); } else files.set(name, await unpack());
  }
  return files;
}

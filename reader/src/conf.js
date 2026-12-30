// Reads a module's .conf file.

const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }), latin = new TextDecoder('windows-1252');

/**
 * UTF-8 if valid, otherwise Windows-1252 (a superset of Latin-1). Some modules mix the two: with mixed = true every valid
 * UTF-8 sequence is read as such and only the other bytes as Windows-1252.
 */
export function decodeText(bytes, mixed = false) {
  try { return utf8.decode(bytes); } catch { /* not (only) UTF-8 */ }
  if (!mixed) return latin.decode(bytes);
  let out = '';
  for (let i = 0; i < bytes.length;) {
    const b = bytes[i], n = b < 0x80 ? 1 : b >= 0xF0 ? 4 : b >= 0xE0 ? 3 : b >= 0xC2 ? 2 : 0;
    try { if (n && i + n <= bytes.length) { out += utf8.decode(bytes.subarray(i, i + n)); i += n; continue; } } catch { /* fall through */ }
    out += latin.decode(bytes.subarray(i, ++i));
  }
  return out;
}

/** -> { name, get(key) (last value), all(key) (every value) }; keys are case-insensitive. */
export function parseConf(input) {
  const lines = (typeof input === 'string' ? input : decodeText(input)).replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);
  const values = new Map();
  let name = null;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (/^\s*(#|$)/.test(line)) continue;
    const section = line.match(/^\s*\[(.+?)\]\s*$/);
    if (section) { if (name) break; name = section[1]; continue; }
    while (line.endsWith('\\') && i + 1 < lines.length) line = line.slice(0, -1) + '\n' + lines[++i];
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim().toLowerCase();
    if (!values.has(key)) values.set(key, []);
    values.get(key).push(line.slice(eq + 1).trim());
  }
  if (!name) throw new Error('No [ModuleName] in .conf');
  const all = key => values.get(key.toLowerCase()) ?? [];
  return { name, all, get: key => all(key).at(-1) };
}

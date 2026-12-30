// File access for tests and tools in Node (the reader itself never touches the file system).
import fs from 'node:fs';
import path from 'node:path';
export const MODULES = path.join(import.meta.dirname, '../../external/modules');
export function nodeFiles(dir) {
  return {
    read: async p => { try { return new Uint8Array(fs.readFileSync(path.join(dir, p))); } catch { return null; } },
    readRange: async (p, start, length) => {
      const fd = fs.openSync(path.join(dir, p), 'r'), b = new Uint8Array(length);
      try { return b.subarray(0, fs.readSync(fd, b, 0, length, start)); } finally { fs.closeSync(fd); }
    },
  };
}
export function confOf(name) {
  const d = path.join(MODULES, name, 'mods.d');
  return new Uint8Array(fs.readFileSync(path.join(d, fs.readdirSync(d)[0])));
}
export const installed = () => fs.readdirSync(MODULES).filter(d => fs.existsSync(path.join(MODULES, d, 'mods.d')));

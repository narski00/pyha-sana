import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NAMES, abbreviations } from '../../app/names.js';

const item = (name, hint) => ({ key: name, name, hint });

test('every name the app knows gets its own box, and a short one', () => {
  const items = [...['KR38', 'SBL', 'WLC', 'OSHB', 'Aleppo', 'MAM', 'HebModern'], ...Object.keys(NAMES)].filter((n, i, l) => l.indexOf(n) === i).map(n => item(n));
  for (const ui of ['fi', 'en', 'sv']) {
    const a = abbreviations(items, ui), all = Object.values(a).map(x => x.toLowerCase());
    assert.equal(new Set(all).size, all.length);
  }
  const a = abbreviations(items, 'fi');
  assert.deepEqual(['KR38', 'SBL', 'FinRK', 'FinPR92', 'FinBiblia', 'KD', 'Kretzmann', 'Fathers'].map(k => a[k]), ['KR38', 'SBLGNT', 'RK12', 'KR92', '1776', 'K&D', 'Kretz.', 'Isät']);
  assert.equal(a.WLC, 'WLC');      // by its own name, as in the windows
});

test('two that would be called the same: the module name', () => {
  const a = abbreviations([item('AbOne', 'Abc'), item('AbTwo', 'Abc'), item('Long', 'a very long name')], 'en');
  assert.deepEqual(a, { AbOne: 'Abc', AbTwo: 'AbTwo', Long: 'Long' });
});

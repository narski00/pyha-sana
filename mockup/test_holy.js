const test = require('node:test'), assert = require('node:assert'), H = require('./holy.js');
// a piece of the calendar as it comes: folded lines, escaped commas, alternatives, a saint's day
const ICS = [
  'BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20261231', 'SUMMARY:Uudenvuodenaatto',
  'DESCRIPTION:Vuosikerta\\nPäivän psalmi Antifoni: Ps. 89:3 Psalmi: Ps. 121 tai Ps. 102:26–29 Hallelujas', ' äe: Valit. 3:22\\n1. lukukappale:  Valit. 3:22–26 tai Saarn. 3:1–8 2. lukukappale:  1. Piet. ',
  ' 1:22–25 Evankeliumi:  Luuk. 13:6–9 tai Matt. 16:1–4 \\n\\n1. lukukappale\\nValit. 3:22–26\\nHerran armoa on\\, ettemme', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20270101', 'SUMMARY:Pyhien muistopäivät: Basileios', 'DESCRIPTION:Evankeliumi: Joh. 1:1', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20270106', 'SUMMARY:Loppiainen\\, Epifania', 'DESCRIPTION:Psalmi: Ps. 72:1–3 8–12 Hallelujasäe: Ps. 117:1\\n1. lukukappale:  Miika 4:1–4 2. lukukappale:  Ap. t. 4:24–30 tai Ilm. 3:7–8 Evankeliumi:  Matt. 2:1–12 ', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
test('the calendar: names, dates, the four readings with their alternatives; no saints\' days', () => {
  const l = H.holyRead(ICS);
  assert.deepEqual(l, [
    { d: '2026-12-31', n: 'Uudenvuodenaatto', r: [['Ps. 121', 'Ps. 102:26–29'], ['Valit. 3:22–26', 'Saarn. 3:1–8'], ['1. Piet. 1:22–25'], ['Luuk. 13:6–9', 'Matt. 16:1–4']] },
    { d: '2027-01-06', n: 'Loppiainen, Epifania', r: [['Ps. 72:1–3 8–12'], ['Miika 4:1–4'], ['Ap. t. 4:24–30', 'Ilm. 3:7–8'], ['Matt. 2:1–12']] }]);
  assert.equal(H.holyNext(l, '2026-12-31').n, 'Uudenvuodenaatto'); assert.equal(H.holyNext(l, '2027-01-02').n, 'Loppiainen, Epifania'); assert.equal(H.holyNext(l, '2027-02-01'), undefined);
});

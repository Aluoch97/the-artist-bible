import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeIncome } from '../src/lib/income.ts';

const lines = [
  { source: 'streaming', release: 'Nova', amount: 120.5 },
  { source: 'shows', release: '', amount: 300 },
  { source: 'streaming', release: 'Nova', amount: 79.5 },
  { source: 'merch', release: 'Nova', amount: 0 },
  { source: 'merch', release: 'Nova', amount: -5 },
];
test('totals and groups', () => {
  const s = summarizeIncome(lines, 100, 25);
  assert.equal(s.total, 500);
  assert.equal(s.net, 400);
  assert.equal(s.setAside, 100);
  assert.deepEqual(s.bySource[0], { source: 'shows', amount: 300 });
  assert.equal(s.byRelease.find((r) => r.release === 'Nova').amount, 200);
});
test('loss sets aside nothing', () => {
  const s = summarizeIncome(lines, 900, 25);
  assert.equal(s.net, -400);
  assert.equal(s.setAside, 0);
});
test('percent is capped and bad numbers are safe', () => {
  assert.equal(summarizeIncome(lines, 0, 999).setAside, 300);
  assert.equal(summarizeIncome(lines, NaN, NaN).setAside, 0);
  assert.equal(summarizeIncome([], 0, 25).total, 0);
});

import { profitByRelease } from '../src/lib/income.ts';
test('profit by release matches names ignoring case and keeps unassigned costs apart', () => {
  const r = profitByRelease(
    [{ release: 'Nova', amount: 300 }, { release: ' nova ', amount: 100 }, { release: '', amount: 50 }],
    [{ release: 'NOVA', amount: 150 }, { amount: 40 }, { release: 'Other', amount: 10 }],
  );
  const nova = r.find((x) => x.release === 'Nova');
  assert.deepEqual([nova.income, nova.costs, nova.net], [400, 150, 250]);
  assert.equal(r.find((x) => x.release === 'Other').net, -10);
  assert.equal(r.at(-1).release, '');
  assert.equal(r.at(-1).costs, 40);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { nextSteps } from '../src/lib/nextStep.ts';

const base = { release: null, unreportedShows: [], songs: [], audit: { done: 4, total: 4 }, splitUnfinished: false, opsec: { done: 11, total: 11 } };

test('nothing to do returns nothing', () => assert.deepEqual(nextSteps(base), []));

test('an overdue release step comes first and is urgent', () => {
  const s = nextSteps({ ...base, audit: { done: 1, total: 4 }, release: { title: 'Night Drive', label: 'Upload to distributor', daysFromNow: -3 } });
  assert.equal(s[0].id, 'release'); assert.ok(s[0].urgent); assert.match(s[0].detail, /3 days overdue/);
  assert.equal(s[1].id, 'audit');
});

test('a release step far away does not jump the queue over an unreported show', () => {
  const s = nextSteps({ ...base, release: { title: '', label: 'Finalize masters', daysFromNow: 30 }, unreportedShows: [{ venue: 'The Echo', date: '2026-12-01' }] });
  assert.equal(s[0].id, 'shows'); assert.match(s[0].title, /The Echo/);
  assert.equal(s[1].id, 'release'); assert.ok(!s[1].urgent);
});

test('songs missing any registration are counted once each', () => {
  const s = nextSteps({ ...base, songs: [{ title: 'A', pro: true, mlc: true, soundexchange: true }, { title: 'B', pro: true, mlc: false, soundexchange: true }, { title: 'C', pro: false, mlc: false, soundexchange: false }] });
  assert.equal(s[0].title, '2 songs not fully registered');
});

test('wording is singular for one item', () => {
  const s = nextSteps({ ...base, songs: [{ title: 'B', pro: false, mlc: true, soundexchange: true }] });
  assert.equal(s[0].title, '1 song not fully registered');
});

test('quiz answers add first steps for someone just starting', () => {
  const s = nextSteps({ ...base, profile: { released: 'no', collabs: 'yes', live: 'yes' }, hasSplit: false, hasShows: false });
  assert.deepEqual(s.map((x) => x.id), ['first-release', 'first-split', 'first-show']);
});

test('quiz steps disappear once the thing exists', () => {
  const s = nextSteps({ ...base, release: { title: '', label: 'Finalize masters', daysFromNow: 30 }, profile: { released: 'no', collabs: 'yes', live: 'yes' }, hasSplit: true, hasShows: true });
  assert.deepEqual(s.map((x) => x.id), ['release']);
});

test('"no" answers suggest nothing extra', () => {
  assert.deepEqual(nextSteps({ ...base, profile: { released: 'yes', collabs: 'no', live: 'no' } }), []);
});

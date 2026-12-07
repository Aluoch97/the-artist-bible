import test from 'node:test';
import assert from 'node:assert/strict';
import { rank } from '../src/lib/search.ts';

const e = (id, title, blurb = '', keywords = '') => ({ id, kind: 'Word', title, blurb, keywords, to: '/x' });
const list = [e('a', 'Split sheet', 'Who owns what'), e('b', 'Splits explained', 'about shares'), e('c', 'ISRC', 'Code for a recording', 'recording id'), e('d', '360 Deal', 'A label takes a cut of everything', 'multiple rights')];

test('finds by title and puts title matches before description matches', () => {
  assert.deepEqual(rank(list, 'split').map((x) => x.id), ['a', 'b']);
  assert.equal(rank(list, 'recording')[0].id, 'c');
});
test('every typed word must match, accents and case are ignored', () => {
  assert.deepEqual(rank(list, 'SPLIT sheet').map((x) => x.id), ['a']);
  assert.deepEqual(rank(list, 'split zebra'), []);
  assert.equal(rank([e('z', 'Café rights')], 'cafe').length, 1);
});
test('empty or blank searches return nothing', () => {
  assert.deepEqual(rank(list, ''), []);
  assert.deepEqual(rank(list, '   '), []);
});

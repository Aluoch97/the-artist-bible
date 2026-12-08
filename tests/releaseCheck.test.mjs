import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCode, checkCover, compareNames, gs1CheckOk, iswcCheckOk } from '../src/lib/releaseCheck.ts';

test('UPC and EAN check digits', () => {
  assert.ok(gs1CheckOk('036000291452'));      // well-known UPC-A example
  assert.ok(gs1CheckOk('4006381333931'));     // well-known EAN-13 example
  assert.ok(!gs1CheckOk('036000291453'));
});
test('ISWC check digit (T-034.524.680-1)', () => {
  assert.ok(iswcCheckOk('034524680', '1'));
  assert.ok(!iswcCheckOk('034524680', '2'));
});
test('ISRC format, with and without hyphens, and how it is shown', () => {
  const r = checkCode('us-s1z-20-00001');
  assert.ok(r.ok); assert.equal(r.kind, 'ISRC'); assert.equal(r.pretty, 'US-S1Z-20-00001');
  assert.equal(checkCode('USS1Z2000001').pretty, 'US-S1Z-20-00001');
  assert.ok(!checkCode('USS1Z200001').ok);
});
test('codes are told apart and typos are caught', () => {
  assert.equal(checkCode('036000291452').kind, 'UPC');
  assert.ok(checkCode('036000291452').ok);
  assert.ok(!checkCode('036000291453').ok);
  assert.equal(checkCode('T-034.524.680-1').pretty, 'T-034.524.680-1');
  assert.ok(!checkCode('T-034.524.680-2').ok);
  assert.ok(!checkCode('hello').ok);
  assert.ok(!checkCode('').ok);
  assert.ok(!checkCode('12345').ok);
});
test('cover art checks', () => {
  const good = checkCover({ width: 3000, height: 3000, bytes: 2_500_000, mime: 'image/jpeg' }, 3000);
  assert.ok(good.every((c) => c.ok));
  const bad = checkCover({ width: 1500, height: 1200, bytes: 100, mime: 'image/webp' }, 3000);
  assert.deepEqual(bad.filter((c) => !c.ok).map((c) => c.id), ['square', 'size', 'format']);
});
test('artist name comparison', () => {
  const r = compareNames('Nova Reyes\nNOVA REYES\nNova  Reyes \nNova Reyes\nNóva Reyés\nNova Reyes Music\n');
  assert.deepEqual(r.map((x) => x.status), ['reference', 'spelled-differently', 'spelled-differently', 'same', 'spelled-differently', 'different']);
  assert.deepEqual(compareNames('  \n'), []);
});

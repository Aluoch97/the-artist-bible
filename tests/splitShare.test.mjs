import test from 'node:test';
import assert from 'node:assert/strict';
import { draftToShared, encodeSheet, decodeSheet, encodeReply, decodeReply, readHash, sheetSum, draftSum, sheetLink, replyLink, linkFits, SHARE_MAX_CHARS } from '../src/lib/splitShare.ts';

const draft = (over = {}) => ({ id: 'd1', songTitle: 'Midnight Drive — Pt. 2', sessionDate: '2026-11-29', collaborators: [
  { id: 'a', name: 'Nicólas Soul', role: 'Producer', ipi: '123', masterPct: 60, publishingPct: 50 },
  { id: 'b', name: 'Ravi 🎹', role: 'Songwriter', masterPct: 40, publishingPct: 50 } ], ...over });

test('a sheet survives the trip through a link, including accents and emoji', () => {
  const s = decodeSheet(encodeSheet(draft()));
  assert.equal(s.title, 'Midnight Drive — Pt. 2'); assert.equal(s.date, '2026-11-29');
  assert.deepEqual(s.rows.map((r) => [r.name, r.master, r.publishing]), [['Nicólas Soul', 60, 50], ['Ravi 🎹', 40, 50]]);
});
test('the IPI number is not put in the link', () => {
  assert.ok(!JSON.stringify(decodeSheet(encodeSheet(draft()))).includes('123'));
});
test('the link uses the part after # and is plain URL-safe text', () => {
  const l = sheetLink(draft());
  assert.match(l, /^https:\/\/bible\.nrnszn\.com\/split-sheet#c=[A-Za-z0-9_-]+$/); assert.ok(linkFits(l));
});
test('junk, wrong versions and oversized payloads are refused, never thrown', () => {
  for (const bad of ['', 'not base64!!', 'e30', encodeReply({ title: 't', date: '', sum: 'x', name: 'N', answer: 'agree', note: '' }), 'A'.repeat(SHARE_MAX_CHARS + 1)]) assert.equal(decodeSheet(bad), null);
  assert.equal(decodeReply('e30'), null);
});
test('text inside a link is cleaned: control characters go, lengths are capped, numbers are clamped', () => {
  const evil = draft({ songTitle: 'x'.repeat(500) + '\u0000<script>', collaborators: [{ id: 'a', name: '<img src=x onerror=1>\n', role: 'R', masterPct: 999, publishingPct: -5 }] });
  const s = decodeSheet(encodeSheet(evil));
  assert.ok(s.title.length <= 120); assert.equal(s.rows[0].master, 100); assert.equal(s.rows[0].publishing, 0); assert.ok(!/[\n\u0000]/.test(s.rows[0].name));
});
test('a reply carries who answered, yes or no, a note and which version it answers', () => {
  const sum = draftSum(draft());
  const r = decodeReply(encodeReply({ title: 'T', date: '2026-11-29', sum, name: 'Ravi', answer: 'dispute', note: 'I thought 50/50' }));
  assert.deepEqual([r.name, r.answer, r.note, r.sum], ['Ravi', 'dispute', 'I thought 50/50', sum]);
  assert.equal(decodeReply(encodeReply({ title: 'T', date: '', sum, name: '', answer: 'agree', note: '' })), null, 'a reply with no name is refused');
});
test('the fingerprint changes when a number or a name changes, not when the IPI does', () => {
  const a = draftSum(draft()), b = draftSum(draft({ collaborators: [{ id: 'a', name: 'Nicólas Soul', role: 'Producer', masterPct: 61, publishingPct: 50 }, { id: 'b', name: 'Ravi 🎹', role: 'Songwriter', masterPct: 39, publishingPct: 50 }] }));
  assert.notEqual(a, b);
  const c = draft(); c.collaborators[0].ipi = '999'; assert.equal(draftSum(c), a);
});
test('readHash tells a sheet, a reply and nonsense apart', () => {
  assert.equal(readHash('#c=' + encodeSheet(draft())).kind, 'sheet');
  assert.equal(readHash('#' + replyLink({ title: 'T', date: '', sum: 's', name: 'N', answer: 'agree', note: '' }).split('#')[1]).kind, 'reply');
  assert.equal(readHash('#c=zzz').kind, 'bad'); assert.equal(readHash('#other'), null); assert.equal(readHash(''), null);
});

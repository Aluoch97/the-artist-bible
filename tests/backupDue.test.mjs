import test from 'node:test';
import assert from 'node:assert/strict';
import { backupDue } from '../src/lib/backupDue.ts';

const none = { lastBackup: '', snoozedUntil: '' };
test('no work, no reminder', () => assert.equal(backupDue(false, none, '2026-12-08'), false));
test('work and never backed up', () => assert.equal(backupDue(true, none, '2026-12-08'), true));
test('recent backup', () => assert.equal(backupDue(true, { lastBackup: '2026-12-01', snoozedUntil: '' }, '2026-12-08'), false));
test('old backup', () => assert.equal(backupDue(true, { lastBackup: '2026-10-01', snoozedUntil: '' }, '2026-12-08'), true));
test('exactly 30 days', () => assert.equal(backupDue(true, { lastBackup: '2026-11-08', snoozedUntil: '' }, '2026-12-08'), true));
test('snoozed', () => assert.equal(backupDue(true, { lastBackup: '', snoozedUntil: '2026-12-10' }, '2026-12-08'), false));
test('snooze over', () => assert.equal(backupDue(true, { lastBackup: '', snoozedUntil: '2026-12-08' }, '2026-12-08'), true));
test('bad date', () => assert.equal(backupDue(true, none, 'nope'), false));

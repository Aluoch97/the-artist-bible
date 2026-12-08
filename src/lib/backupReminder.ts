import { useSyncExternalStore } from 'react';
import { addDays, toISODate, todayISO } from './dates';
import type { BackupMemo } from './backupDue';

/** Remind people to download a backup once they have real work saved. Kept apart from the backup itself. */
export const SNOOZE_DAYS = 7;
export const BACKUP_KEY = 'artist_bible_backup_v1';


export function readMemo(): BackupMemo {
  try {
    const raw = JSON.parse(localStorage.getItem(BACKUP_KEY) ?? '{}') as Partial<BackupMemo>;
    return {
      lastBackup: typeof raw.lastBackup === 'string' ? raw.lastBackup : '',
      snoozedUntil: typeof raw.snoozedUntil === 'string' ? raw.snoozedUntil : '',
    };
  } catch {
    return { lastBackup: '', snoozedUntil: '' };
  }
}

let memo: BackupMemo = readMemo();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function save(next: BackupMemo) {
  memo = next;
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify(next)); } catch { /* storage blocked: the reminder just comes back next visit */ }
  emit();
}

export const noteBackupDone = () => save({ lastBackup: todayISO(), snoozedUntil: '' });
export const snoozeBackupReminder = () => save({ ...memo, snoozedUntil: toISODate(addDays(new Date(), SNOOZE_DAYS)) });

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const useBackupMemo = () => useSyncExternalStore(subscribe, () => memo, () => memo);

/** Shared switch so Home can open the Backup dialog that lives in the app shell. */
let openRequests = 0;
export const requestBackupDialog = () => { openRequests += 1; emit(); };
export const useBackupOpenRequests = () => useSyncExternalStore(subscribe, () => openRequests, () => openRequests);

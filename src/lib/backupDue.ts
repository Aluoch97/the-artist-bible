export const REMIND_AFTER_DAYS = 30;

export interface BackupMemo {
  lastBackup: string; // YYYY-MM-DD, '' = never
  snoozedUntil: string; // YYYY-MM-DD, '' = not snoozed
}

const DAY = 86_400_000;
const day = (iso: string): number | null => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? Date.parse(`${iso}T00:00:00Z`) : null);

/** Pure: should the reminder show today? */
export function backupDue(hasWork: boolean, memo: BackupMemo, today: string): boolean {
  if (!hasWork) return false;
  const now = day(today);
  if (!now) return false;
  const snooze = day(memo.snoozedUntil);
  if (snooze && snooze > now) return false;
  const last = day(memo.lastBackup);
  if (!last) return true;
  return Math.round((now - last) / DAY) >= REMIND_AFTER_DAYS;
}


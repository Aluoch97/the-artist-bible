import { useSyncExternalStore } from 'react';

/** Whether the Info window is open. The header logo and the footer Info link both open it (same idea as settingsDialog). */
let open = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function openAbout(): void {
  open = true;
  emit();
}
export function closeAbout(): void {
  open = false;
  emit();
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useAboutOpen = () => useSyncExternalStore(subscribe, () => open, () => open);

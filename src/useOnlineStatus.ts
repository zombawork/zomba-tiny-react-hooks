import { useSyncExternalStore } from 'react';

function subscribe(callback: () => void): () => void {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

const getSnapshot = (): boolean => navigator.onLine;

// On the server (and during hydration) we assume the user is online.
const getServerSnapshot = (): boolean => true;

/**
 * Tracks the browser's online/offline status.
 * SSR-safe and tear-free (built on `useSyncExternalStore`).
 */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

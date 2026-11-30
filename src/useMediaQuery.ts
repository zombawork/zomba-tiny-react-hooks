import { useCallback, useSyncExternalStore } from 'react';

const canMatch = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/**
 * Tracks a CSS media query, e.g. `useMediaQuery('(min-width: 768px)')`.
 * - SSR-safe: server and first client render use `defaultValue`
 * - Falls back to `defaultValue` when `matchMedia` is unavailable
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = useCallback(
    (callback: () => void) => {
      if (!canMatch()) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', callback);
      return () => mql.removeEventListener('change', callback);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => (canMatch() ? window.matchMedia(query).matches : defaultValue),
    () => defaultValue,
  );
}

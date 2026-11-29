import { useCallback, useMemo, useRef, useSyncExternalStore } from 'react';

export interface UseLocalStorageOptions<T> {
  /** Defaults to `JSON.stringify`. */
  serializer?: (value: T) => string;
  /** Defaults to `JSON.parse`. */
  deserializer?: (raw: string) => T;
}

export type SetValue<T> = (value: T | ((prev: T) => T)) => void;

const LOCAL_EVENT = 'zomba-tiny-react-hooks:local-storage';

function subscribe(callback: () => void): () => void {
  window.addEventListener('storage', callback); // other tabs
  window.addEventListener(LOCAL_EVENT, callback); // same tab, other hooks
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(LOCAL_EVENT, callback);
  };
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // blocked storage, private mode, etc.
  }
}

const getServerSnapshot = (): null => null;

/**
 * `useState` that persists to `localStorage`.
 * - SSR-safe: server and first client render use `initialValue`
 * - Syncs across tabs and across hooks using the same key
 * - Never throws on corrupt data or blocked storage
 *
 * Returns `[value, setValue, remove]`.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions<T> = {},
): [T, SetValue<T>, () => void] {
  const config = useRef({
    initialValue,
    serialize: (options.serializer ?? JSON.stringify) as (v: T) => string,
    deserialize: (options.deserializer ?? JSON.parse) as (raw: string) => T,
  });
  config.current = {
    initialValue,
    serialize: (options.serializer ?? JSON.stringify) as (v: T) => string,
    deserialize: (options.deserializer ?? JSON.parse) as (raw: string) => T,
  };

  const parse = useCallback((raw: string | null): T => {
    const { initialValue: initial, deserialize } = config.current;
    if (raw === null) return initial;
    try {
      return deserialize(raw);
    } catch {
      return initial;
    }
  }, []);

  // The snapshot is the raw string, so it is stable between renders.
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), getServerSnapshot);
  const value = useMemo(() => parse(raw), [raw, parse]);

  const setValue = useCallback<SetValue<T>>(
    (next) => {
      // Read fresh from storage so functional updates are always correct.
      const prev = parse(readRaw(key));
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      try {
        window.localStorage.setItem(key, config.current.serialize(resolved));
      } catch {
        // quota exceeded / storage blocked: ignore
      }
      window.dispatchEvent(new Event(LOCAL_EVENT));
    },
    [key, parse],
  );

  const remove = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(LOCAL_EVENT));
  }, [key]);

  return [value, setValue, remove];
}

import { useCallback, useEffect, useMemo, useRef } from 'react';

export interface DebouncedFunction<A extends unknown[]> {
  (...args: A): void;
  /** Drop the pending call, if any. */
  cancel: () => void;
  /** Run the pending call immediately, if any. */
  flush: () => void;
}

/**
 * Returns a debounced version of `callback`.
 * - Always calls the latest `callback` (no stale closures)
 * - Identity only changes when `delay` changes
 * - Pending call is cancelled on unmount
 */
export function useDebouncedCallback<A extends unknown[]>(
  callback: (...args: A) => void,
  delay = 500,
): DebouncedFunction<A> {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendingArgs = useRef<A | null>(null);

  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
    pendingArgs.current = null;
  }, []);

  const flush = useCallback(() => {
    const args = pendingArgs.current;
    if (args === null) return;
    cancel();
    callbackRef.current(...args);
  }, [cancel]);

  const debounced = useMemo(() => {
    const fn = (...args: A) => {
      pendingArgs.current = args;
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, delay);
    };
    return Object.assign(fn, { cancel, flush });
  }, [delay, cancel, flush]);

  useEffect(() => cancel, [cancel]);

  return debounced;
}

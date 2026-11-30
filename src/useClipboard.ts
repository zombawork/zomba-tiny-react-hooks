import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseClipboardOptions {
  /** How long `copied` stays true, in ms. Default 2000. */
  timeout?: number;
}

export interface UseClipboardReturn {
  /** Copy text. Resolves `true` on success, `false` on failure. */
  copy: (text: string) => Promise<boolean>;
  /** `true` for `timeout` ms after a successful copy. */
  copied: boolean;
  /** Last error, if the copy failed or the API is unsupported. */
  error: Error | null;
  /** Clear `copied` and `error`. */
  reset: () => void;
}

/**
 * Copy text to the clipboard with a self-resetting `copied` flag.
 */
export function useClipboard({ timeout = 2000 }: UseClipboardOptions = {}): UseClipboardReturn {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      clearTimeout(timer.current);
      try {
        if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
          throw new Error('Clipboard API is not supported');
        }
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setError(null);
        timer.current = setTimeout(() => setCopied(false), timeout);
        return true;
      } catch (e) {
        setCopied(false);
        setError(e instanceof Error ? e : new Error(String(e)));
        return false;
      }
    },
    [timeout],
  );

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    setCopied(false);
    setError(null);
  }, []);

  return { copy, copied, error, reset };
}

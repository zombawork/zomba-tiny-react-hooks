import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useClipboard } from '../src';

function setClipboard(value: unknown) {
  Object.defineProperty(window.navigator, 'clipboard', { value, configurable: true });
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(window.navigator, 'clipboard');
});

describe('useClipboard', () => {
  it('copies text and resets `copied` after the timeout', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    const { result } = renderHook(() => useClipboard({ timeout: 1000 }));

    let ok = false;
    await act(async () => {
      ok = await result.current.copy('hello');
    });
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(result.current.copied).toBe(true);

    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current.copied).toBe(false);
  });

  it('reports errors from the Clipboard API', async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('denied')) });
    const { result } = renderHook(() => useClipboard());

    let ok = true;
    await act(async () => {
      ok = await result.current.copy('x');
    });
    expect(ok).toBe(false);
    expect(result.current.copied).toBe(false);
    expect(result.current.error?.message).toBe('denied');
  });

  it('wraps non-Error rejections', async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue('nope') });
    const { result } = renderHook(() => useClipboard());

    await act(async () => {
      await result.current.copy('x');
    });
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('reports unsupported environments', async () => {
    setClipboard(undefined);
    const { result } = renderHook(() => useClipboard());

    let ok = true;
    await act(async () => {
      ok = await result.current.copy('x');
    });
    expect(ok).toBe(false);
    expect(result.current.error?.message).toMatch(/not supported/);
  });

  it('reset() clears state', async () => {
    setClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result } = renderHook(() => useClipboard());

    await act(async () => {
      await result.current.copy('x');
    });
    act(() => result.current.reset());
    expect(result.current.copied).toBe(false);
    expect(result.current.error).toBeNull();
  });
});

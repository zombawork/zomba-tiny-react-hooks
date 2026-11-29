import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedCallback } from '../src';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useDebouncedCallback', () => {
  it('calls once with the latest args after the delay', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(fn, 100));

    result.current('a');
    result.current('b');
    result.current('c');
    expect(fn).not.toHaveBeenCalled();

    act(() => void vi.advanceTimersByTime(100));
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('c');
  });

  it('cancel() drops the pending call', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(fn, 100));

    result.current('a');
    result.current.cancel();
    act(() => void vi.advanceTimersByTime(500));
    expect(fn).not.toHaveBeenCalled();
  });

  it('flush() runs the pending call immediately, once', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(fn, 100));

    result.current('a');
    result.current.flush();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('a');

    act(() => void vi.advanceTimersByTime(500));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('flush() does nothing when nothing is pending', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(fn, 100));
    result.current.flush();
    expect(fn).not.toHaveBeenCalled();
  });

  it('always calls the latest callback', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(({ cb }) => useDebouncedCallback(cb, 100), {
      initialProps: { cb: first },
    });

    result.current('x');
    rerender({ cb: second });
    act(() => void vi.advanceTimersByTime(100));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('x');
  });

  it('keeps a stable identity while delay is unchanged', () => {
    const { result, rerender } = renderHook(() => useDebouncedCallback(() => {}, 100));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('cancels the pending call on unmount', () => {
    const fn = vi.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(fn, 100));

    result.current('a');
    unmount();
    act(() => void vi.advanceTimersByTime(500));
    expect(fn).not.toHaveBeenCalled();
  });
});

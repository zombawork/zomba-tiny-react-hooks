import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebounce } from '../src';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useDebounce', () => {
  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('a', 200));
    expect(result.current).toBe('a');
  });

  it('updates only after the delay', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 200), {
      initialProps: { v: 'a' },
    });
    rerender({ v: 'b' });
    expect(result.current).toBe('a');

    act(() => void vi.advanceTimersByTime(199));
    expect(result.current).toBe('a');

    act(() => void vi.advanceTimersByTime(1));
    expect(result.current).toBe('b');
  });

  it('restarts the timer on rapid changes', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 200), {
      initialProps: { v: 1 },
    });
    rerender({ v: 2 });
    act(() => void vi.advanceTimersByTime(150));
    rerender({ v: 3 });
    act(() => void vi.advanceTimersByTime(150));
    expect(result.current).toBe(1);

    act(() => void vi.advanceTimersByTime(50));
    expect(result.current).toBe(3);
  });
});

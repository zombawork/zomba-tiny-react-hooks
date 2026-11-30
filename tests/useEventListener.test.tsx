import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useEventListener } from '../src';

const click = () => new MouseEvent('click', { bubbles: true });

afterEach(() => {
  document.body.innerHTML = '';
});

describe('useEventListener', () => {
  it('listens on window by default', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler));
    window.dispatchEvent(click());
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('removes the listener on unmount', () => {
    const handler = vi.fn();
    const { unmount } = renderHook(() => useEventListener('click', handler));
    unmount();
    window.dispatchEvent(click());
    expect(handler).not.toHaveBeenCalled();
  });

  it('always calls the latest handler', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ h }) => useEventListener('click', h), {
      initialProps: { h: first },
    });
    rerender({ h: second });
    window.dispatchEvent(click());
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('supports an element target', () => {
    const el = document.createElement('div');
    document.body.append(el);
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, el));
    el.dispatchEvent(click());
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('supports a ref target', () => {
    const el = document.createElement('div');
    document.body.append(el);
    const ref = { current: el };
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, ref));
    el.dispatchEvent(click());
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('supports a document target', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, document));
    document.dispatchEvent(click());
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does nothing for a null target', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, null));
    window.dispatchEvent(click());
    expect(handler).not.toHaveBeenCalled();
  });

  it('respects the `once` option', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, undefined, { once: true }));
    window.dispatchEvent(click());
    window.dispatchEvent(click());
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('accepts a boolean capture option', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, undefined, true));
    window.dispatchEvent(click());
    expect(handler).toHaveBeenCalledTimes(1);
  });
});

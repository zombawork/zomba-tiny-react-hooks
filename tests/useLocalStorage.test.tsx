import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from '../src';

beforeEach(() => localStorage.clear());

describe('useLocalStorage', () => {
  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    expect(result.current[0]).toBe('init');
  });

  it('reads an existing stored value', () => {
    localStorage.setItem('k', JSON.stringify('stored'));
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    expect(result.current[0]).toBe('stored');
  });

  it('persists new values', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    act(() => result.current[1]('next'));
    expect(result.current[0]).toBe('next');
    expect(localStorage.getItem('k')).toBe('"next"');
  });

  it('supports functional updates, even batched', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));
    act(() => {
      result.current[1]((p) => p + 1);
      result.current[1]((p) => p + 1);
    });
    expect(result.current[0]).toBe(2);
  });

  it('remove() resets to the initial value', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    act(() => result.current[1]('next'));
    act(() => result.current[2]());
    expect(result.current[0]).toBe('init');
    expect(localStorage.getItem('k')).toBeNull();
  });

  it('syncs between hooks using the same key', () => {
    const a = renderHook(() => useLocalStorage('shared', 'init'));
    const b = renderHook(() => useLocalStorage('shared', 'init'));
    act(() => a.result.current[1]('from-a'));
    expect(b.result.current[0]).toBe('from-a');
  });

  it('reacts to storage events from other tabs', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    act(() => {
      localStorage.setItem('k', '"remote"');
      window.dispatchEvent(new StorageEvent('storage', { key: 'k' }));
    });
    expect(result.current[0]).toBe('remote');
  });

  it('falls back to the initial value on corrupt data', () => {
    localStorage.setItem('k', '{oops');
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    expect(result.current[0]).toBe('init');
  });

  it('supports custom serializers', () => {
    const { result } = renderHook(() =>
      useLocalStorage('n', 0, { serializer: String, deserializer: Number }),
    );
    act(() => result.current[1](5));
    expect(localStorage.getItem('n')).toBe('5');
    expect(result.current[0]).toBe(5);
  });

  it('uses the initial value during server rendering', () => {
    localStorage.setItem('k', '"stored"');
    function Probe() {
      const [v] = useLocalStorage('k', 'init');
      return <span>{v}</span>;
    }
    expect(renderToString(<Probe />)).toContain('init');
  });
});

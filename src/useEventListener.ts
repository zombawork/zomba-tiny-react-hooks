import { useEffect, useRef, type RefObject } from 'react';

export type ListenerOptions =
  | boolean
  | Pick<AddEventListenerOptions, 'capture' | 'passive' | 'once'>;

type Target = EventTarget | RefObject<EventTarget | null> | null | undefined;

function resolve(target: Target): EventTarget | null {
  if (target === undefined) return typeof window === 'undefined' ? null : window;
  if (target === null) return null;
  return 'current' in target
    ? (target as RefObject<EventTarget | null>).current
    : (target as EventTarget);
}

/** Listen to window events (default target). */
export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: Window | null,
  options?: ListenerOptions,
): void;
/** Listen to document events. */
export function useEventListener<K extends keyof DocumentEventMap>(
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  target: Document | RefObject<Document | null> | null,
  options?: ListenerOptions,
): void;
/** Listen to events on an element or a ref to one. */
export function useEventListener<K extends keyof HTMLElementEventMap>(
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  target: HTMLElement | RefObject<HTMLElement | null> | null,
  options?: ListenerOptions,
): void;
export function useEventListener(
  type: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handler: (event: any) => void,
  target?: Target,
  options?: ListenerOptions,
): void {
  // Always call the latest handler without re-subscribing.
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  const isObject = typeof options === 'object';
  const capture = isObject ? options.capture : options;
  const passive = isObject ? options.passive : undefined;
  const once = isObject ? options.once : undefined;

  useEffect(() => {
    const el = resolve(target);
    if (!el) return;
    const listener = (event: Event) => handlerRef.current(event);
    const opts = { capture, passive, once };
    el.addEventListener(type, listener, opts);
    return () => el.removeEventListener(type, listener, opts);
  }, [type, target, capture, passive, once]);
}

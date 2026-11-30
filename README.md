# zomba-tiny-react-hooks

Tiny, SSR-safe, tree-shakeable React hooks. Zero dependencies, strict TypeScript, React 18 and 19.

```bash
npm install zomba-tiny-react-hooks
```

## Hooks

| Hook | What it does |
|---|---|
| [`useLocalStorage`](#uselocalstorage) | `useState` persisted to localStorage, synced across tabs |
| [`useDebounce`](#usedebounce) | Debounce a value |
| [`useDebouncedCallback`](#usedebouncedcallback) | Debounce a function, with `cancel` and `flush` |
| [`useOnlineStatus`](#useonlinestatus) | Reactive `navigator.onLine` |
| [`useMediaQuery`](#usemediaquery) | Reactive CSS media query |
| [`useClipboard`](#useclipboard) | Copy text with a self-resetting `copied` flag |
| [`useEventListener`](#useeventlistener) | Typed listener with a stable handler |
| [`usePrevious`](#useprevious) | Value from the previous render |

## useLocalStorage

```tsx
const [theme, setTheme, removeTheme] = useLocalStorage('theme', 'light');

setTheme('dark');
setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
removeTheme();
```

- SSR-safe: server and first client render use the initial value, then it syncs (no hydration mismatch)
- Syncs across tabs and across components using the same key
- Never throws on corrupt JSON or blocked storage
- Custom `serializer` / `deserializer` options

## useDebounce

```tsx
const debouncedQuery = useDebounce(query, 300);
useEffect(() => { search(debouncedQuery); }, [debouncedQuery]);
```

## useDebouncedCallback

```tsx
const save = useDebouncedCallback((text: string) => api.save(text), 500);

<input onChange={(e) => save(e.target.value)} onBlur={save.flush} />
```

- Always calls the latest callback (no stale closures)
- `save.cancel()` drops the pending call, `save.flush()` runs it now
- Pending call is cancelled on unmount

## useOnlineStatus

```tsx
const isOnline = useOnlineStatus();
return isOnline ? null : <Banner>You are offline</Banner>;
```

Built on `useSyncExternalStore`. Returns `true` on the server.

## useMediaQuery

```tsx
const isDesktop = useMediaQuery('(min-width: 768px)');
const isDark = useMediaQuery('(prefers-color-scheme: dark)', false);
```

- Second argument is the SSR / fallback value (default `false`)
- Built on `useSyncExternalStore`

## useClipboard

```tsx
const { copy, copied, error } = useClipboard({ timeout: 2000 });

<button onClick={() => copy('npm i zomba-tiny-react-hooks')}>
  {copied ? 'Copied!' : 'Copy'}
</button>
```

- `copy()` resolves `true` or `false`, and never throws
- `error` is set when copying fails or the Clipboard API is unsupported
- `reset()` clears `copied` and `error`

## useEventListener

```tsx
useEventListener('keydown', (e) => e.key === 'Escape' && close());          // window
useEventListener('click', onClick, buttonRef);                              // ref or element
useEventListener('scroll', onScroll, undefined, { passive: true });         // options
```

- Event types are inferred from the target
- Handler can change every render without re-subscribing
- `null` target is ignored (handy for refs that aren't mounted yet)

## usePrevious

```tsx
const prevCount = usePrevious(count);
```

Returns `undefined` on the first render.

## Development

```bash
npm install
npm test
npm run build
```

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

MIT

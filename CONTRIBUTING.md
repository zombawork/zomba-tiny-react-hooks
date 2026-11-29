# Contributing

Thanks for helping out!

## Setup

```bash
npm install
npm run test:watch
```

## Before opening a PR

- `npm run typecheck`
- `npm test`
- `npm run build && npm run size`

## Guidelines

- Zero runtime dependencies.
- Every hook must be SSR-safe and have tests.
- Each hook must stay tree-shakeable (named export, no side effects).
- Keep hooks small. If a hook needs a size-limit bump, explain why in the PR.

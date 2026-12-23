---
status: todo
kanban: 549ac6ab-b1f4-47c0-9ae7-cc5a60d4b9a8
---

# Slice 2 — ListenBrainz routes into their own module

## Delivers

`portfolio/now-playing`, `portfolio/top-artists` and `portfolio/top-tracks` served
from `functions/api/routes/listenbrainz.ts`, registered in the table from slice 1. The
`LISTENBRAINZ_USERNAME` read moves with them. The client is already in `functions/lib/listenbrainz.ts`.

## Needs

- Slice 1 merged: the registry is the thing these register into.
- 15 min reading `[[path]].ts` lines 240-329.

## Tests

- The existing 122 stay green.
- New: `now-playing` for an account without music returns the same response it returns today.
  Read the current behaviour from the code before writing the expectation — do not assume it 502s.
- New: `top-artists` and `top-tracks` each pass their cache key to `staleFirst()` unchanged, so the KV
  entries written before the move keep being read after it.

## Done when

```
cd artifacts/portfolio && set -o pipefail && pnpm test 2>&1 | tail -5 && wc -l 'functions/api/[[path]].ts' functions/api/routes/listenbrainz.ts
```

prints `Test Files` with 0 failed, `[[path]].ts` at 640 lines or less, and `listenbrainz.ts` at 200 or
less.

## If stuck

the three routes share ListenBrainz response shapes. If splitting them into three modules
duplicates types, keep one `listenbrainz.ts` for all three; the ceiling is 200 lines per file, not one
route per file.

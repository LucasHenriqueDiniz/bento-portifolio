---
status: todo
kanban: 685b938e-7b00-4e23-b8ac-747edc3628e8
---

# Slice 6 — WoW and commits routes out, and the whole directory under the ceiling

## Delivers

`portfolio/wow` and `portfolio/commits` in `functions/api/routes/`; their clients are
already in `functions/lib/`. `[[path]].ts` is left holding only `Env`, the dispatcher, and the shared
helpers `json`, `cached` and `withLastKnown` — or those move to `functions/api/routes/http.ts`, if
that is what it takes to get under the ceiling.

This slice was written for `portfolio/machines`, which was removed on 2026-11-24.

## Needs

- Slices 1-5 merged. This is the last route out.
- 20 min reading the two routes in `[[path]].ts`. Both fall back to the last known answer in KV.

## Tests

- `functions/api/[[path]].wow.test.ts` and `functions/api/[[path]].commits.test.ts` pass unchanged,
  including the fallback to the last known answer.
- New: an unknown path returns 404.

## Done when

```
cd artifacts/portfolio && set -o pipefail && pnpm test 2>&1 | tail -5 && find functions -name '*.ts' ! -name '*.test.ts' -exec wc -l {} + | awk '$1 > 200 && $2 != "total"'
```

prints 0 failed test files and then **nothing at all** — no file under `functions/` outside the
tests is over 200 lines.

## If stuck

if `[[path]].ts` cannot get under 200 because `Env` plus the dispatcher plus the
route imports is genuinely that long, move `Env` to `functions/api/env.ts` and import it. Do not
raise the ceiling, and do not delete the per-route comments to buy lines.

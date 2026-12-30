# CLAUDE.md

Personal Bento-style portfolio (lucashdo.com): a React + Vite + Tailwind site and the Cloudflare
Pages Functions behind it. The repository is public. `AGENTS.md` points here, so this file is the
one to edit. Where it disagrees with the code or with `package.json`, the code is right: fix the
line here.

## Layout

pnpm workspace with one package, `artifacts/portfolio` (`@workspace/portfolio`):

- `src/constants/`: the site's content (projects, jobs, education, skills), read by the frontend, the
  Markdown pages in `functions/lib/markdown.ts` and the sitemap. To add or update content, use the
  `site-content` skill.
- `src/i18n/locales/{pt,en}/`: interface text. A new key goes in both languages.
- `src/lib/`: utilities with no UI in them.
- `src/components/beach/`: the world of the projects and the 404. `/projects` and `/projects/<id>` are one
  page (`src/pages/projects.tsx`): a map with every project, and each project seen from the sand.
  `useTravel.ts` moves between the two without loading anything. Into a project and back is one take: `camera.ts`
  says where everything is in each picture of it, and `entrances.ts` moves it there. For that the sign on the map and
  the board of the project are one object, `.signpost` in `beach.css`, sized by its own width: what changes in one
  changes in both. `useSigns.ts` shows what a filter found,
  and `fit.ts` and `beach.css` share the widths at which a sign says more. `look.ts` says where each project
  is: the hour, the weather and the place, drawn in `Scene.tsx`. The contact page is a postcard on the same beach
  (`postcard.css`).
- `src/components/home/`: the cards of the home. Where each one goes is drawn in `arrangements.ts`, one
  letter per cell, and a card without data gives its place to a neighbor. On a wide screen the grid is the
  whole screen, with no scroll. What moves inside each card is in `cards.css`, and `timeline.ts` has the line
  of time of work and studies, which draws itself from the entries in `src/constants/`.
- `src/components/gallery/`: the gallery, an exhibition along the same beach. What hangs on each rope, from the
  oldest to the newest, is in `src/constants/gallery.ts`. A piece has its address, `/gallery#id`, which opens it from
  close (`useCloseUp.ts`, `CloseUp.tsx`).
- What is on show: `src/constants/showcase.ts` has the projects that `/projects` opens with, in order. The others stay
  in the "all" of that page, in the search and at their addresses. `causes.ts` has the projects with a donate page of
  their own, `/donate/<slug>` (the sites link to `/doar/<slug>`, which goes there), and `apps.ts` the page of each app
  in a store, `/apps/<slug>`.
- `src/components/donate/`: the counter with every way to give (`Ways.tsx`; `pix.ts` writes the Pix code of each project)
  and the worlds of the best known projects, whose donate page is drawn after their own site: a folder for each, listed
  in `worlds.ts` by the slug of the cause. The other causes have the beach.
- `src/components/game/`: the page of the zombie game, `/games/voxel-zombie`. Its texts by language are in `game.json`, and
  what changes with the game is in `src/constants/`: `voxelGame.ts` (pictures, the week's sprint, what comes next),
  `devlog.ts` (the diary, by months: a new entry goes at the end, with its picture in `public/games/voxel-zombie`) and
  `gameMap.ts` (the neighborhood that `CityMap.tsx` draws, copied from the game). `Film.tsx` shows a picture and the film
  that begins at it, which only loads in sight.
- `src/components/SiteFooter.tsx`: the way to `/donate`, which is not in the menu. The home on a wide screen has no
  footer, since it does not scroll.
- `src/components/crab/`: the crab of the logo, one drawing with all its moods, for any size.
- `functions/api/[[path]].ts`: every `/api/*` route; the GitHub commits and ListenBrainz
  clients are in `functions/lib/`.
- `functions/_middleware.ts`: answers pages. It writes each page's title, link preview tags,
  structured data and content in the HTML, and 404 for an address with no page. `/en` and `/pt` before
  any address open it in that language, through `?lang=`.
- `public/share/`: the picture of the link previews of the site, and `public/projects/previews/` those of the projects.
  LinkedIn, Discord and WhatsApp keep a copy by its address, so a page gives an address with the hash of the file, which
  `functions/_middleware.ts` answers. Just replace the file: the build writes the hashes in `src/lib/previews.json`
  (`scripts/previews.mjs`), and a test asks for them in the commit.
- `scripts/generate-sitemap.mjs`: writes the sitemap at build time.
- `scripts/prerender.mjs`: at build time, renders what each page shows, in both languages, for the
  middleware. So every page also runs in Node: what reads `window` while rendering needs a value for
  when there is none. The visitor sees that HTML before the theme is known, so what changes with the
  theme goes in `dark:` classes and CSS variables, not in `isDark`.
- A new page in `src/routes.ts` also needs an entry in `ROUTE_SOURCES` of the sitemap script and in
  `PAGES` of `functions/lib/pages.ts`, or it answers 404.
- `docs/pitches/` and `docs/plans/`: backlog, with `status` in the frontmatter. `docs/decisions/`:
  decisions already taken.

## Commands

Node comes from `.nvmrc` and pnpm from `packageManager`; CI reads both. From the root:

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm build            # typecheck, then the production build
pnpm --filter @workspace/portfolio lint
pnpm --filter @workspace/portfolio test
```

A change is done when lint, typecheck and tests pass, which is what CI runs. What they do not catch:

- `typecheck` only covers `src/`. Nothing type checks `functions/`, so a type error there passes CI.
- Lint findings set as warnings do not fail the run; read the output for the files you touched.
- `strict` is off in `tsconfig.base.json`: individual flags are on, but `strictFunctionTypes` and
  `noUnusedLocals` are `false`.

`pnpm dev` does not run the functions: Vite proxies `/api` to production (`API_PROXY_TARGET` changes
the target). So an edit in `functions/` does not show up there, and production answers 403 to the
visit the home page sends, because it only counts visits from its own origin: the card shows the total
without adding to it. To exercise functions, use the tests beside `[[path]].ts`, or build and run
`pnpm --dir artifacts/portfolio exec wrangler pages dev dist/public`, with secrets in `.dev.vars`.

## Limits

- Never commit secrets (`.env`, `.dev.vars`, tokens, API keys) or move them into the frontend.
- External integrations must stay behind backend functions (`artifacts/portfolio/functions`). Two
  keyless calls already run in the browser: Open-Meteo (`useBrasiliaWeather`) and iTunes artwork
  (`TopLists`).
- Validate the inputs of a new endpoint. When a response shape changes, update the client in the same
  change and say so in the PR.
- Do not make unrelated refactors, and no large visual redesign unless it was asked for: keep the
  Bento language of modular cards, responsive grid and smooth interactions.
- Keep the UI accessible: semantic markup, keyboard support, ARIA where the markup is not enough.

## Integrations

A preview deploy has no secrets, so a route that needs one repeats there the public answer of lucashdo.com.

ListenBrainz, Steam, Lyfta, GitHub and MyAnimeList are fetched server-side and cached at the
edge and in KV, through `staleFirst()`: once the cache expires, it answers with the last known copy and asks
the source behind the response.

MyAnimeList data comes from **jikan-edge** (`https://jikan.lucashdo.com/v1`), Lucas's own worker. Do
not go back to the public Jikan API (`api.jikan.moe/v4`), and use the custom domain rather than the
`workers.dev` address.

- Responses are `{ data, meta }` with camelCase fields, not Jikan's shape. `meta.stale: true` is a
  valid cached answer, not an error.
- On `429`, honor `Retry-After` (`rateLimitDelayMs`).
- It does not serve every Jikan route: check `https://jikan.lucashdo.com/docs` before depending on a
  new one.
- If MAL numbers look wrong, compare with the live profile page before changing the parsing here; the
  bug may be upstream.

Ko-fi calls `/api/kofi` when somebody gives on the page of a project with a goal (`goal` in
`src/constants/causes.ts`). Each page has a token, in the secrets `KOFI_TOKEN_*`. D1 keeps the payment id,
the amount and the days it bought, never who gave.

- `/api/goals/<slug>` is read by heartopia.guide, which shows no ads while `active` is true, and by
  jikan.lucashdo.com. A change in what it answers breaks both.
- Both write the price in their pages and show no time when `goal` and `days` say another one. So a new price goes out
  on the three sites together, this one first. The gifts already made keep the days they bought.
- `month` and `raised` are the goal of the month, in dollars. It starts from zero on day 1, at midnight in Brasília. The
  days already paid (`until`) go on.
- A refund does not call anybody: take its row out of `tips` by hand.
- A new `KOFI_TOKEN_*` counts only after the next deploy. Then press "Send test" in Ko-fi's webhook page:
  the answer is `test received` and nothing is counted.

## House style and commits

The house rules (architecture, clean code, testing, git, pitches and so on) are skills in the
`hexagram` plugin, installed per machine from the `imgabrieldev/hexagram` marketplace. Do not copy
them into this tree, because a copy freezes at the version copied (`docs/decisions/0001-legacy-rules.md`).
Without the plugin, follow this file and the code around your change. `.claude/skills/` is only for
procedures specific to this site.

`.githooks/commit-msg` strips AI attribution trailers from commit messages. `pnpm install` turns it
on, unless `core.hooksPath` already points somewhere else.

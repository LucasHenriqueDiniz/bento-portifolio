# lucashdo.com

<img src=".github/assets/home.webp" alt="The home page: a grid of cards with projects, anime, the line of work and studies, GitHub, last workout, Steam and a gallery" width="100%" />

**[lucashdo.com](https://lucashdo.com)** · My portfolio. The home is a grid of cards that fill themselves with what I am doing: the last song, the anime I am watching, my commits, the last workout. The projects are signs on a beach, and a crab looks after everything.

<img src=".github/assets/projects.webp" alt="The projects page: a beach seen from above, with a sign for each project" width="100%" />

## Running it

With the Node version in `.nvmrc` and pnpm:

```bash
pnpm install
pnpm dev
```

No key is needed: in development, the cards get their data from the site that is online.

```bash
pnpm typecheck
pnpm --filter @workspace/portfolio lint
pnpm --filter @workspace/portfolio test
```

## How it was made

React, Vite, TypeScript and Tailwind CSS on the front. Cloudflare Pages Functions talk to GitHub, ListenBrainz, Steam, Lyfta and [jikan-edge](https://github.com/LucasHenriqueDiniz/jikan-edge), so no key reaches the browser.

| Folder in `artifacts/portfolio` | What is in it |
|---|---|
| `src/constants/` | the content: projects, jobs, education, skills |
| `src/components/home/` | the cards |
| `src/components/beach/` | the beach of the projects and of the 404 |
| `src/i18n/` | the text in English and Portuguese |
| `functions/` | the API and the HTML that search engines read |

## Public API

The catalog at [`/.well-known/api-catalog`](https://lucashdo.com/.well-known/api-catalog) lists the routes below. They are `GET`, answer JSON and need no key. They exist for the site's own cards, so a response can change when a card does.

| `https://lucashdo.com/api/portfolio/…` | Answers with |
|---|---|
| `now-playing` | the last track on ListenBrainz and whether it is playing now |
| `top-artists`, `top-tracks` | the five most played this month |
| `steam` | profile, number of games and the last ones played |
| `workout` | the last Lyfta workout and the totals of the week |
| `stats` | GitHub repositories, contributions per day, streaks and languages |
| `mal` | MyAnimeList totals and favorites |

When a source is down, its route answers with the last data it had, or with an error or empty values if it never had any.

The version before this one, from 2025, is in [portfolio-2025](https://github.com/LucasHenriqueDiniz/portfolio-2025).

## License

[MIT](LICENSE)

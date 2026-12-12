# Bento Portfolio

My personal portfolio, Bento-style: a grid of cards showing experience, projects, skills, social links, and live integrations (GitHub, Last.fm, Steam, MyAnimeList, weather, etc). React + Vite + TypeScript on the frontend, Cloudflare Pages Functions as the backend proxying external APIs — credentials never reach the client.

> Previous version: [old-lucas-portfolio](https://github.com/LucasHenriqueDiniz/old-lucas-portfolio)

## Preview

![Bento Portfolio preview](./.github/assets/preview.png)

## Stack

React 19 · Vite 7 · TypeScript · Tailwind CSS 4 · TanStack Query · i18next · Cloudflare Pages Functions

## Structure

```txt
artifacts/portfolio/
  functions/   # API (Cloudflare Pages Functions)
  src/         # React app
  public/      # Static assets
```

## Public API

The catalog at [`/.well-known/api-catalog`](https://lucashdo.com/.well-known/api-catalog) lists the routes below. They are `GET`, answer JSON and need no key. They exist for the site's own cards, so a response can change when a card does.

| `https://lucashdo.com/api/portfolio/…` | Answers with |
|---|---|
| `now-playing` | the last Last.fm track and whether it is playing now |
| `top-artists`, `top-tracks` | the five most played in the last three months |
| `steam` | profile, number of games and the last ones played |
| `workout` | the last Lyfta workout and the totals of the week |
| `stats` | GitHub repositories, contributions per day, streaks and languages |
| `mal` | MyAnimeList totals and favorites |

When a source is down, its route answers with the last data it had, or with an error or empty values if it never had any.

## License

MIT

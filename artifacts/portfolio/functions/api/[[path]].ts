import { fetchRecentCommits, GITHUB_TIMEOUT_MS } from "../lib/github";
import { fetchWowCharacter } from "../lib/wow";

type Env = {
  LASTFM_API_KEY?: string;
  LASTFM_USERNAME?: string;
  STEAM_API_KEY?: string;
  STEAM_ID?: string;
  LYFTA_API_KEY?: string;
  GITHUB_USERNAME?: string;
  GITHUB_PAT?: string;
  MAL_USERNAME?: string;
  PORTFOLIO_CACHE?: KVNamespace;
  PORTFOLIO_DB?: D1Database;
  BATTLENET_CLIENT_ID?: string;
  BATTLENET_CLIENT_SECRET?: string;
  WOW_CHARACTER?: string;
  WOW_REGION?: string;
};

const JIKAN_BASE = "https://jikan.lucashdo.com/v1";
const JIKAN_HEADERS: Record<string, string> = {
  Accept: "application/json",
  "User-Agent": "lucashdo-portfolio/1.0 (+https://lucashdo.com)",
};

let lastGoodMal: any | null = null;
const KV_MAL_KEY = "mal";

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#DEA584",
  C: "#555555",
  "C++": "#F34B7D",
  "C#": "#178600",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Shell: "#89E051",
  Java: "#B07219",
  Kotlin: "#7F52FF",
  Swift: "#F05138",
  Dart: "#00B4AB",
  Ruby: "#CC342D",
  PHP: "#4F5D95",
};

const json = (data: unknown, maxAgeSec: number) =>
  new Response(JSON.stringify(data), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": `public, max-age=${maxAgeSec}`,
    },
  });

// Routes refreshed more often than this skip the global KV copy and live in the
// per-location edge cache only. Keeping a 30-second payload fresh in KV would cost up
// to ~2,900 writes a day, and the free plan allows 1,000; the old way, serving the KV
// copy for its full ten-minute life, left now-playing up to ten minutes behind.
const KV_CACHE_MIN_TTL_SEC = 300;

// How long the edge keeps what it read from KV. Short, because the KV copy may be near its own end.
const KV_COPY_EDGE_TTL_SEC = 60;

const cacheKv = (env: Env, ttlSec: number) => (ttlSec >= KV_CACHE_MIN_TTL_SEC ? env.PORTFOLIO_CACHE : undefined);

const edgeKey = (cacheKey: string) => new Request(new URL(`https://cache.local/${cacheKey}`), { method: "GET" });

// A read that fails counts as a miss: KV must not take down a route whose source is working.
async function readKv(kv: KVNamespace | undefined, key: string): Promise<string | null> {
  try {
    return (await kv?.get(key, { type: "text" })) ?? null;
  } catch {
    return null;
  }
}

// A stored value that is not JSON counts as nothing stored, so the source gets to replace it.
function parseJson(text: string | null): any {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function readCache(cacheKey: string, ttlSec: number, env: Env): Promise<Response | null> {
  const hit = await caches.default.match(edgeKey(cacheKey));
  if (hit) return hit;

  const kvCached = await readKv(cacheKv(env, ttlSec), cacheKey);
  if (!kvCached) return null;
  const answer = (maxAgeSec: number) =>
    new Response(kvCached, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": `public, max-age=${maxAgeSec}`,
      },
    });
  // KV reads are metered and edge cache reads are not: repeated requests take one read a minute.
  await caches.default.put(edgeKey(cacheKey), answer(KV_COPY_EDGE_TTL_SEC));
  return answer(ttlSec);
}

async function writeCache(cacheKey: string, ttlSec: number, env: Env, fresh: Response): Promise<void> {
  if (!fresh.ok) return;
  await caches.default.put(edgeKey(cacheKey), fresh.clone());
  const kv = cacheKv(env, ttlSec);
  if (!kv) return;
  const text = await fresh.clone().text();
  if (text) {
    // A failed write of the cache copy must not cost the visitor the fresh answer.
    await kv.put(cacheKey, text, { expirationTtl: Math.max(ttlSec * 2, 600) }).catch(() => undefined);
  }
}

async function cached(
  request: Request,
  cacheKey: string,
  ttlSec: number,
  env: Env,
  producer: () => Promise<Response>
): Promise<Response> {
  const hit = await readCache(cacheKey, ttlSec, env);
  if (hit) return hit;

  const fresh = await producer();
  await writeCache(cacheKey, ttlSec, env, fresh);
  return fresh;
}

// Writes only when the value changed: a route refreshed every 30 seconds would
// otherwise spend a KV write (1,000 a day on the free plan) on every refresh.
async function putIfChanged(env: Env, key: string, value: string): Promise<void> {
  if (!env.PORTFOLIO_CACHE) return;
  const stored = await env.PORTFOLIO_CACHE.get(key, { type: "text" });
  if (stored !== value) await env.PORTFOLIO_CACHE.put(key, value);
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchWithTimeout = async (url: string, init: RequestInit = {}, timeoutMs = 8000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const rateLimitDelayMs = (res: Response, attempt: number) => {
  const retryAfter = Number(res.headers.get("Retry-After"));
  return Number.isFinite(retryAfter) && retryAfter > 0
    ? Math.min(retryAfter * 1000, 10000)
    : 1000 + attempt * 500;
};

// Asks the source and keeps the answer under `kvKey`, without expiry: the last payload that
// carried real data, for a card to show instead of going blank.
async function produceAndRemember<T>(
  env: Env,
  kvKey: string,
  maxAgeSec: number,
  produce: () => Promise<T>,
  isWorthKeeping: (fresh: T) => boolean = () => true
): Promise<Response> {
  try {
    const fresh = await produce();
    // A failed write of the fallback copy must not cost the visitor the fresh answer.
    if (isWorthKeeping(fresh)) await putIfChanged(env, kvKey, JSON.stringify(fresh)).catch(() => undefined);
    return json(fresh, maxAgeSec);
  } catch (error) {
    // Without this line a source that keeps failing is invisible: the card shows the last
    // data and nothing says why (`wrangler pages deployment tail` prints it). The messages
    // thrown here carry status and error codes, never a key.
    console.warn(`${kvKey}: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
}

// The last known payload when the upstream fails or comes back empty.
// `asStale` rewrites the fields that only make sense live ("playing now").
async function withLastKnown<T>(
  env: Env,
  kvKey: string,
  maxAgeSec: number,
  produce: () => Promise<T>,
  asStale: (last: T) => T = (last) => last
): Promise<Response> {
  try {
    return await produceAndRemember(env, kvKey, maxAgeSec, produce);
  } catch (error) {
    const last = await readKv(env.PORTFOLIO_CACHE, kvKey);
    if (last) return json(asStale(JSON.parse(last) as T), maxAgeSec);
    throw error;
  }
}

const STALE_HEADER = "x-portfolio-stale";

// How long an answer that is not fresh stands in for the source before another visit asks it again.
const RETRY_AFTER_SEC = 60;

interface StaleFirstRoute<T> {
  ttlSec: number;
  /** Where the last known payload is kept. */
  kvKey: string;
  produce: () => Promise<T>;
  /** Rewrites the fields that only make sense live ("playing now"). */
  asStale?: (last: T) => T;
  /** Whether a fresh payload replaces the last known one. Every payload does by default. */
  isWorthKeeping?: (fresh: T) => boolean;
}

// Once the cached answer expires, the last known one goes out at once and the source is asked
// behind the response, so a visitor waits for the source only when nothing was ever stored.
async function staleFirst<T>(
  context: EventContext<Env, string, unknown>,
  cacheKey: string,
  { ttlSec, kvKey, produce, asStale = (last) => last, isWorthKeeping }: StaleFirstRoute<T>
): Promise<Response> {
  const { env } = context;
  const hit = await readCache(cacheKey, ttlSec, env);
  if (hit) return hit;

  const refresh = async () => {
    const fresh = await produceAndRemember(env, kvKey, ttlSec, produce, isWorthKeeping);
    await writeCache(cacheKey, ttlSec, env, fresh);
    return fresh;
  };

  const last = parseJson(await readKv(env.PORTFOLIO_CACHE, kvKey)) as T | undefined;
  if (!last) return refresh();

  // Stored before the refresh starts, for the refresh to overwrite: until it does, and for a
  // minute if it fails, the next visits take this copy instead of asking the source as well.
  // Only the edge keeps it: the page sees the mark and asks again for what the refresh brought.
  const stale = json(asStale(last), RETRY_AFTER_SEC);
  stale.headers.set("cache-control", `public, max-age=0, s-maxage=${RETRY_AFTER_SEC}`);
  stale.headers.set(STALE_HEADER, "1");
  await caches.default.put(edgeKey(cacheKey), stale.clone());
  context.waitUntil(refresh().catch(() => undefined));
  return stale;
}

const LASTFM_PLACEHOLDER_ART = "2a96cbd8b46e442fc41c2b86b821562f";
const KV_LAST_TRACK_KEY = "lastfm:last-track";
const KV_LAST_TOP_ARTISTS_KEY = "lastfm:last-top-artists";
const KV_LAST_TOP_TRACKS_KEY = "lastfm:last-top-tracks";

// A secret pasted with a stray space or line break still works as the key.
const lastfmCredentials = (env: Env) => ({
  key: env.LASTFM_API_KEY?.trim() ?? "",
  user: env.LASTFM_USERNAME?.trim() || "Amayacrab",
});

// Last.fm reports a failure as `{ error, message }`, under a 4xx or, for some errors, a 200.
// The thrown message keeps that code (10 is a key it does not accept, 26 a suspended key,
// 6 an unknown user, 29 a rate limit) and leaves the key out.
async function fetchLastfm(env: Env, method: string, params: Record<string, string>): Promise<any> {
  const { key, user } = lastfmCredentials(env);
  const query = new URLSearchParams({ method, user, api_key: key, format: "json", ...params });
  // Last.fm asks clients to identify themselves, and a Worker sends no User-Agent of its own.
  const res = await fetchWithTimeout(`https://ws.audioscrobbler.com/2.0/?${query}`, {
    headers: { "User-Agent": JIKAN_HEADERS["User-Agent"] },
  });
  const body = (await res.json().catch(() => null)) as { error?: unknown; message?: unknown } | null;
  if (!res.ok || body?.error) {
    const reason = body?.error ? `error ${body.error}: ${textOrNull(body.message) ?? "no message"}` : "no error body";
    throw new Error(`last.fm ${method} failed (HTTP ${res.status}, ${reason})`);
  }
  return body;
}

const EMPTY_NOW_PLAYING = {
  isPlaying: false,
  timestamp: null,
  track: null,
  artist: null,
  album: null,
  albumArt: null,
  trackUrl: null,
};

// Scrobbles from YouTube carry the video title as the track name and the channel as
// the artist, e.g. "Evanescence - Tourniquet (Remastered 2023) - Official Visualizer"
// by "Amy Lee". Bracketed tags and trailing video labels are dropped before searching.
const BRACKETED_TAG = /\s*[([][^)\]]*[)\]]/g;
const TRAILING_VIDEO_LABEL = /\s+-\s+(?:official|lyrics?|audio|video|visuali[sz]er|remaster(?:ed)?|live|hd|4k)\b.*$/i;
const TITLE_DASH = /\s+-\s+/;
const TITLE_DASHES = /\s+-\s+/g;

const cleanTitle = (track: string) => track.replace(BRACKETED_TAG, "").replace(TRAILING_VIDEO_LABEL, "").trim();

// iTunes matches loosely, so the scrobble artist can stay in front of the title.
const itunesSearchTerm = (artist: string, track: string) =>
  `${artist} ${cleanTitle(track).replace(TITLE_DASHES, " ")}`.trim();

// Deezer requires every word to match, so a channel name finds nothing: a
// "Band - Song" title supplies the band instead of the scrobble artist.
const deezerSearchTerm = (artist: string, track: string) => {
  const title = cleanTitle(track);
  return TITLE_DASH.test(title) ? title.replace(TITLE_DASHES, " ") : `${artist} ${title}`.trim();
};

async function fetchItunesArtwork(artist: string, track: string): Promise<string | null> {
  try {
    const term = encodeURIComponent(itunesSearchTerm(artist, track));
    const res = await fetchWithTimeout(`https://itunes.apple.com/search?term=${term}&entity=song&limit=1`, {}, 4000);
    if (!res.ok) return null;
    const body = (await res.json()) as { results?: Array<{ artworkUrl100?: unknown }> };
    const artwork = textOrNull(body?.results?.[0]?.artworkUrl100);
    return artwork ? artwork.replace("100x100", "600x600") : null;
  } catch {
    return null;
  }
}

async function fetchDeezerArtwork(artist: string, track: string): Promise<string | null> {
  try {
    const query = encodeURIComponent(deezerSearchTerm(artist, track));
    const res = await fetchWithTimeout(`https://api.deezer.com/search?q=${query}&limit=1`, {}, 4000);
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: Array<{ album?: { cover_xl?: unknown } }> };
    return textOrNull(body?.data?.[0]?.album?.cover_xl);
  } catch {
    return null;
  }
}

// iTunes rate-limits the egress addresses Cloudflare shares between tenants (403 and
// 429 seen from the edge), so a lookup that worked once can fail on the next refresh.
// Art already found for this same track is kept rather than searched for again.
async function rememberedArt(env: Env, track: string, artist: string | null): Promise<string | null> {
  const raw = await readKv(env.PORTFOLIO_CACHE, KV_LAST_TRACK_KEY);
  if (!raw) return null;
  try {
    const last = JSON.parse(raw) as { track?: unknown; artist?: unknown; albumArt?: unknown };
    return last.track === track && (last.artist ?? null) === artist ? textOrNull(last.albumArt) : null;
  } catch {
    return null;
  }
}

const KV_LAST_WORKOUT_KEY = "lyfta:last-workout";

const EMPTY_WORKOUT = {
  date: null as string | null,
  type: null as string | null,
  duration: 0,
  totalVolume: 0,
  exercises: [] as unknown[],
  weeklyStats: { workoutsThisWeek: 0, totalVolumeThisWeek: 0, avgDuration: 0, streak: 0 },
};

// Monday 00:00 of the week `now` falls in.
const startOfWeek = (now: Date) => {
  const monday = new Date(now);
  const dayOfWeek = now.getDay();
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const isoDate = (date: Date) => date.toISOString().split("T")[0];

const KV_LAST_WOW_KEY = "wow:last-character";
const KV_LAST_COMMITS_KEY = "github:last-commits";
const KV_LAST_STATS_KEY = "github:last-stats";
const KV_LAST_STEAM_KEY = "steam:last-good";
const STEAM_SPACEWAR_APP_ID = 480;
const HYDRA_ICON_URL = "https://raw.githubusercontent.com/hydralauncher/hydra/refs/heads/main/resources/icon.png";

interface SteamApiGame {
  appid: number;
  name?: string;
  playtime_forever?: number;
  rtime_last_played?: number;
}

// Newer games keep their header image under a hashed path that only the Store API
// reports; the fixed `/steam/apps/{id}/header.jpg` answers 404 for them. Null means
// the Store API had nothing, and the fixed path is the best guess left.
async function fetchSteamHeaderImage(appId: number): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(`https://store.steampowered.com/api/appdetails?appids=${appId}&filters=basic`, {}, 4000);
    if (!res.ok) return null;
    const body = (await res.json()) as Record<string, { data?: { header_image?: unknown } } | undefined>;
    return textOrNull(body?.[String(appId)]?.data?.header_image);
  } catch {
    return null;
  }
}

// Hours are lifetime totals; `lastPlayedAt` comes from the owned library, the only
// Steam endpoint that reports a last launch time.
const toSteamGame = (game: SteamApiGame, lastPlayedSec: number | undefined, headerUrl: string | null = null) => {
  const name = String(game.name ?? "");
  const isSpacewar = ["spacewar", "spacewars"].includes(name.toLowerCase()) || Number(game.appid) === STEAM_SPACEWAR_APP_ID;
  return {
    name,
    hoursPlayed: Math.round((Number(game.playtime_forever ?? 0) / 60) * 10) / 10,
    imageUrl: isSpacewar
      ? HYDRA_ICON_URL
      : headerUrl ?? `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`,
    appId: String(game.appid),
    lastPlayedAt: lastPlayedSec ? lastPlayedSec * 1000 : null,
  };
};

async function fetchJikanUserResource<T>(user: string, resource: "statistics" | "favorites", retries = 2): Promise<T> {
  for (let i = 0; i <= retries; i++) {
    const res = await fetchWithTimeout(`${JIKAN_BASE}/users/${user}/${resource}`, { headers: JIKAN_HEADERS });
    if (res.status === 429 || res.status === 403) {
      if (i < retries) await delay(rateLimitDelayMs(res, i));
      continue;
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as any;
      throw new Error(`jikan-edge ${resource} request failed (${body?.error?.code ?? res.status})`);
    }
    return (await res.json()) as T;
  }
  throw new Error(`jikan-edge ${resource} request failed by rate limit`);
}

async function fetchJikanDetails(type: "anime" | "manga", id: number, retries = 2): Promise<any> {
  for (let i = 0; i <= retries; i++) {
    const res = await fetchWithTimeout(`${JIKAN_BASE}/${type}/${id}`, { headers: JIKAN_HEADERS });
    if (res.status === 429 || res.status === 403) {
      await delay(rateLimitDelayMs(res, i));
      continue;
    }
    if (!res.ok) return null;
    const body = (await res.json()) as any;
    return body?.data ?? null;
  }
  return null;
}

const MAL_ROUTE = "portfolio/mal";
const EMPTY_MAL = {
  animeStats: { completed: 0, watching: 0, episodesWatched: 0 },
  mangaStats: { completed: 0, reading: 0, chaptersRead: 0 },
  animeFavorites: [],
  mangaFavorites: [],
};

const hasFavorites = (payload: { animeFavorites: unknown[]; mangaFavorites: unknown[] }) =>
  payload.animeFavorites.length > 0 || payload.mangaFavorites.length > 0;

const FAVORITES_EDGE_TTL_SEC = 300;
const DETAIL_KV_TTL_SEC = 7 * 24 * 3600;
const DETAIL_EDGE_TTL_SEC = 24 * 3600;

// Undefined when the edge has nothing under the key; null is a stored "there is none".
async function readEdge(cacheKey: string): Promise<any> {
  const hit = await caches.default.match(edgeKey(cacheKey));
  return hit ? hit.json() : undefined;
}

const writeEdge = (cacheKey: string, value: unknown, ttlSec: number) =>
  caches.default.put(edgeKey(cacheKey), json(value, ttlSec));

// `/mal/details` needs several KV values on every request. KV reads are metered and edge cache
// reads are not, so each value goes through the edge cache.
async function readKvThroughEdge(env: Env, key: string, ttlSec: number): Promise<any> {
  const atEdge = await readEdge(key);
  if (atEdge !== undefined) return atEdge;
  const value = parseJson(await readKv(env.PORTFOLIO_CACHE, key));
  if (value === undefined) return undefined;
  await writeEdge(key, value, ttlSec);
  return value;
}

// The ids the MAL card can ask about: the favourites of the last payload `/mal` served.
async function favoriteIds(env: Env, type: "anime" | "manga"): Promise<Set<number>> {
  const served = await readEdge(MAL_ROUTE);
  const payloads = [lastGoodMal, served];
  // What `/mal` served may be the empty answer it gives when everything failed.
  if (!served || !hasFavorites(served)) {
    const stored = await readKvThroughEdge(env, KV_MAL_KEY, FAVORITES_EDGE_TTL_SEC);
    if (stored === undefined) await writeEdge(KV_MAL_KEY, null, RETRY_AFTER_SEC);
    payloads.push(stored);
  }
  const favorites = payloads.flatMap((payload) => payload?.[type === "anime" ? "animeFavorites" : "mangaFavorites"] ?? []);
  return new Set(favorites.map((favorite: any) => Number(favorite.malId)));
}

const VISITOR_KEY = "visitor-count";
const VISITOR_COUNTER = "visitors";

const kvVisitorCount = async (env: Env) => {
  const current = Number((await env.PORTFOLIO_CACHE?.get(VISITOR_KEY, { type: "text" })) ?? "0");
  return Number.isFinite(current) ? current : 0;
};

// One statement adds the visit and reads the total, so two visits at once both count.
// The KV version read the number, added one and wrote it back, and lost one of them.
async function addVisit(db: D1Database, env: Env): Promise<number> {
  const add = () =>
    db
      .prepare("UPDATE counters SET value = value + 1 WHERE name = ? RETURNING value")
      .bind(VISITOR_COUNTER)
      .first<{ value: number }>();

  const added = await add();
  if (added) return added.value;

  // First visit on this database: carry over the total KV had, then count this one.
  await db
    .prepare("INSERT OR IGNORE INTO counters (name, value) VALUES (?, ?)")
    .bind(VISITOR_COUNTER, await kvVisitorCount(env))
    .run();
  const seeded = await add();
  if (!seeded) throw new Error("visitor counter row missing after seeding");
  return seeded.value;
}

async function readVisits(db: D1Database, env: Env): Promise<number> {
  const row = await db
    .prepare("SELECT value FROM counters WHERE name = ?")
    .bind(VISITOR_COUNTER)
    .first<{ value: number }>();
  return row ? row.value : kvVisitorCount(env);
}

const visitorCount = (env: Env) => (env.PORTFOLIO_DB ? readVisits(env.PORTFOLIO_DB, env) : kvVisitorCount(env));

async function countVisit(env: Env): Promise<number> {
  if (env.PORTFOLIO_DB) return addVisit(env.PORTFOLIO_DB, env);
  // No database bound (plain local dev): the old, non-atomic KV counter.
  if (!env.PORTFOLIO_CACHE) return 0;
  const count = (await kvVisitorCount(env)) + 1;
  await env.PORTFOLIO_CACHE.put(VISITOR_KEY, String(count));
  return count;
}

// One home connection gets a whole IPv6 /64, and its devices change address inside it.
const visitorNetwork = (address: string) => {
  if (!address.includes(":")) return address;
  const [head, tail] = address.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = Array<string>(8 - left.length - right.length).fill("0");
  return [...left, ...zeros, ...right].slice(0, 4).join(":");
};

// Only a digest of the address and the day is stored, and only in the edge cache.
async function visitMark(address: string): Promise<Request> {
  const day = isoDate(new Date());
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${day} ${visitorNetwork(address)}`));
  const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return edgeKey(`visit/${hex}`);
}

// Counts an address once a day, give or take: the edge cache may forget it sooner.
async function countVisitOnce(env: Env, address: string): Promise<number> {
  const mark = await visitMark(address);
  if (await caches.default.match(mark)) return visitorCount(env);

  // Marked before counting, so requests that arrive together are less likely to all count.
  await caches.default.put(mark, json(true, 24 * 3600));
  try {
    return await countVisit(env);
  } catch (error) {
    await caches.default.delete(mark);
    throw error;
  }
}

const textOrNull = (value: unknown) => (typeof value === "string" && value ? value : null);

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/?/, "");

  if (request.method === "POST" && path === "portfolio/visitors/increment") {
    // Browsers send Origin on every POST, the site's own included.
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });
    try {
      // Cloudflare sets this header; without it (plain local dev) every request counts.
      const address = request.headers.get("CF-Connecting-IP");
      return json({ count: await (address ? countVisitOnce(env, address) : countVisit(env)) }, 0);
    } catch {
      return new Response("Upstream error", { status: 502 });
    }
  }

  if (request.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    if (path === "portfolio/now-playing") {
      return await cached(request, path, 30, env, async () => {
        if (!lastfmCredentials(env).key) return json(EMPTY_NOW_PLAYING, 30);
        return withLastKnown(
          env,
          KV_LAST_TRACK_KEY,
          30,
          async () => {
            const body = await fetchLastfm(env, "user.getRecentTracks", { limit: "1" });
            const track = body?.recenttracks?.track?.[0];
            const trackName = textOrNull(track?.name);
            if (!trackName) throw new Error("last.fm returned no recent track");

            const artist = textOrNull(track.artist?.["#text"]) ?? textOrNull(track.artist);
            const lastfmArt =
              textOrNull(track.image?.find((img: any) => img.size === "extralarge")?.["#text"]) ??
              textOrNull(track.image?.find((img: any) => img.size === "large")?.["#text"]);
            const albumArt =
              (lastfmArt && !lastfmArt.includes(LASTFM_PLACEHOLDER_ART) ? lastfmArt : null) ??
              (await rememberedArt(env, trackName, artist)) ??
              (await fetchItunesArtwork(artist ?? "", trackName)) ??
              (await fetchDeezerArtwork(artist ?? "", trackName));

            return {
              isPlaying: track["@attr"]?.nowplaying === "true",
              timestamp: track.date?.uts ? Number(track.date.uts) * 1000 : null,
              track: trackName,
              artist,
              album: textOrNull(track.album?.["#text"]) ?? textOrNull(track.album),
              albumArt,
              trackUrl: textOrNull(track.url),
            };
          },
          (last) => ({ ...last, isPlaying: false })
        );
      });
    }

    if (path === "portfolio/top-artists") {
      return await cached(request, path, 300, env, async () => {
        if (!lastfmCredentials(env).key) return json([], 60);
        return withLastKnown(env, KV_LAST_TOP_ARTISTS_KEY, 300, async () => {
          const body = await fetchLastfm(env, "user.getTopArtists", { period: "3month", limit: "5" });
          const raw = body?.topartists?.artist ?? [];
          const artists = (Array.isArray(raw) ? raw : [raw]).map((a: any) => ({
            name: a.name,
            playcount: String(a.playcount),
            imageUrl:
              a.image?.find((img: any) => img.size === "medium")?.["#text"] ||
              a.image?.find((img: any) => img.size === "small")?.["#text"] ||
              null,
            url: a.url,
          }));
          if (!artists.length) throw new Error("last.fm returned no top artists");
          return artists;
        });
      });
    }

    if (path === "portfolio/top-tracks") {
      return await cached(request, path, 300, env, async () => {
        if (!lastfmCredentials(env).key) return json([], 60);
        return withLastKnown(env, KV_LAST_TOP_TRACKS_KEY, 300, async () => {
          const body = await fetchLastfm(env, "user.getTopTracks", { period: "3month", limit: "5" });
          const raw = body?.toptracks?.track ?? [];
          const tracks = (Array.isArray(raw) ? raw : [raw]).map((t: any) => ({
            name: t.name,
            artist: t.artist?.name ?? "",
            playcount: String(t.playcount),
            imageUrl:
              t.image?.find((img: any) => img.size === "medium")?.["#text"] ||
              t.image?.find((img: any) => img.size === "small")?.["#text"] ||
              null,
            url: t.url,
          }));
          if (!tracks.length) throw new Error("last.fm returned no top tracks");
          return tracks;
        });
      });
    }

    if (path === "portfolio/steam") {
      const key = env.STEAM_API_KEY ?? "";
      const id = env.STEAM_ID ?? "";
      if (!key || !id) return json({ username: "unknown", avatarUrl: null, currentGame: null, totalGames: 0, recentGames: [] }, 60);
      return await staleFirst(context, path, {
        ttlSec: 120,
        kvKey: KV_LAST_STEAM_KEY,
        asStale: (last) => ({ ...last, currentGame: null }),
        produce: async () => {
          const [profileRes, recentRes, ownedRes] = await Promise.all([
            fetchWithTimeout(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${key}&steamids=${id}`),
            fetchWithTimeout(`https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${key}&steamid=${id}&count=5&format=json`),
            fetchWithTimeout(`https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${key}&steamid=${id}&include_appinfo=true&include_played_free_games=true&format=json`),
          ]);
          if (!profileRes.ok || !recentRes.ok || !ownedRes.ok) {
            throw new Error(`steam request failed (${profileRes.status}/${recentRes.status}/${ownedRes.status})`);
          }
          const profileJson = (await profileRes.json()) as any;
          const recentJson = (await recentRes.json()) as any;
          const ownedJson = (await ownedRes.json()) as any;
          const player = profileJson?.response?.players?.[0];
          const owned: SteamApiGame[] = Array.isArray(ownedJson?.response?.games) ? ownedJson.response.games : [];
          const recent: SteamApiGame[] = Array.isArray(recentJson?.response?.games) ? recentJson.response.games : [];
          const lastPlayedByApp = new Map(owned.map((g) => [String(g.appid), Number(g.rtime_last_played) || 0]));

          // GetRecentlyPlayedGames only covers the last two weeks. Past that, the owned
          // library ordered by last launch still says what was played last.
          const lastPlayed = recent.length
            ? recent
            : owned
                .filter((g) => (lastPlayedByApp.get(String(g.appid)) ?? 0) > 0)
                .sort((a, b) => (lastPlayedByApp.get(String(b.appid)) ?? 0) - (lastPlayedByApp.get(String(a.appid)) ?? 0));
          const picked = lastPlayed.slice(0, 5);
          const headers = await Promise.all(picked.map((g) => fetchSteamHeaderImage(g.appid)));
          const recentGames = picked.map((g, i) => toSteamGame(g, lastPlayedByApp.get(String(g.appid)), headers[i]));
          if (!recentGames.length) throw new Error("steam returned no played games");

          return {
            username: player?.personaname ?? "unknown",
            avatarUrl: player?.avatarfull ?? null,
            currentGame: player?.gameextrainfo ?? null,
            totalGames: ownedJson?.response?.game_count ?? owned.length,
            recentGames,
          };
        },
      });
    }

    if (path === "portfolio/workout") {
      const key = env.LYFTA_API_KEY ?? "";
      // Without a key there is no workout to show. This used to answer with a made-up
      // "Push" session (bench press 100 kg), which the card displayed as real.
      if (!key) return json(EMPTY_WORKOUT, 300);
      return await staleFirst(context, path, {
        ttlSec: 300,
        kvKey: KV_LAST_WORKOUT_KEY,
        // The stored week totals belong to the week they were counted in. When even the
        // latest workout predates this Monday, nothing was trained this week.
        asStale: (last) => (last.date < isoDate(startOfWeek(new Date())) ? { ...last, weeklyStats: EMPTY_WORKOUT.weeklyStats } : last),
        produce: async () => {
          const r = await fetchWithTimeout("https://my.lyfta.app/api/v1/workouts?limit=5&page=1", {
            headers: { Authorization: `Bearer ${key}` },
          });
          if (!r.ok) throw new Error(`lyfta workouts request failed (${r.status})`);
          const body = (await r.json()) as any;
          const workouts = (Array.isArray(body) ? body : body?.workouts ?? []) as any[];
          const w = workouts[0];
          if (!w) throw new Error("no workouts");
          const rawExercises = w.exercises ?? [];
          const exercises = (Array.isArray(rawExercises) ? rawExercises : [rawExercises]).slice(0, 6).map((ex: any) => {
            const setsArr: any[] = Array.isArray(ex.sets) ? ex.sets : [];
            const sets = setsArr.length || Number(ex.sets_count ?? 3);
            const weight = setsArr.length ? Math.max(...setsArr.map((s: any) => Number(s.weight ?? 0))) : Number(ex.weight ?? 0);
            const reps = setsArr.length ? Math.max(...setsArr.map((s: any) => Number(s.reps ?? 0))) : Number(ex.reps ?? 10);
            return {
              name: ex.excercise_name ?? ex.exercise_name ?? ex.name ?? "Exercise",
              sets,
              reps,
              weight,
              exercise_image: ex.exercise_image ?? "",
            };
          });
          const calcVolume = exercises.reduce((acc: number, ex: any) => acc + ex.sets * ex.reps * ex.weight, 0);

          // Monday to Sunday of the current week
          const firstDay = startOfWeek(new Date());
          const lastDay = new Date(firstDay);
          lastDay.setDate(firstDay.getDate() + 6);
          lastDay.setHours(23, 59, 59, 999);

          const weekWorkouts = workouts.filter((wo) => {
            const woDate = new Date(wo.workout_perform_date ?? 0);
            return woDate >= firstDay && woDate <= lastDay;
          });

          const weekWorkoutCount = weekWorkouts.length;
          const weekTotalVolume = weekWorkouts.reduce((a: number, wo: any) => a + Number(wo.total_volume ?? wo.totalLiftedWeight ?? 0), 0);
          const weekAvgDuration = weekWorkoutCount > 0
            ? Math.round(weekWorkouts.reduce((a: number, wo: any) => a + Number(wo.duration ?? 0), 0) / weekWorkoutCount)
            : 0;

          return {
            date: (w.workout_perform_date ?? new Date().toISOString()).split(/[T ]/)[0],
            type: w.title ?? "Workout",
            duration: Number(w.duration ?? 60),
            totalVolume: Number(w.total_volume ?? w.totalLiftedWeight ?? calcVolume),
            exercises,
            weeklyStats: {
              workoutsThisWeek: weekWorkoutCount,
              totalVolumeThisWeek: weekTotalVolume,
              avgDuration: weekAvgDuration,
              streak: 0,
            },
          };
        },
      });
    }

    if (path === "portfolio/stats") {
      return await staleFirst(context, path, {
        ttlSec: 600,
        kvKey: KV_LAST_STATS_KEY,
        produce: async () => {
          const userName = env.GITHUB_USERNAME ?? "LucasHenriqueDiniz";
          const pat = env.GITHUB_PAT ?? "";
          const authHeaders = {
            "User-Agent": "portfolio-app/1.0",
            ...(pat ? { Authorization: `Bearer ${pat}` } : {}),
          };
          const signal = AbortSignal.timeout(GITHUB_TIMEOUT_MS);
          const [userRes, reposRes] = await Promise.all([
            fetch(`https://api.github.com/users/${userName}`, { headers: authHeaders, signal }),
            fetch(`https://api.github.com/users/${userName}/repos?per_page=100&sort=pushed`, { headers: authHeaders, signal }),
          ]);
          if (!userRes.ok || !reposRes.ok) throw new Error(`github stats request failed (${userRes.status}/${reposRes.status})`);
          const user = (await userRes.json()) as any;
          const repos = (await reposRes.json()) as any[];
          const langCounts: Record<string, number> = {};
          (Array.isArray(repos) ? repos : []).filter((r) => !r.fork && r.language).forEach((r) => {
            langCounts[r.language] = (langCounts[r.language] ?? 0) + 1;
          });
          const totalLangCount = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
          const topLanguages = Object.entries(langCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([name, count]) => ({
              name,
              percentage: Math.round((count / totalLangCount) * 100),
              color: LANG_COLORS[name] ?? "#888",
            }));
          let githubContributions = 0;
          let totalCommitsThisYear = 0;
          let currentStreak = 0;
          let longestStreak = 0;
          let contributionDays: Array<{ date: string; count: number }> = [];

          if (pat) {
            const gqlQuery = `
              query($login: String!) {
                user(login: $login) {
                  contributionsCollection {
                    totalCommitContributions
                    restrictedContributionsCount
                    contributionCalendar {
                      totalContributions
                      weeks {
                        contributionDays {
                          contributionCount
                          date
                        }
                      }
                    }
                  }
                }
              }
            `;

            const gqlRes = await fetch("https://api.github.com/graphql", {
              method: "POST",
              headers: { ...authHeaders, "Content-Type": "application/json" },
              body: JSON.stringify({ query: gqlQuery, variables: { login: userName } }),
              signal,
            });
            const gqlJson = (await gqlRes.json()) as any;
            const collection = gqlJson?.data?.user?.contributionsCollection;
            const calendar = collection?.contributionCalendar;

            // Zeros here would be shown, and remembered, as a year without commits.
            if (!calendar) throw new Error(`github returned no contribution calendar (${gqlRes.status})`);

            githubContributions = calendar.totalContributions ?? 0;
            totalCommitsThisYear =
              (collection.totalCommitContributions ?? 0) +
              (collection.restrictedContributionsCount ?? 0);

            const days: { date: string; count: number }[] = (calendar.weeks ?? [])
              .flatMap((w: any) => w.contributionDays ?? [])
              .map((d: any) => ({ date: d.date as string, count: d.contributionCount as number }));
            contributionDays = days;

            const todayStr = new Date().toISOString().split("T")[0];
            let i = days.length - 1;
            if (i >= 0 && days[i].date === todayStr && days[i].count === 0) i--;
            let run = 0;
            while (i >= 0 && days[i].count > 0) {
              run++;
              i--;
            }
            currentStreak = run;

            let best = 0;
            run = 0;
            for (const d of days) {
              if (d.count > 0) {
                run++;
                best = Math.max(best, run);
              } else {
                run = 0;
              }
            }
            longestStreak = best;
          }

          return {
            githubContributions,
            githubRepos: user.public_repos ?? 0,
            totalCommitsThisYear,
            currentStreak,
            longestStreak,
            contributionDays,
            topLanguages,
          };
        },
      });
    }

    if (path === MAL_ROUTE) {
      const user = env.MAL_USERNAME ?? "Amayacrab";

      // Cached like the other routes: it used to call jikan-edge on every request
      // (~0.9 s each) and rewrite the KV fallback copy every time.
      try {
        return await staleFirst(context, path, {
          ttlSec: 900,
          kvKey: KV_MAL_KEY,
          isWorthKeeping: hasFavorites,
          produce: async () => {
            type JikanEdgeFavorite = { malId: number; title: string; url?: string; startYear?: number | null; imageUrl?: string | null };
            const [statsJson, favsJson] = await Promise.all([
              fetchJikanUserResource<{ data?: { anime?: { completed?: number; watching?: number; episodesWatched?: number | null }; manga?: { completed?: number; reading?: number; chaptersRead?: number | null } } }>(user, "statistics"),
              fetchJikanUserResource<{ data?: { anime?: JikanEdgeFavorite[]; manga?: JikanEdgeFavorite[] } }>(user, "favorites"),
            ]);

            const anime = statsJson.data?.anime;
            const manga = statsJson.data?.manga;
            const favAnime = Array.isArray(favsJson.data?.anime) ? favsJson.data?.anime : [];
            const favManga = Array.isArray(favsJson.data?.manga) ? favsJson.data?.manga : [];

            // Return basic data only - details fetched separately via /mal/details
            const toBasic = (type: "anime" | "manga") => (a: JikanEdgeFavorite) => ({
              malId: a.malId,
              title: a.title,
              year: a.startYear ?? null,
              imageUrl: a.imageUrl ?? null,
              url: a.url ?? `https://myanimelist.net/${type}/${a.malId}`,
            });

            const payload = {
              animeStats: {
                completed: anime?.completed ?? 0,
                watching: anime?.watching ?? 0,
                episodesWatched: anime?.episodesWatched ?? 0,
              },
              mangaStats: {
                completed: manga?.completed ?? 0,
                reading: manga?.reading ?? 0,
                chaptersRead: manga?.chaptersRead ?? 0,
              },
              animeFavorites: favAnime.slice(0, 10).map(toBasic("anime")),
              mangaFavorites: favManga.slice(0, 10).map(toBasic("manga")),
            };

            if (hasFavorites(payload)) lastGoodMal = payload;
            return payload;
          },
        });
      } catch {
        // Nothing stored and no answer: kept for a minute too, so the next visit does not wait again.
        const fallback = json(lastGoodMal ?? EMPTY_MAL, RETRY_AFTER_SEC);
        await caches.default.put(edgeKey(path), fallback.clone());
        return fallback;
      }
    }

    if (path.startsWith("portfolio/mal/details")) {
      const type = url.searchParams.get("type");
      const idsParam = url.searchParams.get("ids");
      if (!type || !idsParam) return new Response("Missing type or ids", { status: 400 });
      if (type !== "anime" && type !== "manga") {
        return new Response("Invalid type: must be 'anime' or 'manga'", { status: 400 });
      }

      const requestedIds = idsParam.split(",").map(Number).filter(Boolean);
      const MAX_IDS = 20;
      if (requestedIds.length > MAX_IDS) {
        return new Response(`Too many ids: max ${MAX_IDS}`, { status: 400 });
      }
      const favorites = await favoriteIds(env, type);
      const ids = [...new Set(requestedIds)].filter((id) => favorites.has(id));
      const detailKey = (id: number) => `mal:detail:${type}:${id}`;
      const stored = await Promise.all(ids.map((id) => readKvThroughEdge(env, detailKey(id), DETAIL_EDGE_TTL_SEC)));
      const results: Record<number, any> = {};
      stored.forEach((detail, i) => {
        if (detail) results[ids[i]] = detail;
      });

      // Fetch missing details with 1s delay between requests
      const missingIds = ids.filter((_id, i) => stored[i] === undefined);
      for (let i = 0; i < missingIds.length; i++) {
        const id = missingIds[i];
        if (i > 0) await delay(1000); // 1s delay between requests

        const details = await fetchJikanDetails(type, id, 1);
        if (!details) {
          await writeEdge(detailKey(id), null, RETRY_AFTER_SEC);
          continue;
        }
        const result = {
          score: details?.score ?? null,
          synopsis: details?.synopsis ?? null,
          type: details?.type ?? null,
          episodes: type === "anime" ? (details?.episodes ?? null) : null,
          chapters: type === "manga" ? (details?.chapters ?? null) : null,
        };
        results[id] = result;
        await writeEdge(detailKey(id), result, DETAIL_EDGE_TTL_SEC);
        await env.PORTFOLIO_CACHE?.put(detailKey(id), JSON.stringify(result), { expirationTtl: DETAIL_KV_TTL_SEC }).catch(() => undefined);
      }

      // With a title missing, only for as long as it takes to be asked about again.
      return json(results, requestedIds.every((id) => results[id]) ? 300 : RETRY_AFTER_SEC);
    }

    if (path === "portfolio/wow") {
      const clientId = env.BATTLENET_CLIENT_ID ?? "";
      const clientSecret = env.BATTLENET_CLIENT_SECRET ?? "";
      // No application credentials: no character to show, and the card says so.
      if (!clientId || !clientSecret) return json({ character: null }, 300);
      const region = (env.WOW_REGION ?? "us").toLowerCase();
      const slug = (env.WOW_CHARACTER ?? "pequeno-ibuprofeno").trim().toLowerCase().replace(/\s+/g, "-");
      return await staleFirst(context, path, {
        ttlSec: 900,
        kvKey: KV_LAST_WOW_KEY,
        // Gear and picture are optional calls: a character that came without them does not
        // replace a complete one.
        isWorthKeeping: ({ character }) => character.equipment.length > 0 && character.renderUrl !== null,
        produce: async () => ({ character: await fetchWowCharacter({ clientId, clientSecret }, region, slug) }),
      });
    }

    if (path === "portfolio/commits") {
      return await staleFirst(context, path, {
        ttlSec: 600,
        kvKey: KV_LAST_COMMITS_KEY,
        produce: async () => {
          const commits = await fetchRecentCommits(env.GITHUB_USERNAME ?? "LucasHenriqueDiniz", env.GITHUB_PAT ?? "");
          // An empty answer is not worth remembering over the last real one.
          if (commits.length === 0) throw new Error("no public commits found");
          return { commits };
        },
      });
    }

    if (path === "portfolio/visitors") {
      return json({ count: await visitorCount(env) }, 0);
    }

    return new Response("Not found", { status: 404 });
  } catch {
    if (path === MAL_ROUTE) return json(EMPTY_MAL, 60);
    return new Response("Upstream error", { status: 502 });
  }
};

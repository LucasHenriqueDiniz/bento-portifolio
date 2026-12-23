import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeEdgeCache } from "../lib/edgeCacheStub";

function makeKv(seed: Record<string, string> = {}) {
  const store = new Map(Object.entries(seed));
  const puts: string[] = [];
  return {
    store,
    puts,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      puts.push(key);
      store.set(key, value);
    },
  };
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const commit = {
  sha: "new",
  html_url: "https://github.com/lucas/site/commit/new",
  commit: { message: "new", author: { date: "2026-12-22T10:00:00Z" } },
  repository: { full_name: "lucas/site", private: false },
};
const contributions = {
  data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 9, weeks: [] } } } },
};

const newTrack = { track_name: "New", artist_name: "Someone" };

// What each source answers when it works, by a piece of its address.
const ANSWERS: Array<[string, unknown]> = [
  ["api.github.com/search/commits", { items: [commit] }],
  ["api.github.com/graphql", contributions],
  ["/repos?", []],
  ["api.github.com/users/", { public_repos: 82 }],
  ["GetPlayerSummaries", { response: { players: [{ personaname: "someone", gameextrainfo: "Hades" }] } }],
  ["GetRecentlyPlayedGames", { response: { total_count: 0 } }],
  ["GetOwnedGames", { response: { game_count: 806, games: [{ appid: 620, name: "Portal 2", playtime_forever: 60, rtime_last_played: 1 }] } }],
  ["store.steampowered.com", {}],
  ["my.lyfta.app", [{ title: "New workout", workout_perform_date: "2026-12-22 10:00:00", exercises: [] }]],
  ["oauth.battle.net", { access_token: "tok", expires_in: 86400 }],
  ["/character-media", { assets: [{ key: "main-raw", value: "https://render.test/new.png" }] }],
  ["/equipment", { equipped_items: [{ name: "Hat", slot: { type: "HEAD", name: "Head" }, quality: { type: "RARE" } }] }],
  ["api.blizzard.com", { name: "New", level: 31 }],
  ["/statistics", { data: { anime: { completed: 273 } } }],
  ["/favorites", { data: { anime: [{ malId: 1, title: "Cowboy Bebop" }], manga: [] } }],
  ["/playing-now", { payload: { listens: [{ playing_now: true, track_metadata: newTrack }] } }],
  ["/artists?range=this_month", { payload: { to_ts: 32503680000, artists: [{ artist_name: "New", listen_count: 2 }] } }],
  ["/recordings?range=this_month", { payload: { to_ts: 32503680000, recordings: [{ ...newTrack, listen_count: 2 }] } }],
  ["itunes.apple.com", { results: [{ artworkUrl100: "https://art.test/100x100bb.jpg" }] }],
];

function stubSources(state: "up" | "down" | "hanging") {
  const sources = vi.fn((input: string, init: RequestInit = {}) => {
    if (state === "down") return Promise.resolve(jsonResponse({ message: "unavailable" }, 503));
    if (state === "hanging") {
      return new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      });
    }
    const answer = ANSWERS.find(([piece]) => input.includes(piece));
    if (!answer) throw new Error(`unexpected fetch ${input}`);
    return Promise.resolve(jsonResponse(answer[1]));
  });
  vi.stubGlobal("fetch", sources);
  return sources;
}

const ENV = {
  GITHUB_USERNAME: "lucas",
  GITHUB_PAT: "pat",
  STEAM_API_KEY: "test-key",
  STEAM_ID: "123",
  LYFTA_API_KEY: "test-key",
  BATTLENET_CLIENT_ID: "id",
  BATTLENET_CLIENT_SECRET: "secret",
  MAL_USERNAME: "someone",
};

const ROUTES = [
  { route: "stats", kvKey: "github:last-stats", last: { githubRepos: 80 }, fresh: { githubRepos: 82 }, writes: ["github:last-stats", "portfolio/stats"] },
  { route: "commits", kvKey: "github:last-commits", last: { commits: [{ sha: "old" }] }, fresh: { commits: [{ sha: "new" }] }, writes: ["github:last-commits", "portfolio/commits"] },
  // Steam is refreshed too often to keep a second copy in KV.
  { route: "steam", kvKey: "steam:last-good", last: { totalGames: 805, currentGame: null }, fresh: { totalGames: 806, currentGame: "Hades" }, writes: ["steam:last-good"] },
  { route: "workout", kvKey: "lyfta:last-workout", last: { date: "2999-01-01", type: "Old workout" }, fresh: { type: "New workout" }, writes: ["lyfta:last-workout", "portfolio/workout"] },
  { route: "wow", kvKey: "wow:last-character", last: { character: { name: "Old" } }, fresh: { character: { name: "New" } }, writes: ["wow:last-character", "portfolio/wow"] },
  { route: "mal", kvKey: "mal", last: { animeStats: { completed: 270 }, animeFavorites: [{ malId: 1 }] }, fresh: { animeStats: { completed: 273 } }, writes: ["mal", "portfolio/mal"] },
  // Refreshed twice a minute, so it has no second copy in KV either.
  { route: "now-playing", kvKey: "listenbrainz:last-track", last: { track: "Old", isPlaying: false }, fresh: { track: "New", isPlaying: true }, writes: ["listenbrainz:last-track"] },
  { route: "top-artists", kvKey: "listenbrainz:last-top-artists", last: [{ name: "Old" }], fresh: [{ name: "New" }], writes: ["listenbrainz:last-top-artists", "portfolio/top-artists"] },
  { route: "top-tracks", kvKey: "listenbrainz:last-top-tracks", last: [{ name: "Old" }], fresh: [{ name: "New" }], writes: ["listenbrainz:last-top-tracks", "portfolio/top-tracks"] },
];

// The mal and wow routes keep state in the module, so each test loads it afresh.
let onRequest: (typeof import("./[[path]]"))["onRequest"];

async function visit(route: string, kv: ReturnType<typeof makeKv>) {
  const background: Array<Promise<unknown>> = [];
  const res = await onRequest({
    request: new Request(`https://x.test/api/portfolio/${route}`),
    env: { ...ENV, PORTFOLIO_CACHE: kv },
    waitUntil: (work: Promise<unknown>) => background.push(work),
  } as unknown as Parameters<typeof onRequest>[0]);
  return { res, refreshed: () => Promise.all(background) };
}

beforeEach(async () => {
  vi.resetModules();
  ({ onRequest } = await import("./[[path]]"));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  (globalThis as unknown as { caches: unknown }).caches = { default: makeEdgeCache() };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "caches");
});

describe.each(ROUTES)("portfolio/$route with a copy of its last answer", ({ route, kvKey, last, fresh, writes }) => {
  it("answers with the copy while the source hangs, and does not ask it again on the next visit", async () => {
    const sources = stubSources("hanging");
    const kv = makeKv({ [kvKey]: JSON.stringify(last) });

    const first = await visit(route, kv);
    await vi.waitFor(() => expect(sources).toHaveBeenCalled());
    const calls = sources.mock.calls.length;
    const second = await visit(route, kv);

    expect(first.res.status).toBe(200);
    expect(await first.res.json()).toEqual(last);
    expect(await second.res.json()).toEqual(last);
    // The page asks again when it sees the mark, so the browser must not answer from its own cache.
    for (const { res } of [first, second]) {
      expect(res.headers.get("x-portfolio-stale")).toBe("1");
      expect(res.headers.get("cache-control")).toMatch(/\bmax-age=0\b/);
    }
    expect(sources).toHaveBeenCalledTimes(calls);
  });

  it("answers the next visit with what the refresh brought, written to KV once", async () => {
    const sources = stubSources("up");
    const kv = makeKv({ [kvKey]: JSON.stringify(last) });

    const first = await visit(route, kv);
    await first.refreshed();
    const calls = sources.mock.calls.length;
    const second = await visit(route, kv);

    expect(await first.res.json()).toEqual(last);
    expect(await second.res.json()).toMatchObject(fresh);
    expect(second.res.headers.has("x-portfolio-stale")).toBe(false);
    expect(sources).toHaveBeenCalledTimes(calls);
    expect(kv.puts).toEqual(writes);
  });

  it("keeps the copy for a minute after a failed refresh, without writing to KV, and then tries again", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const sources = stubSources("down");
    const kv = makeKv({ [kvKey]: JSON.stringify(last) });

    await (await visit(route, kv)).refreshed();
    const calls = sources.mock.calls.length;
    vi.setSystemTime(Date.now() + 59_000);
    const withinTheMinute = await visit(route, kv);
    await withinTheMinute.refreshed();

    expect(calls).toBeGreaterThan(0);
    expect(await withinTheMinute.res.json()).toEqual(last);
    expect(sources).toHaveBeenCalledTimes(calls);
    expect(kv.puts).toEqual([]);

    vi.setSystemTime(Date.now() + 2_000);
    await (await visit(route, kv)).refreshed();
    expect(sources.mock.calls.length).toBeGreaterThan(calls);
  });
});

describe.each(ROUTES)("portfolio/$route with a copy that is not JSON", ({ route, kvKey, fresh }) => {
  it("answers from the source and replaces the copy", async () => {
    stubSources("up");
    const kv = makeKv({ [kvKey]: '{"cut' });

    const { res } = await visit(route, kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject(fresh);
    expect(JSON.parse(kv.store.get(kvKey)!)).toMatchObject(fresh);
  });
});

it("keeps the complete WoW character when the next one comes without gear", async () => {
  const sources = stubSources("up");
  const answer = sources.getMockImplementation()!;
  sources.mockImplementation((input, init) =>
    input.includes("/equipment") ? Promise.resolve(jsonResponse({}, 503)) : answer(input, init)
  );
  const complete = JSON.stringify({ character: { name: "Old" } });
  const kv = makeKv({ "wow:last-character": complete });

  await (await visit("wow", kv)).refreshed();

  expect(kv.store.get("wow:last-character")).toBe(complete);
});

describe.each(ROUTES)("portfolio/$route when KV cannot be read", ({ route, fresh }) => {
  it("answers from the source", async () => {
    stubSources("up");
    const kv = makeKv();
    kv.get = async () => {
      throw new Error("KV unavailable");
    };

    const { res } = await visit(route, kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject(fresh);
  });
});

describe("a source that is down with no copy to show", () => {
  it.each(["stats", "commits"])("stops waiting for GitHub on portfolio/%s, but not before 20 seconds", async (route) => {
    vi.useFakeTimers();
    // The real one runs on a clock that fake timers do not move.
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), ms);
      return controller.signal;
    });
    stubSources("hanging");
    let status: number | undefined;

    void visit(route, makeKv()).then(({ res }) => (status = res.status));
    await vi.advanceTimersByTimeAsync(20_000);
    expect(status).toBeUndefined();
    await vi.advanceTimersByTimeAsync(10_000);

    expect(status).toBe(502);
  });

  it("does not ask jikan-edge again on the next visit to portfolio/mal", async () => {
    const sources = stubSources("down");
    const kv = makeKv();

    const first = await visit("mal", kv);
    const calls = sources.mock.calls.length;
    const second = await visit("mal", kv);

    expect(first.res.status).toBe(200);
    expect(await second.res.json()).toEqual(await first.res.json());
    expect(sources).toHaveBeenCalledTimes(calls);
    expect(kv.puts).toEqual([]);
  });
});

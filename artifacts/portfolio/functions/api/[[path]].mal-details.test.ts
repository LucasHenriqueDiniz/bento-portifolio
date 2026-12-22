import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeEdgeCache } from "../lib/edgeCacheStub";
import { onRequest } from "./[[path]]";

function makeContext(url: string, env: Record<string, unknown> = {}) {
  return {
    request: new Request(url, { method: "GET" }),
    env,
  } as any;
}

describe("portfolio/mal/details validation", () => {
  it("returns 400 when type or ids is missing", async () => {
    const res = await onRequest(makeContext("https://x.test/api/portfolio/mal/details?type=anime"));
    expect(res.status).toBe(400);
  });

  it("returns 400 for an invalid type", async () => {
    const res = await onRequest(
      makeContext("https://x.test/api/portfolio/mal/details?type=movie&ids=1,2")
    );
    expect(res.status).toBe(400);
  });

  it("returns 400 when more than 20 ids are requested", async () => {
    const ids = Array.from({ length: 21 }, (_, i) => i + 1).join(",");
    const res = await onRequest(
      makeContext(`https://x.test/api/portfolio/mal/details?type=anime&ids=${ids}`)
    );
    expect(res.status).toBe(400);
  });
});

const storedFavorites = {
  mal: JSON.stringify({ animeFavorites: [{ malId: 1 }], mangaFavorites: [{ malId: 2 }] }),
};

function makeKv(seed: Record<string, string>) {
  const store = new Map(Object.entries(seed));
  return {
    store,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

function stubJikan() {
  const upstream = vi.fn(async (_url: string) => new Response(JSON.stringify({ data: { score: 8.75, type: "TV", episodes: 26 } })));
  vi.stubGlobal("fetch", upstream);
  return upstream;
}

const details = (query: string, kv: ReturnType<typeof makeKv>) =>
  onRequest(makeContext(`https://x.test/api/portfolio/mal/details?${query}`, { PORTFOLIO_CACHE: kv }));

describe("portfolio/mal/details lookup", () => {
  beforeEach(() => {
    (globalThis as unknown as { caches: unknown }).caches = { default: { match: async () => undefined, put: async () => {} } };
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(globalThis, "caches");
  });

  it("looks a listed favourite up once and answers from KV after that", async () => {
    const upstream = stubJikan();
    const kv = makeKv(storedFavorites);

    const first = await (await details("type=anime&ids=1,1", kv)).json();
    const second = await (await details("type=anime&ids=1", kv)).json();

    expect(first).toEqual({ 1: { score: 8.75, synopsis: null, type: "TV", episodes: 26, chapters: null } });
    expect(second).toEqual(first);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it("leaves out ids that are not favourites of that type, without fetching or storing them", async () => {
    const upstream = stubJikan();
    const kv = makeKv(storedFavorites);

    const res = await details("type=anime&ids=2,999,-1,1.5", kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({});
    expect(upstream).not.toHaveBeenCalled();
    expect([...kv.store.keys()]).toEqual(["mal"]);
  });

  it("still answers when the KV write fails", async () => {
    stubJikan();
    const kv = makeKv(storedFavorites);
    kv.put = async () => {
      throw new Error("KV put() limit exceeded for the day.");
    };

    const res = await details("type=anime&ids=1", kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toHaveProperty("1.score", 8.75);
  });
});

describe("portfolio/mal/details KV reads", () => {
  const IDS = Array.from({ length: 10 }, (_, i) => i + 1);
  const detail = { score: 8.75, synopsis: null, type: "TV", episodes: 26, chapters: null };
  const favorites = { mal: JSON.stringify({ animeFavorites: IDS.map((malId) => ({ malId })), mangaFavorites: [] }) };

  function countReads(kv: ReturnType<typeof makeKv>) {
    const get = vi.fn(kv.get);
    kv.get = get;
    return get;
  }

  beforeEach(() => {
    (globalThis as unknown as { caches: unknown }).caches = { default: makeEdgeCache() };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(globalThis, "caches");
  });

  it("reads the favourites and each title once, whatever the combination of ids", async () => {
    const upstream = stubJikan();
    const kv = makeKv({ ...favorites, ...Object.fromEntries(IDS.map((id) => [`mal:detail:anime:${id}`, JSON.stringify(detail)])) });
    const reads = countReads(kv);

    for (let i = 0; i < 20; i++) {
      const all = await (await details(`type=anime&ids=${IDS.join(",")}`, kv)).json();
      expect(all).toEqual(Object.fromEntries(IDS.map((id) => [id, detail])));
    }
    expect(reads.mock.calls.length).toBeLessThanOrEqual(11);

    for (const id of IDS) await details(`type=anime&ids=${id},${(id % 10) + 1}`, kv);
    expect(reads.mock.calls.length).toBeLessThanOrEqual(11);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("leaves a title jikan-edge could not give alone for a minute", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const upstream = vi.fn(async () => new Response("{}", { status: 503 }));
    vi.stubGlobal("fetch", upstream);
    const kv = makeKv(storedFavorites);
    const reads = countReads(kv);

    for (let i = 0; i < 20; i++) expect(await (await details("type=anime&ids=1", kv)).json()).toEqual({});
    expect(reads).toHaveBeenCalledTimes(2);
    expect(upstream).toHaveBeenCalledTimes(1);

    stubJikan();
    vi.setSystemTime(Date.now() + 61_000);
    expect(await (await details("type=anime&ids=1", kv)).json()).toEqual({ 1: detail });
  });

  it("lets the browser keep an answer with a title missing for a minute only", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
    const missing = await details("type=anime&ids=1", makeKv(storedFavorites));
    expect(missing.headers.get("cache-control")).toBe("public, max-age=60");

    const unknown = await details("type=anime&ids=99", makeKv(storedFavorites));
    expect(unknown.headers.get("cache-control")).toBe("public, max-age=60");
  });

  it("finds the titles in the stored list when portfolio/mal had to answer empty", async () => {
    stubJikan();
    const empty = { animeFavorites: [], mangaFavorites: [] };
    await caches.default.put(
      new Request("https://cache.local/portfolio/mal"),
      new Response(JSON.stringify(empty), { headers: { "cache-control": "public, max-age=60" } })
    );

    expect(await (await details("type=anime&ids=1", makeKv(storedFavorites))).json()).toEqual({ 1: detail });
  });

  it("reads KV once when there is no list of favourites", async () => {
    const kv = makeKv({});
    const reads = countReads(kv);

    for (let i = 0; i < 20; i++) expect(await (await details("type=anime&ids=1", kv)).json()).toEqual({});

    expect(reads).toHaveBeenCalledTimes(1);
  });

  it("still finds the titles when KV cannot be read, from the list portfolio/mal served", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/statistics")) return new Response(JSON.stringify({ data: {} }));
        if (url.endsWith("/favorites")) return new Response(JSON.stringify({ data: { anime: [{ malId: 1, title: "Cowboy Bebop" }] } }));
        return new Response(JSON.stringify({ data: { score: 8.75, type: "TV", episodes: 26 } }));
      })
    );
    const kv = makeKv({});
    kv.get = async () => {
      throw new Error("KV unavailable");
    };
    // Served by another isolate, which shares the edge cache and not the memory of this one.
    vi.resetModules();
    const other = await import("./[[path]]");
    await other.onRequest(makeContext("https://x.test/api/portfolio/mal", { PORTFOLIO_CACHE: kv }));

    const res = await details("type=anime&ids=1", kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ 1: detail });
  });
});

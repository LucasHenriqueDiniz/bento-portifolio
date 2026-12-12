import { afterEach, describe, expect, it, vi } from "vitest";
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
  afterEach(() => {
    vi.unstubAllGlobals();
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

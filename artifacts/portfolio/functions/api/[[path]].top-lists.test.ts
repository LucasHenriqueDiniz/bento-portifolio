import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./[[path]]";

function makeKv(seed: Record<string, string> = {}) {
  const store = new Map(Object.entries(seed));
  return {
    store,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

const stubLastfm = (body: unknown, status = 200) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

const request = (route: string, kv: ReturnType<typeof makeKv>) =>
  onRequest({
    request: new Request(`https://x.test/api/portfolio/${route}`),
    env: { LASTFM_API_KEY: "test-key", LASTFM_USERNAME: "someone", PORTFOLIO_CACHE: kv },
  } as unknown as Parameters<typeof onRequest>[0]);

// What Last.fm answers for a key it does not accept.
const INVALID_KEY = { message: "Invalid API key - You must be granted a valid key by last.fm", error: 10 };

const evanescence = { name: "Evanescence", playcount: 42, image: [], url: "https://www.last.fm/music/Evanescence" };

beforeEach(() => {
  (globalThis as unknown as { caches: unknown }).caches = { default: { match: async () => undefined, put: async () => {} } };
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "caches");
});

describe.each([
  { route: "top-artists", key: "lastfm:last-top-artists", answer: { topartists: { artist: [evanescence] } }, empty: { topartists: { artist: [] } } },
  { route: "top-tracks", key: "lastfm:last-top-tracks", answer: { toptracks: { track: [evanescence] } }, empty: { toptracks: { track: [] } } },
])("portfolio/$route", ({ route, key, answer, empty }) => {
  it("remembers the list Last.fm answered with", async () => {
    stubLastfm(answer);
    const kv = makeKv();

    const list = (await (await request(route, kv)).json()) as Array<{ name: string; playcount: string }>;

    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: "Evanescence", playcount: "42" });
    expect(JSON.parse(kv.store.get(key) ?? "null")).toEqual(list);
  });

  it.each([
    ["refuses the request", INVALID_KEY, 403],
    ["reports an error in a 200 answer", INVALID_KEY, 200],
    ["comes back empty", empty, 200],
  ])("shows the last list when Last.fm %s", async (_case, body, status) => {
    stubLastfm(body, status);
    const kv = makeKv({ [key]: JSON.stringify([{ name: "Remembered" }]) });

    expect(await (await request(route, kv)).json()).toEqual([{ name: "Remembered" }]);
    expect(kv.store.get(key)).toBe(JSON.stringify([{ name: "Remembered" }]));
  });

  it("logs the error code Last.fm gave, and not the key, when it falls back", async () => {
    stubLastfm(INVALID_KEY, 403);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    await request(route, makeKv({ [key]: JSON.stringify([{ name: "Remembered" }]) }));

    expect(warn).toHaveBeenCalledOnce();
    const line = String(warn.mock.calls[0][0]);
    expect(line).toContain(key);
    expect(line).toContain("HTTP 403, error 10: Invalid API key");
    expect(line).not.toContain("test-key");
  });

  it("sends the key without the spaces a pasted secret can carry, and names itself", async () => {
    stubLastfm(answer);
    const kv = makeKv();

    await onRequest({
      request: new Request(`https://x.test/api/portfolio/${route}`),
      env: { LASTFM_API_KEY: " test-key\n", LASTFM_USERNAME: "someone ", PORTFOLIO_CACHE: kv },
    } as unknown as Parameters<typeof onRequest>[0]);

    const [url, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    const params = new URL(url).searchParams;
    expect(params.get("api_key")).toBe("test-key");
    expect(params.get("user")).toBe("someone");
    expect(new Headers(init.headers).get("User-Agent")).toMatch(/lucashdo/);
  });

  it("is an upstream error, kept out of the cache, when there is no last list", async () => {
    stubLastfm(INVALID_KEY, 403);
    const kv = makeKv();

    expect((await request(route, kv)).status).toBe(502);
    expect(kv.store.size).toBe(0);
  });
});

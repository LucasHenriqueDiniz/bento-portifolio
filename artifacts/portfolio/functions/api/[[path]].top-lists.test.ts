import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./[[path]]";

function makeKv(seed: Record<string, string> = {}) {
  const store = new Map(Object.entries(seed));
  return {
    store,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string, _options?: { expirationTtl?: number }) => {
      store.set(key, value);
    },
  };
}

const stubListenBrainz = (body: unknown, status = 200) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(status === 204 ? null : JSON.stringify(body), { status })));

// The answer to a visit, once what it left running behind it is over.
async function request(route: string, kv = makeKv(), user = "someone") {
  const background: Array<Promise<unknown>> = [];
  const res = await onRequest({
    request: new Request(`https://x.test/api/portfolio/${route}`),
    env: { LISTENBRAINZ_USERNAME: user, PORTFOLIO_CACHE: kv },
    waitUntil: (work: Promise<unknown>) => background.push(work),
  } as unknown as Parameters<typeof onRequest>[0]);
  await Promise.all(background);
  return res;
}

const NOW = "2026-12-22T12:00:00Z";
const seconds = (date: string) => Date.parse(date) / 1000;
const NO_ACCOUNT = { code: 404, error: "Cannot find user: someone" };

const month = (what: string, list: unknown[], end = "2027-01-01T00:00:00Z") => ({
  payload: { range: "this_month", to_ts: seconds(end), last_updated: seconds(NOW), [what]: list },
});

const artists = [
  { artist_mbid: "f4a31f0a-51dd-4fa7-986d-3095c40c5ed9", artist_name: "Evanescence", listen_count: 42 },
  { artist_mbid: null, artist_name: "Amy & Lee", listen_count: 7 },
];
const recordings = [
  {
    recording_mbid: "30d08f4c-d825-4ae1-b79c-44242cddd7c0",
    track_name: "Tourniquet",
    artist_name: "Evanescence",
    caa_id: 32916450708,
    caa_release_mbid: "f1418001-7f1e-46af-bfdb-95faeded8841",
    listen_count: 12,
  },
  { recording_mbid: null, track_name: "Going Under", artist_name: "Amy & Lee", caa_id: null, caa_release_mbid: null, listen_count: 3 },
];

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW), toFake: ["Date"] });
  (globalThis as unknown as { caches: unknown }).caches = { default: { match: async () => undefined, put: async () => {} } };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "caches");
});

it("lists the artists of the month, each with a page to open", async () => {
  stubListenBrainz(month("artists", artists));

  expect(await (await request("top-artists")).json()).toEqual([
    { name: "Evanescence", playcount: "42", url: "https://listenbrainz.org/artist/f4a31f0a-51dd-4fa7-986d-3095c40c5ed9/" },
    { name: "Amy & Lee", playcount: "7", url: "https://listenbrainz.org/search/?search_term=Amy+%26+Lee&search_type=artist" },
  ]);
});

it("lists the tracks of the month, with a cover where there is one", async () => {
  stubListenBrainz(month("recordings", recordings));

  expect(await (await request("top-tracks")).json()).toEqual([
    {
      name: "Tourniquet",
      artist: "Evanescence",
      playcount: "12",
      imageUrl: "https://coverartarchive.org/release/f1418001-7f1e-46af-bfdb-95faeded8841/32916450708-250.jpg",
      url: "https://listenbrainz.org/track/30d08f4c-d825-4ae1-b79c-44242cddd7c0/",
    },
    {
      name: "Going Under",
      artist: "Amy & Lee",
      playcount: "3",
      imageUrl: null,
      url: "https://listenbrainz.org/search/?search_term=Amy+%26+Lee+Going+Under&search_type=track",
    },
  ]);
});

describe.each([
  { route: "top-artists", what: "artists", list: artists, key: "listenbrainz:last-top-artists" },
  { route: "top-tracks", what: "recordings", list: recordings, key: "listenbrainz:last-top-tracks" },
])("portfolio/$route", ({ route, what, list, key }) => {
  it("asks for the five of this month, by the name of the account, and names itself", async () => {
    stubListenBrainz(month(what, list));

    await request(route, makeKv(), " some one\n");

    const [url, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`https://api.listenbrainz.org/1/stats/user/some%20one/${what}?range=this_month&count=5`);
    expect(new Headers(init.headers).get("User-Agent")).toMatch(/lucashdo/);
  });

  it.each([
    ["has no statistics", null, 204],
    ["does not exist", NO_ACCOUNT, 404],
    ["played nothing", month(what, []), 200],
    ["was last counted in a month that is over", month(what, list, "2026-12-01T00:00:00Z"), 200],
  ])("is an empty list, in the place of the last one, when the account %s", async (_case, body, status) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    stubListenBrainz(body, status);
    const kv = makeKv({ [key]: JSON.stringify([{ name: "Last month's" }]) });

    await request(route, kv);
    const res = await request(route, kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
    expect(kv.store.get(key)).toBe("[]");
  });

  it("still shows the month that ended yesterday, until the new one is counted", async () => {
    vi.setSystemTime(new Date("2027-01-02T09:00:00Z"));
    stubListenBrainz(month(what, list));

    expect(await (await request(route)).json()).toHaveLength(2);
  });

  it("keeps the last list for three days after ListenBrainz last gave it, changed or not", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const kv = makeKv();
    const put = vi.spyOn(kv, "put");
    const visitAnHourLater = () => {
      kv.store.delete(`portfolio/${route}`);
      return request(route, kv);
    };
    stubListenBrainz(month(what, list));
    const counted = await (await request(route, kv)).json();
    await visitAnHourLater();
    stubListenBrainz({ code: 503, error: "Service unavailable" }, 503);

    expect(await (await visitAnHourLater()).json()).toEqual(counted);
    expect(put.mock.calls.filter(([name]) => name === key).map(([, , options]) => options)).toEqual([
      { expirationTtl: 3 * 24 * 3600 },
      { expirationTtl: 3 * 24 * 3600 },
    ]);
  });

  it("is an upstream error, logged and kept out of the cache, when there is no last list", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    stubListenBrainz({ code: 503, error: "Service unavailable" }, 503);
    const kv = makeKv();

    expect((await request(route, kv)).status).toBe(502);
    expect(kv.store.size).toBe(0);
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0][0])).toContain("answered 503");
  });
});

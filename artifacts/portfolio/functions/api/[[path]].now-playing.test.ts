import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./[[path]]";

const LISTENED_AT = 1797881400;

// Shape of a real answer for a track played on YouTube: the channel is the artist, the video title is
// the track, and MusicBrainz does not know it, so it has no cover.
const youtubeListen = {
  listened_at: LISTENED_AT,
  track_metadata: {
    track_name: "Evanescence - Tourniquet (Remastered 2023) - Official Visualizer",
    artist_name: "Amy Lee",
    additional_info: { submission_client: "BrainzLink" },
  },
};

const knownListen = {
  listened_at: LISTENED_AT,
  track_metadata: {
    track_name: "Some Resolve",
    artist_name: "Röyksopp",
    release_name: "Profound Mysteries II",
    mbid_mapping: {
      caa_id: 32916450708,
      caa_release_mbid: "f1418001-7f1e-46af-bfdb-95faeded8841",
      recording_mbid: "30d08f4c-d825-4ae1-b79c-44242cddd7c0",
    },
  },
};

// A track that is playing comes without a date and without what MusicBrainz knows about it.
const playingListen = { playing_now: true, track_metadata: { track_name: "Going Under", artist_name: "Evanescence" } };

const LAST_TRACK_KEY = "listenbrainz:last-track";

interface NowPlayingBody {
  isPlaying: boolean;
  timestamp: number | null;
  track: string | null;
  artist: string | null;
  album: string | null;
  albumArt: string | null;
}

const ARTWORK = "https://is1-ssl.mzstatic.com/image/thumb/Music/100x100bb.jpg";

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

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const DEEZER_COVER = "https://cdn-images.dzcdn.net/images/cover/56c02d37/1000x1000-000000-80-0-0.jpg";

// What iTunes answers from Cloudflare's shared egress addresses when they are throttled.
const itunesRateLimited = () => new Response("Rate limit has been exceeded for: itunes-apple-com|general", { status: 429 });

const listens = (...list: unknown[]) => jsonResponse({ payload: { count: list.length, listens: list } });
const noAccount = () => jsonResponse({ code: 404, error: "Cannot find user: someone" }, 404);

function stubUpstream({
  playing = () => listens(),
  latest = () => listens(youtubeListen),
  itunes = () => jsonResponse({ results: [] }),
  deezer = () => jsonResponse({ data: [], total: 0 }),
}: {
  playing?: () => Response;
  latest?: () => Response;
  itunes?: () => Response;
  deezer?: () => Response;
} = {}) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      calls.push(url);
      if (url === "https://api.listenbrainz.org/1/user/someone/playing-now") return playing();
      if (url === "https://api.listenbrainz.org/1/user/someone/listens?count=1") return latest();
      if (url.startsWith("https://itunes.apple.com")) return itunes();
      if (url.startsWith("https://api.deezer.com")) return deezer();
      throw new Error(`unexpected fetch ${url}`);
    })
  );
  return calls;
}

// The answer to a visit, once what it left running behind it is over.
async function request(kv: ReturnType<typeof makeKv>) {
  const background: Array<Promise<unknown>> = [];
  const res = await onRequest({
    request: new Request("https://x.test/api/portfolio/now-playing"),
    env: { LISTENBRAINZ_USERNAME: "someone", PORTFOLIO_CACHE: kv },
    waitUntil: (work: Promise<unknown>) => background.push(work),
  } as unknown as Parameters<typeof onRequest>[0]);
  await Promise.all(background);
  return res;
}

const remembered = (kv: ReturnType<typeof makeKv>) => JSON.parse(kv.store.get(LAST_TRACK_KEY)!) as NowPlayingBody;

beforeEach(() => {
  (globalThis as unknown as { caches: unknown }).caches = { default: { match: async () => undefined, put: async () => {} } };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "caches");
});

describe("portfolio/now-playing", () => {
  it("shows the last track played, with its cover and its page", async () => {
    const calls = stubUpstream({ latest: () => listens(knownListen) });

    const body = await (await request(makeKv())).json();

    expect(body).toEqual({
      isPlaying: false,
      timestamp: LISTENED_AT * 1000,
      track: "Some Resolve",
      artist: "Röyksopp",
      album: "Profound Mysteries II",
      albumArt: "https://coverartarchive.org/release/f1418001-7f1e-46af-bfdb-95faeded8841/32916450708-500.jpg",
      trackUrl: "https://listenbrainz.org/track/30d08f4c-d825-4ae1-b79c-44242cddd7c0/",
    });
    expect(calls).toHaveLength(2);
  });

  it("shows the track that is playing over the last one played", async () => {
    const calls = stubUpstream({
      playing: () => listens(playingListen),
      itunes: () => jsonResponse({ results: [{ artworkUrl100: ARTWORK }] }),
    });

    const body = (await (await request(makeKv())).json()) as NowPlayingBody;

    expect(body).toMatchObject({ isPlaying: true, track: "Going Under", artist: "Evanescence" });
    expect(body.albumArt).toContain("600x600");
    expect(calls.some((url) => url.includes("/listens"))).toBe(false);
  });

  it("dates a track that is playing from when it was first seen, and writes it only once", async () => {
    vi.useFakeTimers({ now: LISTENED_AT * 1000, toFake: ["Date"] });
    const kv = makeKv();
    const put = vi.spyOn(kv, "put");
    stubUpstream({ playing: () => listens(playingListen) });

    await request(kv);
    vi.setSystemTime((LISTENED_AT + 60) * 1000);
    await request(kv);
    expect(put).toHaveBeenCalledOnce();
    expect(remembered(kv)).toMatchObject({ track: "Going Under", isPlaying: true, timestamp: LISTENED_AT * 1000 });

    // Nobody visited in between, so nothing says that it stopped. It is playing once more.
    vi.setSystemTime((LISTENED_AT + 5 * 3600) * 1000);
    await request(kv);
    expect(remembered(kv).timestamp).toBe((LISTENED_AT + 5 * 3600) * 1000);
  });

  it.each([
    ["the video on YouTube Music", "https://music.youtube.com/watch?v=a-b_c", "https://music.youtube.com/watch?v=a-b_c"],
    ["the video alone, without the playlist", "https://www.youtube.com/watch?list=PL123&v=abc&index=4", "https://www.youtube.com/watch?v=abc"],
    ["nothing, for a playlist", "https://music.youtube.com/playlist?list=PL123", null],
    ["nothing, for a private music server", "http://192.168.0.10:4533/track/abc", null],
    ["nothing, for something that is not a page", "javascript:alert(1)//https://music.youtube.com/", null],
  ])("links the track to %s", async (_case, origin_url, trackUrl) => {
    const track_metadata = { ...youtubeListen.track_metadata, additional_info: { origin_url } };
    stubUpstream({ latest: () => listens({ ...youtubeListen, track_metadata }) });

    expect(await (await request(makeKv())).json()).toMatchObject({ trackUrl });
  });

  it.each([
    ["does not exist", { playing: noAccount, latest: noAccount }],
    ["has no music", { latest: () => listens() }],
  ])("answers without a track, and forgets the last one, when the account %s", async (_case, upstream) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    stubUpstream(upstream);
    const kv = makeKv({ [LAST_TRACK_KEY]: JSON.stringify({ track: "Tourniquet", artist: "Evanescence" }) });

    await request(kv);
    const res = await request(kv);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ isPlaying: false, track: null });
  });

  it("waits out the rate limit, for as long as ListenBrainz says, and asks again", async () => {
    vi.useFakeTimers();
    let refused = false;
    const calls = stubUpstream({
      playing: () => {
        if (refused) return listens();
        refused = true;
        return new Response("{}", { status: 429, headers: { "X-RateLimit-Reset-In": "7" } });
      },
      latest: () => listens(knownListen),
    });

    const answer = request(makeKv());
    await vi.advanceTimersByTimeAsync(6_900);
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(200);

    expect(((await (await answer).json()) as NowPlayingBody).track).toBe("Some Resolve");
    expect(calls).toHaveLength(3);
  });

  it("finds the art of a YouTube track on iTunes by its cleaned-up title", async () => {
    const calls = stubUpstream({ itunes: () => jsonResponse({ results: [{ artworkUrl100: ARTWORK }] }) });

    const body = (await (await request(makeKv())).json()) as NowPlayingBody;

    const itunesCall = calls.find((url) => url.startsWith("https://itunes.apple.com"))!;
    expect(new URL(itunesCall).searchParams.get("term")).toBe("Amy Lee Evanescence Tourniquet");
    expect(body).toMatchObject({
      isPlaying: false,
      timestamp: LISTENED_AT * 1000,
      track: "Evanescence - Tourniquet (Remastered 2023) - Official Visualizer",
      artist: "Amy Lee",
      album: null,
      albumArt: "https://is1-ssl.mzstatic.com/image/thumb/Music/600x600bb.jpg",
    });
  });

  it("falls back to Deezer, searching the band named in the title, when iTunes is throttled", async () => {
    const calls = stubUpstream({
      itunes: itunesRateLimited,
      deezer: () => jsonResponse({ data: [{ album: { cover_xl: DEEZER_COVER } }], total: 1 }),
    });

    const body = (await (await request(makeKv())).json()) as NowPlayingBody;

    const deezerCall = calls.find((url) => url.startsWith("https://api.deezer.com"))!;
    expect(new URL(deezerCall).searchParams.get("q")).toBe("Evanescence Tourniquet");
    expect(body.albumArt).toBe(DEEZER_COVER);
  });

  it("keeps the art already found for the same track instead of searching again", async () => {
    const calls = stubUpstream({ itunes: itunesRateLimited });
    const kv = makeKv({
      [LAST_TRACK_KEY]: JSON.stringify({
        track: "Evanescence - Tourniquet (Remastered 2023) - Official Visualizer",
        artist: "Amy Lee",
        albumArt: ARTWORK,
      }),
    });

    await request(kv);

    expect(remembered(kv)).toMatchObject({ albumArt: ARTWORK, timestamp: LISTENED_AT * 1000 });
    expect(calls.some((url) => url.startsWith("https://itunes.apple.com") || url.startsWith("https://api.deezer.com"))).toBe(false);
  });

  it("does not lend the art of a different track", async () => {
    stubUpstream({ itunes: itunesRateLimited });
    const kv = makeKv({
      [LAST_TRACK_KEY]: JSON.stringify({ track: "Bring Me to Life", artist: "Evanescence", albumArt: ARTWORK }),
    });

    await request(kv);

    expect(remembered(kv)).toMatchObject({ artist: "Amy Lee", albumArt: null });
  });

  it("still answers with the track when no art exists anywhere", async () => {
    stubUpstream();

    const res = await request(makeKv());
    const body = (await res.json()) as NowPlayingBody;

    expect(res.status).toBe(200);
    expect(body.track).toBe("Evanescence - Tourniquet (Remastered 2023) - Official Visualizer");
    expect(body.albumArt).toBeNull();
  });

  it("keeps every good answer as the last known track", async () => {
    stubUpstream();
    const kv = makeKv();

    const body = await (await request(kv)).json();

    expect(remembered(kv)).toEqual(body);
  });

  it("serves the last known track, no longer playing, and logs why, when ListenBrainz fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    stubUpstream({ playing: () => jsonResponse({ code: 503 }, 503) });
    const kv = makeKv({
      [LAST_TRACK_KEY]: JSON.stringify({ isPlaying: true, track: "Tourniquet", artist: "Evanescence", albumArt: ARTWORK }),
    });

    const res = await request(kv);
    const body = (await res.json()) as NowPlayingBody;

    expect(res.status).toBe(200);
    expect(body).toMatchObject({ track: "Tourniquet", artist: "Evanescence", isPlaying: false });
    expect(String(warn.mock.calls[0][0])).toContain("answered 503");
  });

  it("answers 502 when ListenBrainz fails and no track was ever stored", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    stubUpstream({ playing: () => jsonResponse({ code: 503 }, 503) });

    const res = await request(makeKv());

    expect(res.status).toBe(502);
  });
});

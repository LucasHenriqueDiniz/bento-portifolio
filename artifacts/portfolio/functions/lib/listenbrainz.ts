/**
 * What an account listens to, from ListenBrainz. Reading is public there and takes no key.
 */

const API = "https://api.listenbrainz.org/1";
const SITE = "https://listenbrainz.org";
const TIMEOUT_MS = 8_000;
const TOP_SHOWN = 5;

// A window of the rate limit lasts ten seconds.
const LONGEST_WAIT_SEC = 10;

// ListenBrainz works out the month once a day and up to the day before, so for a day or two the last
// one still stands for "this month". Later than that, it stopped working it out.
const MONTH_LATE_BY_MS = 2 * 24 * 60 * 60 * 1000;

export interface ListenedTrack {
  isPlaying: boolean;
  /** When it was played, in milliseconds. A track that is playing has none yet. */
  timestamp: number | null;
  track: string;
  artist: string | null;
  album: string | null;
  albumArt: string | null;
  trackUrl: string | null;
}

export interface TopArtist {
  name: string;
  playcount: string;
  url: string;
}

export interface TopTrack extends TopArtist {
  artist: string;
  imageUrl: string | null;
}

/** Where the cover is in the Cover Art Archive. */
interface Cover {
  caa_id?: number | null;
  caa_release_mbid?: string | null;
}

interface Listen {
  playing_now?: boolean;
  listened_at?: number;
  track_metadata?: {
    track_name?: string;
    artist_name?: string;
    release_name?: string;
    /** What the player that sent it adds. */
    additional_info?: { origin_url?: string };
    /** What MusicBrainz knows about the track. A track that is playing comes without it. */
    mbid_mapping?: Cover & { recording_mbid?: string };
  };
}

interface Listens {
  listens?: Listen[];
}

interface MonthStats {
  /** The end of the month, in seconds. */
  to_ts: number;
  artists?: Array<{ artist_name: string; artist_mbid?: string | null; listen_count: number }>;
  recordings?: Array<Cover & { track_name: string; artist_name: string; recording_mbid?: string | null; listen_count: number }>;
}

/**
 * The payload of an answer, or null when there is nothing to tell: no statistics yet (204), or no
 * such account (404), which is how one looks before its owner signs in for the first time.
 */
async function ask<T>(path: string): Promise<T | null> {
  const request = () =>
    fetch(`${API}${path}`, {
      // ListenBrainz asks clients to identify themselves, and a Worker sends no User-Agent of its own.
      headers: { Accept: "application/json", "User-Agent": "lucashdo-portfolio/1.0 (+https://lucashdo.com)" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

  let res = await request();
  if (res.status === 429) {
    // The limit is per address, and Cloudflare's are shared: someone else may have used it up.
    const resetInSec = Number(res.headers.get("X-RateLimit-Reset-In")) || LONGEST_WAIT_SEC;
    await new Promise((resolve) => setTimeout(resolve, Math.min(resetInSec, LONGEST_WAIT_SEC) * 1000));
    res = await request();
  }

  if (res.status === 204) return null;
  if (res.status === 404) {
    console.warn(`ListenBrainz ${path}: no such account`);
    return null;
  }
  if (!res.ok) throw new Error(`ListenBrainz ${path} answered ${res.status}`);
  return ((await res.json()) as { payload?: T }).payload ?? null;
}

const coverUrl = (cover: Cover | undefined, size: 250 | 500) =>
  cover?.caa_id && cover.caa_release_mbid
    ? `https://coverartarchive.org/release/${cover.caa_release_mbid}/${cover.caa_id}-${size}.jpg`
    : null;

/** A page on ListenBrainz: its own when MusicBrainz knows the thing, or else a search for its name. */
const pageUrl = (kind: "artist" | "track", mbid: string | null | undefined, name: string) =>
  mbid ? `${SITE}/${kind}/${mbid}/` : `${SITE}/search/?${new URLSearchParams({ search_term: name, search_type: kind })}`;

/**
 * The page of the video a track was played from, with nothing but the video in its address: a player
 * sends the playlist too, which may be unlisted. It may also send the address of someone's own music
 * server, which is not for the site to publish either.
 */
const videoUrl = (origin: string | undefined) => {
  const [, site, id] = /^https:\/\/(music|www)\.youtube\.com\/watch\?(?:.*&)?v=([\w-]+)/.exec(origin ?? "") ?? [];
  return id ? `https://${site}.youtube.com/watch?v=${id}` : null;
};

/** The track playing now or the last one played, or null for an account that has none. */
export async function fetchLatestTrack(userName: string): Promise<ListenedTrack | null> {
  const user = encodeURIComponent(userName);
  const playing = await ask<Listens>(`/user/${user}/playing-now`);
  if (!playing) return null;

  const listen = playing.listens?.[0] ?? (await ask<Listens>(`/user/${user}/listens?count=1`))?.listens?.[0];
  const about = listen?.track_metadata;
  if (!listen || !about?.track_name) return null;

  const mbid = about.mbid_mapping?.recording_mbid;
  return {
    isPlaying: listen.playing_now === true,
    timestamp: listen.listened_at ? listen.listened_at * 1000 : null,
    track: about.track_name,
    artist: about.artist_name || null,
    album: about.release_name || null,
    albumArt: coverUrl(about.mbid_mapping, 500),
    trackUrl: videoUrl(about.additional_info?.origin_url) ?? (mbid ? pageUrl("track", mbid, about.track_name) : null),
  };
}

async function fetchMonth(userName: string, what: "artists" | "recordings"): Promise<MonthStats | null> {
  const month = await ask<MonthStats>(`/stats/user/${encodeURIComponent(userName)}/${what}?range=this_month&count=${TOP_SHOWN}`);
  return month && month.to_ts * 1000 + MONTH_LATE_BY_MS > Date.now() ? month : null;
}

/** The artists played most this month, or an empty list while there is nothing to count. */
export async function fetchTopArtists(userName: string): Promise<TopArtist[]> {
  const month = await fetchMonth(userName, "artists");
  return (month?.artists ?? []).map((artist) => ({
    name: artist.artist_name,
    playcount: String(artist.listen_count),
    url: pageUrl("artist", artist.artist_mbid, artist.artist_name),
  }));
}

/** The tracks played most this month, or an empty list while there is nothing to count. */
export async function fetchTopTracks(userName: string): Promise<TopTrack[]> {
  const month = await fetchMonth(userName, "recordings");
  return (month?.recordings ?? []).map((track) => ({
    name: track.track_name,
    artist: track.artist_name,
    playcount: String(track.listen_count),
    imageUrl: coverUrl(track, 250),
    url: pageUrl("track", track.recording_mbid, `${track.artist_name} ${track.track_name}`),
  }));
}

import { memo, useState, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { Headphones, ListMusic, Music, Music2, Undo2 } from "lucide-react";
import { Card } from "@/components/Card";
import { Flip } from "@/components/Flip";
import { formatTimeAgo } from "@/lib/dateFormatter";
import { prefersStill } from "@/lib/motion";
import type { NowPlaying, TopArtist, TopTrack } from "@/lib/apiClient";
import { TopLists } from "./TopLists";

interface MusicCardProps {
  /** The track playing now or the last one played; null when there is no current one. */
  nowPlaying: NowPlaying | null | undefined;
  topArtists: TopArtist[] | undefined;
  topTracks: TopTrack[] | undefined;
  /** There are top lists to show, or to wait for. */
  hasLists: boolean;
  isLoading: boolean;
}

const FRAME = "h-full border border-base bg-panel";
const ROUND = "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-field text-sub transition-colors hover:bg-brand hover:text-on-brand pointer-coarse:h-11 pointer-coarse:w-11";

const DEGREES = 180 / Math.PI;
/** Closer to the middle than this, in pixels, the mouse does not turn the record any faster. */
const NEAR_MIDDLE = 24;

/** The mouse turns the record by hand, as a DJ would, on top of what it turns by itself. */
function scratch(e: PointerEvent<HTMLElement>) {
  const disc = e.currentTarget.querySelector<HTMLElement>(".record-disc");
  if (!disc?.parentElement || e.pointerType !== "mouse" || prefersStill()) return;
  const { left, top, width, height } = disc.parentElement.getBoundingClientRect();
  const [x, y] = [e.clientX - left - width / 2, e.clientY - top - height / 2];
  const turned = (x * e.movementY - y * e.movementX) / Math.max(x * x + y * y, NEAR_MIDDLE ** 2);
  disc.style.rotate = `${parseFloat(disc.style.rotate || "0") + turned * DEGREES}deg`;
}

/** A record of the cover: it turns while the track plays, and for whoever puts the mouse on it. */
function Record({ art, playing, onFail }: { art: string | null; playing: boolean; onFail: () => void }) {
  return (
    <div className="record" data-playing={playing} aria-hidden>
      <div className="record-disc" data-art={art !== null}>
        {art ? (
          <img src={art} alt="" onError={onFail} />
        ) : (
          <span data-testid="album-art-placeholder" className="record-label">
            <Headphones size="44%" />
          </span>
        )}
        <span className="record-grooves" />
      </div>
      <span className="record-light" />
      <svg viewBox="0 0 100 100" className="record-arm">
        <path d="M-3 12 13 58" />
        <path d="M11.6 54 17 66" className="record-head" />
        <circle cx="-3" cy="12" r="6" />
      </svg>
      {[Music2, Music, Music2].map((Note, i) => (
        <Note key={i} className="record-note" style={{ ["--i" as string]: i }} />
      ))}
    </div>
  );
}

/**
 * What he is listening to, as a record on the player: the track playing now, or the last one played, and on
 * the back of the card the artists and tracks played most this month. A track without album art still
 * shows: missing art is not missing music.
 */
export const MusicCard = memo(function MusicCard({ nowPlaying, topArtists, topTracks, hasLists, isLoading }: MusicCardProps) {
  const { t, i18n } = useTranslation("home");
  const [turned, setTurned] = useState(false);
  // Remembers which URL failed, so a new track with working art shows it again.
  const [failedArt, setFailedArt] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Card className={FRAME} glowColor="var(--accent-glow)">
        <div className="flex h-full items-center justify-center">
          <Headphones size={28} aria-hidden className="animate-pulse text-brand" />
        </div>
      </Card>
    );
  }

  const track = nowPlaying?.track;
  const lists = (back?: boolean) => (
    <Card className={FRAME} glowColor="var(--accent-glow)">
      <TopLists topArtists={topArtists} topTracks={topTracks}>
        {back && (
          <button type="button" onClick={() => setTurned(false)} aria-label={t("album.back")} title={t("album.back")} className={ROUND}>
            <Undo2 size={13} aria-hidden />
          </button>
        )}
      </TopLists>
    </Card>
  );
  if (!track) return lists();

  const playing = Boolean(nowPlaying.isPlaying);
  const art = nowPlaying.albumArt && nowPlaying.albumArt !== failedArt ? nowPlaying.albumArt : null;
  const ago = formatTimeAgo(nowPlaying.timestamp, i18n.language);

  const player = (
    <Card className={FRAME} glowColor="var(--accent-glow)">
      <div className="player" onPointerMove={scratch}>
        <Record art={art} playing={playing} onFail={() => setFailedArt(art)} />
        {nowPlaying.trackUrl && (
          <a
            href={nowPlaying.trackUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={[track, nowPlaying.artist].filter(Boolean).join(" — ")}
            className="absolute inset-0 rounded-[19px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--accent)"
          />
        )}
        <div className="player-words">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold leading-tight text-brand">
              {playing ? t("album.listening") : [t("album.lastPlayed"), ago].filter(Boolean).join(" ")}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[13px] font-extrabold leading-[1.15] text-main">{track}</p>
            <p className="mt-px truncate text-[11px] leading-tight text-sub">{nowPlaying.artist}</p>
          </div>
          {hasLists && (
            <button type="button" onClick={() => setTurned(true)} aria-label={t("album.most")} title={t("album.most")} className={`relative ${ROUND}`}>
              <ListMusic size={14} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </Card>
  );
  return hasLists ? <Flip turned={turned} front={player} back={lists(true)} /> : player;
});

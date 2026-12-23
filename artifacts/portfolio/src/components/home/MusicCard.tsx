import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Headphones } from "lucide-react";
import { Card } from "@/components/Card";
import { formatTimeAgo } from "@/lib/dateFormatter";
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

/** A row of an equalizer: it dances while the track plays and rests when it is over. */
function Equalizer({ playing, bars, className }: { playing: boolean; bars: number; className: string }) {
  return (
    <span aria-hidden className={`flex items-end gap-[3px] ${className}`}>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-(--accent) ${playing ? "eq-bar h-full" : "opacity-60"}`}
          style={
            playing
              ? { ["--dur" as string]: `${0.7 + ((i * 7) % 5) * 0.12}s`, animationDelay: `${(i % 4) * 0.12}s` }
              : { height: `${24 + ((i * 37) % 60)}%` }
          }
        />
      ))}
    </span>
  );
}

/**
 * What he is listening to: the cover of the track playing now, or of the last one played, and beside it
 * the artists and tracks played most this month, or the track in large when there are no lists. A track
 * without album art still shows: missing art is not missing music.
 */
export const MusicCard = memo(function MusicCard({ nowPlaying, topArtists, topTracks, hasLists, isLoading }: MusicCardProps) {
  const { t, i18n } = useTranslation("home");
  // Remembers which URL failed, so a new track with working art shows it again.
  const [failedArt, setFailedArt] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Card className="h-full rounded-2xl bg-panel border border-base" glowColor="var(--accent-glow)">
        <div className="flex h-full items-center justify-center">
          <Headphones size={28} aria-hidden className="animate-pulse text-brand" />
        </div>
      </Card>
    );
  }

  const track = nowPlaying?.track;
  const isPlaying = Boolean(nowPlaying?.isPlaying);
  const art = nowPlaying?.albumArt && nowPlaying.albumArt !== failedArt ? nowPlaying.albumArt : null;
  const ago = formatTimeAgo(nowPlaying?.timestamp, i18n.language);
  const title = [track, nowPlaying?.artist].filter(Boolean).join(" — ");
  const status = isPlaying ? t("album.listening") : [t("album.lastPlayed"), ago].filter(Boolean).join(" ");

  const cover = art ? (
    <img
      src={art}
      alt=""
      className={`absolute inset-0 h-full w-full object-cover ${isPlaying ? "album-drift" : ""}`}
      onError={() => setFailedArt(art)}
    />
  ) : (
    <span data-testid="album-art-placeholder" className="absolute inset-0 flex items-center justify-center">
      <Headphones size={44} className="text-white/30" aria-hidden />
    </span>
  );
  const words = (
    <>
      <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/80">{status}</span>
      <span className={`mt-0.5 block font-black leading-tight ${hasLists ? "truncate text-[14px]" : "line-clamp-3 text-[17px] tracking-tight"}`}>{track}</span>
      <span className="mt-0.5 block truncate text-[11px] text-white/75">{nowPlaying?.artist}</span>
    </>
  );
  const link = nowPlaying?.trackUrl && (
    <a
      href={nowPlaying.trackUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={title}
      className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
    />
  );

  return (
    <Card className="h-full border border-base bg-panel" glowColor="var(--accent-glow)">
      <div className="flex h-full">
        {track && hasLists && (
          <div className="relative w-[42%] shrink-0 overflow-hidden bg-gradient-to-br from-(--accent)/45 via-[#33160f] to-black text-white">
            {cover}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-3">{words}</div>
            {link}
          </div>
        )}
        {track && !hasLists && (
          <div className="relative flex w-full items-center gap-4 overflow-hidden bg-[linear-gradient(115deg,#4a2015,#1b0f0c_62%)] p-3.5 text-white">
            <div className="relative aspect-square w-[min(42%,calc(100cqh-1.75rem))] shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-(--accent) to-[#7a2410]">{cover}</div>
            <div className="relative flex h-full min-w-0 flex-1 flex-col justify-center">
              {words}
              <Equalizer playing={isPlaying} bars={26} className="mt-3 h-6" />
            </div>
            {link}
          </div>
        )}
        {hasLists && (
          <div className="min-w-0 flex-1">
            <TopLists topArtists={topArtists} topTracks={topTracks} />
          </div>
        )}
      </div>
    </Card>
  );
});

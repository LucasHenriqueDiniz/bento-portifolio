import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GAME_PICTURES, type Take } from "@/constants/voxelGame";

interface FilmProps {
  take: Take;
  /** What it shows, for who does not see it. Without it, the film is only the background of something that says it. */
  alt?: string;
  /** It is what the page opens with, so its picture comes before the others. */
  isFirst?: boolean;
  /** Plays only while this is true, with no button to stop it. Without it, it plays whenever it is in sight. */
  isOn?: boolean;
  /** Its turn is the next: the film comes, and waits. */
  isNext?: boolean;
  onPlay?: () => void;
  /** With it, the film plays once each time it is on. Without it, it starts over by itself. */
  onEnd?: () => void;
}

const file = ({ folder = GAME_PICTURES }: Take, name: string, kind: string) => `${folder}/${name}.${kind}`;
const wantsLess = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/**
 * A piece of the game: a still picture, which comes with the page, and the film that goes over it. The film is only
 * asked for when it comes into sight, after the page has loaded, and never for who wants less motion or less data.
 */
export function Film({ take, alt = "", isFirst = false, isOn, isNext = false, onPlay, onEnd }: FilmProps) {
  const { t } = useTranslation("game");
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const still = useReducedMotion() ?? false;
  const [isSeen, setIsSeen] = useState(false);
  const [source, setSource] = useState<string>();
  const [isReady, setIsReady] = useState(false);
  const [isStopped, setIsStopped] = useState(false);
  const hasFilm = Boolean(take.film) && !still;
  const plays = isSeen && !isStopped && (isOn ?? true);
  const isWanted = plays || (isSeen && isNext);

  useEffect(() => {
    if (!hasFilm || !box.current || wantsLess()) return;
    const sight = new IntersectionObserver(([entry]) => setIsSeen(entry.isIntersecting), { threshold: 0.2 });
    sight.observe(box.current);
    return () => sight.disconnect();
  }, [hasFilm]);

  useEffect(() => {
    if (!isWanted || source) return;
    const asking = new AbortController();
    // Whole, for being short: Safari only plays from the address of a server that gives it in pieces, and the previews do not.
    const ask = async () => {
      const name = take.tall && window.matchMedia("(max-width: 699px)").matches ? `${take.film}-pe` : take.film!;
      const answer = await fetch(file(take, name, "mp4"), { signal: asking.signal }).catch(() => null);
      const film = answer?.ok ? await answer.blob().catch(() => null) : null;
      if (film && !asking.signal.aborted) setSource(URL.createObjectURL(film));
    };
    if (document.readyState === "complete") void ask();
    else window.addEventListener("load", ask, { once: true, signal: asking.signal });
    return () => asking.abort();
  }, [isWanted, source, take]);

  useEffect(() => () => {
    if (source) URL.revokeObjectURL(source);
  }, [source]);

  useEffect(() => {
    if (plays) void video.current?.play()?.catch(() => {}); // A browser that does not let it start keeps the picture.
    else video.current?.pause();
  }, [plays, source]);

  return (
    <div ref={box} className="film" data-ready={(isReady && !still) || undefined}>
      <picture>
        {take.tall && <source media="(max-width: 699px)" srcSet={file(take, `${take.still}-pe`, "webp")} />}
        <img src={file(take, take.still, "webp")} alt={alt} loading={isFirst ? "eager" : "lazy"} fetchPriority={isFirst ? "high" : undefined} decoding="async" />
      </picture>
      {hasFilm && source && <video ref={video} src={source} muted loop={!onEnd} playsInline aria-hidden tabIndex={-1} onPlaying={() => { setIsReady(true); onPlay?.(); }} onEnded={onEnd} />}
      {hasFilm && source && isOn === undefined && (
        <button type="button" className="film-stop" onClick={() => setIsStopped(!isStopped)} aria-label={t(isStopped ? "film.play" : "film.stop")}>
          {isStopped ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
      )}
    </div>
  );
}

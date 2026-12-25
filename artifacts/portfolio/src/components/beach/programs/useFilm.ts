import { useEffect, useRef, useState } from "react";
import { prefersStill } from "@/lib/motion";

/** The visitor's connection asks for less. Only some browsers say it. */
const savesData = () => Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

/** For the board to be in its place before the film takes the network and the processor. */
const WAIT_MS = 1300;

/**
 * A short film with no sound that plays while it is in sight, until the visitor stops it. It arrives whole before it
 * begins: Safari only plays from an address that answers in parts, which a preview deploy does not.
 *
 * For who asked their system for less movement, or for less data, it waits to be asked for.
 */
export function useFilm(url: string) {
  const film = useRef<HTMLVideoElement>(null);
  /** What the visitor chose with the button. Until then, it plays by itself. */
  const chosen = useRef<"play" | "stop" | null>(null);
  const isInSight = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const whole = useRef<{ url: string; arriving: Promise<string> } | null>(null);

  const bring = () => {
    if (whole.current?.url !== url) {
      const arriving = fetch(url).then(async (answer) => {
        if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
        return URL.createObjectURL(await answer.blob());
      });
      whole.current = { url, arriving };
      // What failed once can be asked for again.
      arriving.catch(() => {
        if (whole.current?.arriving === arriving) whole.current = null;
      });
    }
    return whole.current.arriving;
  };

  /** Plays, from `second` when it says one. */
  const play = async (second?: number) => {
    const video = film.current;
    if (!video) return;
    const src = await bring();
    if (film.current !== video || whole.current?.url !== url) return;
    if (video.src !== src) video.src = src;
    if (second !== undefined) video.currentTime = second;
    if (isInSight.current && !document.hidden) await video.play();
  };

  useEffect(() => {
    const video = film.current;
    const screen = video?.parentElement;
    if (!video || !screen || !("IntersectionObserver" in window)) return;
    const wantsIt = () => (chosen.current ? chosen.current === "play" : !prefersStill() && !savesData());
    // Without the film there is still its picture, so a failure on the way takes nothing from the page.
    const update = () => (isInSight.current && !document.hidden && wantsIt() ? void play().catch(() => {}) : video.pause());
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInSight.current = entry.isIntersecting;
        window.clearTimeout(timer);
        timer = window.setTimeout(update, entry.isIntersecting && !video.src ? WAIT_MS : 0);
      },
      { threshold: 0.4 }
    );
    // Not the video: it grows past the screen when a part is seen from near, and most of it would count as out of sight.
    observer.observe(screen);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      const old = whole.current;
      whole.current = null;
      video.pause();
      video.removeAttribute("src");
      void old?.arriving.then((src) => URL.revokeObjectURL(src), () => {});
    };
    // `play` belongs to the film of this address, as everything here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return {
    film,
    isPlaying,
    /** To put on the video. */
    events: { onPlay: () => setIsPlaying(true), onPause: () => setIsPlaying(false) },
    toggle: () => {
      chosen.current = isPlaying ? "stop" : "play";
      if (isPlaying) film.current?.pause();
      else void play().catch(() => {});
    },
    playFrom: (second: number) => {
      chosen.current = "play";
      void play(second).catch(() => {});
    },
  };
}

import { useEffect, useRef, useState } from "react";

interface Playing {
  url: string;
  /** Goes up at each touch, for the same sound to begin again. */
  time: number;
}

const VOLUME = 0.7;

/** One sound at a time, each asked for only once somebody is about to play it. */
export function useSounds() {
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const ready = useRef(new Map<string, HTMLAudioElement>());
  const now = useRef<HTMLAudioElement | null>(null);
  const touches = useRef(0);

  const bring = (url: string) => {
    let sound = ready.current.get(url);
    if (!sound) {
      sound = new Audio();
      sound.preload = "auto";
      sound.src = url;
      ready.current.set(url, sound);
    }
    return sound;
  };

  const stop = () => {
    now.current?.pause();
    now.current = null;
    setPlaying(null);
  };

  const play = (url: string) => {
    stop();
    setHasFailed(false);
    const sound = bring(url);
    now.current = sound;
    const isOver = () => {
      if (now.current === sound) stop();
    };
    sound.onended = isOver;
    sound.currentTime = 0;
    sound.volume = VOLUME;
    setPlaying({ url, time: ++touches.current });
    sound.play().catch((error: DOMException) => {
      // Another touch came before this one began.
      if (error.name === "AbortError") return;
      ready.current.delete(url);
      isOver();
      setHasFailed(true);
    });
  };

  useEffect(() => () => now.current?.pause(), []);

  return { playing, hasFailed, bring, play, stop };
}

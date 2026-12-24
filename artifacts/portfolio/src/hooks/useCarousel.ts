import { useEffect, useRef, useState } from "react";

/** How long a slide stays up, the same in every carousel on the home. */
export const CAROUSEL_SLIDE_MS = 6000;

/**
 * The slide a carousel is on, advancing by itself every `durationMs`. Pausing keeps the
 * time already spent on the slide, so resuming finishes the turn instead of restarting it.
 */
export function useCarousel(count: number, paused: boolean, durationMs = CAROUSEL_SLIDE_MS) {
  const [index, setIndex] = useState(0);
  const elapsed = useRef(0);
  const timedIndex = useRef(0);
  const current = count > 0 ? index % count : 0;

  useEffect(() => {
    if (timedIndex.current !== current) {
      timedIndex.current = current;
      elapsed.current = 0;
    }
    if (count < 2 || paused) return;
    const started = Date.now();
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), Math.max(0, durationMs - elapsed.current));
    return () => {
      clearTimeout(timer);
      elapsed.current += Date.now() - started;
    };
  }, [count, paused, current, durationMs]);

  return { index: current, setIndex };
}

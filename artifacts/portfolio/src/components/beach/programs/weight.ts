import { EXPORTED, FILM_PARTS, MEGABYTES } from "@/constants/programs";

/** How wide the ball is with `mb` in it, against the full one: it is its area that goes with the size of the file. */
export const airOf = (mb: number) => Math.sqrt(mb / MEGABYTES.before);
export const EMPTY = airOf(MEGABYTES.after);

export const partAt = (second: number) => FILM_PARTS.findLastIndex(({ from }) => second >= from - 0.02);

/** The size of the video at a second of the film: whole until the export begins, and then along with its bar. */
export function megabytesAt(second: number): number {
  const next = EXPORTED.findIndex(([at]) => at > second);
  const share = (() => {
    if (next === 0) return 0;
    if (next === -1) return 1;
    const [[a, from], [b, to]] = [EXPORTED[next - 1], EXPORTED[next]];
    return from + ((to - from) * (second - a)) / (b - a);
  })();
  return MEGABYTES.before + (MEGABYTES.after - MEGABYTES.before) * share;
}

/** The ball: how full it is, and how far on its way into the ring, from 0 to 1. */
export interface Ball {
  air: number;
  hop: number;
}
export const FULL: Ball = { air: 1, hop: 0 };
export const INSIDE: Ball = { air: EMPTY, hop: 1 };

const HOP_S = 0.62;
const FILL_S = 0.7;

/**
 * The ball a moment later, on its way to what the film shows. It never jumps: when the film goes back, it comes out of
 * the ring by the same way, and only then fills up.
 */
export function follow({ air, hop }: Ball, second: number, elapsed: number): Ball {
  const wanted = airOf(megabytesAt(second));
  const isSmall = air - EMPTY < 0.004;
  const goesIn = wanted === EMPTY && isSmall;
  const nextHop = Math.min(1, Math.max(0, hop + ((goesIn ? 1 : -1) * elapsed) / HOP_S));
  if (nextHop > 0) return { air: EMPTY, hop: nextHop };
  const step = (1 - EMPTY) * (elapsed / FILL_S);
  return { air: air + Math.min(step, Math.max(-step, wanted - air)), hop: 0 };
}

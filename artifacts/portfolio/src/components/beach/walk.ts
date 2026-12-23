/** Where a place stands on the beach: a panel takes the whole screen, and signs share it. */
export interface Place {
  id: string;
  kind: "panel" | "sign";
  sky: string;
}

export const limit = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const between = (from: number, to: number, t: number) => from + (to - from) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Which place `x` is at, with how much of the way to the next one is walked: 2.5 is halfway from 2 to 3. */
export function progressAt(at: number[], x: number): number {
  const next = at.findIndex((place) => place >= x - 1);
  if (next < 0) return at.length - 1;
  if (next === 0 || at[next] - x < 1) return next;
  return next - 1 + (x - at[next - 1]) / (at[next] - at[next - 1]);
}

/**
 * Where a walk left at `x` ends: at the next resting place in the direction it was going since
 * `from`, or back at the one before when it had barely left it. Null when it is at one already.
 */
export function restFor(rests: number[], x: number, from: number): number | null {
  if (rests.some((place) => Math.abs(place - x) < 2)) return null;
  const ahead = rests.find((place) => place > x) ?? rests[rests.length - 1];
  const behind = rests.findLast((place) => place < x) ?? rests[0];
  const share = (x - behind) / (ahead - behind || 1);
  if (x > from) return share > 0.08 ? ahead : behind;
  return share < 0.92 ? behind : ahead;
}

/** The stop the arrows go to from `x`, or `x` itself where there is none that way. */
export function pageBeyond(pages: number[], x: number, direction: 1 | -1): number {
  const beyond = direction > 0 ? pages.find((page) => page > x + 8) : pages.findLast((page) => page < x - 8);
  return beyond ?? x;
}

/** Where a drag that lets go at `x`, moving at `speed` pixels per millisecond, ends. */
export function restAfterThrow(rests: number[], x: number, speed: number): number {
  const thrown = Math.abs(speed) > 0.2;
  const target = thrown ? x + speed * 260 : x;
  const onTheWay = rests.filter((place) => (speed > 0 ? place > x - 1 : place < x + 1));
  const choices = thrown && onTheWay.length > 0 ? onTheWay : rests;
  return choices.reduce((best, place) => (Math.abs(place - target) < Math.abs(best - target) ? place : best));
}

/** Where on the screen the crab is, in widths of it, while each place is the current one. */
export function crabSpot(places: Place[], i: number, wide: boolean): number {
  if (i === 0) return wide ? 0.72 : 0.5;
  if (places[i].kind === "panel") return wide ? 0.415 : 0.5;
  const first = places.findIndex(({ kind }) => kind === "sign");
  const signs = places.length - first;
  return signs === 1 ? 0.4 : between(wide ? 0.2 : 0.3, wide ? 0.8 : 0.7, (i - first) / (signs - 1));
}

/**
 * How far each place of a sideways walk is, in pixels, and where the walk may stop. `lefts` are the
 * places' left edges along the track, and `end` is as far as the track goes.
 */
export function layOut(places: Place[], lefts: number[], screen: { archiveLeft: number; end: number; width: number; gutter: number }) {
  const { archiveLeft, end, width, gutter } = screen;
  const firstSign = places.findIndex(({ kind }) => kind === "sign");
  const panels = lefts.slice(0, firstSign < 0 ? undefined : firstSign).map((left) => Math.min(left, end));
  if (firstSign < 0) return { at: panels, rests: panels, pages: panels };

  // Several signs are on the screen at once, so the walk along them is shared out: the first is the
  // current one where they begin, and the last where the beach ends.
  const signs = lefts.slice(firstSign);
  const from = Math.min(archiveLeft, end);
  const at = [...panels, ...signs.map((_, i) => (signs.length > 1 ? between(from, end, i / (signs.length - 1)) : from))];

  // They hang in pairs, one over the other, and a walk stops with a pair whole at the left.
  const columns = [...new Set(signs.map((left) => Math.round(left - gutter)))].filter((left) => left > from + 8 && left < end - 8);
  const stops = [from, ...columns, end];
  const pages = [from];
  for (let i = 1; i < stops.length; i++) {
    const last = pages[pages.length - 1];
    const seen = stops.findLast((stop) => stop <= last + width - gutter - 200) ?? end;
    if (last >= end) break;
    pages.push(seen > last ? seen : stops.find((stop) => stop > last)!);
  }
  return { at, rests: [...panels, ...stops], pages: [...panels, ...pages] };
}

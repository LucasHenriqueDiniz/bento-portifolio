/** Something standing on the sand, as it is on the screen. */
export interface Standing {
  /** The middle of it. */
  x: number;
  /** Where it touches the sand. */
  foot: number;
  width: number;
  height: number;
}
export interface Seen {
  x: number;
  foot: number;
  /** How large it is, for what it was on the map. */
  scale: number;
  /** How much of it the haze of the distance leaves to see. */
  clear: number;
}

interface Point {
  x: number;
  y: number;
}

/** What the camera sees where the way begins, on the map, and where it ends, in front of the sign. */
export interface Way {
  /** The middle of the sign's frame, and how wide it is. */
  frame: { from: Point & { width: number }; to: Point & { width: number } };
  /** Where the sign's posts end. */
  foot: { from: number; to: number };
  /** Where the sand begins, with the sea after it. */
  shore: { from: number; to: number };
  screen: { width: number; height: number };
}

const between = (from: number, to: number, share: number) => from + (to - from) * share;
export const ramp = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));
const smooth = (share: number) => share * share * (3 - 2 * share);

/** It sets off soon after the sign is touched, and stops little by little. */
const pace = (time: number) => 0.6 * smooth(time) + 0.4 * (1 - (1 - time) ** 2.4);

/** How large what is behind the sign gets to be, by the end: so far away that nothing shows of it. */
const FAR = 0.12;
/** What is before the sign is all past the edges of the screen by this much of the way. */
const PASSED = 0.66;

/** Up to this much farther than the sign, for its width, a thing is beside it and not behind. */
const SAME_ROW = 0.35;
/** On the way out nothing needs to go faster than this. */
const MOST_PULL = 60;

/**
 * One take, from above the beach to the front of a sign, in `steps` pictures. The camera goes straight to
 * the sign, so that it grows out of one fixed point of the screen and the sand and the sea move along with
 * it. What stands before the sign passes by the camera and leaves by the edges, and what stands behind it
 * stays behind, farther and farther, until the sign covers it.
 *
 * With `back` the pictures are the same way for walking it from the end, which also stops little by little.
 */
export function approach({ frame, foot, shore, screen }: Way, steps: number, back = false) {
  const zoom = frame.to.width / frame.from.width;
  const moments = Array.from({ length: steps + 1 }, (_, i) => {
    const way = back ? 1 - pace(1 - i / steps) : pace(i / steps);
    const near = zoom ** way;
    const share = Math.abs(zoom - 1) < 0.01 ? way : (near - 1) / (zoom - 1);
    return {
      way,
      near,
      x: between(frame.from.x, frame.to.x, share),
      y: between(frame.from.y, frame.to.y, share),
      foot: between(foot.from, foot.to, share),
      shore: between(shore.from, shore.to, share),
    };
  });
  type Moment = (typeof moments)[number];

  /** How far down the beach it is: 0 at the water, and 1 where the sign stands. */
  const depthOf = (thing: Standing) => (thing.foot - shore.from) / (foot.from - shore.from);

  /** As large as the sign, and going away from it `pull` times faster than it grows. */
  const passing = (thing: Standing, { way, near, x, foot: ground }: Moment, pull: number): Seen => {
    const spread = near * pull ** way;
    return { x: x + (thing.x - frame.from.x) * spread, foot: ground + (thing.foot - foot.from) * spread, scale: near, clear: 1 };
  };
  const isOut = ({ width, height }: Standing, { x, foot, scale }: Seen) => {
    const half = (width * scale) / 2;
    return x + half < 0 || x - half > screen.width || foot - height * scale > screen.height;
  };

  const isBehind = (thing: Standing) => thing.foot < foot.from - frame.from.width * SAME_ROW;
  const last = moments.filter(({ way }) => way >= PASSED);

  return {
    moments,
    /** Each thing in each picture. Those that pass by the camera part from the sign alike, for none to run into another. */
    see(things: Standing[]): Seen[][] {
      let pull = 1;
      for (const thing of things) {
        if (isBehind(thing)) continue;
        while (pull < MOST_PULL && last.some((moment) => !isOut(thing, passing(thing, moment, pull)))) pull *= 1.1;
      }
      return things.map((thing) =>
        moments.map((moment) => {
          if (!isBehind(thing)) return passing(thing, moment, pull);
          const { way, near, x, foot, shore } = moment;
          const scale = FAR ** way;
          return { x: x + (thing.x - frame.from.x) * scale, foot: shore + depthOf(thing) * (foot - shore) * (scale / near), scale, clear: 1 - ramp(way, 0.62, 0.84) };
        })
      );
    },
  };
}

/** Where something touches the sand, on the screen. */
interface Spot {
  x: number;
  y: number;
}
export interface Seen extends Spot {
  scale: number;
  /** The camera has gone past it. */
  passed: boolean;
}

export interface Walk {
  /** Where the sign stands. */
  sign: Spot;
  /** Its picture on the map, and the same picture on the project's board. */
  picture: { from: DOMRect; to: DOMRect };
  /** How far down the screen the sand begins, from above and from in front of the sign. */
  shore: { from: number; to: number };
  /** How far apart the rows of signs are: the camera stops about that far from the sign. */
  row: number;
}

const between = (from: number, to: number, share: number) => from + (to - from) * share;
const smooth = (share: number) => share * share * (3 - 2 * share);

/** The walk starts as soon as the sign is touched, and stops little by little in front of it. */
const pace = (time: number) => (smooth(time) + 1 - (1 - time) ** 2.4) / 2;

/**
 * The camera goes from above the beach to a sign, in `steps` pictures. From above every sign is as large
 * wherever it stands. As it tilts, it counts how far each one is: the ones before the sign come closer, grow
 * and pass under it, and the ones after it shrink into the distance. Only then does it come down to the sand.
 */
export function walkUp({ sign, picture, shore, row }: Walk, steps: number) {
  const end = picture.to.width / picture.from.width;
  const middle = (box: DOMRect) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  const [start, stop] = [middle(picture.from), middle(picture.to)];

  const moments = Array.from({ length: steps + 1 }, (_, i) => {
    const way = pace(i / steps);
    const near = end ** (way ** 1.25);
    // The sign's foot, from where its picture is and how large it has become.
    const foot = {
      x: between(start.x, stop.x, way) + (sign.x - start.x) * near,
      y: between(start.y, stop.y, way) + (sign.y - start.y) * near,
    };
    const down = way ** 2.3;
    return { down, near, foot, tilt: smooth(Math.min(1, way * 1.25)), eyes: Math.max(0, foot.y - between(shore.from, shore.to, down)) };
  });

  return {
    /** How far down the camera has come in each picture. */
    down: moments.map(({ down }) => down),
    see: ({ x, y }: Spot): Seen[] =>
      moments.map(({ near, foot, tilt, eyes }) => {
        const distance = Math.max(0.12, 1 + (tilt * (sign.y - y)) / row);
        // What passes under goes down faster than it grows, not to be all there is to see for a moment.
        const before = distance < 1;
        const scale = near / (before ? distance ** 0.7 : distance);
        return {
          x: foot.x + (x - sign.x) * scale,
          y: foot.y + between((y - sign.y) * near, eyes * (before ? 1 + 1.4 * tilt : 1) * (1 / distance - 1), tilt),
          scale,
          passed: distance === 0.12,
        };
      }),
  };
}

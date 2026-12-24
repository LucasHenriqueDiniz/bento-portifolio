import { BONE, EMPTY, EYE, indexIn, stain, type Grid, type Rgb } from "./body";
import { cross, dot, sub, unit, type Vec3 } from "./math";

/** What a blow does to what it reaches: a blade opens a line, a hammer sinks a hole. In voxels. */
export interface Blow {
  kind: "blade" | "blunt";
  /** How deep it goes. */
  deep: number;
  /** Half of the length of the edge, or how wide the hole is. */
  long: number;
  /** Half of how thick the blade is. */
  thick: number;
}
export interface Torn {
  at: Vec3;
  rgb: Rgb;
  isBone: boolean;
}

const SIDES: Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

/**
 * Takes out of a part what a blow reaches, and leaves blood around the hole. The point, the way the blade goes and the
 * way it enters are in the part's own voxels, from its joint.
 */
export function carve(grid: Grid, point: Vec3, along: Vec3, into: Vec3, blow: Blow, random: () => number): Torn[] {
  const [w, h, d] = grid.size;
  const swing = unit(along);
  const flat = unit(cross(swing, into));
  const torn: Torn[] = [];
  const gone = new Set<number>();

  for (let z = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = indexIn(grid, x, y, z);
        if (grid.kind[i] === EMPTY) continue;
        const from = sub([x + 0.5 + grid.from[0], y + 0.5 + grid.from[1], z + 0.5 + grid.from[2]], point);
        const [s, n, v] = [dot(from, swing), dot(from, flat), dot(from, into)];
        const rough = random() * 0.7;
        // The edge of an axe is a little round, so it goes deeper in the middle.
        const hit =
          blow.kind === "blade"
            ? Math.abs(n) < blow.thick + rough && Math.abs(s) < blow.long && v < blow.deep * (1 - (s / blow.long) ** 2 * 0.35) && v > -6
            : Math.hypot(s, n, v * 0.75) < blow.long + rough * 1.6 && v < blow.deep;
        if (!hit) continue;
        torn.push({ at: [x + 0.5 + grid.from[0], y + 0.5 + grid.from[1], z + 0.5 + grid.from[2]], rgb: [grid.rgb[i * 3], grid.rgb[i * 3 + 1], grid.rgb[i * 3 + 2]], isBone: grid.kind[i] === BONE });
        gone.add(i);
      }
  for (const i of gone) grid.kind[i] = EMPTY;

  // The wall of the hole is wet, and it splashes a little further.
  for (const i of gone) {
    const [x, y, z] = [i % w, Math.floor(i / w) % h, Math.floor(i / (w * h))];
    for (const [dx, dy, dz] of SIDES)
      for (const reach of [1, 2]) {
        const [a, b, c] = [x + dx * reach, y + dy * reach, z + dz * reach];
        if (a < 0 || b < 0 || c < 0 || a >= w || b >= h || c >= d) continue;
        const j = indexIn(grid, a, b, c);
        if (grid.kind[j] === EMPTY || grid.kind[j] === EYE) continue;
        if (random() < (reach === 1 ? 0.5 : 0.22)) stain(grid, j, grid.kind[j] === BONE ? 0.3 : 0.75, random);
      }
  }
  return torn;
}

/** How near a joint a voxel has to be to hold on to it. */
const GRIP = 3.6;
const nearJoint = (grid: Grid, i: number, joint: Vec3) => {
  const [w, h] = grid.size;
  const [x, y, z] = [i % w, Math.floor(i / w) % h, Math.floor(i / (w * h))];
  return Math.hypot(x + 0.5 + grid.from[0] - joint[0], y + 0.5 + grid.from[1] - joint[1], z + 0.5 + grid.from[2] - joint[2]) < GRIP;
};

export interface Split {
  /** What still holds on, in the same grid. */
  kept: Grid | null;
  /** What came loose, each piece in a grid of its own. */
  loose: Grid[];
  /** For each joint given: the piece it is on, `null` when nothing holds it. */
  holds: (Grid | null)[];
}

/** Sees what is still in one piece after a blow. A part keeps what reaches its own joint; the hips keep their biggest piece. */
export function split(grid: Grid, isRoot: boolean, joints: Vec3[]): Split {
  const [w, h, d] = grid.size;
  const piece = new Int32Array(grid.kind.length).fill(-1);
  const sizes: number[] = [];
  const stack: number[] = [];
  for (let start = 0; start < piece.length; start++) {
    if (grid.kind[start] === EMPTY || piece[start] >= 0) continue;
    const id = sizes.length;
    sizes.push(0);
    piece[start] = id;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop()!;
      sizes[id]++;
      const [x, y, z] = [i % w, Math.floor(i / w) % h, Math.floor(i / (w * h))];
      for (const [dx, dy, dz] of SIDES) {
        const [a, b, c] = [x + dx, y + dy, z + dz];
        if (a < 0 || b < 0 || c < 0 || a >= w || b >= h || c >= d) continue;
        const j = indexIn(grid, a, b, c);
        if (grid.kind[j] === EMPTY || piece[j] >= 0) continue;
        piece[j] = id;
        stack.push(j);
      }
    }
  }

  /** The biggest piece that reaches a joint. */
  const holding = (joint: Vec3) => {
    let best = -1;
    for (let i = 0; i < piece.length; i++) if (piece[i] >= 0 && (best < 0 || sizes[piece[i]] > sizes[best]) && nearJoint(grid, i, joint)) best = piece[i];
    return best;
  };
  const main = isRoot ? sizes.indexOf(Math.max(...sizes, 0)) : holding([0, 0, 0]);
  const grids = sizes.map((size, id) => {
    if (id === main) return grid;
    if (size < 6) return null;
    const own: Grid = { size: grid.size, from: grid.from, kind: new Uint8Array(grid.kind.length), rgb: grid.rgb.slice() };
    for (let i = 0; i < piece.length; i++) if (piece[i] === id) own.kind[i] = grid.kind[i];
    return own;
  });
  const holds = joints.map((joint) => grids[holding(joint)] ?? null);
  for (let i = 0; i < piece.length; i++) if (piece[i] !== main) grid.kind[i] = EMPTY;
  return { kept: main >= 0 ? grid : null, loose: grids.filter((one): one is Grid => one !== null && one !== grid), holds };
}

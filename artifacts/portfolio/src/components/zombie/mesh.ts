import { BONE, BRAIN, EMPTY, FLESH, HAIR, ORGAN, type Grid } from "./body";

/** Eight bytes for each corner: x, y, z and the side it faces; then its color and how much light reaches it. */
export const STRIDE = 8;

const FACES = [
  { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] },
];
const CORNERS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const EVEN = [0, 1, 3, 0, 3, 2];
const ODD = [1, 3, 2, 1, 2, 0];

/** Room for the corners of one grid, kept from one to the next. */
let room = new Uint8Array(16384 * STRIDE);
/** Which voxels are there, with an empty border around, so that a neighbor is only a sum away. */
let there = new Uint8Array(0);

/**
 * The faces of a grid that can be seen, two triangles each. The corners where voxels meet get less light, which is
 * what gives depth to a wound. Bright and wet things say so in the last bit of the light. A body that opens under the
 * mouse is done again at every frame, so nothing here makes an object for each voxel.
 */
export function meshOf({ size: [w, h, d], kind, rgb }: Grid): Uint8Array {
  const down = w + 2;
  const deep = down * (h + 2);
  if (there.length < deep * (d + 2)) there = new Uint8Array(deep * (d + 2));
  else there.fill(0, 0, deep * (d + 2));
  for (let z = 0, i = 0; z < d; z++)
    for (let y = 0; y < h; y++) for (let x = 0, at = 1 + down * (y + 1) + deep * (z + 1); x < w; x++, i++, at++) if (kind[i] !== EMPTY) there[at] = 1;

  const steps = FACES.map(({ n, u, v }) => ({ n, u, v, on: n[0] + n[1] * down + n[2] * deep, along: u[0] + u[1] * down + u[2] * deep, across: v[0] + v[1] * down + v[2] * deep }));
  const light = [0, 0, 0, 0];
  let used = 0;
  for (let z = 0, i = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++, i++) {
        const own = kind[i];
        if (own === EMPTY) continue;
        const at = x + 1 + down * (y + 1) + deep * (z + 1);
        let wet = -1;
        for (let side = 0; side < 6; side++) {
          const { n, u, v, on, along, across } = steps[side];
          const out = at + on;
          if (there[out]) continue;
          if (wet < 0) wet = own === FLESH || own === ORGAN || own === BRAIN || (own !== BONE && own !== HAIR && rgb[i * 3] > 60 && rgb[i * 3 + 1] < 14) ? 1 : 0;
          for (let k = 0; k < 4; k++) {
            const [p, q] = CORNERS[k];
            const one = there[out + along * p];
            const two = there[out + across * q];
            light[k] = one && two ? 0 : 3 - one - two - there[out + along * p + across * q];
          }
          if (used + 6 * STRIDE > room.length) {
            const more = new Uint8Array(room.length * 2);
            more.set(room);
            room = more;
          }
          // Split along the brighter diagonal, or the shade of a corner breaks in two.
          const order = light[0] + light[3] > light[1] + light[2] ? EVEN : ODD;
          for (let c = 0; c < 6; c++) {
            const k = order[c];
            const p = k & 1;
            const q = k >> 1;
            room[used] = x + (n[0] > 0 ? 1 : 0) + u[0] * p + v[0] * q;
            room[used + 1] = y + (n[1] > 0 ? 1 : 0) + u[1] * p + v[1] * q;
            room[used + 2] = z + (n[2] > 0 ? 1 : 0) + u[2] * p + v[2] * q;
            room[used + 3] = side;
            room[used + 4] = rgb[i * 3];
            room[used + 5] = rgb[i * 3 + 1];
            room[used + 6] = rgb[i * 3 + 2];
            room[used + 7] = light[k] * 80 + wet;
            used += STRIDE;
          }
        }
      }
  return room.slice(0, used);
}

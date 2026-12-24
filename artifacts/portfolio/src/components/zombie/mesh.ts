import { BONE, BRAIN, EMPTY, FLESH, HAIR, ORGAN, kindAt, type Grid } from "./body";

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

/**
 * The faces of a grid that can be seen, two triangles each. The corners where voxels meet get less light, which is
 * what gives depth to a wound. Bright and wet things say so in the last bit of the light.
 */
export function meshOf(grid: Grid): Uint8Array {
  const [w, h, d] = grid.size;
  let out = new Uint8Array(4096 * STRIDE);
  let used = 0;
  const solid = (x: number, y: number, z: number) => (kindAt(grid, x, y, z) === EMPTY ? 0 : 1);

  for (let z = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = x + w * (y + h * z);
        const kind = grid.kind[i];
        if (kind === EMPTY) continue;
        const isWet = kind === FLESH || kind === ORGAN || kind === BRAIN || (kind !== BONE && kind !== HAIR && grid.rgb[i * 3] > 60 && grid.rgb[i * 3 + 1] < 14);
        for (let side = 0; side < 6; side++) {
          const { n, u, v } = FACES[side];
          const [a, b, c] = [x + n[0], y + n[1], z + n[2]];
          if (solid(a, b, c)) continue;
          const light = [0, 0, 0, 0];
          for (let k = 0; k < 4; k++) {
            const [p, q] = [k & 1 ? 1 : -1, k & 2 ? 1 : -1];
            const one = solid(a + u[0] * p, b + u[1] * p, c + u[2] * p);
            const two = solid(a + v[0] * q, b + v[1] * q, c + v[2] * q);
            const corner = solid(a + u[0] * p + v[0] * q, b + u[1] * p + v[1] * q, c + u[2] * p + v[2] * q);
            light[k] = one && two ? 0 : 3 - one - two - corner;
          }
          // Split along the brighter diagonal, or the shade of a corner breaks in two.
          const order = light[0] + light[3] > light[1] + light[2] ? [0, 1, 3, 0, 3, 2] : [1, 3, 2, 1, 2, 0];
          if (used + 6 * STRIDE > out.length) {
            const more = new Uint8Array(out.length * 2);
            more.set(out);
            out = more;
          }
          for (const k of order) {
            const [p, q] = [k & 1, k >> 1];
            out[used] = x + (n[0] > 0 ? 1 : 0) + u[0] * p + v[0] * q;
            out[used + 1] = y + (n[1] > 0 ? 1 : 0) + u[1] * p + v[1] * q;
            out[used + 2] = z + (n[2] > 0 ? 1 : 0) + u[2] * p + v[2] * q;
            out[used + 3] = side;
            out[used + 4] = grid.rgb[i * 3];
            out[used + 5] = grid.rgb[i * 3 + 1];
            out[used + 6] = grid.rgb[i * 3 + 2];
            out[used + 7] = light[k] * 80 + (isWet ? 1 : 0);
            used += STRIDE;
          }
        }
      }
  return out.slice(0, used);
}

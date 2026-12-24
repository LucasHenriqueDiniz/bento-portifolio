/** The little of vectors and rotations that the zombies need. Quaternions are x, y, z, w; matrices go by column. */
export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: Vec3): Vec3 => times(a, 1 / (length(a) || 1));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix = (a: Vec3, b: Vec3, k: number): Vec3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
/** From 0 to 1 between two edges, soft at both. */
export const smooth = (low: number, high: number, value: number) => {
  const k = clamp((value - low) / (high - low));
  return k * k * (3 - 2 * k);
};

export const STILL: Quat = [0, 0, 0, 1];
export function turn(axis: Vec3, angle: number): Quat {
  const s = Math.sin(angle / 2);
  const [x, y, z] = unit(axis);
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
}
export const qmul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const undo = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
export function qunit(q: Quat): Quat {
  const k = 1 / (Math.hypot(...q) || 1);
  return [q[0] * k, q[1] * k, q[2] * k, q[3] * k];
}
export function rotate(q: Quat, v: Vec3): Vec3 {
  const u: Vec3 = [q[0], q[1], q[2]];
  const t = times(cross(u, v), 2);
  return add(add(v, times(t, q[3])), cross(u, t));
}
/** Turned around x, then z, then y. */
export function euler([x, y, z]: Vec3): Quat {
  return qmul(turn([0, 1, 0], y), qmul(turn([0, 0, 1], z), turn([1, 0, 0], x)));
}
export function slerp(a: Quat, b: Quat, k: number): Quat {
  const sign = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  return qunit([lerp(a[0], sign * b[0], k), lerp(a[1], sign * b[1], k), lerp(a[2], sign * b[2], k), lerp(a[3], sign * b[3], k)]);
}
/** The rotation whose y goes along `up`, with x as near `right` as that leaves it. */
export function aim(up: Vec3, right: Vec3): Quat {
  const y = unit(up);
  const z = unit(cross(right, y));
  const x = cross(y, z);
  const trace = x[0] + y[1] + z[2];
  if (trace > 0) {
    const s = 2 * Math.sqrt(trace + 1);
    return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]);
    return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  }
  if (y[1] > z[2]) {
    const s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]);
    return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  }
  const s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]);
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}

export type Mat4 = Float32Array;
export function place(at: Vec3, q: Quat, size: number): Mat4 {
  const [x, y, z, w] = q;
  // prettier-ignore
  return new Float32Array([
    (1 - 2 * (y * y + z * z)) * size, 2 * (x * y + z * w) * size, 2 * (x * z - y * w) * size, 0,
    2 * (x * y - z * w) * size, (1 - 2 * (x * x + z * z)) * size, 2 * (y * z + x * w) * size, 0,
    2 * (x * z + y * w) * size, 2 * (y * z - x * w) * size, (1 - 2 * (x * x + y * y)) * size, 0,
    at[0], at[1], at[2], 1,
  ]);
}
export function mmul(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return out;
}
/** The world as seen from `at`, looking along what the rotation makes of -z. */
export function seenFrom(at: Vec3, q: Quat): Mat4 {
  const back = undo(q);
  return place(rotate(back, times(at, -1)), back, 1);
}
export function perspective(tanX: number, tanY: number, near: number, far: number): Mat4 {
  return new Float32Array([1 / tanX, 0, 0, 0, 0, 1 / tanY, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
}
export function box(half: number, near: number, far: number): Mat4 {
  return new Float32Array([1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, 2 / (near - far), 0, 0, 0, (far + near) / (near - far), 1]);
}

/** Numbers in a fixed order that look like chance: the same seed gives the same zombie. */
export function chance(seed: number) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

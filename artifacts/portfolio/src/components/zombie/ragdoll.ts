import type { PartName } from "./body";
import { add, aim, clamp, length, mix, rotate, sub, times, type Quat, type Vec3 } from "./math";

export interface Spot {
  at: Vec3;
  turn: Quat;
}
type Spots = Record<PartName, Spot>;

const POINTS = ["pelvis", "waist", "neck", "crown", "shoulderL", "elbowL", "wristL", "tipL", "shoulderR", "elbowR", "wristR", "tipR", "hipL", "kneeL", "ankleL", "hipR", "kneeR", "ankleR"] as const;
type Point = (typeof POINTS)[number];

/** Pairs that keep their distance, and pairs that only cannot get nearer than a part of it. */
const STICKS: [Point, Point, number?][] = [
  ["pelvis", "waist"], ["waist", "neck"], ["neck", "crown"], ["shoulderL", "shoulderR"], ["neck", "shoulderL"], ["neck", "shoulderR"],
  ["waist", "shoulderL"], ["waist", "shoulderR"], ["hipL", "hipR"], ["pelvis", "hipL"], ["pelvis", "hipR"], ["waist", "hipL"], ["waist", "hipR"],
  ["shoulderL", "elbowL"], ["elbowL", "wristL"], ["wristL", "tipL"], ["shoulderR", "elbowR"], ["elbowR", "wristR"], ["wristR", "tipR"],
  ["hipL", "kneeL"], ["kneeL", "ankleL"], ["hipR", "kneeR"], ["kneeR", "ankleR"],
  ["pelvis", "neck", 0.8], ["waist", "crown", 0.82], ["shoulderL", "wristL", 0.55], ["shoulderR", "wristR", 0.55], ["hipL", "ankleL", 0.6], ["hipR", "ankleR", 0.6],
  ["waist", "kneeL", 0.7], ["waist", "kneeR", 0.7], ["kneeL", "kneeR", 0.7], ["elbowL", "elbowR", 0.5], ["crown", "shoulderL", 0.8], ["crown", "shoulderR", 0.8],
];
const THICK: Partial<Record<Point, number>> = { pelvis: 0.1, waist: 0.1, neck: 0.08, crown: 0.12, hipL: 0.08, hipR: 0.08 };

/** A body that nothing holds up: points with weight, tied to each other, that fall on the ground. */
export function letGo(spots: Spots, push: Vec3, where: Vec3) {
  const from = (name: PartName, offset: Vec3): Vec3 => add(spots[name].at, rotate(spots[name].turn, offset));
  const now: Record<Point, Vec3> = {
    pelvis: spots.hips.at, waist: spots.chest.at, neck: spots.neck.at, crown: from("head", [0, 0.24, 0]),
    shoulderL: spots.armL.at, elbowL: spots.foreL.at, wristL: spots.handL.at, tipL: from("handL", [0, -0.18, 0]),
    shoulderR: spots.armR.at, elbowR: spots.foreR.at, wristR: spots.handR.at, tipR: from("handR", [0, -0.18, 0]),
    hipL: spots.legL.at, kneeL: spots.shinL.at, ankleL: spots.footL.at, hipR: spots.legR.at, kneeR: spots.shinR.at, ankleR: spots.footR.at,
  };
  const speed = {} as Record<Point, Vec3>;
  for (const point of POINTS) {
    now[point] = [...now[point]];
    // The blow pushes what is near it, and the head and the chest more than the feet.
    const near = 1 / (1 + 5 * length(sub(now[point], where)));
    speed[point] = times(push, near + clamp(now[point][1] - 0.5) * 0.25);
  }
  const sticks = STICKS.map(([a, b, least]) => ({ a, b, long: length(sub(now[a], now[b])) * (least ?? 1), isFloor: least !== undefined }));
  const first = Object.fromEntries(Object.entries(spots).map(([name, { turn }]) => [name, turn])) as Record<PartName, Quat>;
  let age = 0;

  return {
    get age() {
      return age;
    },
    points: now,
    step(dt: number) {
      age += dt;
      for (const point of POINTS) {
        speed[point][1] -= 9.8 * dt;
        const before = now[point];
        now[point] = add(before, times(speed[point], dt));
        speed[point] = before;
      }
      for (let round = 0; round < 10; round++) {
        for (const { a, b, long, isFloor } of sticks) {
          const gap = sub(now[b], now[a]);
          const far = length(gap) || 1e-6;
          if (isFloor && far >= long) continue;
          const move = times(gap, ((far - long) / far) * 0.5);
          now[a] = add(now[a], move);
          now[b] = sub(now[b], move);
        }
        for (const point of POINTS) now[point][1] = Math.max(now[point][1], THICK[point] ?? 0.05);
      }
      for (const point of POINTS) {
        const moved = times(sub(now[point], speed[point]), 1 / dt);
        // What touches the ground drags on it.
        const isDown = now[point][1] <= (THICK[point] ?? 0.05) + 0.004;
        speed[point] = isDown ? [moved[0] * 0.86, Math.min(moved[1], 0.6), moved[2] * 0.86] : times(moved, 0.998);
      }
    },
    /** Where each part is, now that the points moved. */
    spots(): Spots {
      const p = now;
      const right = sub(p.shoulderL, p.shoulderR);
      const across = sub(p.hipL, p.hipR);
      const spine = aim(sub(p.waist, p.pelvis), across);
      const head = aim(sub(p.crown, p.neck), right);
      const bone = (a: Vec3, b: Vec3, side: Vec3): Spot => ({ at: a, turn: aim(sub(a, b), side) });
      const next: Spots = {
        hips: { at: p.pelvis, turn: spine },
        belly: { at: add(p.pelvis, rotate(spine, [0, 0.1, 0])), turn: aim(sub(p.waist, p.pelvis), mix(across, right, 0.5)) },
        chest: { at: p.waist, turn: aim(sub(p.neck, p.waist), right) },
        neck: { at: p.neck, turn: head },
        head: { at: add(p.neck, rotate(head, [0, 0.08, 0.02])), turn: head },
        armL: bone(p.shoulderL, p.elbowL, right), foreL: bone(p.elbowL, p.wristL, right), handL: bone(p.wristL, p.tipL, right),
        armR: bone(p.shoulderR, p.elbowR, right), foreR: bone(p.elbowR, p.wristR, right), handR: bone(p.wristR, p.tipR, right),
        legL: bone(p.hipL, p.kneeL, across), shinL: bone(p.kneeL, p.ankleL, across), footL: { at: p.ankleL, turn: aim(sub(p.kneeL, p.ankleL), across) },
        legR: bone(p.hipR, p.kneeR, across), shinR: bone(p.kneeR, p.ankleR, across), footR: { at: p.ankleR, turn: aim(sub(p.kneeR, p.ankleR), across) },
      };
      return next;
    },
    /** How much of the old pose is left, for the body not to jump when it lets go. */
    first,
  };
}
export type Ragdoll = ReturnType<typeof letGo>;

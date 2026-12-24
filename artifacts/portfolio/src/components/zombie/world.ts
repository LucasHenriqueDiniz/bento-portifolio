import { BONE, BONES, BRAIN, EMPTY, HAIR, SKIN, VOXEL, kindAt, type Grid, type PartName, type Rgb } from "./body";
import { makeCast, type Cast } from "./cast";
import { carve, split, type Torn } from "./cut";
import { add, chance, clamp, cross, dot, euler, length, lerp, place, qmul, qunit, rotate, slerp, smooth, STILL, sub, times, turn, undo, unit, type Quat, type Vec3 } from "./math";
import { meshOf } from "./mesh";
import { letGo, type Ragdoll, type Spot } from "./ragdoll";
import { BIT, FIELD, type Mesh, type Shot, type Thing } from "./renderer";
import type { Stage } from "./stages";
import { FINE, WEAPONS, type Weapon, type WeaponName } from "./weapon";

/** What the world needs of the renderer: to keep shapes for it. */
export interface Shaper {
  mesh(): Mesh;
  fill(mesh: Mesh, data: Uint8Array): void;
  drop(mesh: Mesh): void;
}

interface Node extends Spot {
  name: PartName;
  parent: PartName | null;
  joint: Vec3;
  grid: Grid;
  mesh: Mesh;
  isOn: boolean;
  isStale: boolean;
  /** How far a blow bent this joint, and how fast it goes back. */
  bend: Vec3;
  bending: Vec3;
}
interface Zombie {
  nodes: Record<PartName, Node>;
  seed: number;
  at: Vec3;
  facing: number;
  /** Where it goes to, among the places of the stage. */
  slot: number;
  phase: number;
  pace: number;
  height: number;
  life: number;
  shove: Vec3;
  brains: number;
  fall: Ragdoll | null;
  /** Seconds since it fell for good. */
  gone: number;
  tilt: number;
}
interface Chunk {
  pieces: { mesh: Mesh; grid: Grid; at: Vec3; turn: Quat }[];
  at: Vec3;
  turn: Quat;
  speed: Vec3;
  spin: Vec3;
  low: Vec3;
  high: Vec3;
  age: number;
}
interface Bit {
  at: Vec3;
  speed: Vec3;
  turn: Quat;
  axis: Vec3;
  rate: number;
  size: number;
  rgb: Rgb;
  isWet: boolean;
  left: number;
  isDrop: boolean;
}

const MOST_BITS = 900;
const PARTS = BONES.map(({ name }) => name);
/** What opens under the pointer. */
const OPENS: PartName[] = ["head", "neck", "chest", "armL", "armR"];
const CHILDREN = Object.fromEntries(PARTS.map((name) => [name, BONES.filter(({ parent }) => parent === name).map((bone) => bone.name)])) as Record<PartName, PartName[]>;

/** The way a weapon goes: the angle it starts and ends at around the hand, and which side its edge looks to. */
const SWINGS = [
  { from: -1.05, to: 1.25, flip: false },
  { from: 1.05, to: -1.2, flip: true },
  { from: -0.75, to: 1.05, flip: false },
];
const BELOW: Vec3 = [0.7, -1.25, -0.7];
const RAISE = 0.13, FALL = 0.1, STOP = 0.085, BACK = 0.42;

/** The street with its zombies, and the hand that holds a weapon. It moves by steps of time and draws nothing itself. */
export function makeWorld(stage: Stage, shaper: Shaper, seed = 7, cast: Cast = makeCast(stage.cast)) {
  const random = chance(seed);
  const around = (much: number) => (random() - 0.5) * 2 * much;
  const field = new Uint8Array(FIELD * FIELD);
  const fieldSize = FIELD * VOXEL;
  let isFieldStale = true;

  let time = 0;
  let zombies: Zombie[] = [];
  let chunks: Chunk[] = [];
  let bits: Bit[] = [];
  const flying = new Float32Array((MOST_BITS + 700) * BIT);
  let next = 0;

  let weapon: Weapon & { mesh: Mesh };
  let swing: { at: number; kind: number; target: Target | null; aim: [number, number]; hasHit: boolean; isAsked: boolean } | null = null;
  let swings = 0;
  let waiting: [number, number] | null | undefined;
  let stop = 0;
  let slow = 0;
  let flash = 0;
  const shake: Vec3 = [0, 0, 0];
  const shaking: Vec3 = [0, 0, 0];
  let look: [number, number] = [stage.rest[0], stage.rest[1]];
  let pointer: [number, number] | null = null;
  let open = stage.opens ? 1 : 0;
  let sinceTouch = 0;
  let hits = 0;
  let aspect = 2.7;

  const shape = (grid: Grid) => {
    const mesh = shaper.mesh();
    shaper.fill(mesh, meshOf(grid));
    return mesh;
  };

  function take(name: WeaponName) {
    if (weapon) shaper.drop(weapon.mesh);
    const made = WEAPONS[name]();
    weapon = { ...made, mesh: shape(made.grid) };
  }

  // ── Who walks in ──
  function born(slot: number, isHere: boolean) {
    const own = next++;
    const { outfit, parts } = cast.take(own);
    const nodes = {} as Zombie["nodes"];
    for (const { name, parent, joint } of BONES) {
      // The arms of who is wider start further out.
      const wider: Vec3 = name.startsWith("arm") ? [Math.sign(joint[0]) * (outfit.wide ?? 0), 0, 0] : [0, 0, 0];
      const { grid, faces } = parts[name];
      const mesh = shaper.mesh();
      shaper.fill(mesh, faces);
      nodes[name] = { name, parent, joint: add(joint, wider), grid, mesh, isOn: true, isStale: false, bend: [0, 0, 0], bending: [0, 0, 0], at: [0, 0, 0], turn: STILL };
    }
    const spot = stage.slots[slot];
    const brains = parts.head.grid.kind.reduce((sum, kind) => sum + Number(kind === BRAIN), 0);
    const zombie: Zombie = {
      nodes, seed: own, slot, at: isHere ? [...spot.at] : [...stage.door], facing: isHere ? spot.facing : 0, phase: random() * 6, pace: isHere ? 0 : 1,
      height: 0.9, life: 5, shove: [0, 0, 0], brains, fall: null, gone: 0, tilt: around(0.12),
    };
    zombies.push(zombie);
    pose(zombie, 0);
    return zombie;
  }

  /** Each one moves up to the best place that is free, and the last place is for who comes in. */
  function closeRanks() {
    for (let slot = 0; slot < stage.slots.length; slot++) {
      if (zombies.some((zombie) => !zombie.fall && zombie.slot === slot)) continue;
      const behind = zombies.filter((zombie) => !zombie.fall && zombie.slot > slot).sort((a, b) => a.slot - b.slot)[0];
      if (behind) behind.slot = slot;
      else born(slot, false);
    }
  }

  // ── How a zombie stands ──
  function angles({ phase, pace, tilt, seed: own }: Zombie, name: PartName, t: number): Vec3 {
    const step = Math.sin(phase);
    const other = Math.sin(phase + Math.PI);
    const breath = Math.sin(t * 1.9 + own * 2.1);
    const sway = Math.sin(t * 0.9 + own * 1.3);
    const reach = stage.reach;
    const stoop = stage.stoop ?? 1;
    switch (name) {
      case "hips": return [0.16 * stoop, step * 0.12 * pace, sway * 0.04];
      case "belly": return [0.14 * stoop + breath * 0.02, -step * 0.08 * pace, sway * 0.05];
      case "chest": return [0.24 * stoop + breath * 0.035, step * 0.14 * pace + sway * 0.05, tilt * 0.6];
      case "neck": return [0.12 * stoop, 0, tilt];
      case "head": return [-0.12 + breath * 0.03, 0, tilt * 1.2 + sway * 0.06];
      case "armL": return [-0.5 - reach * (0.75 + breath * 0.08) + other * 0.35 * pace, 0, 0.16 + breath * 0.03];
      case "armR": return [-0.5 - reach * (0.45 - breath * 0.08) + step * 0.35 * pace, 0, -0.16 - breath * 0.03];
      case "foreL": return [-0.3 - reach * 0.35 + sway * 0.1, 0, 0];
      case "foreR": return [-0.42 - reach * 0.3 - sway * 0.1, 0, 0];
      case "handL": return [0.2 + breath * 0.12, 0, 0.1];
      case "handR": return [0.25 - breath * 0.12, 0, -0.1];
      case "legL": return [-0.3 + step * 0.5 * pace - (1 - pace) * 0.1, 0, 0.08];
      case "legR": return [-0.22 + other * 0.5 * pace + (1 - pace) * 0.16, 0, -0.08];
      case "shinL": return [0.3 + Math.max(0, Math.cos(phase)) * 0.55 * pace, 0, 0];
      case "shinR": return [0.26 + Math.max(0, Math.cos(phase + Math.PI)) * 0.55 * pace, 0, 0];
      case "footL": return [-0.12, 0.12, 0];
      default: return [-0.12, -0.12, 0];
    }
  }

  function pose(zombie: Zombie, dt: number) {
    const { nodes } = zombie;
    if (zombie.fall) {
      const spots = zombie.fall.spots();
      const loose = smooth(0, 0.16, zombie.fall.age);
      for (const name of PARTS) {
        nodes[name].at = spots[name].at;
        nodes[name].turn = slerp(zombie.fall.first[name], spots[name].turn, loose);
      }
      return;
    }
    const facing = turn([0, 1, 0], zombie.facing);
    // The head looks for the light, or for who is there.
    const seen = stage.watches && zombie.slot === 0 ? look : null;
    for (const { name } of BONES) {
      const node = nodes[name];
      const [x, y, z] = angles(zombie, name, time);
      const watch: Vec3 = seen && (name === "head" || name === "neck") ? [(seen[1] - 0.45) * 0.5, (seen[0] - 0.72) * 0.9, 0] : [0, 0, 0];
      const own = euler([x + node.bend[0] + watch[0], y + node.bend[1] + watch[1], z + node.bend[2]]);
      if (!node.parent) {
        node.turn = qmul(facing, own);
        node.at = [zombie.at[0] + zombie.shove[0], zombie.height, zombie.at[2] + zombie.shove[2]];
      } else {
        const parent = nodes[node.parent];
        node.turn = qmul(parent.turn, own);
        node.at = add(parent.at, rotate(parent.turn, times(node.joint, VOXEL)));
      }
    }
    // The lowest foot is on the ground.
    const lowest = Math.min(...(["footL", "footR"] as const).map((name) => nodes[name].at[1] + Math.min(rotate(nodes[name].turn, [0, -0.08, 0.17])[1], rotate(nodes[name].turn, [0, -0.08, -0.08])[1])));
    const lift = -lowest;
    zombie.height += dt ? lift * Math.min(1, dt * 18) : lift;
    if (!dt) for (const name of PARTS) nodes[name].at[1] += lift;
  }

  // ── What the pointer is on ──
  interface Target {
    zombie: Zombie;
    name: PartName;
    at: Vec3;
  }
  const eye = (): Quat => qmul(turn([1, 0, 0], stage.pitch), euler([shake[0], shake[1], shake[2]]));
  function crop(): [number, number, number, number] {
    const full = 16 / 9;
    const { focus, zoom } = aspect < 1.2 ? stage.upright : aspect < 2 ? stage.tall : stage;
    const width = Math.min(1, aspect / full) / zoom;
    const height = Math.min(1, full / aspect) / zoom;
    return [clamp(focus[0] - width / 2, 0, 1 - width), clamp(focus[1] - height / 2, 0, 1 - height), width, height];
  }
  function ray([x, y]: [number, number]): Vec3 {
    const [left, top, width, height] = crop();
    return unit(rotate(eye(), [((left + x * width) * 2 - 1) * stage.tan[0], (1 - (top + y * height) * 2) * stage.tan[1], -1]));
  }
  /** The first voxel of a part along a line, and how far it is. */
  function reachOf({ grid, at, turn: spin }: Spot & { grid: Grid }, from: Vec3, way: Vec3): number {
    const start = sub(times(rotate(undo(spin), sub(from, at)), 1 / VOXEL), grid.from);
    const go = rotate(undo(spin), way);
    let near = 0, far = Infinity;
    for (let axis = 0; axis < 3; axis++) {
      const [a, b] = [-start[axis] / go[axis], (grid.size[axis] - start[axis]) / go[axis]];
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    }
    for (let t = near + 0.01; t < far; t += 0.5) {
      if (kindAt(grid, Math.floor(start[0] + go[0] * t), Math.floor(start[1] + go[1] * t), Math.floor(start[2] + go[2] * t)) !== EMPTY) return t * VOXEL;
    }
    return Infinity;
  }
  function under(at: [number, number]): Target | null {
    const way = ray(at);
    let best: Target | null = null;
    let nearest = Infinity;
    for (const zombie of zombies) {
      if (zombie.gone > 0.4) continue;
      for (const name of PARTS) {
        const node = zombie.nodes[name];
        if (!node.isOn) continue;
        const far = reachOf(node, stage.at, way);
        if (far < nearest) {
          nearest = far;
          best = { zombie, name, at: add(stage.at, times(way, far)) };
        }
      }
    }
    return best;
  }
  /** Where on the card a point of the world is. */
  function screenOf(at: Vec3): [number, number] {
    const [x, y, z] = rotate(undo(eye()), sub(at, stage.at));
    const [left, top, width, height] = crop();
    return [((x / -z / stage.tan[0] + 1) / 2 - left) / width, ((1 - y / -z / stage.tan[1]) / 2 - top) / height];
  }
  /** Something worth hitting on who is nearest, for when nobody points at it. */
  function pick(): Target | null {
    const zombie = zombies.filter(({ fall, at }) => !fall && length(sub(at, stage.at)) < stage.far).sort((a, b) => a.slot - b.slot)[0];
    if (!zombie) return null;
    const wanted: PartName[] = zombie.life > 3 ? ["armL", "foreR", "chest", "armR"] : ["neck", "head"];
    const names = wanted.filter((name) => zombie.nodes[name].isOn);
    const name = names[Math.floor(random() * names.length)] ?? "chest";
    const node = zombie.nodes[name];
    const [low, size] = [node.grid.from, node.grid.size];
    const middle = add(node.at, rotate(node.turn, times([low[0] + size[0] / 2, low[1] + size[1] / 2, low[2] + size[2] / 2], VOXEL)));
    return under(screenOf(middle)) ?? { zombie, name, at: middle };
  }

  // ── What a blow does ──
  function fly(torn: Torn[], node: Spot, way: Vec3, much: number) {
    const share = Math.min(1, 95 / torn.length);
    for (const { at, rgb, isBone } of torn) {
      if (random() > share) continue;
      const here = add(node.at, rotate(node.turn, times(at, VOXEL)));
      toss(here, add(times(way, (1.3 + random() * 2.6) * much), [around(1), random() * 1.9, 0.4 + random() * 1.1]), rgb, VOXEL * (0.8 + random() * 0.25), !isBone && rgb[0] > 90 && rgb[1] < 60, false);
    }
  }
  function toss(at: Vec3, speed: Vec3, rgb: Rgb, size: number, isWet: boolean, isDrop: boolean) {
    if (bits.length >= MOST_BITS) bits.splice(0, 40);
    bits.push({ at, speed, rgb, size, isWet, isDrop, turn: STILL, axis: unit([around(1), around(1), around(1) + 0.01]), rate: around(16), left: 2.2 + random() * 1.8 });
  }
  function spray(at: Vec3, way: Vec3, count: number, much = 1) {
    for (let i = 0; i < count; i++)
      toss(add(at, [around(0.03), around(0.03), around(0.03)]), add(times(way, random() ** 1.5 * 3.6 * much), [around(0.9), random() * 2.1 * much, random() * 0.9]), [124 + random() * 50, 6, 10], 0.006 + random() * 0.013, true, true);
  }

  /** Takes a part and what hangs from it out of the body, as one thing that falls. */
  function comeOff(zombie: Zombie, name: PartName, pieces: Chunk["pieces"]) {
    const node = zombie.nodes[name];
    if (!node.isOn) return;
    node.isOn = false;
    pieces.push({ mesh: node.mesh, grid: node.grid, at: node.at, turn: node.turn });
    if (node.isStale) shaper.fill(node.mesh, meshOf(node.grid));
    node.isStale = false;
    for (const child of CHILDREN[name]) comeOff(zombie, child, pieces);
  }
  function throwChunk(pieces: Chunk["pieces"], way: Vec3, much: number) {
    let middle: Vec3 = [0, 0, 0];
    let count = 0;
    const each = pieces.map(({ grid, at, turn: spin }) => {
      const [w, h] = grid.size;
      const low: Vec3 = [99, 99, 99], high: Vec3 = [-99, -99, -99];
      let sum: Vec3 = [0, 0, 0], own = 0;
      for (let i = 0; i < grid.kind.length; i++) {
        if (grid.kind[i] === EMPTY) continue;
        const v: Vec3 = [(i % w) + 0.5 + grid.from[0], (Math.floor(i / w) % h) + 0.5 + grid.from[1], Math.floor(i / (w * h)) + 0.5 + grid.from[2]];
        sum = add(sum, v);
        own++;
        for (let axis = 0; axis < 3; axis++) {
          low[axis] = Math.min(low[axis], v[axis] - 0.5);
          high[axis] = Math.max(high[axis], v[axis] + 0.5);
        }
      }
      if (own) middle = add(middle, times(add(at, rotate(spin, times(sum, VOXEL / own))), own));
      count += own;
      return { low, high, own };
    });
    if (!count) return;
    middle = times(middle, 1 / count);
    // The box of the whole, in the axes of its first piece.
    const base = pieces[0].turn;
    const low: Vec3 = [9, 9, 9], high: Vec3 = [-9, -9, -9];
    pieces.forEach(({ at, turn: spin }, i) => {
      if (!each[i].own) return;
      for (let k = 0; k < 8; k++) {
        const corner: Vec3 = [k & 1 ? each[i].low[0] : each[i].high[0], k & 2 ? each[i].low[1] : each[i].high[1], k & 4 ? each[i].low[2] : each[i].high[2]];
        const own = rotate(undo(base), sub(add(at, rotate(spin, times(corner, VOXEL))), middle));
        for (let axis = 0; axis < 3; axis++) {
          low[axis] = Math.min(low[axis], own[axis]);
          high[axis] = Math.max(high[axis], own[axis]);
        }
      }
    });
    const light = clamp(900 / count, 0.45, 1.5);
    chunks.push({
      pieces: pieces.map((piece) => ({ ...piece, at: rotate(undo(base), sub(piece.at, middle)), turn: qmul(undo(base), piece.turn) })),
      at: middle, turn: base, low, high, age: 0,
      speed: add(times(way, 1.9 * light * much), [around(0.3), 1.5 + random() * 0.8 * light, 0.35 + random() * 0.4]),
      spin: [around(5) * light, around(4) * light, -way[0] * 6 * light + around(2)],
    });
    if (chunks.length > 14) forget(chunks.shift()!);
  }
  const forget = (chunk: Chunk) => chunk.pieces.forEach(({ mesh }) => shaper.drop(mesh));

  function strikeAt(target: Target, way: Vec3) {
    const { zombie, at } = target;
    const into = unit(sub(at, stage.at));
    const { blow, weight } = weapon;
    let total = 0;
    let lost = 0;
    const lose = (pieces: Chunk["pieces"]) => {
      if (!pieces.length) return;
      lost++;
      throwChunk(pieces, way, weight);
    };

    for (const name of PARTS) {
      const node = zombie.nodes[name];
      if (!node.isOn) continue;
      const back = undo(node.turn);
      const point = times(rotate(back, sub(at, node.at)), 1 / VOXEL);
      const torn = carve(node.grid, point, rotate(back, way), rotate(back, into), blow, random);
      if (!torn.length) continue;
      node.isStale = true;
      total += torn.length;
      fly(torn, node, way, 0.7 + weight * 0.4);

      const children = CHILDREN[name].filter((child) => zombie.nodes[child].isOn);
      const { kept, loose, holds } = split(node.grid, !node.parent, children.map((child) => zombie.nodes[child].joint));
      children.forEach((child, i) => {
        if (holds[i] === kept && kept) return;
        const pieces: Chunk["pieces"] = [];
        comeOff(zombie, child, pieces);
        const piece = holds[i];
        if (piece) {
          pieces.unshift({ mesh: shape(piece), grid: piece, at: node.at, turn: node.turn });
          loose.splice(loose.indexOf(piece), 1);
        }
        lose(pieces);
      });
      for (const piece of loose) {
        const count = piece.kind.reduce((sum, kind) => sum + Number(kind !== EMPTY), 0);
        if (count > 30) lose([{ mesh: shape(piece), grid: piece, at: node.at, turn: node.turn }]);
      }
      if (!kept) {
        node.isOn = false;
        shaper.drop(node.mesh);
      }
    }

    const isDead = !zombie.nodes.head.isOn || !zombie.nodes.chest.isOn || !zombie.nodes.legL.isOn || !zombie.nodes.legR.isOn || !zombie.nodes.shinL.isOn || !zombie.nodes.shinR.isOn ||
      zombie.nodes.head.grid.kind.reduce((sum, kind) => sum + Number(kind === BRAIN), 0) < zombie.brains * 0.6;
    zombie.life -= weight;
    if (swing?.isAsked) hits++;

    spray(at, way, 46 + lost * 34, 0.8 + weight * 0.3);
    if (lost) for (let i = 0; i < 3; i++) spray(at, [0, 1, 0.2], 14, 0.9);

    // The body goes with the blow: the joint that took it the most, and the ones near.
    const side = clamp(way[0] * 1.4, -1, 1);
    for (const [name, much] of [["head", 1.5], ["neck", 0.8], ["chest", 1], ["belly", 0.7], ["hips", 0.3], ["armL", 0.9], ["armR", 0.9]] as const) {
      const { bending } = zombie.nodes[name];
      const near = name === target.name ? 1.7 : 1;
      bending[0] += (-5.5 + around(1)) * much * near * weight * 0.8;
      bending[1] += side * 7 * much * near * weight;
      bending[2] += -side * 6 * much * near * weight;
    }
    zombie.shove = add(zombie.shove, times([way[0] * 0.5, 0, -0.5], 0.13 * weight));

    if (!zombie.fall && (isDead || zombie.life <= 0)) {
      zombie.fall = letGo(zombie.nodes, add(times(way, 1.7 * weight), [0, 0.7, -1.5]), at);
      slow = 0.42;
    } else if (lost) slow = 0.26;

    stop = STOP * (0.8 + weight * 0.35);
    flash = 0.55;
    shaking[0] += (0.9 + random() * 0.5) * weight * stage.kick;
    shaking[1] += -way[0] * 1.5 * weight * stage.kick;
    shaking[2] += way[0] * 1.6 * weight * stage.kick;
    return total;
  }

  /** A blow, where it was asked for or, with `null`, where it finds something. One that nobody asked for does not count. */
  function strike(at: [number, number] | null, isAsked = true) {
    sinceTouch = 0;
    if (swing) {
      waiting = at;
      return;
    }
    const target = (at && under(at)) || pick();
    const aim = at ?? (target ? screenOf(target.at) : look);
    swing = { at: 0, kind: swings++ % SWINGS.length, target, aim, hasHit: false, isAsked };
  }

  // ── Time ──
  function moveSwing(dt: number) {
    if (!swing) return;
    const heavy = 0.8 + weapon.weight * 0.22;
    swing.at += dt / heavy;
    if (!swing.hasHit && swing.at >= RAISE + FALL * 0.55) {
      swing.hasHit = true;
      const { from, to } = SWINGS[swing.kind];
      const side = Math.sign(from - to);
      const way = unit(rotate(eye(), [side, -0.32 - 0.35 * Number(swing.kind === 2), -0.15]));
      // It may have moved since the click: hit where the blow lands now.
      const now = swing.target && !swing.target.zombie.fall ? under(screenOf(swing.target.at)) ?? swing.target : under(swing.aim);
      if (now && length(sub(now.at, stage.at)) < stage.far + 0.6) strikeAt(now, way);
      else shaking[1] += side * 0.35 * stage.kick;
    }
    if (swing.at >= RAISE + FALL + BACK) {
      swing = null;
      if (waiting !== undefined) {
        const again = waiting;
        waiting = undefined;
        strike(again);
      }
    } else if (waiting !== undefined && swing.at > RAISE + FALL + BACK * 0.45) {
      const again = waiting;
      waiting = undefined;
      swing = null;
      strike(again);
    }
  }

  function moveZombie(zombie: Zombie, dt: number) {
    if (zombie.fall) {
      zombie.gone += dt;
      if (zombie.gone < 3) {
        const steps = Math.min(6, Math.ceil(dt / 0.012));
        for (let i = 0; i < steps; i++) zombie.fall.step(dt / steps);
      } else {
        // The street takes it back, slowly.
        for (const point of Object.values(zombie.fall.points)) point[1] -= dt * 0.35;
      }
      pose(zombie, dt);
      return;
    }
    const spot = stage.slots[zombie.slot];
    const gap = sub(spot.at, zombie.at);
    const far = Math.hypot(gap[0], gap[2]);
    const walking = far > 0.04 ? 1 : 0;
    zombie.pace = lerp(zombie.pace, walking, Math.min(1, dt * 5));
    if (walking) {
      // It drags itself: fast on one foot, slow on the other.
      const speed = Math.min(far, stage.speed * (0.72 + 0.5 * Math.abs(Math.sin(zombie.phase))) * dt);
      zombie.at = add(zombie.at, times([gap[0] / far, 0, gap[2] / far], speed));
      zombie.phase += dt * stage.speed * 4.6;
    } else zombie.phase += dt * 0.3;
    const wanted = far > 0.5 ? Math.atan2(gap[0], gap[2]) * 0.6 : spot.facing;
    zombie.facing = lerp(zombie.facing, wanted, Math.min(1, dt * 3));
    zombie.shove = times(zombie.shove, Math.exp(-dt * 2.4));
    for (const name of PARTS) {
      const { bend, bending } = zombie.nodes[name];
      for (let axis = 0; axis < 3; axis++) {
        bending[axis] += (-bend[axis] * 130 - bending[axis] * 11) * dt;
        bend[axis] = clamp(bend[axis] + bending[axis] * dt, -1.1, 1.1);
      }
    }
    pose(zombie, dt);
  }

  function moveChunk(chunk: Chunk, dt: number) {
    chunk.age += dt;
    if (chunk.age > 4.5) {
      chunk.at[1] -= dt * 0.25;
      return;
    }
    chunk.speed[1] -= 9.8 * dt;
    chunk.at = add(chunk.at, times(chunk.speed, dt));
    const rate = length(chunk.spin);
    if (rate > 1e-4) chunk.turn = qunit(qmul(turn(chunk.spin, rate * dt), chunk.turn));
    const inertia = (length(sub(chunk.high, chunk.low)) ** 2) / 10;
    let deepest = 0;
    for (let k = 0; k < 8; k++) {
      const arm = rotate(chunk.turn, [k & 1 ? chunk.low[0] : chunk.high[0], k & 2 ? chunk.low[1] : chunk.high[1], k & 4 ? chunk.low[2] : chunk.high[2]]);
      const y = chunk.at[1] + arm[1];
      if (y >= 0) continue;
      deepest = Math.min(deepest, y);
      const speed = add(chunk.speed, cross(chunk.spin, arm));
      if (speed[1] >= 0) continue;
      const hit = (normal: Vec3, wanted: number) => {
        const lever = cross(arm, normal);
        const push = wanted / (1 + dot(lever, lever) / inertia);
        chunk.speed = add(chunk.speed, times(normal, push));
        chunk.spin = add(chunk.spin, times(lever, push / inertia));
        return push;
      };
      const up = hit([0, 1, 0], -speed[1] * (speed[1] < -1 ? 1.28 : 1) * 0.6);
      const slide: Vec3 = [speed[0], 0, speed[2]];
      const fast = length(slide);
      if (fast > 1e-3) hit(times(slide, -1 / fast), Math.min(fast * 0.5, up * 0.7));
    }
    if (deepest < 0) {
      chunk.at[1] -= deepest * 0.6;
      chunk.spin = times(chunk.spin, Math.exp(-dt * 5));
      if (random() < dt * 14 && chunk.age < 1.4) splat(chunk.at, 2);
    } else if (chunk.age < 1.1 && random() < dt * 60) spray(chunk.at, [0, 0, 0], 1);
  }

  /** Blood on the ground, in the same squares the zombies are made of. */
  function splat([x, , z]: Vec3, size: number) {
    const u = Math.floor(((x - stage.middle[0]) / fieldSize + 0.5) * FIELD);
    const v = Math.floor(((z - stage.middle[2]) / fieldSize + 0.5) * FIELD);
    for (let dv = -size; dv <= size; dv++)
      for (let du = -size; du <= size; du++) {
        if (u + du < 0 || v + dv < 0 || u + du >= FIELD || v + dv >= FIELD || Math.hypot(du, dv) > size * (0.45 + random() * 0.6)) continue;
        const i = u + du + FIELD * (v + dv);
        field[i] = Math.min(255, field[i] + 120 + random() * 120);
        isFieldStale = true;
      }
  }

  function moveBits(dt: number) {
    for (const bit of bits) {
      bit.left -= dt;
      if (bit.at[1] <= bit.size / 2 + 0.001 && Math.abs(bit.speed[1]) < 0.3) continue;
      bit.speed[1] -= 9.8 * dt;
      bit.at = add(bit.at, times(bit.speed, dt));
      if (!bit.isDrop) bit.turn = qmul(turn(bit.axis, bit.rate * dt), bit.turn);
      if (bit.at[1] > bit.size / 2) continue;
      if (bit.isDrop) {
        splat(bit.at, random() < 0.2 ? 1 : 0);
        bit.left = 0;
        continue;
      }
      bit.at[1] = bit.size / 2;
      bit.speed = [bit.speed[0] * 0.55, Math.abs(bit.speed[1]) > 0.8 ? -bit.speed[1] * 0.32 : 0, bit.speed[2] * 0.55];
      bit.rate *= 0.4;
      if (bit.isWet && random() < 0.3) splat(bit.at, 1);
    }
    bits = bits.filter(({ left }) => left > 0);
  }

  function step(real: number) {
    const dt = Math.min(real, 0.05);
    sinceTouch += dt;
    if (stage.idle && sinceTouch > stage.idle && !swing) {
      strike(null, false);
      sinceTouch = stage.idle * 0.35;
    }
    // A blow that lands stops everything for an instant, and one that takes something off leaves it slow.
    stop = Math.max(0, stop - dt);
    slow = Math.max(0, slow - dt);
    const pace = stop > 0 ? 0.04 : slow > 0 ? 0.32 : 1;
    const own = dt * pace;
    time += own;
    moveSwing(stop > 0 ? dt * 0.12 : dt * (slow > 0 ? 0.7 : 1));

    const wander: [number, number] = [stage.rest[0] + Math.sin(time * 0.7) * stage.stray[0], stage.rest[1] + Math.sin(time * 1.13 + 1) * stage.stray[1]];
    const to = pointer ?? wander;
    const quick = 1 - Math.exp(-dt * (pointer ? 11 : 3));
    look = [lerp(look[0], to[0], quick), lerp(look[1], to[1], quick)];
    open = lerp(open, stage.opens && !swing && stop <= 0 ? 1 : 0, 1 - Math.exp(-dt * 7));

    for (let axis = 0; axis < 3; axis++) {
      shaking[axis] += (-shake[axis] * 340 - shaking[axis] * 19) * dt;
      shake[axis] += shaking[axis] * dt;
    }
    flash = Math.max(0, flash - dt * 7);

    for (const zombie of zombies) moveZombie(zombie, own);
    for (const chunk of chunks) moveChunk(chunk, own);
    moveBits(own);
    zombies = zombies.filter((zombie) => {
      if (zombie.gone < 4.6) return true;
      for (const name of PARTS) if (zombie.nodes[name].isOn) shaper.drop(zombie.nodes[name].mesh);
      return false;
    });
    chunks = chunks.filter((chunk) => {
      if (chunk.age < 6) return true;
      forget(chunk);
      return false;
    });
    if (zombies.some(({ gone }) => gone > stage.wait)) closeRanks();
  }

  // ── What is drawn ──
  /** The body open under the pointer: the voxels there leave their place and stand around, and go back after. */
  function opened(count: number): number {
    const zombie = zombies.find(({ fall, slot }) => !fall && slot === 0);
    if (!zombie || !stage.opens) return count;
    const way = ray(look);
    const width = 0.105 * open;
    for (const name of OPENS) {
      const node = zombie.nodes[name];
      if (!node.isOn) continue;
      const { grid } = node;
      const back = undo(node.turn);
      const [sx, sy, sz] = sub(times(rotate(back, sub(stage.at, node.at)), 1 / VOXEL), grid.from);
      const go = rotate(back, way);
      const [w, h, d] = grid.size;
      const reach = width / VOXEL;
      const front = reachOf(node, stage.at, way) / VOXEL;
      let shown: Uint8Array | null = null;
      for (let z = 0, i = 0; z < d; z++)
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++, i++) {
            const kind = grid.kind[i];
            if (kind === EMPTY) continue;
            // From the line of sight: how far along it, and how far to its side.
            const [fx, fy, fz] = [x + 0.5 - sx, y + 0.5 - sy, z + 0.5 - sz];
            const along = fx * go[0] + fy * go[1] + fz * go[2];
            const [ox, oy, oz] = [fx - go[0] * along, fy - go[1] * along, fz - go[2] * along];
            const far = Math.sqrt(ox * ox + oy * oy + oz * oz);
            if (far > reach) continue;
            // Deeper in the middle, like a bowl. Hair and skin open first and bone last.
            const bowl = 1 - (far / reach) ** 2;
            const deep = Number.isFinite(front) ? along - front : 0;
            const tough = kind === HAIR ? -2 : kind === SKIN ? 0 : kind === BONE ? 2.6 : 1.2;
            const much = smooth(0, 1.6, bowl * 7.5 * open - deep - tough);
            if (much <= 0.02) continue;
            shown ??= grid.kind.slice();
            shown[i] = EMPTY;
            if (count >= flying.length / BIT - 1) continue;
            const wild = Math.sin(i * 12.9898) * 43758.5453;
            const loose = wild - Math.floor(wild);
            if (much > 0.9 && loose > 0.5) continue;
            const aside = ((reach - far) * 0.75 * much + loose * 2.4 * much) / (far || 1);
            const near = -(1.5 + loose * 5.5) * much;
            const wave = Math.sin(time * 2.2 + loose * 20) * 0.5 * much;
            const spot: Vec3 = [x + 0.5 + grid.from[0] + ox * aside + go[0] * near, y + 0.5 + grid.from[1] + oy * aside + go[1] * near + wave, z + 0.5 + grid.from[2] + oz * aside + go[2] * near];
            const at = add(node.at, rotate(node.turn, times(spot, VOXEL)));
            bitAt(count++, at, VOXEL * (1 - 0.36 * much), qmul(node.turn, turn([loose - 0.5, 0.7, loose], much * (loose * 3 + time * 0.4))), [grid.rgb[i * 3], grid.rgb[i * 3 + 1], grid.rgb[i * 3 + 2]], false);
          }
      if (shown) {
        shaper.fill(node.mesh, meshOf({ ...grid, kind: shown }));
        node.isStale = true;
      }
    }
    return count;
  }
  function bitAt(i: number, at: Vec3, size: number, spin: Quat, rgb: Rgb, isWet: boolean) {
    flying.set([at[0], at[1], at[2], size, spin[0], spin[1], spin[2], spin[3], rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, isWet ? 1 : 0], i * BIT);
  }

  function held(): Thing | null {
    // A place where nothing is held shows the weapon only for the blow, and it comes from below.
    if (!stage.hand && !swing) return null;
    const hand = stage.hand ?? BELOW;
    const heavy = weapon.weight;
    const bob = Math.sin(time * 1.7);
    let at: Vec3 = [hand[0] + bob * 0.004, hand[1] + Math.sin(time * 3.4) * 0.005, hand[2]];
    let spin = euler([-0.2, 0.34, -0.36 + bob * 0.012]);
    if (swing) {
      const { from, to, flip } = SWINGS[swing.kind];
      const raise = smooth(0, RAISE, swing.at);
      const fall = clamp((swing.at - RAISE) / FALL);
      const back = smooth(RAISE + FALL + 0.08, RAISE + FALL + BACK, swing.at);
      const angle = lerp(from, to, fall * fall * (2.2 - 1.2 * fall)) * (1 + 0.08 * Math.sin(clamp((swing.at - RAISE - FALL) / 0.12) * Math.PI));
      // The head of the weapon goes over what it hits, so the hand is a weapon's length below it.
      const [left, top, width, height] = crop();
      const depth = 0.74;
      const x = ((left + swing.aim[0] * width) * 2 - 1) * stage.tan[0] * depth;
      const y = (1 - (top + swing.aim[1] * height) * 2) * stage.tan[1] * depth;
      const strikeHand: Vec3 = [x, y - weapon.reach, -depth];
      const away: Vec3 = [Math.sin(-from) * 0.1, 0.05, 0.06];
      const hot = raise * (1 - back);
      const pull = Math.sin(fall * Math.PI) * 0.06;
      at = add(times(at, 1 - hot), times(add(strikeHand, add(times(away, 1 - fall), [0, 0, -pull])), hot));
      spin = slerp(spin, qmul(euler([-0.5 * (1 - fall) + 0.18 * fall, 0, angle]), turn([0, 1, 0], flip ? Math.PI - 0.35 : 0.35)), hot);
    }
    at = add(at, [-shake[1] * 0.35, shake[0] * 0.3 - heavy * 0.004, 0]);
    const view = eye();
    const world = qmul(view, spin);
    const origin = add(add(stage.at, rotate(view, at)), rotate(world, times(weapon.grid.from, FINE)));
    return { mesh: weapon.mesh, model: place(origin, world, FINE), isHeld: true };
  }

  function frame(width: number, height: number) {
    aspect = width / height;
    let count = 0;
    for (const { at, size, turn: spin, rgb, isWet, left } of bits) bitAt(count++, at, size * Math.min(1, left * 2.5), spin, rgb, isWet);
    count = opened(count);

    const things: Thing[] = [];
    const show = (mesh: Mesh, grid: Grid, at: Vec3, spin: Quat) => things.push({ mesh, model: place(add(at, rotate(spin, times(grid.from, VOXEL))), spin, VOXEL) });
    for (const { nodes } of zombies)
      for (const name of PARTS) {
        const node = nodes[name];
        if (!node.isOn) continue;
        if (node.isStale && !(stage.opens && open > 0.02 && zombies[0].nodes === nodes)) {
          shaper.fill(node.mesh, meshOf(node.grid));
          node.isStale = false;
        }
        show(node.mesh, node.grid, node.at, node.turn);
      }
    for (const chunk of chunks) for (const { mesh, grid, at, turn: spin } of chunk.pieces) show(mesh, grid, add(chunk.at, rotate(chunk.turn, at)), qmul(chunk.turn, spin));
    const hand = held();
    if (hand) things.push(hand);

    const isTorch = stage.torch > 0;
    const flicker = 1 - 0.05 * Math.max(0, Math.sin(time * 23) * Math.sin(time * 7.3));
    const shot: Shot = {
      crop: crop(), tan: stage.tan, at: stage.at, turn: eye(), shake, light: stage.light, middle: stage.middle, time,
      torch: isTorch ? [look[0], 1 - look[1], stage.torch * flicker] : [0, 0, 0],
      rain: stage.rain, steam: stage.steam, blur: stage.blur, flash: flash * flash,
    };
    if (isTorch) {
      const key = stage.light.key;
      shot.light = { ...stage.light, key: { ...key, from: add(stage.at, rotate(eye(), key.from)) } };
    }
    const stale = isFieldStale;
    isFieldStale = false;
    return { shot, things, flying, count, field: [stage.middle[0], stage.middle[2], fieldSize] as Vec3, blood: stale ? field : null };
  }

  take(stage.weapon);
  stage.slots.forEach((_, slot) => born(slot, true));
  for (let i = 0; i < 20; i++) for (const zombie of zombies) moveZombie(zombie, 0.03);

  return {
    step,
    frame,
    strike,
    take,
    under,
    point(at: [number, number] | null) {
      pointer = at;
      if (at) sinceTouch = 0;
    },
    /** Makes the next one that comes, for it to be ready by then. */
    prepare: () => cast.prepare(next),
    /** Something moves fast. */
    get isBusy() {
      return swing !== null || slow > 0 || chunks.some(({ age }) => age < 1.5) || zombies.some(({ fall, gone }) => fall && gone < 1.5);
    },
    get hits() {
      return hits;
    },
    /** For the tests: who is there, and in how many pieces. */
    get state() {
      return { zombies, chunks, bits };
    },
  };
}
export type World = ReturnType<typeof makeWorld>;

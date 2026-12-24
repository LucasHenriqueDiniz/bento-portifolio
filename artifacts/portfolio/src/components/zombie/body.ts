import { chance, type Vec3 } from "./math";

/**
 * A zombie of voxels of 2 cm, with the anatomy inside, as in the game: clothes over skin, skin over flesh, and bone in
 * the middle, with a skull around a brain. Twenty parts, each a small grid that hangs from a joint of another.
 */
export const VOXEL = 0.02;
export const EMPTY = 0, SKIN = 1, FLESH = 2, BONE = 3, ORGAN = 4, BRAIN = 5, CLOTH = 6, HAIR = 7, EYE = 8;

export type Rgb = [number, number, number];
export interface Grid {
  size: Vec3;
  /** Where the corner of the first voxel is, from the joint, in voxels. */
  from: Vec3;
  kind: Uint8Array;
  rgb: Uint8Array;
}
export type PartName =
  | "hips" | "belly" | "chest" | "neck" | "head"
  | "armL" | "foreL" | "handL" | "armR" | "foreR" | "handR"
  | "legL" | "shinL" | "footL" | "legR" | "shinR" | "footR";
export interface Bone {
  name: PartName;
  parent: PartName | null;
  /** The joint, from the joint of the parent, in voxels. */
  joint: Vec3;
}

/** The left of the zombie is at x > 0, which is the right of who looks at it. */
export const BONES: Bone[] = [
  { name: "hips", parent: null, joint: [0, 0, 0] },
  { name: "belly", parent: "hips", joint: [0, 5, 0] },
  { name: "chest", parent: "belly", joint: [0, 8, 0] },
  { name: "neck", parent: "chest", joint: [0, 14, 0] },
  { name: "head", parent: "neck", joint: [0, 4, 1] },
  { name: "armL", parent: "chest", joint: [12, 12, 0] },
  { name: "foreL", parent: "armL", joint: [0, -13, 0] },
  { name: "handL", parent: "foreL", joint: [0, -12, 0] },
  { name: "armR", parent: "chest", joint: [-12, 12, 0] },
  { name: "foreR", parent: "armR", joint: [0, -13, 0] },
  { name: "handR", parent: "foreR", joint: [0, -12, 0] },
  { name: "legL", parent: "hips", joint: [4, -1, 0] },
  { name: "shinL", parent: "legL", joint: [0, -20, 0] },
  { name: "footL", parent: "shinL", joint: [0, -19, 0] },
  { name: "legR", parent: "hips", joint: [-4, -1, 0] },
  { name: "shinR", parent: "legR", joint: [0, -20, 0] },
  { name: "footR", parent: "shinR", joint: [0, -19, 0] },
];

export type HairStyle = "cap" | "curly" | "mop" | "bald";
export interface Outfit {
  top: Rgb;
  /** The other color of a plaid shirt. */
  plaid?: Rgb;
  sleeves: "long" | "short";
  trousers: Rgb;
  shoes: Rgb;
  hair: HairStyle;
  hairRgb: Rgb;
  /** How much wider than the thinnest, in voxels. */
  wide?: number;
}

/** Who walks the street of the game, by their clothes. */
export const OUTFITS: Outfit[] = [
  { top: [30, 78, 48], plaid: [12, 30, 22], sleeves: "long", trousers: [66, 84, 118], shoes: [140, 130, 112], hair: "cap", hairRgb: [40, 56, 86] },
  { top: [126, 18, 26], sleeves: "long", trousers: [34, 46, 76], shoes: [56, 38, 28], hair: "curly", hairRgb: [112, 110, 104] },
  { top: [150, 24, 28], sleeves: "short", trousers: [74, 92, 126], shoes: [100, 28, 24], hair: "bald", hairRgb: [200, 200, 200], wide: 2 },
  { top: [92, 128, 178], sleeves: "short", trousers: [24, 34, 68], shoes: [24, 24, 28], hair: "mop", hairRgb: [128, 96, 56] },
  { top: [32, 46, 118], plaid: [14, 18, 52], sleeves: "long", trousers: [72, 88, 116], shoes: [32, 30, 32], hair: "bald", hairRgb: [200, 200, 200] },
  { top: [196, 142, 34], sleeves: "short", trousers: [56, 68, 46], shoes: [50, 36, 26], hair: "mop", hairRgb: [34, 26, 24], wide: 1 },
];

const SKIN_RGB: Rgb = [156, 144, 120];
const FLESH_RGB: Rgb = [168, 30, 30];
const BONE_RGB: Rgb = [218, 208, 178];
export const BLOOD_RGB: Rgb = [122, 8, 10];

const at = ([w, h]: Vec3, x: number, y: number, z: number) => x + w * (y + h * z);
export const indexIn = (grid: Grid, x: number, y: number, z: number) => at(grid.size, x, y, z);
const inside = ([w, h, d]: Vec3, x: number, y: number, z: number) => x >= 0 && y >= 0 && z >= 0 && x < w && y < h && z < d;
export const kindAt = (grid: Grid, x: number, y: number, z: number) => (inside(grid.size, x, y, z) ? grid.kind[at(grid.size, x, y, z)] : EMPTY);

export function emptyGrid(size: Vec3, from: Vec3): Grid {
  const count = size[0] * size[1] * size[2];
  return { size, from, kind: new Uint8Array(count), rgb: new Uint8Array(count * 3) };
}
export function put(grid: Grid, x: number, y: number, z: number, kind: number, rgb: Rgb, shade = 1) {
  const { size, kind: kinds, rgb: colors } = grid;
  if (x < 0 || y < 0 || z < 0 || x >= size[0] || y >= size[1] || z >= size[2]) return;
  const i = x + size[0] * (y + size[1] * z);
  kinds[i] = kind;
  colors[i * 3] = Math.min(255, rgb[0] * shade);
  colors[i * 3 + 1] = Math.min(255, rgb[1] * shade);
  colors[i * 3 + 2] = Math.min(255, rgb[2] * shade);
}

/** Soft patches, for the skin to be blotched and the cloth to be worn instead of noisy. */
function patches(seed: number) {
  const random = chance(seed);
  const table = Array.from({ length: 512 }, random);
  return (x: number, y: number, z: number, size: number) => {
    const i = Math.floor(x / size), j = Math.floor(y / size), k = Math.floor(z / size);
    const u = x / size - i, v = y / size - j, w = z / size - k;
    let sum = 0;
    for (let n = 0; n < 8; n++) {
      const dx = n & 1, dy = (n >> 1) & 1, dz = n >> 2;
      sum += table[((i + dx) * 73 + (j + dy) * 179 + (k + dz) * 283) & 511] * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
    }
    return sum;
  };
}

interface Look {
  grid: Vec3;
  from: Vec3;
  /** Of the block inside the grid: the rest is room for hair, a nose or fingers. */
  block?: [Vec3, Vec3];
}

function shapes(wide: number): Record<string, Look> {
  const torso = (w: number, h: number, d: number, y: number): Look => ({ grid: [w + wide * 2, h, d + wide], from: [-(w / 2 + wide), y, -(d + wide) / 2] });
  return {
    hips: torso(15, 9, 10, -4),
    belly: torso(14, 10, 9, -1),
    chest: torso(19, 16, 11, -1),
    neck: { grid: [6, 7, 6], from: [-3, -2, -3] },
    head: { grid: [18, 18, 19], from: [-9, -3, -8.5], block: [[2, 2, 2], [15, 15, 14]] },
    arm: { grid: [6, 17, 6], from: [-3, -14, -3] },
    fore: { grid: [6, 14, 6], from: [-3, -13, -3] },
    hand: { grid: [7, 12, 8], from: [-3.5, -11, -4], block: [[1, 6, 1], [5, 11, 6]] },
    leg: { grid: [7, 23, 8], from: [-3.5, -20, -4] },
    shin: { grid: [7, 21, 8], from: [-3.5, -19, -4] },
    foot: { grid: [7, 5, 13], from: [-3.5, -4, -4] },
  };
}

/** One zombie, whole. The seed gives its blotches, its tears and its blood. */
export function makeBody(outfit: Outfit, seed: number): Record<PartName, Grid> {
  const looks = shapes(outfit.wide ?? 0);
  const random = chance(seed);
  const patch = patches(seed + 11);
  const parts = {} as Record<PartName, Grid>;

  for (const { name } of BONES) {
    const type = name.replace(/[LR]$/, "");
    const { grid: size, from, block } = looks[type];
    const grid = emptyGrid([...size], [...from]);
    const [low, high] = block ?? [[0, 0, 0], [size[0] - 1, size[1] - 1, size[2] - 1]];
    const [w, h, d] = [0, 1, 2].map((axis) => high[axis] - low[axis] + 1);
    const phase = random() * 100;

    const isTop = type === "belly" || type === "chest" || type === "arm" || (type === "fore" && outfit.sleeves === "long");
    const isBottom = type === "hips" || type === "leg" || type === "shin";
    const isShoe = type === "foot";
    const isLimb = type === "arm" || type === "fore" || type === "leg" || type === "shin" || type === "neck";

    for (let z = low[2]; z <= high[2]; z++)
      for (let y = low[1]; y <= high[1]; y++)
        for (let x = low[0]; x <= high[0]; x++) {
          const px = x - low[0], py = y - low[1], pz = z - low[2];
          const acrossX = Math.min(px, w - 1 - px), acrossY = Math.min(py, h - 1 - py), acrossZ = Math.min(pz, d - 1 - pz);
          // The corners of the block, for it not to look cut with a ruler.
          const edges = Number(acrossX === 0) + Number(acrossY === 0) + Number(acrossZ === 0);
          if (edges === 3 && type !== "foot") continue;
          const deep = isLimb ? Math.min(acrossX, acrossZ) : Math.min(acrossX, acrossY, acrossZ);
          const grain = 0.9 + random() * 0.2;

          // A short sleeve ends in the middle of the arm.
          const isSleeved = type !== "arm" || outfit.sleeves === "long" || y > 7;
          const dressed = (isTop && isSleeved) || isBottom || isShoe;
          if (type === "arm" && !isSleeved && deep === 0 && edges === 2) continue;

          if (deep === 0 && dressed) {
            const wear = patch(x + phase, y, z, 3.2);
            const isTorn = !isShoe && wear > 0.775 && type !== "hips";
            if (!isTorn) {
              let rgb = isShoe ? outfit.shoes : isBottom ? outfit.trousers : outfit.top;
              if (outfit.plaid && isTop) {
                const lines = Number(Math.floor((x + 40) / 3) % 2 === 0) + Number(Math.floor((y + 40) / 3) % 2 === 0);
                rgb = lines === 2 ? rgb : lines === 1 ? [(rgb[0] + outfit.plaid[0]) / 2, (rgb[1] + outfit.plaid[1]) / 2, (rgb[2] + outfit.plaid[2]) / 2] : outfit.plaid;
              }
              if (type === "hips" && py >= h - 2) rgb = [48, 34, 26];
              if (isShoe && py === 0) rgb = [38, 34, 34];
              put(grid, x, y, z, CLOTH, rgb, grain * (0.86 + wear * 0.28));
              continue;
            }
          }
          const skinDepth = dressed ? 1 : 0;
          if (deep <= skinDepth) {
            const blotch = patch(x + phase, y + 31, z, 4);
            const rgb: Rgb = blotch > 0.62 ? [142, 98, 86] : blotch < 0.36 ? [116, 120, 98] : SKIN_RGB;
            put(grid, x, y, z, SKIN, rgb, grain);
            continue;
          }

          // Inside. A limb has one bone along it; the head has a skull; the chest has ribs, a spine and what they keep.
          const [cx, cz] = [Math.abs(px - (w - 1) / 2), Math.abs(pz - (d - 1) / 2)];
          let kind = FLESH;
          if (isLimb) kind = cx <= 1 && cz <= 1 ? BONE : FLESH;
          else if (type === "head") kind = deep === 1 ? BONE : py >= 6 ? BRAIN : cx > 3 ? FLESH : BONE;
          else if (type === "chest") {
            const isSpine = pz <= 3 && cx <= 1;
            kind = isSpine || (deep === 2 && py % 3 !== 0) ? BONE : deep > 2 ? ORGAN : FLESH;
          } else if (type === "belly") kind = pz <= 3 && cx <= 1 ? BONE : deep > 2 ? ORGAN : FLESH;
          else if (type === "hips") kind = deep === 2 && py > 2 ? BONE : FLESH;
          else if (type === "foot") kind = deep >= 2 && pz > 1 ? BONE : FLESH;
                    if (kind === BONE) put(grid, x, y, z, BONE, BONE_RGB, 0.88 + random() * 0.14);
          else if (kind === BRAIN) put(grid, x, y, z, BRAIN, (x + y + z) % 3 ? [222, 150, 156] : [176, 92, 104], grain);
          else if (kind === ORGAN) put(grid, x, y, z, ORGAN, py > 7 ? [142, 40, 58] : [176, 92, 78], grain);
          else put(grid, x, y, z, FLESH, random() < 0.2 ? [104, 14, 18] : FLESH_RGB, grain);
        }

    if (type === "head") drawFace(grid, outfit, random);
    if (type === "hand") drawFingers(grid, random);
    if (type === "fore" || type === "hand" || type === "head" || type === "chest") smearBlood(grid, type, random);
    if (type === "fore" && random() < 0.6) openWound(grid, random);
    parts[name] = grid;
  }
  return parts;
}

function drawFace(grid: Grid, outfit: Outfit, random: () => number) {
  const front = 14;
  const dark: Rgb = [40, 30, 34];
  for (const x0 of [4, 10]) {
    for (let x = x0; x < x0 + 4; x++) {
      // The eyes are deep in the face, under a heavy brow.
      for (const y of [8, 9]) {
        put(grid, x, y, front, EMPTY, dark);
        put(grid, x, y, front - 1, EYE, dark);
      }
      put(grid, x, 10, front, SKIN, [84, 72, 62]);
      put(grid, x, 7, front, SKIN, [104, 78, 76]);
    }
    const eye = x0 === 4 ? 6 : 11;
    put(grid, eye, 8, front - 1, EYE, [206, 196, 150]);
  }
  // A nose, and the mouth open with some teeth left.
  for (const [y, reach] of [[8, 1], [7, 1], [6, 2], [5, 2]]) for (const x of [8, 9]) for (let z = 1; z <= reach; z++) put(grid, x, y, front + z, SKIN, [138, 120, 98]);
  for (let x = 6; x <= 11; x++) {
    for (const y of [3, 4]) {
      put(grid, x, y, front, EMPTY, dark);
      put(grid, x, y, front - 1, FLESH, y === 4 && x % 2 ? [226, 214, 176] : [70, 10, 14]);
    }
  }
  for (const x of [1, 16]) for (let y = 6; y < 10; y++) for (const z of [7, 8]) put(grid, x, y, z, SKIN, [164, 138, 122]);

  const { hair, hairRgb } = outfit;
  const on = (x: number, y: number, z: number, shade: number) => kindAt(grid, x, y, z) === EMPTY && put(grid, x, y, z, HAIR, hairRgb, shade);
  if (hair === "bald") {
    for (let i = 0; i < 26; i++) put(grid, 2 + Math.floor(random() * 14), 14 + Math.floor(random() * 2), 2 + Math.floor(random() * 13), SKIN, [150, 96, 88], 0.8 + random() * 0.3);
    return;
  }
  for (let z = 1; z <= 15; z++)
    for (let x = 1; x <= 16; x++)
      for (let y = 5; y <= 17; y++) {
        const isTop = y === 16 || y === 17;
        const isSide = x === 1 || x === 16 || z === 1 || z === 15;
        if (!isTop && !isSide) continue;
        const isFace = z === 15 && y < 12;
        if (hair === "cap") {
          // Knitted, in ribs, with its edge folded up.
          if (y < 11 && !(z === 1 && y > 7)) continue;
          if (y === 17 && (x < 4 || x > 13 || z < 4 || z > 12)) continue;
          const isFold = y < 14;
          if (z === 1 && y < 11) on(x, y, z, 0.35);
          else on(x, y, z, (isFold ? 0.78 : 0.95) + ((x + z) % 2) * 0.1 + random() * 0.08);
        } else if (hair === "curly") {
          if (isFace || (y < 8 && z > 6) || random() < (isTop && y === 17 ? 0.5 : 0.12)) continue;
          on(x, y, z, 0.6 + random() * 0.6);
        } else {
          const fringe = z === 15 ? 11 + ((x * 7) % 3) : 8 + ((x * 5 + z * 3) % 4) - (z < 5 ? 3 : 0);
          if (y < fringe || (y === 17 && (x + z) % 5 === 0)) continue;
          on(x, y, z, 0.78 + ((x * 3 + z) % 4) * 0.09);
        }
      }
}

function drawFingers(grid: Grid, random: () => number) {
  for (let f = 0; f < 4; f++) {
    const z = 1 + f * 1.6;
    const long = 5 + (f === 1 || f === 2 ? 1 : 0);
    for (let i = 0; i < long; i++) put(grid, 2 + (i > 2 ? 1 : 0), 5 - i, Math.round(z), i === long - 1 ? BONE : SKIN, SKIN_RGB, 0.85 + random() * 0.2);
  }
  for (let i = 0; i < 4; i++) put(grid, 3 + (i > 1 ? 1 : 0), 8 - i, 7, SKIN, SKIN_RGB, 0.9);
}

/** Dry blood where a zombie gets it: the hands, up the arms, and from the mouth down. */
function smearBlood(grid: Grid, type: string, random: () => number) {
  const [w, h, d] = grid.size;
  for (let z = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = at(grid.size, x, y, z);
        const kind = grid.kind[i];
        if (kind === EMPTY || kind === EYE || kind === HAIR || kind === BONE) continue;
        const near = type === "hand" ? 0.42 : type === "fore" ? Math.max(0, 0.5 - y * 0.09) : type === "head" ? (z > 12 && y < 7 ? 0.42 - Math.abs(x - 8.5) * 0.05 : 0) : z > d - 2 && y > h - 6 ? 0.2 - Math.abs(x - w / 2) * 0.03 : 0;
        if (random() < near) stain(grid, i, 0.86, random);
      }
}
/** Turns a voxel to blood, keeping a little of what it was. */
export function stain(grid: Grid, i: number, much: number, random: () => number) {
  const shade = 0.75 + random() * 0.6;
  for (let c = 0; c < 3; c++) grid.rgb[i * 3 + c] = grid.rgb[i * 3 + c] * (1 - much) + Math.min(255, BLOOD_RGB[c] * shade) * much;
}

/** An old wound down to the bone. */
function openWound(grid: Grid, random: () => number) {
  const y0 = 4 + Math.floor(random() * 4);
  for (let y = y0; y < y0 + 4; y++)
    for (let x = 1; x < 5; x++)
      for (const z of [5, 4]) {
        const i = at(grid.size, x, y, z);
        if (z === 5) grid.kind[i] = EMPTY;
        else if (x > 1 && x < 4 && y > y0 && y < y0 + 3) put(grid, x, y, z, BONE, BONE_RGB);
        else put(grid, x, y, z, FLESH, [120, 16, 20], 0.8 + random() * 0.4);
      }
}

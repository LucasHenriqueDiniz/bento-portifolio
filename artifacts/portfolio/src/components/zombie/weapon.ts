import { CLOTH, HAIR, SKIN, emptyGrid, put, type Grid, type Rgb } from "./body";
import type { Blow } from "./cut";
import { chance } from "./math";

export type WeaponName = "axe" | "machete" | "sledge";
export interface Weapon {
  /** In voxels of 1 cm, with the hand at the joint and the edge towards -x. */
  grid: Grid;
  blow: Blow;
  /** How heavy: it makes the blow slower, and what it hits goes further. */
  weight: number;
  /** From the hand to the middle of the head, in meters. */
  reach: number;
}
/** Of what is in the hand. */
export const FINE = 0.01;

const WOOD: Rgb = [168, 120, 72];
const STEEL: Rgb = [150, 156, 166];
const RED: Rgb = [172, 26, 26];
const HAND: Rgb = [176, 122, 88];

/** The fist on the handle, with the sleeve going down. */
function fist(grid: Grid, x0: number, y0: number, z0: number, random: () => number) {
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 9; x++)
      for (let z = 0; z < 9; z++) {
        const edge = Number(x === 0 || x === 8) + Number(y === 0 || y === 8) + Number(z === 0 || z === 8);
        if (edge > 1) continue;
        // The fingers, one over the other, close in front of the handle.
        put(grid, x0 + x, y0 + y, z0 + z, SKIN, HAND, (y % 2 && x < 6 ? 0.74 : 0.96) + random() * 0.08);
      }
  for (let i = 0; i < 22; i++)
    for (let x = 1; x < 8; x++)
      for (let z = 1; z < 8; z++) {
        const y = y0 - 1 - i;
        if (y >= 0) put(grid, x0 + x + Math.floor(i * 0.55), y, z0 + z + Math.floor(i * 0.2), i > 7 ? CLOTH : SKIN, i > 7 ? [54, 66, 88] : HAND, 0.9 + random() * 0.12);
      }
}

/** The fire axe of the game: a wooden handle, a red head with a pick behind, and a steel edge that opens. */
function axe(): Grid {
  const random = chance(5);
  const grid = emptyGrid([42, 98, 14], [-22, -24, -7]);
  for (let y = 0; y < 94; y++)
    for (let x = 0; x < 4; x++)
      for (let z = 0; z < 3; z++) {
        if ((x === 0 || x === 3) && (z === 0 || z === 2)) continue;
        put(grid, 20 + x, y, 6 + z, CLOTH, WOOD, 0.86 + ((x * 3 + Math.floor(y / 7)) % 3) * 0.07 + random() * 0.05);
      }
  // The head: a red body around the handle, a blade that opens like a fan to a steel edge, and a pick behind.
  for (let x = 1; x < 41; x++) {
    const out = 22 - x;
    const isEdge = out > 14;
    const [top, down] = out >= 5 ? [4 + (out - 5) ** 1.35 * 0.17, 4 + (out - 5) ** 1.35 * 0.36] : out > -5 ? [4.5, 4.5] : [4 + (out + 5) * 0.02, 3.6 + (out + 5) * 0.27];
    if (top + down < 1) continue;
    const thick = out > 17 ? 0 : isEdge ? 1 : out > 6 ? 1 : out > -6 ? 3 : 1;
    for (let y = -Math.round(down); y <= Math.round(top); y++)
      for (let z = -thick; z <= thick; z++) {
        const isBare = isEdge || out < -13 || (out > 12 && random() < 0.5);
        put(grid, x, 85 + y, 7 + z, isBare ? HAIR : CLOTH, isBare ? STEEL : RED, (out > 17 ? 1.25 : 0.82) + random() * 0.12 - (Math.abs(z) === 3 ? 0.08 : 0));
      }
  }
  fist(grid, 17, 22, 3, random);
  return grid;
}

/** A machete: a long blade that gets wider, and a dark grip. */
function machete(): Grid {
  const random = chance(9);
  const grid = emptyGrid([26, 82, 14], [-14, -24, -7]);
  for (let y = 24; y < 36; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) put(grid, 12 + x, y, 6 + z, CLOTH, [70, 46, 30], 0.8 + random() * 0.3);
  for (let y = 36; y < 80; y++) {
    const wide = 6 + (y - 36) * 0.09 - Math.max(0, y - 73) * 0.9;
    for (let x = 0; x < wide; x++) put(grid, 16 - x, y, 7, HAIR, STEEL, (x > wide - 2 ? 1.3 : 0.74) + random() * 0.12);
    put(grid, 16, y, 6, HAIR, STEEL, 0.6);
  }
  fist(grid, 9, 23, 3, random);
  return grid;
}

/** A sledgehammer. */
function sledge(): Grid {
  const random = chance(7);
  const grid = emptyGrid([40, 100, 18], [-20, -24, -9]);
  for (let y = 0; y < 98; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) put(grid, 18 + x, y, 7 + z, CLOTH, WOOD, 0.8 + random() * 0.14);
  for (let x = 0; x < 28; x++)
    for (let y = 0; y < 12; y++)
      for (let z = 0; z < 12; z++) {
        const edge = Number(y === 0 || y === 11) + Number(z === 0 || z === 11) + Number(x === 0 || x === 27);
        if (edge > 1) continue;
        put(grid, 6 + x, 84 + y, 3 + z, HAIR, x < 3 || x > 24 ? [150, 156, 166] : [72, 78, 88], 0.85 + random() * 0.2);
      }
  fist(grid, 15, 22, 4, random);
  return grid;
}

export const WEAPONS: Record<WeaponName, () => Weapon> = {
  axe: () => ({ grid: axe(), blow: { kind: "blade", deep: 9, long: 8, thick: 1 }, weight: 1, reach: 0.6 }),
  machete: () => ({ grid: machete(), blow: { kind: "blade", deep: 9, long: 13, thick: 0.4 }, weight: 0.6, reach: 0.42 }),
  sledge: () => ({ grid: sledge(), blow: { kind: "blunt", deep: 7, long: 4.6, thick: 0 }, weight: 1.6, reach: 0.66 }),
};

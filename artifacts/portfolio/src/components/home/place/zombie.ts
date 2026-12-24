/**
 * The zombie of the game in development, drawn one voxel at a time. Every blow opens it a little more, as in
 * the game: what covers it goes first, then the flesh, then the bone or a hole. This file knows nothing of the
 * screen: ZombieCard.tsx draws it.
 */

export type PartName = "legLeft" | "legRight" | "armLeft" | "torso" | "head" | "armRight";

export interface Voxel {
  x: number;
  y: number;
  color: string;
  /** Has bone under the flesh. */
  bone: boolean;
  /** 0 whole, 1 the flesh shows, 2 the bone shows. A voxel that lost everything leaves the list. */
  hurt: 0 | 1 | 2;
}

interface Part {
  voxels: Voxel[];
  blows: number;
  /** It came off the body. */
  off: boolean;
}

export interface Zombie {
  parts: Record<PartName, Part>;
  down: boolean;
}

/** A voxel that broke loose, where it was in its part. */
export type Chip = Pick<Voxel, "x" | "y" | "color">;

export const FLESH = "#a33a55";
export const BONE = "#f3e8cd";

const COLORS: Record<string, string> = {
  S: "#93b67c", s: "#7a9d69", // skin
  H: "#40304a", // hair
  E: "#ffd45e", e: "#1c1633", // one eye lit, the other one gone
  M: "#4b2440", T: "#f3e8cd", // mouth and teeth
  C: "#dc5a43", c: "#8c2f45", // the shirt
  J: "#4167a0", j: "#33538a", // the jeans
  B: "#2a2138", // the shoes
};

// One letter per voxel, `at` where its first one is in the body.
const DRAWN: Record<PartName, { at: [number, number]; rows: string[]; bones: string[] }> = {
  legLeft: {
    at: [4, 18],
    rows: ["JJJj", "JJJj", "JjJJ", "JJJj", "SSJj", "JSJJ", "JJJj", "BBBB"],
    bones: [".xx.", ".xx.", ".xx.", ".xx.", ".xx.", ".xx.", ".xx.", "...."],
  },
  legRight: {
    at: [8, 18],
    rows: ["jJJJ", "jJJJ", "JJjJ", "jJJJ", "jJJJ", "JJJJ", "jJjJ", "BBBB"],
    bones: [".xx.", ".xx.", ".xx.", ".xx.", ".xx.", ".xx.", ".xx.", "...."],
  },
  armLeft: {
    at: [0, 9],
    rows: ["CcC", "ccc", "CcC", "SSs", "SsS", "SSs", "SSS", "SsS", "SSS", "s.s"],
    bones: [".x.", ".x.", ".x.", ".x.", ".x.", ".x.", ".x.", ".x.", "xxx", "..."],
  },
  torso: {
    at: [3, 9],
    rows: ["CcCSSSSCcC", "cccCSSCccc", "CcCCcCCcCC", "CcCCcCSSCC", "ccccccSScc", "CcCCcCCcCC", "CSCCcCCcCC", "cSSccccccc", "JJJJjJJJJJ"],
    bones: ["xxxxxxxxxx", "....xx....", ".xxxxxxxx.", "....xx....", ".xxxxxxxx.", "....xx....", "..xxxxxx..", "....xx....", "..xxxxxx.."],
  },
  head: {
    at: [4, 0],
    rows: [".HHHHHH.", "HHHHHHHH", "HHSHHSHH", "HSSSSSSS", "SeeSSEES", "SeeSSEES", "sSSssSSs", "SMTMTMTS", ".sMMMMs."],
    bones: ["........", ".xxxxxx.", ".xxxxxx.", "xxxxxxxx", "x..xx..x", "x..xx..x", "xxx..xxx", ".xxxxxx.", "..xxxx.."],
  },
  armRight: {
    at: [13, 9],
    rows: ["CcC", "ccc", "CSC", "sSS", "SsS", "sSS", "SSS", "SsS", "SSS", "s.s"],
    bones: [".x.", ".x.", ".x.", ".x.", ".x.", ".x.", ".x.", ".x.", "xxx", "..."],
  },
};

/** Drawn in this order, from the back to the front. */
export const PARTS = Object.keys(DRAWN) as PartName[];

/** Blows each part takes before it comes off. Without an arm it still walks; without another part, it does not. */
const HOLDS: Record<PartName, number> = { head: 3, armLeft: 2, armRight: 2, torso: 5, legLeft: 3, legRight: 3 };
const LOSABLE: PartName[] = ["armLeft", "armRight"];

const REACH = 1.9;

/** The same for the same voxel, always, so that the edge of a wound is ragged and the tests know it. */
const ragged = (x: number, y: number) => ((x * 7 + y * 13) % 5) / 5;

export function newZombie(): Zombie {
  const parts = Object.fromEntries(
    PARTS.map((name) => {
      const { at, rows, bones } = DRAWN[name];
      const voxels = rows.flatMap((row, y) =>
        [...row].flatMap((letter, x): Voxel[] =>
          letter === "." ? [] : [{ x: at[0] + x, y: at[1] + y, color: COLORS[letter], bone: bones[y][x] === "x", hurt: 0 }],
        ),
      );
      return [name, { voxels, blows: 0, off: false }];
    }),
  );
  return { parts: parts as Zombie["parts"], down: false };
}

/** The voxel of the part nearest to a point, and how far it is. */
export function nearest({ voxels }: Part, x: number, y: number) {
  let best = { voxel: voxels[0], far: Infinity };
  for (const voxel of voxels) {
    const far = Math.hypot(voxel.x + 0.5 - x, voxel.y + 0.5 - y);
    if (far < best.far) best = { voxel, far };
  }
  return best;
}

/** One blow on a voxel of a part: the zombie after it, and what broke loose. */
export function strike(zombie: Zombie, name: PartName, { x, y }: Pick<Voxel, "x" | "y">): { zombie: Zombie; chips: Chip[] } {
  const part = zombie.parts[name];
  if (zombie.down || part.off) return { zombie, chips: [] };

  const chips: Chip[] = [];
  const voxels = part.voxels.flatMap((voxel): Voxel[] => {
    const far = Math.hypot(voxel.x - x, voxel.y - y);
    if (far > REACH + ragged(voxel.x, voxel.y)) return [voxel];
    chips.push({ x: voxel.x, y: voxel.y, color: voxel.hurt ? FLESH : voxel.color });
    // The middle of the blow goes deeper.
    const hurt = voxel.hurt + (far < 1 ? 2 : 1);
    if (hurt === 1 || (hurt === 2 && voxel.bone)) return [{ ...voxel, hurt }];
    return [];
  });
  const blows = part.blows + 1;
  const off = blows >= HOLDS[name];
  const parts = { ...zombie.parts, [name]: { voxels, blows, off } };
  return { zombie: { parts, down: off && !LOSABLE.includes(name) }, chips };
}

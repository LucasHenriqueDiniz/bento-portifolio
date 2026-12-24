import type { Vec3 } from "./math";
import type { Light } from "./renderer";
import type { WeaponName } from "./weapon";

/** A place to meet zombies in: the picture of the game behind, the light that goes with it, and who stands where. */
export interface Stage {
  /** The street, and the same street lit, for where the flashlight points. */
  picture: string;
  lit?: string;
  /** The camera that took the picture: where it was, how much it looked up, and how much it sees. */
  at: Vec3;
  pitch: number;
  tan: [number, number];
  /** The middle of what a card shows of the picture, and how near. */
  focus: [number, number];
  zoom: number;
  /** The same for a card that is not a strip. */
  tall: { focus: [number, number]; zoom: number };
  /** And for one that is taller than wide, with the words over the sky. */
  upright: { focus: [number, number]; zoom: number };
  light: Light;
  torch: number;
  rain: number;
  steam: [number, number, number];
  blur: number;
  /** Who comes, by their number in OUTFITS. */
  cast: number[];
  /** Where they stand, the best place first, and where the next one comes from. */
  slots: { at: Vec3; facing: number }[];
  door: Vec3;
  speed: number;
  /** How much they reach for you, from 0 to 1. */
  reach: number;
  /** How bent they walk: 1 when it is left out. */
  stoop?: number;
  /** Seconds until another takes the place of who fell. */
  wait: number;
  middle: Vec3;
  weapon: WeaponName;
  /** Where the hand is, from the eyes. */
  hand: Vec3 | null;
  /** How far a blow reaches, in meters. */
  far: number;
  /** How much a blow shakes the head. */
  kick: number;
  /** Where the light rests with nobody pointing, and how far it strays. */
  rest: [number, number];
  stray: [number, number];
  /** The body opens under the pointer. */
  opens?: boolean;
  /** The nearest one follows the pointer with its head. */
  watches?: boolean;
  /** Seconds without a touch until a blow comes by itself. 0 for never. */
  idle: number;
}

const STREET = { at: [0, 1.65, 0] as Vec3, pitch: 0.053, tan: [1.245, 0.7] as [number, number] };

export const STAGES = {
  /** At night, with a flashlight, one near and others coming. */
  night: {
    ...STREET,
    picture: "/games/voxel-zombie/rua-noite.webp",
    lit: "/games/voxel-zombie/rua-dia.webp",
    focus: [0.447, 0.6], zoom: 1.12, tall: { focus: [0.5, 0.55], zoom: 1.35 }, upright: { focus: [0.6, 0.5], zoom: 1 },
    light: {
      key: { from: [-0.3, 0.16, 0.1], rgb: [2.7, 2.35, 1.85], isLamp: true },
      rim: { from: [0.75, 0.5, -0.75], rgb: [0.85, 0.46, 0.2] },
      sky: [0.075, 0.075, 0.12], ground: [0.05, 0.035, 0.03],
      fog: { rgb: [0.022, 0.016, 0.018], from: 3, to: 9 }, shade: 0.72,
    },
    torch: 0.92, rain: 1, steam: [0.435, 0.63, 0.2], blur: 0,
    cast: [0, 3, 1, 4, 2, 5],
    slots: [
      { at: [0.5, 0, -1.78], facing: -0.28 },
      { at: [1.62, 0, -3], facing: -0.45 },
      { at: [0.5, 0, -5.2], facing: 0 },
    ],
    door: [0.9, 0, -9], speed: 1.25, reach: 1.35, stoop: 0.5, wait: 0.75, middle: [0.6, 0, -2.2],
    weapon: "axe", hand: [0.63, -0.56, -0.78], far: 2.6, kick: 1, rest: [0.75, 0.42], stray: [0.05, 0.07], watches: true, idle: 5.5,
  },
  /** By day, in front of the shops, with all of them coming. */
  day: {
    at: [0, 1.6, 0], pitch: -0.21, tan: [1.245, 0.7],
    picture: "/games/voxel-zombie/lojas.webp",
    focus: [0.455, 0.5], zoom: 1.1, tall: { focus: [0.555, 0.53], zoom: 1.2 }, upright: { focus: [0.66, 0.5], zoom: 1 },
    light: {
      key: { from: [0.62, 0.95, 0.42], rgb: [2.7, 2.45, 2.0] },
      rim: { from: [-0.6, 0.5, -0.8], rgb: [0.35, 0.45, 0.6] },
      sky: [0.34, 0.41, 0.54], ground: [0.13, 0.12, 0.13],
      fog: { rgb: [0.5, 0.56, 0.64], from: 8, to: 40 }, shade: 0.6,
    },
    torch: 0, rain: 0, steam: [0, 0, 0], blur: 0.12,
    cast: [0, 2, 1, 3, 4, 5],
    slots: [
      { at: [0.36, 0, -2.3], facing: -0.1 },
      { at: [1.22, 0, -2.5], facing: -0.35 },
      { at: [2.2, 0, -3], facing: -0.5 },
      { at: [1.05, 0, -3.8], facing: -0.1 },
    ],
    door: [5.2, 0, -3.6], speed: 1.3, reach: 0.55, wait: 0.7, middle: [1.1, 0, -2.6],
    weapon: "axe", hand: [0.82, -0.66, -0.8], far: 3.6, kick: 0.9, rest: [0.72, 0.45], stray: [0.08, 0.05], idle: 5,
  },
  /** At dusk, face to face, and the body opens where you point. */
  inside: {
    ...STREET, at: [0, 1.56, 0],
    picture: "/games/voxel-zombie/fim-de-tarde.webp",
    focus: [0.46, 0.5], zoom: 1.5, tall: { focus: [0.46, 0.5], zoom: 1.5 }, upright: { focus: [0.64, 0.42], zoom: 1.08 },
    light: {
      key: { from: [0.8, 0.6, 0.8], rgb: [2.3, 1.55, 1.05] },
      rim: { from: [-0.9, 0.3, -0.25], rgb: [2.6, 0.95, 0.3] },
      sky: [0.24, 0.2, 0.36], ground: [0.2, 0.1, 0.1],
      fog: { rgb: [0.09, 0.02, 0.045], from: 1.6, to: 4.2 }, shade: 0.5,
    },
    torch: 0, rain: 0, steam: [0, 0, 0], blur: 0,
    cast: [4, 1, 5, 2, 3],
    slots: [
      { at: [0.42, 0, -1.25], facing: -0.3 },
      { at: [1.35, 0, -3], facing: -0.4 },
      { at: [0.12, 0, -3.8], facing: 0.05 },
    ],
    door: [1.6, 0, -6], speed: 1.2, reach: 0.1, stoop: 0.15, wait: 0.9, middle: [0.4, 0, -1.4],
    weapon: "machete", hand: null, far: 2, kick: 0.9, rest: [0.79, 0.4], stray: [0.05, 0.13], opens: true, watches: true, idle: 0,
  },
} satisfies Record<string, Stage>;
export type StageName = keyof typeof STAGES;

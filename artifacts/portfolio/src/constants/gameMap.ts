import type { Localized } from "./voxelGame";

/** The first neighborhood of the game, in meters, as the game itself lays it out (its MapSketch.of_modules, on 2026-12-24). */

/** What a shop sells, by the color of its pencil. */
export type Trade = "food" | "health" | "tools" | "police" | "service";

export const SHOPS = {
  nails: { trade: "service", name: { pt: "Manicure", en: "Nails" } },
  deli: { trade: "food", name: { pt: "Mercearia", en: "Deli" } },
  bar: { trade: "food", name: { pt: "Bar", en: "Bar" } },
  office: { trade: "service", name: { pt: "Escritório", en: "Office" } },
  laundry: { trade: "service", name: { pt: "Lavanderia", en: "Laundry" } },
  cafe: { trade: "food", name: { pt: "Café", en: "Café" } },
  pharmacy: { trade: "health", name: { pt: "Farmácia", en: "Pharmacy" } },
  clinic: { trade: "health", name: { pt: "Clínica", en: "Clinic" } },
  gym: { trade: "service", name: { pt: "Academia", en: "Gym" } },
  police: { trade: "police", name: { pt: "Delegacia", en: "Police" } },
  pizza: { trade: "food", name: { pt: "Pizzaria", en: "Pizza" } },
  hardware: { trade: "tools", name: { pt: "Ferragens", en: "Hardware" } },
  diner: { trade: "food", name: { pt: "Lanchonete", en: "Diner" } },
  liquor: { trade: "food", name: { pt: "Bebidas", en: "Liquor" } },
  checks: { trade: "service", name: { pt: "Cheques", en: "Checks" } },
  bakery: { trade: "food", name: { pt: "Padaria", en: "Bakery" } },
} satisfies Record<string, { trade: Trade; name: Localized }>;

export type Shop = keyof typeof SHOPS;

/** The middle of each avenue, from west to east, and of each street, from north to south. */
export const AVENUES = [[-123, "Heron Av"], [-41, "Larch Av"], [41, "Finch Av"], [123, "Alder Av"]] as const;
export const STREETS = [[-58, "34 St"], [0, "33 St"], [58, "32 St"]] as const;
/** From the middle of a street to its curb. */
export const LANE = 6;
/** How deep every building goes. */
export const DEPTH = 15;

/** The buildings of each side of a block, side by side: where the row starts, and how wide each is, with its shop or a hole. */
export const ROWS: { x: number; y: number; lots: (number | [number, Shop | "empty"])[] }[] = [
  { x: -112, y: -47, lots: [[8, "cafe"], [7, "deli"], [6, "pharmacy"], [7, "clinic"], [8, "gym"], [6, "police"], [6, "pizza"], [6, "hardware"], [6, "deli"]] },
  { x: -30, y: -47, lots: [16, 9, 6, 9, 9, [11, "diner"]] },
  { x: 52, y: -47, lots: [[10, "laundry"], 10, 7, 14, 11, [8, "hardware"]] },
  { x: -112, y: -26, lots: [[6, "nails"], 8, [10, "deli"], [10, "bar"], 10, [8, "office"], [8, "laundry"]] },
  { x: -30, y: -26, lots: [[6, "diner"], [9, "liquor"], 18, 6, 9, 6, 6] },
  { x: 52, y: -26, lots: [10, 11, 10, 14, 7, [8, "office"]] },
  { x: -112, y: 11, lots: [15, 8, 6, 8, 10, 6, 7] },
  { x: -30, y: 11, lots: [18, [8, "empty"], 10, [8, "laundry"], [8, "liquor"], [8, "checks"]] },
  { x: 52, y: 11, lots: [[9, "bar"], [9, "pharmacy"], [8, "gym"], 6, [8, "empty"], [10, "hardware"], [10, "bar"]] },
  { x: -112, y: 32, lots: [6, 10, [7, "pharmacy"], 6, 14, 7, [10, "hardware"]] },
  { x: -30, y: 32, lots: [[9, "cafe"], 14, 9, 9, 10, [9, "checks"]] },
  { x: 52, y: 32, lots: [[7, "bakery"], [7, "empty"], [6, "nails"], [8, "pharmacy"], [10, "liquor"], [9, "cafe"], [6, "office"], [7, "checks"]] },
];

/** A walk that passes by every block, corner by corner. */
export const WALK: [number, number][] = [
  [66, 0], [41, 0], [-41, 0], [-41, -58], [-123, -58], [-123, 0], [-123, 58], [-41, 58], [41, 58], [123, 58], [123, 0], [123, -58], [41, -58], [41, -20],
];

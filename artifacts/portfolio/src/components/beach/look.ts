import type { Project } from "@/constants";
import type { DecorKind } from "./Decor";

/** How a project looks on the beach: the color of its sky by day, and what is lying around. */
export interface Look {
  /** Always light: the text over it is dark. At night beach.css darkens it. */
  sky: string;
  decor: DecorKind;
  colors: [string, string];
}

export const MORNING_SKY = "#a3dcef";
/** The sky of the archive goes from the first to the last as the walk reaches its end. */
export const EVENING_SKIES = ["#ffe3a9", "#ffcaa0", "#ffb3b3"];

const LOOKS: Record<string, Look> = {
  "heartopia-guide": { sky: "#ffd67a", decor: "parasol", colors: ["#f0803a", "#fffaf0"] },
  "teste-de-qi": { sky: "#c3b9ff", decor: "ball", colors: ["#6a5bea", "#ffd45e"] },
  funsona: { sky: "#a5cbff", decor: "kite", colors: ["#ff8fd0", "#2450c8"] },
  "jikan-edge": { sky: "#ffb39a", decor: "boat", colors: ["#d8402b", "#fffaf0"] },
  dropcut: { sky: "#ffc4d6", decor: "ring", colors: ["#d92f4b", "#fffaf0"] },
  clearcut: { sky: "#93dfd9", decor: "surfboard", colors: ["#147d8c", "#ffe9a8"] },
  "small-web-apps": { sky: "#ffdc9c", decor: "bucket", colors: ["#2f6fe4", "#ffb02e"] },
  calculebrasil: { sky: "#a8e6c0", decor: "castle", colors: ["#16935b", "#e0b46c"] },
  tubetrace: { sky: "#ffb9bf", decor: "starfish", colors: ["#d8283c", "#ffd9c2"] },
};

const OTHERS: Look[] = [
  { sky: "#b2e3ea", decor: "boat", colors: ["#ff6542", "#fffaf0"] },
  { sky: "#ffd9a0", decor: "bucket", colors: ["#16935b", "#ffe9a8"] },
  { sky: "#cfc4ff", decor: "ball", colors: ["#6a5bea", "#fffaf0"] },
  { sky: "#b4e8c4", decor: "parasol", colors: ["#16935b", "#fffaf0"] },
  { sky: "#ffc3b0", decor: "surfboard", colors: ["#d8402b", "#ffd45e"] },
  { sky: "#ffb8d9", decor: "ring", colors: ["#e8279a", "#fffaf0"] },
];

/** A project with no look of its own gets one from its id, so it is the same on every visit. */
export function lookOf({ id }: Pick<Project, "id">): Look {
  if (LOOKS[id]) return LOOKS[id];
  const sum = [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return OTHERS[sum % OTHERS.length];
}

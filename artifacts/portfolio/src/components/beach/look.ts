import type { Project } from "@/constants";
import type { DecorKind } from "./Decor";
import type { Place } from "./Scene";

/** How a project looks on the beach: the color and the hour of its sky, where it stands, and what is lying around. */
export interface Look {
  /** Always light: the text over it is dark. At night beach.css darkens it. */
  sky: string;
  /** Broad daylight unless it says another one. The dark theme makes a night of all of them. */
  hour?: "dawn" | "sunset" | "night";
  /** The color of the sun when it is low. */
  sun?: string;
  rain?: boolean;
  /** Something else than the open sea behind it. */
  place?: Place;
  decor: DecorKind;
  colors: [string, string];
}

export const MORNING_SKY = "#a3dcef";

// In the order of the shelf (shelf.ts), so that who walks along it goes through all kinds of places.
const LOOKS: Record<string, Look> = {
  "heartopia-guide": { sky: "#ffd67a", decor: "parasol", colors: ["#f0803a", "#fffaf0"] },
  "teste-de-qi": { sky: "#c3b9ff", hour: "night", decor: "campfire", colors: ["#ff8a3d", "#ffd45e"] },
  funsona: { sky: "#a5cbff", place: "pier", decor: "kite", colors: ["#ff8fd0", "#2450c8"] },
  "pingo-estudos": { sky: "#ffe58f", place: "island", decor: "bucket", colors: ["#e0343c", "#fffaf0"] },
  "jikan-edge": { sky: "#ffb39a", hour: "sunset", sun: "#e2492f", decor: "boat", colors: ["#d8402b", "#fffaf0"] },
  dropcut: { sky: "#ffc4d6", place: "lighthouse", decor: "ring", colors: ["#d92f4b", "#fffaf0"] },
  clearcut: { sky: "#93dfd9", place: "seafloor", decor: "coral", colors: ["#ff7a68", "#ffe9a8"] },
  "small-web-apps": { sky: "#ffdc9c", hour: "dawn", sun: "#ff9b3d", decor: "bucket", colors: ["#2f6fe4", "#ffb02e"] },
  calculebrasil: { sky: "#a8e6c0", decor: "castle", colors: ["#16935b", "#e0b46c"] },
  "lucas-ui-vault": { sky: "#9fc8f7", place: "seafloor", decor: "chest", colors: ["#c97a2b", "#ffd45e"] },
  "gold-reckon": { sky: "#efcf96", hour: "sunset", sun: "#c98a1b", decor: "chest", colors: ["#8a4b1f", "#ffd45e"] },
  "instagram-enhancer": { sky: "#f3b6ec", place: "pier", decor: "ring", colors: ["#c13aa0", "#ffd45e"] },
  "koto-by-pingo": { sky: "#ffe0d6", hour: "dawn", sun: "#e0343c", decor: "kite", colors: ["#e0343c", "#fffaf0"] },
  "weeb-profile": { sky: "#c9a5f5", hour: "night", decor: "campfire", colors: ["#ff7bb0", "#ffd45e"] },
  "adsense-site-auditor": { sky: "#bfe3a2", decor: "parasol", colors: ["#2f7de0", "#ffd45e"] },
  "word-genie": { sky: "#d2c6ff", hour: "sunset", sun: "#fff0b8", decor: "bottle", colors: ["#3aa87c", "#fffaf0"] },
  "simple-extension-boilerplate": { sky: "#9fe0f0", place: "island", decor: "bucket", colors: ["#ff6542", "#ffe9a8"] },
  tglinks: { sky: "#8fd2ff", place: "seafloor", decor: "coral", colors: ["#ffb02e", "#fff3d6"] },
  "mannco-enhancer": { sky: "#ffcf9e", place: "pier", decor: "ball", colors: ["#b8552f", "#ffe9a8"] },
  "gocronometer-mcp": { sky: "#b4e8c4", decor: "ball", colors: ["#e8622f", "#fffaf0"] },
  "bento-portfolio": { sky: "#ffc3b0", hour: "sunset", sun: "#ff6542", decor: "parasol", colors: ["#ff6542", "#fffaf0"] },
  sounddeck: { sky: "#b2d8ea", rain: true, decor: "shell", colors: ["#f2a65a", "#b8552f"] },
  "hypixel-daily-skip": { sky: "#ffd08a", hour: "night", decor: "campfire", colors: ["#ff8a3d", "#ffe08a"] },
  "context-tools": { sky: "#a9d4ff", place: "lighthouse", decor: "surfboard", colors: ["#2f6fe4", "#fffaf0"] },
  "simple-overlay-timer": { sky: "#ffd9a0", hour: "sunset", sun: "#ffb02e", decor: "castle", colors: ["#d8602b", "#e8bd74"] },
  "argo-studios": { sky: "#9db8ff", hour: "night", place: "lighthouse", decor: "boat", colors: ["#e8523a", "#fffaf0"] },
  arca: { sky: "#b7d3dd", rain: true, decor: "boat", colors: ["#a8643a", "#fffaf0"] },
  "windows-xp-online": { sky: "#8ec3ff", place: "meadow", decor: "kite", colors: ["#e8523a", "#ffd45e"] },
  "comunica-mulher": { sky: "#d9b8f2", hour: "dawn", sun: "#ff9d6e", place: "lighthouse", decor: "starfish", colors: ["#8a3fc0", "#ffd9f0"] },
  itemmarketcap: { sky: "#8fdcc8", place: "seafloor", decor: "chest", colors: ["#a8643a", "#ffd45e"] },
  "include-gurias": { sky: "#ffc0dc", hour: "dawn", sun: "#ff7d9c", place: "island", decor: "kite", colors: ["#e8279a", "#ffd45e"] },
  "resgate-rs": { sky: "#c2d6dc", rain: true, place: "lighthouse", decor: "ring", colors: ["#e8442f", "#fffaf0"] },
  botschannel: { sky: "#8fe0d0", hour: "night", decor: "campfire", colors: ["#ff8a3d", "#ffd45e"] },
};

const OTHERS: Look[] = [
  { sky: "#b2e3ea", place: "pier", decor: "boat", colors: ["#ff6542", "#fffaf0"] },
  { sky: "#ffd9a0", hour: "sunset", sun: "#ffb02e", decor: "bucket", colors: ["#16935b", "#ffe9a8"] },
  { sky: "#cfc4ff", hour: "night", decor: "campfire", colors: ["#ff8a3d", "#ffd45e"] },
  { sky: "#b4e8c4", place: "island", decor: "shell", colors: ["#f2a65a", "#b8552f"] },
  { sky: "#8fdcc8", place: "seafloor", decor: "coral", colors: ["#ff7a68", "#ffe9a8"] },
  { sky: "#ffb8d9", hour: "dawn", sun: "#ff7d9c", decor: "ring", colors: ["#e8279a", "#fffaf0"] },
];

/** A project with no look of its own gets one from its id, so it is the same on every visit. */
export function lookOf({ id }: Pick<Project, "id">): Look {
  if (LOOKS[id]) return LOOKS[id];
  const sum = [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return OTHERS[sum % OTHERS.length];
}

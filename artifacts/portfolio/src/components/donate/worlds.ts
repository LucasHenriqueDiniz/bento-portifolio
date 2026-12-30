import { funsona } from "./funsona";
import { heartopia } from "./heartopia";
import { jikan } from "./jikan";
import { pingo } from "./pingo";
import type { World } from "./world";

/** The worlds that are made, by the slug of the cause. The projects that are not here have the beach. */
export const WORLDS: Partial<Record<string, World>> = { funsona, heartopia, jikan, pingo };

import type { ComponentType, ReactNode } from "react";
import type { WayId } from "./Ways";

/** What each part of a world knows of the reader. */
export interface WorldPart {
  isEn: boolean;
  /** The way to give under the pointer or in focus. */
  pointed: WayId | null;
  /** They just copied the Pix code: whoever is there is glad. */
  isGlad: boolean;
}

/**
 * The place of a project with a donate page of its own making, drawn after its site: what is behind, what stands on the
 * ground beside the words, and the counter with the ways to give. Its colors are in a file of CSS beside it.
 */
export interface World {
  /** It is night there whatever the theme is, so what is written on its sky is light. */
  atNight?: boolean;
  Land: ComponentType;
  Aside: ComponentType<WorldPart>;
  Counter: ComponentType<WorldPart & { children: ReactNode }>;
}

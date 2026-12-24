import type { ComponentType } from "react";
import { lazyPage } from "@/lib/lazyPage";
import Home from "@/pages/home";

/**
 * Every page of the site, by its address as the router reads it. Home is the page most visits open
 * and stays in the main bundle. The others are each a file of their own, so what is heavy in them
 * (gsap, the resume, the gallery) stays out of it.
 *
 * A new page also goes in functions/lib/pages.ts, or it answers 404.
 */
export const PAGES: Record<string, ComponentType> = {
  "/": Home,
  // One page for the map and for each project, so that going from one to the other keeps it on the screen.
  "/projects/:id?": lazyPage(() => import("@/pages/projects")),
  "/resume": lazyPage(() => import("@/pages/resume")),
  "/donate": lazyPage(() => import("@/pages/donate")),
  "/donate/:cause": lazyPage(() => import("@/pages/donate-cause")),
  "/apps/:app": lazyPage(() => import("@/pages/app")),
  "/contact": lazyPage(() => import("@/pages/contact")),
  "/gallery": lazyPage(() => import("@/pages/gallery")),
  "/games/voxel-zombie": lazyPage(() => import("@/pages/voxel-game")),
};

export const NotFound = lazyPage(() => import("@/pages/not-found"));

const pageAt = (address: string): ComponentType =>
  Object.entries(PAGES).find(([path]) =>
    new RegExp(`^${path.replace(/\/:\w+\?/g, "(/[^/]+)?").replace(/:\w+/g, "[^/]+")}/?$`, "i").test(address)
  )?.[1] ?? NotFound;

/** Brings the code of the page at an address, for it to render at once. */
export async function preloadPage(address: string): Promise<void> {
  const page = pageAt(address);
  if ("preload" in page) await (page as ReturnType<typeof lazyPage>).preload();
}

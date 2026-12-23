import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersStill } from "@/lib/motion";
import { ENTRANCES, SETTLE, type EntranceName, type Move } from "./entrances";
import { SHELF } from "./shelf";

const WALK_MS = 620;
/** How far down a project the crab gets out of the way of the words. */
const READING_FROM = 90;

interface Trip {
  /** Where the visitor is: a project's id, or "" for the map. */
  at: string;
  /** Where they are coming from, until they arrive. */
  from: string | null;
}

/**
 * Moves the visitor between the map and the projects without changing pages: into a project and back as
 * entrances.ts has it, and from one project to the next walking along the beach. What leaves stays in the
 * page, fixed where it was, until the other is in place.
 */
export function useTravel(world: RefObject<HTMLElement | null>, { at, from }: Trip, entrance: EntranceName, onArrive: () => void) {
  const scrolled = useRef({ now: 0, map: 0 });
  const arrive = useRef(onArrive);
  arrive.current = onArrive;

  useEffect(() => {
    const root = world.current;
    const onScroll = () => {
      scrolled.current.now = window.scrollY;
      if (!root) return;
      const read = at === "" ? 0 : Math.min(window.scrollY, window.innerHeight);
      root.querySelectorAll<HTMLElement>(".beach-sea, .world-sand, .beach-weeds").forEach(({ style }) => style.setProperty("--read", `${read}px`));
      root.toggleAttribute("data-reading", read > READING_FROM);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [world, at]);

  useLayoutEffect(() => {
    const root = world.current;
    if (from === null || !root) return;
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-part="${name || "map"}"]`);
    const [leaving, coming] = [part(from), part(at)];
    if (!leaving || !coming) return arrive.current();

    const left = scrolled.current.now;
    if (from === "") scrolled.current.map = left;
    const still = prefersStill() || !root.animate;
    if (!still) root.dataset.travels = ""; // Before anything is measured: a new place of the scene comes in from there (beach.css).

    Object.assign(leaving.style, { position: "fixed", insetInline: "0", top: `${-left}px`, pointerEvents: "none" });
    window.scrollTo({ top: at === "" ? scrolled.current.map : 0, behavior: "instant" });
    const sign = signOf(root, at === "" ? from : at);
    if (at === "" && sign) bringIntoSight(root, sign);

    // Whoever reads by keyboard or by ear goes along: to the project's name, and back to the sign it opened from.
    const focus = at === "" ? sign?.querySelector<HTMLElement>("a") : coming.querySelector("h1");
    focus?.focus({ preventScroll: true });

    const tidy = () => {
      Object.assign(leaving.style, { position: "", insetInline: "", top: "", pointerEvents: "" });
      root.querySelectorAll<HTMLElement>(".sign").forEach(({ dataset }) => {
        delete dataset.open;
        delete dataset.rising;
      });
      delete root.dataset.travels;
    };
    if (still) {
      arrive.current();
      return tidy;
    }

    const running: Animation[] = [];
    const move = (element: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (element) running.push(element.animate(frames, { easing: SETTLE, fill: "both", ...options }));
    };
    if (from === "") ENTRANCES[entrance].open({ root, map: leaving, view: coming, sign, read: 0, move });
    else if (at === "") ENTRANCES[entrance].close({ root, map: coming, view: leaving, sign, read: left, move });
    else walk(root, leaving, coming, SHELF.findIndex(({ id }) => id === at) > SHELF.findIndex(({ id }) => id === from) ? 1 : -1, move);

    let isOver = false;
    void Promise.all(running.map(({ finished }) => finished)).then(
      () => !isOver && arrive.current(),
      () => {} // Another trip began before this one ended.
    );
    return () => {
      isOver = true;
      running.forEach((animation) => animation.cancel());
      tidy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a trip goes on the way it began
  }, [world, at, from]);
}

const signOf = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`.sign[data-id="${CSS.escape(id)}"]:not([data-out])`);

function bringIntoSight(root: HTMLElement, sign: HTMLElement) {
  const { top, bottom, height } = sign.getBoundingClientRect();
  const shore = root.querySelector(".shore")?.getBoundingClientRect().top ?? window.innerHeight;
  const find = root.querySelector(".world-find")?.getBoundingClientRect().bottom ?? 0;
  if (top < find || bottom > shore) window.scrollBy({ top: top - (find + shore - height) / 2, behavior: "instant" });
}

function walk(root: HTMLElement, leaving: HTMLElement, coming: HTMLElement, way: 1 | -1, move: Move) {
  const width = root.clientWidth;
  move(leaving, [{ transform: "none" }, { transform: `translateX(${-way * width}px)` }], { duration: WALK_MS });
  move(coming, [{ transform: `translateX(${way * width}px)` }, { transform: "none" }], { duration: WALK_MS });
  // What is nearer passes faster.
  move(coming.querySelector(".beach-gallery"), [{ transform: `translateX(${way * width * 0.22}px)` }, { transform: "none" }], { duration: WALK_MS + 140 });
  move(coming.querySelector(".beach-show > .beach-decor"), [{ transform: `translateX(${way * width * 0.5}px)` }, { transform: "none" }], { duration: WALK_MS + 220 });
  // The waves repeat every 240px, so they end as they began.
  move(root.querySelector(".beach-wave-near"), [{ transform: "none" }, { transform: `translateX(${way > 0 ? -240 : 0}px)` }].map((frame, i) => (way > 0 ? frame : { transform: i ? "none" : "translateX(-240px)" })), { duration: WALK_MS, fill: "none" });
}

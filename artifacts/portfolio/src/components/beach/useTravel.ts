import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersStill } from "@/lib/motion";
import { SHELF } from "./shelf";

const SETTLE = "cubic-bezier(0.32, 0.9, 0.26, 1)";
const OPEN_MS = 640;
const CLOSE_MS = 520;
const WALK_MS = 620;
/** How far down a project the crab gets out of the way of the words. */
const READING_FROM = 90;

interface Trip {
  /** Where the visitor is: a project's id, or "" for the map. */
  at: string;
  /** Where they are coming from, until they arrive. */
  from: string | null;
}

/** What makes `element`, once in its place, look as if it still were at `spot`, going by the part of it that is alike. */
function fromSpot(element: HTMLElement, alike: Element, spot: DOMRect): string {
  const box = element.getBoundingClientRect();
  const part = alike.getBoundingClientRect();
  const scale = spot.width / part.width;
  return `translate(${spot.left - box.left - (part.left - box.left) * scale}px, ${spot.top - box.top - (part.top - box.top) * scale}px) scale(${scale})`;
}

/**
 * Moves the visitor between the map and the projects without changing pages: a sign grows until it is the
 * project's own board, and goes back to being that sign, and from one project to the next the view walks
 * along the beach. What leaves stays in the page, fixed where it was, until the other is in place.
 */
export function useTravel(world: RefObject<HTMLElement | null>, { at, from }: Trip, onArrive: () => void) {
  const scrolled = useRef({ now: 0, map: 0 });
  const arrive = useRef(onArrive);
  arrive.current = onArrive;

  useEffect(() => {
    const root = world.current;
    const onScroll = () => {
      scrolled.current.now = window.scrollY;
      if (!root) return;
      const read = at === "" ? 0 : Math.min(window.scrollY, window.innerHeight);
      root.querySelectorAll<HTMLElement>(".beach-sea, .world-sand").forEach(({ style }) => style.setProperty("--read", `${read}px`));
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

    Object.assign(leaving.style, { position: "fixed", insetInline: "0", top: `${-left}px`, pointerEvents: "none" });
    window.scrollTo({ top: at === "" ? scrolled.current.map : 0, behavior: "instant" });
    const sign = signOf(root, at === "" ? from : at);
    if (at === "" && sign) bringIntoSight(root, sign);

    // Whoever reads by keyboard or by ear goes along: to the project's name, and back to the sign it opened from.
    const focus = at === "" ? sign?.querySelector<HTMLElement>("a") : coming.querySelector("h1");
    focus?.focus({ preventScroll: true });

    const tidy = () => {
      Object.assign(leaving.style, { position: "", insetInline: "", top: "", pointerEvents: "" });
      root.querySelectorAll<HTMLElement>(".sign[data-open]").forEach((element) => delete element.dataset.open);
      delete root.dataset.travels;
    };
    if (still) {
      arrive.current();
      return tidy;
    }

    root.dataset.travels = "";
    const running: Animation[] = [];
    const move = (element: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (element) running.push(element.animate(frames, { easing: SETTLE, fill: "both", ...options }));
    };
    if (from === "") open(root, leaving, coming, sign, move);
    else if (at === "") close(root, leaving, coming, sign, left, move);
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
  }, [world, at, from]);
}

type Move = (element: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) => void;

const signOf = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`.sign[data-id="${CSS.escape(id)}"]:not([data-out])`);

function bringIntoSight(root: HTMLElement, sign: HTMLElement) {
  const { top, bottom, height } = sign.getBoundingClientRect();
  const shore = root.querySelector(".shore")?.getBoundingClientRect().top ?? window.innerHeight;
  const find = root.querySelector(".world-find")?.getBoundingClientRect().bottom ?? 0;
  if (top < find || bottom > shore) window.scrollBy({ top: top - (find + shore - height) / 2, behavior: "instant" });
}

/** The way the rest of the beach moves around the sign that becomes a board, and the board a sign. */
function cameraTo(signs: HTMLElement, sign: DOMRect, board: DOMRect) {
  const box = signs.getBoundingClientRect();
  const [x, y] = [sign.left + sign.width / 2, sign.top + sign.height / 2];
  const zoom = Math.min(3.2, board.width / sign.width);
  return {
    transformOrigin: `${x - box.left}px ${y - box.top}px`,
    transform: `translate(${board.left + board.width / 2 - x}px, ${board.top + board.height / 2 - y}px) scale(${zoom})`,
  };
}

/** The title and the search. On a phone they have no box around them (beach.css). */
const topOf = (map: HTMLElement) => {
  const top = map.querySelector(".world-top")!;
  return getComputedStyle(top).display === "contents" ? [...top.children] : [top];
};

const wordsOf = (view: HTMLElement) => view.querySelectorAll(".beach-text > :not(h1), .beach-thumbs, .beach-screen > button, .beach-many");

function open(root: HTMLElement, map: HTMLElement, view: HTMLElement, sign: HTMLElement | null, move: Move) {
  const signs = map.querySelector<HTMLElement>(".world-signs")!;
  const board = view.querySelector<HTMLElement>(".beach-gallery")!;
  const screen = view.querySelector(".beach-screen")!;
  const picture = sign?.querySelector(".sign-board")?.getBoundingClientRect();

  if (sign && picture) {
    sign.dataset.open = "";
    move(board, [{ transform: fromSpot(board, screen, picture), transformOrigin: "0 0", rotate: "0deg" }, { transform: "none", transformOrigin: "0 0" }], { duration: OPEN_MS });
    const title = view.querySelector("h1")!;
    const name = sign.querySelector(".sign-name")!;
    const scale = parseFloat(getComputedStyle(name).fontSize) / parseFloat(getComputedStyle(title).fontSize);
    const [to, start] = [title.getBoundingClientRect(), name.getBoundingClientRect()];
    move(title, [{ transform: `translate(${start.left - to.left}px, ${start.top - to.top}px) scale(${scale})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: OPEN_MS });
    const camera = cameraTo(signs, picture, screen.getBoundingClientRect());
    move(signs, [{ transform: "none", transformOrigin: camera.transformOrigin, opacity: 1 }, { opacity: 0, offset: 0.55 }, { ...camera, opacity: 0 }], { duration: OPEN_MS });
  } else {
    move(view.querySelector(".beach-show"), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 320 });
    move(signs, [{ opacity: 1 }, { opacity: 0 }], { duration: 240 });
  }
  move(map.querySelector(".world-things"), [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
  topOf(map).forEach((element) => move(element, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-30px)" }], { duration: 260 }));
  wordsOf(view).forEach((words, i) => move(words, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 270 + i * 45 }));
  move(view.querySelector(".beach-show > .beach-decor"), [{ transform: "translateY(70px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 280 });
  move(view.querySelector(".beach-ground"), [{ transform: "translateY(90px)" }, { transform: "none" }], { duration: OPEN_MS });
  lowerSand(root, map.querySelector(".world-ground")!.getBoundingClientRect().top, null, 0, OPEN_MS, move);
}

function close(root: HTMLElement, view: HTMLElement, map: HTMLElement, sign: HTMLElement | null, read: number, move: Move) {
  const signs = map.querySelector<HTMLElement>(".world-signs")!;
  const board = view.querySelector<HTMLElement>(".beach-gallery")!;
  const screen = view.querySelector(".beach-screen")!;
  const picture = sign?.querySelector(".sign-board")?.getBoundingClientRect();

  if (sign && picture) {
    sign.dataset.open = "";
    move(board, [{ transform: "none", transformOrigin: "0 0" }, { transform: fromSpot(board, screen, picture), transformOrigin: "0 0", rotate: "0deg" }], { duration: CLOSE_MS });
    const camera = cameraTo(signs, picture, screen.getBoundingClientRect());
    move(signs, [{ ...camera, opacity: 0 }, { opacity: 0, offset: 0.25 }, { transform: "none", transformOrigin: camera.transformOrigin, opacity: 1 }], { duration: CLOSE_MS });
    move(view.querySelector("h1"), [{ opacity: 1 }, { opacity: 0 }], { duration: 170 });
  } else {
    move(view.querySelector(".beach-show"), [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    move(signs, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 100 });
  }
  wordsOf(view).forEach((words) => move(words, [{ opacity: 1 }, { opacity: 0 }], { duration: 150 }));
  move(view.querySelector(".beach-show > .beach-decor"), [{ transform: "none", opacity: 1 }, { transform: "translateY(70px)", opacity: 0 }], { duration: 260 });
  move(view.querySelector(".beach-ground"), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  move(map.querySelector(".world-things"), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 220 });
  topOf(map).forEach((element) => move(element, [{ opacity: 0, transform: "translateY(-30px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: 160 }));
  lowerSand(root, null, map.querySelector(".world-ground")!.getBoundingClientRect().top, read, CLOSE_MS, move);
}

/** Down by the sign the sand is lower on the screen than from above. A null is where beach.css has it, less what was read. */
function lowerSand(root: HTMLElement, from: number | null, to: number | null, read: number, duration: number, move: Move) {
  const rest = "translateY(calc(var(--shore-at)))";
  const at = (top: number | null) => (top === null ? rest : `translateY(${Math.max(0, top)}px)`);
  const sea = (top: number | null) => (top === null ? "translateY(calc(var(--shore-at) - var(--sea)))" : `translateY(calc(${Math.max(0, top)}px - var(--sea)))`);
  const other = root.dataset.at === "map" ? "var(--shore-open)" : "var(--shore-map)";
  const old = (now: string) => now.replace("var(--shore-at)", `${other} - ${Math.min(read, window.innerHeight)}px`);
  move(root.querySelector(".world-sand"), [{ transform: from === null ? old(rest) : at(from) }, { transform: at(to) }], { duration });
  move(root.querySelector(".beach-sea"), [{ transform: from === null ? old(sea(null)) : sea(from) }, { transform: sea(to) }], { duration });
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

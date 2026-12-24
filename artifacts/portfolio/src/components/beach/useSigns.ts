import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersStill } from "@/lib/motion";
import { fitSigns } from "./fit";

/** From this width on every sign is in sight at once; on a narrower screen the page scrolls. */
const ALL_IN_SIGHT = "(min-width: 900px)";
const FEW = 14;
const TABLET = "(min-width: 640px)";

const GROW = "cubic-bezier(0.3, 1.25, 0.45, 1)";
const SINK_MS = 340;
const MOVE_MS = 520;

/** Where a sign is on the ground, whatever is moving it: the list itself is wider with some filters than with others. */
interface Spot {
  left: number;
  top: number;
  width: number;
  height: number;
}

const spotOf = (sign: HTMLElement): Spot => {
  const list = sign.parentElement!;
  return { left: list.offsetLeft + sign.offsetLeft, top: list.offsetTop + sign.offsetTop, width: sign.offsetWidth, height: sign.offsetHeight };
};

/** Makes the signs there are as large as the screen allows. Without a filter beach.css does it alone, before React. */
function arrange(list: HTMLElement, count: number, filtered: boolean) {
  list.style.removeProperty("--cols");
  list.style.removeProperty("--sign");
  list.toggleAttribute("data-filtered", filtered);
  if (!filtered || count === 0) return;
  if (!window.matchMedia(ALL_IN_SIGHT).matches) {
    list.style.setProperty("--cols", count === 1 ? "1" : count <= FEW ? "2" : window.matchMedia(TABLET).matches ? "5" : "3");
    return;
  }
  const ground = list.parentElement!;
  const style = getComputedStyle(ground);
  const { columnGap } = getComputedStyle(list);
  const { columns, sign } = fitSigns(count, {
    width: ground.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
    height: window.innerHeight - ground.offsetTop - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom),
    gap: { x: parseFloat(columnGap) || 0, y: parseFloat(style.getPropertyValue("--row")) || 0 },
  });
  list.style.setProperty("--cols", String(columns));
  list.style.setProperty("--sign", `${sign}px`);
}

/**
 * Shows what a filter found at once: the signs it leaves out sink into the sand, the ones it keeps come
 * together and grow, and the ones it brings back rise. All of them stay in the page: `data-out` hides one.
 */
export function useSigns(list: RefObject<HTMLUListElement | null>, found: string[], filtered: boolean, away: boolean) {
  const spots = useRef(new Map<string, Spot>());
  const wasAway = useRef(away);
  const isFirst = useRef(true);
  const key = found.join();

  useLayoutEffect(() => {
    const element = list.current;
    // Coming back, the camera is what moves (entrances.ts): the signs are where they will be.
    const isBack = wasAway.current;
    wasAway.current = away;
    if (!element || away) return;
    const isArrival = isFirst.current;
    isFirst.current = false;
    const signs = [...element.querySelectorAll<HTMLElement>(".sign")];
    const before = spots.current;
    arrange(element, found.length, filtered);
    const shown = new Set(found);
    const after = new Map(signs.filter((sign) => shown.has(sign.dataset.id!)).map((sign) => [sign.dataset.id!, spotOf(sign)]));
    spots.current = after;
    if (isBack || (isArrival && !filtered)) return;
    if (prefersStill() || !element.animate || same(before, after)) return;

    const running: Animation[] = [];
    const sinking: HTMLElement[] = [];
    for (const sign of signs) {
      const id = sign.dataset.id!;
      const body = sign.firstElementChild!;
      const [from, to] = [before.get(id), after.get(id)];
      const delay = Math.random() * 110;
      if (from && to) {
        const move = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
        running.push(sign.animate([{ transform: move, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: MOVE_MS, delay: 90, easing: GROW, fill: "backwards" }));
      } else if (from) {
        sinking.push(sign);
        sign.dataset.sinking = "";
        Object.assign(sign.style, { left: `${from.left - element.offsetLeft}px`, top: `${from.top - element.offsetTop}px`, width: `${from.width}px`, height: `${from.height}px` });
        const sink = body.animate([{ transform: "none" }, { transform: "translateY(112%) rotate(3deg)" }], { duration: SINK_MS, delay, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)", fill: "both" });
        sink.onfinish = () => rest(sign);
        running.push(sink);
      } else if (to) {
        sign.dataset.rising = "";
        const rise = body.animate([{ transform: "translateY(112%)" }, { transform: "none" }], { duration: 480, delay: 140 + delay, easing: GROW, fill: "backwards" });
        rise.onfinish = () => delete sign.dataset.rising;
        running.push(rise);
      }
    }
    return () => {
      running.forEach((animation) => animation.cancel());
      signs.forEach(rest);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is what is in `found`
  }, [list, key, filtered, away]);

  useEffect(() => {
    const onResize = () => {
      const element = list.current;
      if (!element || away) return;
      arrange(element, element.querySelectorAll(".sign:not([data-out])").length, filtered);
      spots.current = new Map([...element.querySelectorAll<HTMLElement>(".sign:not([data-out])")].map((sign) => [sign.dataset.id!, spotOf(sign)]));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [list, filtered, away]);
}

function rest(sign: HTMLElement) {
  delete sign.dataset.sinking;
  delete sign.dataset.rising;
  Object.assign(sign.style, { left: "", top: "", width: "", height: "" });
}

const same = (one: Map<string, Spot>, other: Map<string, Spot>) =>
  one.size === other.size && [...one].every(([id, { left, top, width }]) => {
    const spot = other.get(id);
    return spot?.left === left && spot.top === top && spot.width === width;
  });

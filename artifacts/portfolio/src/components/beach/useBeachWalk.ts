import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { between, crabSpot, layOut, limit, pageBeyond, progressAt, restAfterThrow, restFor, smooth, type Place } from "./walk";

/**
 * When the beach is walked sideways; otherwise it is a page that goes down, with the same content.
 * beach.css has the same condition: keep the two alike.
 */
export const WALK_MEDIA = "(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 520px)";

const WIDE = 900;
/** What the crab measures next to its name in the sand, on a phone and on a wider screen. */
const CRAB_WIDTH = { narrow: 64, wide: 92 };

interface Beach {
  /** Everything: it has the height the page scrolls. */
  root: RefObject<HTMLElement | null>;
  /** What stays on the screen while the page scrolls. */
  stage: RefObject<HTMLDivElement | null>;
  /** What moves sideways in it. Each place in it has `data-place`. */
  track: RefObject<HTMLDivElement | null>;
  /** The names in the sand, one per place. */
  names: RefObject<HTMLOListElement | null>;
  /** What the crab is in. */
  crab: RefObject<HTMLDivElement | null>;
}

interface BeachMap {
  walks: boolean;
  /** Pixels the page scrolls for each pixel walked. */
  pace: number;
  /** How far each place is: walked, or down the page. */
  at: number[];
  /** Where a walk may stop: every panel and every column of signs. */
  rests: number[];
  /** Where the arrows stop: every panel and every screenful of signs. */
  pages: number[];
  /** The middle of each name, along the row of names. */
  middles: number[];
  width: number;
  crabWidth: number;
}

const NOWHERE: BeachMap = { walks: false, pace: 1, at: [0], rests: [0], pages: [0], middles: [0], width: 1, crabWidth: 1 };

/** The left edge of an element along the track, whatever is animating around or rotating it. */
function leftIn(track: HTMLElement, element: HTMLElement): number {
  let left = 0;
  for (let part: HTMLElement | null = element; part && part !== track; part = part.offsetParent as HTMLElement | null) left += part.offsetLeft;
  return left;
}

function survey({ root, stage, track, names, crab }: Beach, places: Place[]): BeachMap {
  const elements = track.current ? [...track.current.querySelectorAll<HTMLElement>("[data-place]")] : [];
  if (!root.current || !stage.current || !track.current || !crab.current || elements.length !== places.length) return NOWHERE;

  const walks = window.matchMedia(WALK_MEDIA).matches;
  const width = stage.current.clientWidth;
  const crabWidth = crab.current.offsetWidth || 1;
  const list = names.current;
  const middles = list ? [...list.children].map((name) => (name as HTMLElement).offsetLeft + (name as HTMLElement).offsetWidth / 2) : [];

  if (!walks) {
    root.current.style.removeProperty("--walk");
    // Where the page is once each place is in sight, below the header.
    const tops = elements.map((element) => {
      const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
      return Math.max(0, element.getBoundingClientRect().top + window.scrollY - margin);
    });
    return { walks, pace: 1, at: tops, rests: tops, pages: tops, middles, width, crabWidth };
  }

  const lefts = elements.map((element) => leftIn(track.current!, element));
  const end = Math.max(0, track.current.offsetWidth - width);
  const archive = track.current.querySelector<HTMLElement>("[data-archive]");
  const archiveLeft = archive ? leftIn(track.current, archive) : end;
  const gutter = Number.parseFloat(getComputedStyle(elements[0]).paddingLeft) || 0;
  const { at, rests, pages } = layOut(places, lefts, { archiveLeft, end, width, gutter });

  const pace = Math.min(1, (window.innerHeight * 0.9) / width);
  root.current.style.setProperty("--walk", `${Math.round(end * pace)}px`);
  return { walks, pace, at, rests, pages, middles, width, crabWidth };
}

/**
 * Walks the beach: the page scrolls down as any page, and that takes the visitor sideways. It moves
 * the elements itself, because a render of React for each frame would be too slow, and it only tells
 * React which place is the current one.
 */
export function useBeachWalk(beach: Beach, places: Place[]) {
  const [current, setCurrent] = useState(0);
  const [resting, setResting] = useState(true);
  const map = useRef(NOWHERE);
  const go = useRef<(i: number, instant?: boolean) => void>(() => {});
  const turn = useRef<(direction: 1 | -1) => void>(() => {});
  const wasAt = useRef<string | null>(null);

  useLayoutEffect(() => {
    const { stage, track, names, crab } = beach;
    let frame = 0;
    let rest = 0;
    let settling: ReturnType<typeof setTimeout> | undefined;
    let touching = false;
    let drag: { from: number; scroll: number; moved: boolean; last: number; time: number; speed: number } | null = null;
    // The place that was asked for by its name: the walk ends there, though it is not where one would stop.
    let asked: { at: number; i: number; there: boolean } | null = null;
    const step = { walked: 0, before: null as number | null, stride: 0, lean: 0 };
    let paintedAt: number | null = null;

    const position = () => (map.current.walks ? window.scrollY / map.current.pace : window.scrollY + window.innerHeight * 0.4);

    const progress = (x: number): number => {
      const { at, walks } = map.current;
      if (asked && Math.abs(asked.at - x) < 2) {
        asked.there = true;
        return asked.i;
      }
      if (asked?.there) asked = null;
      if (!walks) return Math.max(0, at.findLastIndex((top) => top <= x));
      return progressAt(at, x);
    };

    const paint = () => {
      frame = 0;
      const { walks, middles, width, crabWidth } = map.current;
      if (!stage.current || !track.current || !crab.current) return;
      const x = position();
      const p = limit(progress(x), 0, places.length - 1);
      const i = Math.min(Math.floor(p), places.length - 1);
      const next = Math.min(i + 1, places.length - 1);
      const t = p - i;
      const wide = width >= WIDE;

      track.current.style.transform = walks ? `translate3d(${-x}px,0,0)` : "";
      const scene = stage.current.querySelector<HTMLElement>(".beach-scene");
      scene?.style.setProperty("--sky-a", places[i].sky);
      scene?.style.setProperty("--sky-b", places[next].sky);
      scene?.style.setProperty("--sky-t", `${(t * 100).toFixed(1)}%`);
      scene?.style.setProperty("--day", (places.length > 1 ? p / (places.length - 1) : 0).toFixed(3));
      stage.current.querySelectorAll<HTMLElement | SVGElement>("[data-drift]").forEach((element) => {
        const slid = walks ? x * Number(element.dataset.drift) : 0;
        element.style.transform = `translate3d(${-(element.dataset.every ? slid % Number(element.dataset.every) : slid)}px,0,0)`;
      });

      // The crab: large at the start, then beside the name of where it is.
      const spot = walks ? between(crabSpot(places, i, wide), crabSpot(places, next, wide), smooth(t)) * width : width / 2;
      const small = CRAB_WIDTH[wide ? "wide" : "narrow"] / crabWidth;
      const size = walks ? between(1, small, smooth(limit(p / 0.85, 0, 1))) : small;
      crab.current.style.transform = `translate3d(${spot - crabWidth / 2}px,0,0) scale(${size})`;
      const walked = (walks ? x : 0) + spot;
      const moved = step.before === null ? 0 : walked - step.before;
      // Only on the way: whoever is standing still may be looking along the names by hand.
      if (names.current && middles.length > next && paintedAt !== x) {
        names.current.scrollLeft = between(middles[i], middles[next], smooth(t)) - spot;
      }
      paintedAt = x;
      step.before = walked;
      step.walked += moved;
      step.stride = walks ? between(step.stride, limit(Math.abs(moved) / 7, 0, 1), 0.22) : 0;
      if (Math.abs(moved) > 0.5) step.lean = Math.sign(moved);
      crab.current.style.setProperty("--crab-step", (step.walked / (34 * Math.max(size, 0.35))).toFixed(3));
      crab.current.style.setProperty("--crab-stride", step.stride < 0.02 ? "0" : step.stride.toFixed(3));
      crab.current.style.setProperty("--crab-lean", String(step.lean));
      stage.current.style.setProperty("--trail", `${Math.max(0, p < 0.6 ? 0 : spot - (CRAB_WIDTH[wide ? "wide" : "narrow"] * 0.4))}px`);
      stage.current.style.setProperty("--trail-x", `${-(walks ? x : 0) % 44}px`);

      setCurrent(Math.round(p));
      if (step.stride >= 0.02) frame = requestAnimationFrame(paint);
    };
    const repaint = () => {
      frame ||= requestAnimationFrame(paint);
    };

    const walkTo = (x: number, instant = false) => {
      const { walks, pace } = map.current;
      const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.round(walks ? x * pace : x), behavior: still ? "instant" : "smooth" });
    };

    const arrive = () => {
      rest = position();
      setResting(true);
      const { id } = places[Math.round(limit(progress(rest), 0, places.length - 1))];
      wasAt.current = id;
      if (!asked?.there) asked = null; // The visitor went elsewhere on the way.
      // So that coming back from a project's page, or a copied address, opens at the same place.
      const { pathname, search, hash } = window.location;
      const mark = window.scrollY < 2 || !id ? "" : `#${id}`;
      if (hash !== mark) window.history.replaceState(window.history.state, "", mark || pathname + search);
    };

    /** A walk left halfway ends at the next place in the direction it was going. Down a page, anywhere is fine. */
    const settle = () => {
      if (drag || touching) return;
      const target = map.current.walks && !asked?.there ? restFor(map.current.rests, position(), rest) : null;
      if (target === null) arrive();
      else walkTo(target);
    };
    const settleSoon = () => {
      clearTimeout(settling);
      settling = setTimeout(settle, 150);
    };

    const onScroll = () => {
      setResting(false);
      repaint();
      // Whoever holds the scrollbar still has not let go of it, and only the browser knows that.
      if ("onscrollend" in window) clearTimeout(settling);
      else settleSoon();
    };

    go.current = (i, instant = false) => {
      const { at } = map.current;
      // Down a page, what is in sight says where it is.
      asked = map.current.walks ? { at: at[i], i, there: false } : null;
      if (Math.abs(position() - at[i]) < 2) repaint();
      walkTo(at[i], instant);
    };
    turn.current = (direction) => {
      asked = null;
      const { pages, walks } = map.current;
      walkTo(pageBeyond(pages, walks ? position() : window.scrollY, direction));
    };

    const draw = () => {
      const before = map.current;
      map.current = survey(beach, places);
      const { walks, at, pace } = map.current;
      const moved = before.walks !== walks || before.pace !== pace || before.at.length !== at.length || before.at.some((place, i) => Math.abs(place - at[i]) > 1);
      const hash = window.location.hash.slice(1);
      const i = places.findIndex(({ id }) => id === (wasAt.current ?? hash));
      const first = wasAt.current === null;
      // A phone turned on its side goes from one layout to the other, and keeps what was being read.
      const turned = !first && before.walks !== walks;
      // Only when something changed: a phone resizes as its address bar hides, in the middle of a scroll.
      if ((moved && i > 0 && (walks || first)) || (turned && i >= 0)) go.current(i, true);
      wasAt.current ??= hash;
      step.before = null;
      paintedAt = null;
      paint();
    };
    draw();
    rest = position();
    document.fonts?.ready.then(draw);

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if ((event.target as HTMLElement).closest?.("input, textarea, select, [role=tablist], aside")) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      turn.current(event.key === "ArrowRight" ? 1 : -1);
    };

    // Whoever goes with the Tab key takes the beach along.
    const onFocus = (event: FocusEvent) => {
      if (!map.current.walks || drag) return;
      const target = event.target as HTMLElement;
      const place = target.closest?.<HTMLElement>("[data-place]");
      if (!place || !target.matches(":focus-visible")) return;
      const i = [...(track.current?.querySelectorAll("[data-place]") ?? [])].indexOf(place);
      if (asked?.i === i) return; // It is already on its way there.
      const { left, right } = target.getBoundingClientRect();
      if (left >= 0 && right <= map.current.width) return;
      go.current(i, true);
    };

    const onWheel = (event: WheelEvent) => {
      if (!map.current.walks || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      if ((event.target as HTMLElement).closest(".beach-names")) return; // They scroll by themselves.
      event.preventDefault();
      window.scrollBy({ top: event.deltaX * map.current.pace, behavior: "instant" });
    };

    const onDown = (event: PointerEvent) => {
      if (!map.current.walks || event.button !== 0) return;
      const target = event.target as HTMLElement;
      // With a mouse, text is for selecting.
      if (target.closest("input, button, .beach-names") || (event.pointerType === "mouse" && target.closest("h1, h2, h3, p, dl"))) return;
      drag = { from: event.clientX, scroll: window.scrollY, moved: false, last: event.clientX, time: event.timeStamp, speed: 0 };
    };
    const onMove = (event: PointerEvent) => {
      if (!drag) return;
      const distance = drag.from - event.clientX;
      if (!drag.moved && Math.abs(distance) < 7) return;
      if (!drag.moved) {
        drag.moved = true;
        asked = null;
        stage.current?.setAttribute("data-dragging", "");
      }
      const elapsed = Math.max(1, event.timeStamp - drag.time);
      drag.speed = between(drag.speed, (drag.last - event.clientX) / elapsed, 0.6);
      drag.last = event.clientX;
      drag.time = event.timeStamp;
      window.scrollTo({ top: drag.scroll + distance * map.current.pace, behavior: "instant" });
    };
    const onUp = (event: PointerEvent) => {
      if (!drag) return;
      const { moved, speed } = drag;
      drag = null;
      stage.current?.removeAttribute("data-dragging");
      if (!moved) return;
      walkTo(restAfterThrow(map.current.rests, position(), speed));
      if (event.type === "pointercancel") return;
      // The click that ends a drag is not a click on what is under it.
      const stop = (click: MouseEvent) => {
        click.preventDefault();
        click.stopPropagation();
      };
      window.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
    };
    const onTouch = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      if (touching) clearTimeout(settling);
      else settleSoon();
    };

    const stageElement = stage.current;
    const trackElement = track.current;
    const sizes = new ResizeObserver(() => draw());
    if (trackElement) sizes.observe(trackElement);
    if (stageElement) sizes.observe(stageElement);
    const media = window.matchMedia(WALK_MEDIA);
    media.addEventListener("change", draw);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", settleSoon);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchend", onTouch, { passive: true });
    window.addEventListener("touchcancel", onTouch, { passive: true });
    trackElement?.addEventListener("focusin", onFocus);
    stageElement?.addEventListener("pointerdown", onDown);
    stageElement?.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settling);
      sizes.disconnect();
      media.removeEventListener("change", draw);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", settleSoon);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchend", onTouch);
      window.removeEventListener("touchcancel", onTouch);
      trackElement?.removeEventListener("focusin", onFocus);
      stageElement?.removeEventListener("pointerdown", onDown);
      stageElement?.removeEventListener("wheel", onWheel);
    };
  }, [beach, places]);

  return {
    current,
    resting,
    goTo: useCallback((i: number) => go.current(i), []),
    /** Walks there and leaves the keyboard there too: the next Tab goes on from that place. */
    visit: useCallback(
      (i: number) => {
        go.current(i);
        beach.track.current?.querySelectorAll("[data-place]")[i]?.querySelector("a")?.focus({ preventScroll: true });
      },
      [beach]
    ),
    turn: useCallback((direction: 1 | -1) => turn.current(direction), []),
  };
}

/** True for a moment each time `on` becomes true, and from the start when it already is. */
export function useMoment(on: boolean, ms: number): boolean {
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    if (!on) return setPassed(false);
    const timer = setTimeout(() => setPassed(true), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return on && !passed;
}

/** True once nobody has moved, typed or scrolled for a while. */
export function useNobodyThere(afterMs: number): boolean {
  const [nobody, setNobody] = useState(false);
  useEffect(() => {
    let timer = setTimeout(() => setNobody(true), afterMs);
    const someone = () => {
      setNobody(false);
      clearTimeout(timer);
      timer = setTimeout(() => setNobody(true), afterMs);
    };
    const signs = ["pointermove", "pointerdown", "keydown", "scroll"] as const;
    signs.forEach((sign) => window.addEventListener(sign, someone, { passive: true }));
    return () => {
      clearTimeout(timer);
      signs.forEach((sign) => window.removeEventListener(sign, someone));
    };
  }, [afterMs]);
  return nobody;
}

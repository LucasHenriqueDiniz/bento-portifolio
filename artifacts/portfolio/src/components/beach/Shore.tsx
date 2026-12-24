import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight, FiGrid, FiX } from "react-icons/fi";
import type { Project } from "@/constants";
import { Crab, type CrabMood } from "@/components/crab/Crab";
import { prefersStill } from "@/lib/motion";
import { useMoment, useNobodyThere } from "./crabLife";
import { Decor } from "./Decor";
import { KINDS, shortName, type Filter, type Kind } from "./shelf";
import { makeWalker } from "./walker";

const WIDE = "(min-width: 900px)";
const GREETS_FOR_MS = 4_000;
const CHEERS_FOR_MS = 1_300;
const ASLEEP_AFTER_MS = 40_000;
/** From the middle of the crab to the balloon, and from the balloon to the edge of the screen. */
const REACH = 62;
const EDGE = 12;

interface ShoreProps {
  world: RefObject<HTMLElement | null>;
  /** The project that is open, or "" on the map. */
  at: string;
  /** Where the visitor is coming from, until they arrive. */
  from: string | null;
  found: Project[];
  filter: Filter;
  onFilter: (filter: Filter) => void;
  previous: Project | null;
  next: Project | null;
  onGo: (id: string) => void;
}

/**
 * The strip of sand nearest to whoever is looking, where the crab walks. On the map it follows the sign
 * that is pointed at and says what that is. In a project it stands on the name of where it is, among the
 * names the filter keeps, with the way to the others, back to the map and to another filter.
 */
export function Shore({ world, at, from, found, filter, onFilter, previous, next, onGo }: ShoreProps) {
  const { t } = useTranslation("projects");
  const crab = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLOListElement>(null);
  const walker = useRef<ReturnType<typeof makeWalker>>(null);
  const balloon = useRef<HTMLParagraphElement>(null);
  const balloonWidth = useRef(0);
  const [pointed, setPointed] = useState<{ id: string; text: string; side: "left" | "right" } | null>(null);
  // Not in the server's HTML: it would repeat every project's name in the page of each one.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const isOpen = at !== "";
  // On the way back to the map its ways fade out, instead of being gone at once.
  const isLeaving = !isOpen && Boolean(from);
  const says = pointed && !isOpen ? pointed.text : null;
  // What it said stays written while the balloon goes.
  const said = useRef({ text: "", side: "right" as "left" | "right" });
  if (says) said.current = { text: says, side: pointed!.side };
  const greets = useMoment(isOpen ? null : "map", GREETS_FOR_MS);
  const cheers = useMoment(isOpen && ready ? at : null, CHEERS_FOR_MS);
  const nobodyThere = useNobodyThere(ASLEEP_AFTER_MS);
  const mood: CrabMood = cheers ? "happy" : found.length === 0 && !isOpen ? "lost" : says ? "point" : nobodyThere ? "asleep" : greets ? "wave" : "calm";

  // The balloon goes with the crab, and stays whole on the screen while it is still on the way.
  const keepWhole = (x: number) => {
    if (!balloon.current || !balloonWidth.current) return;
    const over = said.current.side === "right" ? Math.min(0, window.innerWidth - EDGE - (x + REACH + balloonWidth.current)) : Math.max(0, EDGE - (x - REACH - balloonWidth.current));
    balloon.current.style.translate = `${over.toFixed(1)}px 0`;
  };

  useLayoutEffect(() => {
    if (!crab.current) return;
    const made = makeWalker(crab.current, ({ x, ground }) => {
      if (names.current) names.current.scrollLeft = ground;
      keepWhole(x);
    });
    walker.current = made;
    return () => made.stop();
  }, []);

  useLayoutEffect(() => {
    if (!says) return;
    balloonWidth.current = balloon.current!.offsetWidth;
    keepWhole(walker.current!.now.x);
  }, [says]);

  // On the map: beside the sign pointed at or, on a phone, along as the page is read.
  useEffect(() => {
    const root = world.current;
    if (!root || isOpen) return;
    const still = prefersStill();
    const wide = window.matchMedia(WIDE).matches;

    const walkAlong = () => {
      const long = document.documentElement.scrollHeight - window.innerHeight;
      const read = long > 0 ? Math.min(1, Math.max(0, window.scrollY / long)) : 0;
      walker.current?.to({ x: root.clientWidth * (wide ? 0.5 : 0.16 + read * 0.68), ground: 0 }, still);
    };
    const pointAt = (event: Event) => {
      const sign = (event.target as Element).closest<HTMLElement>(".sign:not([data-out])");
      if (!sign || (event instanceof PointerEvent && event.pointerType !== "mouse")) return;
      if (event.type === "pointerover" && root.dataset.travels !== undefined) return; // A sign that is only passing by.
      const { left, width } = sign.getBoundingClientRect();
      // To the left of it, with the claw under it and room for what it says.
      const x = Math.min(root.clientWidth - 90, Math.max(70, left + width * 0.2));
      if (wide) walker.current?.to({ x }, still);
      setPointed({ id: sign.dataset.id!, text: sign.querySelector(".sign-line")?.textContent ?? "", side: x > root.clientWidth / 2 ? "left" : "right" });
    };
    const leave = (event: Event) => {
      const to = (event as PointerEvent | FocusEvent).relatedTarget as Element | null;
      if (!to?.closest?.(".sign")) setPointed(null);
    };

    walkAlong();
    if (!wide) window.addEventListener("scroll", walkAlong, { passive: true });
    root.addEventListener("pointerover", pointAt);
    root.addEventListener("focusin", pointAt);
    root.addEventListener("pointerout", leave);
    root.addEventListener("focusout", leave);
    return () => {
      window.removeEventListener("scroll", walkAlong);
      root.removeEventListener("pointerover", pointAt);
      root.removeEventListener("focusin", pointAt);
      root.removeEventListener("pointerout", leave);
      root.removeEventListener("focusout", leave);
      setPointed(null);
    };
  }, [world, isOpen]);

  // In a project: the names slide until its own is under the crab.
  const shown = useRef(false);
  useLayoutEffect(() => {
    if (!isOpen || !ready) {
      shown.current = false;
      return;
    }
    const stand = (atOnce: boolean) => {
      const list = names.current;
      if (!list) return;
      const name = list.querySelector<HTMLElement>("[aria-current]") ?? list.querySelector<HTMLElement>("li");
      const ground = name ? name.offsetLeft + name.offsetWidth / 2 - list.clientWidth / 2 : 0;
      walker.current?.to({ x: list.offsetLeft + list.clientWidth / 2 }, atOnce);
      walker.current?.to({ ground }, atOnce || !shown.current);
      shown.current = true;
    };
    stand(prefersStill());
    const onResize = () => stand(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen, ready, at, found]);

  const query = filter.query.trim();
  return (
    <div className="shore">
      <div className="beach-dune" aria-hidden="true" />
      <div className="shore-things" aria-hidden="true">
        <Decor kind="bucket" colors={["#1f9fb4", "#fffaf0"]} className="shore-bucket" />
        <Decor kind="starfish" colors={["#ff8a6b", "#ffd9c2"]} className="shore-starfish" />
      </div>
      {(isOpen || isLeaving) && ready && (
        <nav className="shore-ways" inert={isLeaving} aria-label={t("beach.nav")}>
          <button type="button" className="shore-all" onClick={() => onGo("")} aria-label={t("beach.map")}>
            <FiGrid size={18} aria-hidden />
            <span>{t("beach.map")}</span>
          </button>
          <label className="shore-kind">
            <span className="sr-only">{t("index.filter")}</span>
            <select value={filter.kind} onChange={(event) => onFilter({ ...filter, kind: event.target.value as Kind })}>
              {KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {t(`beach.kinds.${kind}`)}
                </option>
              ))}
            </select>
          </label>
          {query && (
            <button type="button" className="shore-query" onClick={() => onFilter({ ...filter, query: "" })} aria-label={`${t("search.clear")}: ${query}`}>
              “{query}”
              <FiX size={15} aria-hidden />
            </button>
          )}
          <ol ref={names} className="shore-names">
            {found.map((project) => (
              <li key={project.id}>
                <a
                  href={`/projects/${project.id}`}
                  draggable={false}
                  aria-current={project.id === (at || from) ? "page" : undefined}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    if (project.id !== at) onGo(project.id);
                  }}
                >
                  {shortName(project)}
                </a>
              </li>
            ))}
          </ol>
          <div className="shore-turn">
            <button type="button" aria-label={t("beach.previous")} disabled={!previous} onClick={() => previous && onGo(previous.id)}>
              <FiArrowLeft size={19} aria-hidden />
            </button>
            <button type="button" aria-label={t("beach.next")} disabled={!next} onClick={() => next && onGo(next.id)}>
              <FiArrowRight size={19} aria-hidden />
            </button>
          </div>
        </nav>
      )}
      <div ref={crab} className="shore-crab">
        <Crab alive mood={mood} />
        {/* The sign itself says it to screen readers. */}
        <p ref={balloon} className="shore-says" aria-hidden="true" data-side={said.current.side} data-on={says ? "" : undefined}>
          {said.current.text}
        </p>
      </div>
    </div>
  );
}

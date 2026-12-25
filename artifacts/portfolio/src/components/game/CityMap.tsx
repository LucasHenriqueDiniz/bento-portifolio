import { useInView, useReducedMotion } from "framer-motion";
import { Pencil, SkipForward } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { AVENUES, DEPTH, LANE, ROWS, SHOPS, STREETS, WALK, type Trade } from "@/constants/gameMap";
import { GAME_PICTURES, type Localized } from "@/constants/voxelGame";

/** How long the walk takes, in seconds, and how far from it one sees, in meters. */
const LASTS = 15;
const SIGHT = 26;

type Point = [number, number];

/** A line drawn in one go, or something that only shows up, at the second the walk gets to it. */
interface Mark {
  kind: "curb" | "house" | "shade" | "rail" | "faint";
  d: string;
  at: number;
  trade?: Trade;
}
interface Name {
  text: Localized;
  x: number;
  y: number;
  at: number;
  isUpright?: boolean;
  isShop?: boolean;
}

/** The same shake of the hand every time. */
function handOf(seed: number) {
  return (much: number) => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * 2 * much;
  };
}

const steps = WALK.slice(1).flatMap(([x, y], i): Point[] => {
  const [fromX, fromY] = WALK[i];
  const count = Math.round(Math.hypot(x - fromX, y - fromY) / 2);
  return Array.from({ length: count }, (_, step) => [fromX + ((x - fromX) * step) / count, fromY + ((y - fromY) * step) / count]);
});

/** The second the walk first sees a point or, if it never gets that close, the one it is closest to it. */
function seenAt(x: number, y: number) {
  const far = steps.map(([atX, atY]) => Math.hypot(atX - x, atY - y));
  const first = far.findIndex((meters) => meters < SIGHT);
  return Number((((first < 0 ? far.indexOf(Math.min(...far)) : first) / steps.length) * LASTS).toFixed(2));
}

function draw() {
  const shake = handOf(33);
  const marks: Mark[] = [];
  const names: Name[] = [];
  /** A line by hand through some corners. */
  const line = (corners: Point[], much = 0.35) => {
    const points = corners.slice(1).flatMap(([x, y], i): Point[] => {
      const [fromX, fromY] = corners[i];
      const count = Math.max(1, Math.round(Math.hypot(x - fromX, y - fromY) / 7));
      return Array.from({ length: count }, (_, step) => [fromX + ((x - fromX) * (step + 1)) / count, fromY + ((y - fromY) * (step + 1)) / count]);
    });
    return `M${[corners[0], ...points].map(([x, y]) => `${(x + shake(much)).toFixed(1)} ${(y + shake(much)).toFixed(1)}`).join("L")}`;
  };
  const mark = (kind: Mark["kind"], d: string, x: number, y: number, more?: Partial<Mark>) => marks.push({ kind, d, at: seenAt(x, y), ...more });

  // The curbs: one around each block, and the outer ones by stretches, for each to come as the walk passes.
  const [west, east] = [AVENUES[0][0] - LANE, AVENUES[3][0] + LANE];
  const [north, south] = [STREETS[0][0] - LANE, STREETS[2][0] + LANE];
  AVENUES.slice(1).forEach(([x], i) => {
    const [left, right] = [AVENUES[i][0] + LANE, x - LANE];
    STREETS.slice(1).forEach(([y], j) => {
      const [top, bottom] = [STREETS[j][0] + LANE, y - LANE];
      for (const side of [[[left, top], [right, top]], [[right, top], [right, bottom]], [[right, bottom], [left, bottom]], [[left, bottom], [left, top]]] as Point[][]) {
        mark("curb", line(side), (side[0][0] + side[1][0]) / 2, (side[0][1] + side[1][1]) / 2);
      }
    });
    for (const y of [north, south]) mark("curb", line([[AVENUES[i][0] - LANE, y], [x + (i === 2 ? LANE : -LANE), y]]), (left + right) / 2, y);
  });
  STREETS.slice(1).forEach(([y], j) => {
    for (const x of [west, east]) mark("curb", line([[x, STREETS[j][0] - LANE], [x, y + (j === 1 ? LANE : -LANE)]]), x, (STREETS[j][0] + y) / 2);
  });

  // The crossings, on the four sides of each corner.
  for (const [x] of AVENUES) {
    for (const [y] of STREETS) {
      const bars: string[] = [];
      for (let across = -4.5; across <= 4.5; across += 1.8) {
        for (const side of [-1, 1]) {
          if (x + side * 9 > west && x + side * 9 < east) bars.push(line([[x + side * 7.4, y + across], [x + side * 10.4, y + across]], 0.15));
          if (y + side * 9 > north && y + side * 9 < south) bars.push(line([[x + across, y + side * 7.4], [x + across, y + side * 10.4]], 0.15));
        }
      }
      mark("faint", bars.join(""), x, y);
    }
  }

  // The elevated train, over the last avenue.
  const [track] = AVENUES[3];
  for (let y = north; y < south; y += 16) {
    for (const side of [-1.6, 1.6]) mark("rail", line([[track + side, y], [track + side, y + 16]], 0.12), track, y + 8);
    mark("faint", Array.from({ length: 5 }, (_, tie) => line([[track - 3, y + 1.6 + tie * 3.2], [track + 3, y + 1.6 + tie * 3.2]], 0.2)).join(""), track, y + 8);
  }

  // The buildings, each shaded in one stroke: the shops in the color of what they sell.
  const named = new Set<string>();
  for (const row of ROWS) {
    let x = row.x;
    let freeFrom = -Infinity;
    for (const lot of row.lots) {
      const [wide, shop] = typeof lot === "number" ? [lot, undefined] : lot;
      const middle = x + wide / 2;
      if (shop !== "empty") {
        const [left, right, top, bottom] = [x + 0.3, x + wide - 0.3, row.y, row.y + DEPTH];
        const seen = { at: seenAt(middle, row.y + DEPTH / 2) };
        mark("house", line([[left, top], [right, top], [right, bottom], [left, bottom], [left, top - 0.5]], 0.25), 0, 0, seen);
        const rows = shop ? 9 : 5;
        const zigzag = Array.from({ length: rows + 1 }, (_, i): Point => [i % 2 ? right - 0.7 : left + 0.7, top + 0.8 + ((DEPTH - 1.6) * i) / rows]);
        mark("shade", line(zigzag, 0.3), 0, 0, { at: seen.at + 0.5, trade: shop && SHOPS[shop].trade });
        // One name for each kind, where it does not touch the one before.
        const half = shop ? Math.max(SHOPS[shop].name.pt.length, SHOPS[shop].name.en.length) + 1 : 0;
        if (shop && !named.has(shop) && middle - half > freeFrom) {
          named.add(shop);
          freeFrom = middle + half;
          names.push({ text: SHOPS[shop].name, x: middle, y: row.y + DEPTH / 2 + 1.4, at: seen.at + 1, isShop: true });
        }
      }
      x += wide;
    }
  }

  // The train is over the last avenue, so its name goes outside.
  AVENUES.forEach(([x, name], i) => {
    for (const y of [-29, 29]) names.push({ text: { pt: name, en: name }, x: i === 3 ? x + 12 : x, y, at: seenAt(x, y) + 0.3, isUpright: true });
  });
  for (const [y, name] of STREETS) {
    for (const x of [-82, 0, 82]) names.push({ text: { pt: name, en: name }, x, y: y + 2, at: seenAt(x, y) + 0.3 });
  }
  return { marks, names };
}

const { marks, names } = draw();
const TRADES: Trade[] = ["food", "health", "tools", "police", "service"];
const PATH = `M${WALK.map((corner) => corner.join(" ")).join("L")}`;
const when = (at: number) => ({ "--at": `${at.toFixed(2)}s` }) as CSSProperties;

/**
 * The map of the game, drawn in pencil as someone walks through the neighborhood, the way the game does it. Then the paper
 * map one finds in the game, a picture of it, lands on the drawing: both show the same meters.
 */
export function CityMap({ lang, children }: { lang: "pt" | "en"; children: ReactNode }) {
  const { t } = useTranslation("game");
  const box = useRef<HTMLDivElement>(null);
  const walk = useRef<SVGAnimationElement>(null);
  const still = useReducedMotion() ?? false;
  const isSeen = useInView(box, { once: true, amount: 0.35 });
  const [round, setRound] = useState(1);
  const [finished, setFinished] = useState(0);
  const isDone = still || finished === round;
  const isDrawing = isSeen && !isDone;

  useEffect(() => {
    if (!isDrawing) return;
    walk.current?.beginElement?.();
    const end = window.setTimeout(() => setFinished(round), (LASTS + 2.5) * 1000);
    return () => window.clearTimeout(end);
  }, [isDrawing, round]);

  return (
    <article ref={box} className="shot city-map" data-phase={isDone ? "done" : isDrawing ? "drawing" : "blank"}>
      <div className="shot-words">
        <div>
          {children}
          <ul className="city-map-key">
            {TRADES.map((trade) => <li key={trade} data-trade={trade}>{t(`today.map.trades.${trade}`)}</li>)}
          </ul>
        </div>
        {!still && (
          <button type="button" onClick={() => (isDone ? setRound(round + 1) : setFinished(round))}>
            {isDone ? <Pencil size={16} aria-hidden /> : <SkipForward size={16} aria-hidden />}
            {t(isDone ? "today.map.again" : "today.map.skip")}
          </button>
        )}
      </div>
      <svg key={round} viewBox="-133 -68 274 136" role="img" aria-label={t("today.map.alt")}>
        {marks.map(({ kind, d, at, trade }) => <path key={d} className={kind} data-trade={trade} d={d} pathLength={kind === "faint" ? undefined : 1} style={when(at)} />)}
        {names.map(({ text, x, y, at, isUpright, isShop }) => (
          <text key={`${text.pt} ${x} ${y}`} data-shop={isShop || undefined} transform={`translate(${x} ${y})${isUpright ? " rotate(-90) translate(0 2)" : ""}`} style={when(at)}>
            {text[lang]}
          </text>
        ))}
        {!isDone && (
          <path className="walker" d="M3.6 0L-2.8 3L-1.4 0L-2.8-3Z">
            <animateMotion ref={walk} dur={`${LASTS}s`} begin="indefinite" fill="freeze" rotate="auto" path={PATH} />
          </path>
        )}
        {(isSeen || isDone) && <image className="sheet" href={`${GAME_PICTURES}/mapa.webp`} x="-133" y="-68" width="274" height="136" />}
      </svg>
    </article>
  );
}

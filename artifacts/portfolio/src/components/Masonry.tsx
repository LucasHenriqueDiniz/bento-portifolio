import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { useIsOnScreenAlready } from "@/components/FirstPage";

const useMedia = (queries: string[], values: number[], defaultValue: number): number => {
  const get = () => typeof window === "undefined" ? defaultValue : values[queries.findIndex((q) => matchMedia(q).matches)] ?? defaultValue;

  const [value, setValue] = useState<number>(get);

  useEffect(() => {
    const handler = () => setValue(get);
    queries.forEach((q) => matchMedia(q).addEventListener("change", handler));
    return () => queries.forEach((q) => matchMedia(q).removeEventListener("change", handler));
  }, [queries]);

  return value;
};

const useMeasure = <T extends HTMLElement>() => {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return [ref, size] as const;
};

const preloadImages = async (urls: string[]): Promise<void> => {
  await Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.src = src;
          img.onload = img.onerror = () => resolve();
        })
    )
  );
};

export interface MasonryItem {
  id: string;
  img: string;
  url: string;
  height: number;
  year?: string;
  mediaType?: "image" | "video" | "component";
  component?: ReactNode;
  nsfw?: boolean;
  title?: string;
}

interface GridItem extends MasonryItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

const GAP = 16;
const COLUMN_COUNTS = [1, 2, 3, 4, 5];

/** The column and the top of each tile, which go one by one to the shortest column so far. */
function placeTiles(items: MasonryItem[], columns: number) {
  const colHeights = new Array<number>(columns).fill(0);
  const tiles = items.map((item) => {
    const col = colHeights.indexOf(Math.min(...colHeights));
    const y = colHeights[col];
    colHeights[col] += item.height / 2 + GAP;
    return { col, y };
  });
  return { tiles, height: Math.max(...colHeights) - GAP };
}

/**
 * The same layout in CSS alone (.masonry-still, in index.css), for the HTML the server sends: there
 * is no width to measure there, so it carries the places for every number of columns.
 */
function stillLayout(items: MasonryItem[]) {
  const container: Record<string, string> = {};
  const tiles: Record<string, string | number>[] = items.map((item) => ({ height: item.height / 2 }));
  for (const columns of COLUMN_COUNTS) {
    const layout = placeTiles(items, columns);
    container[`--h${columns}`] = `${layout.height}px`;
    layout.tiles.forEach(({ col, y }, i) => Object.assign(tiles[i], { [`--c${columns}`]: col, [`--y${columns}`]: `${y}px` }));
  }
  return { container, tiles };
}

interface MasonryProps {
  items: MasonryItem[];
  ease?: string;
  duration?: number;
  stagger?: number;
  animateFrom?: "bottom" | "top" | "left" | "right" | "center" | "random";
  scaleOnHover?: boolean;
  hoverScale?: number;
  blurToFocus?: boolean;
  colorShiftOnHover?: boolean;
  onItemClick?: (item: MasonryItem) => void;
  nsfwLabel?: string;
}

export default function Masonry({
  items,
  ease = "power3.out",
  duration = 0.6,
  stagger = 0.05,
  animateFrom = "bottom",
  scaleOnHover = true,
  hoverScale = 0.95,
  blurToFocus = true,
  colorShiftOnHover = false,
  onItemClick,
  nsfwLabel = "NSFW - click to view",
}: MasonryProps) {
  const columns = useMedia(
    ["(min-width:1500px)", "(min-width:1000px)", "(min-width:600px)", "(min-width:400px)"],
    [5, 4, 3, 2],
    1
  );

  const [containerRef, { width }] = useMeasure<HTMLDivElement>();
  const [imagesReady, setImagesReady] = useState(false);
  // The server's HTML has the tiles in place already, so they stay there instead of flying in.
  const [still, setStill] = useState(useIsOnScreenAlready());
  const inPlace = useRef(still);
  const stillStyles = useMemo(() => (still ? stillLayout(items) : null), [still, items]);

  const getInitialPosition = (item: GridItem) => {
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return { x: item.x, y: item.y };

    let direction = animateFrom;
    if (animateFrom === "random") {
      const dirs = ["top", "bottom", "left", "right"] as const;
      direction = dirs[Math.floor(Math.random() * dirs.length)];
    }

    switch (direction) {
      case "top":
        return { x: item.x, y: -200 };
      case "bottom":
        return { x: item.x, y: window.innerHeight + 200 };
      case "left":
        return { x: -200, y: item.y };
      case "right":
        return { x: window.innerWidth + 200, y: item.y };
      case "center":
        return {
          x: containerRect.width / 2 - item.w / 2,
          y: containerRect.height / 2 - item.h / 2,
        };
      default:
        return { x: item.x, y: item.y + 100 };
    }
  };

  useEffect(() => {
    preloadImages(
      items.filter((i) => !i.mediaType || i.mediaType === "image").map((i) => i.img),
    ).then(() => setImagesReady(true));
  }, [items]);

  const grid = useMemo<GridItem[]>(() => {
    if (!width) return [];
    const columnWidth = (width - (columns - 1) * GAP) / columns;
    const { tiles } = placeTiles(items, columns);
    return items.map((item, i) => ({ ...item, x: tiles[i].col * (columnWidth + GAP), y: tiles[i].y, w: columnWidth, h: item.height / 2 }));
  }, [columns, items, width]);

  const containerHeight = useMemo(() => {
    if (!grid.length) return 0;
    return Math.max(...grid.map((item) => item.y + item.h));
  }, [grid]);

  const hasMounted = useRef(false);

  useLayoutEffect(() => {
    if (!imagesReady || !grid.length) return;
    // React takes its places off the tiles first, or it would undo part of what gsap writes. This
    // runs again right after, before the browser paints.
    if (still) return setStill(false);

    grid.forEach((item, index) => {
      const selector = `[data-key="${item.id}"]`;
      const animProps = { x: item.x, y: item.y, width: item.w, height: item.h };

      if (inPlace.current) {
        gsap.set(selector, animProps);
      } else if (!hasMounted.current) {
        const start = getInitialPosition(item);
        gsap.fromTo(
          selector,
          {
            opacity: 0,
            x: start.x,
            y: start.y,
            width: item.w,
            height: item.h,
            ...(blurToFocus && { filter: "blur(10px)" }),
          },
          {
            opacity: 1,
            ...animProps,
            ...(blurToFocus && { filter: "blur(0px)" }),
            duration: 0.8,
            ease: "power3.out",
            delay: index * stagger,
          }
        );
      } else {
        gsap.to(selector, {
          ...animProps,
          duration,
          ease,
          overwrite: "auto",
        });
      }
    });

    hasMounted.current = true;
    inPlace.current = false;
  }, [grid, imagesReady, still, stagger, animateFrom, blurToFocus, duration, ease]);

  const handleMouseEnter = (id: string, element: HTMLElement) => {
    if (scaleOnHover) {
      gsap.to(`[data-key="${id}"]`, {
        scale: hoverScale,
        duration: 0.3,
        ease: "power2.out",
      });
    }
    if (colorShiftOnHover) {
      const overlay = element.querySelector(".color-overlay") as HTMLElement;
      if (overlay) gsap.to(overlay, { opacity: 0.3, duration: 0.3 });
    }
  };

  const handleMouseLeave = (id: string, element: HTMLElement) => {
    if (scaleOnHover) {
      gsap.to(`[data-key="${id}"]`, {
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
    if (colorShiftOnHover) {
      const overlay = element.querySelector(".color-overlay") as HTMLElement;
      if (overlay) gsap.to(overlay, { opacity: 0, duration: 0.3 });
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${stillStyles ? "masonry-still" : ""}`}
      style={stillStyles?.container ?? { height: containerHeight || 240 }}
    >
      {(stillStyles ? items : grid).map((item, i) => (
        <button
          key={item.id}
          data-key={item.id}
          className="absolute box-content cursor-pointer text-left"
          style={{ willChange: "transform, width, height, opacity", ...stillStyles?.tiles[i] }}
          onClick={() => (onItemClick ? onItemClick(item) : window.open(item.url, "_blank", "noopener"))}
          onMouseEnter={(e) => handleMouseEnter(item.id, e.currentTarget)}
          onMouseLeave={(e) => handleMouseLeave(item.id, e.currentTarget)}
          aria-label={item.title ?? item.id}
        >
          <div className="relative w-full h-full rounded-[10px] shadow-[0px_10px_50px_-10px_rgba(0,0,0,0.2)] overflow-hidden">
            {item.mediaType === "component" ? (
              <div className="absolute inset-0 [&>*]:h-full [&>*]:w-full [&_.character-root]:aspect-auto [&_.character-root]:min-h-0 [&_.character-root]:rounded-none">
                {item.component}
              </div>
            ) : item.mediaType === "video" ? (
              <video
                src={item.img}
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                style={{
                  filter: item.nsfw ? "blur(12px) saturate(0.75)" : undefined,
                  transform: item.nsfw ? "scale(1.06)" : undefined,
                }}
              />
            ) : (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${item.img})`,
                  filter: item.nsfw ? "blur(12px) saturate(0.75)" : undefined,
                  transform: item.nsfw ? "scale(1.06)" : undefined,
                }}
              />
            )}
            {item.nsfw && (
              <div className="absolute inset-0 rounded-[10px] bg-black/45 flex items-center justify-center p-2">
                <div className="px-3 py-2 rounded-lg border border-white/20 bg-black/60 text-[10px] font-bold uppercase tracking-[0.13em] text-white/90 text-center">
                  {nsfwLabel}
                </div>
              </div>
            )}
            {colorShiftOnHover && (
              <div className="color-overlay absolute inset-0 rounded-[10px] bg-gradient-to-tr from-pink-500/50 to-sky-500/50 opacity-0 pointer-events-none" />
            )}
            {item.year && (
              <div className="absolute left-2.5 bottom-2.5 rounded-md border border-white/20 bg-black/60 px-2 py-1 text-[10px] font-bold tracking-[0.08em] text-white/90">
                {item.year}
              </div>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

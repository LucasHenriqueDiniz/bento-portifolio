import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Play } from "./engine";
import type { StageName } from "./stages";
import type { WeaponName } from "./weapon";

interface ZombieStageProps {
  stage: StageName;
  /** What it says to who does not see it, and what a touch does. */
  label: string;
  weapon?: WeaponName;
  onHit?: (hits: number) => void;
  /** Which still pictures it starts with: the ending of their names on a wide screen and on a phone. */
  posters?: [string, string];
  /** It is what the page opens with, so its picture comes before the others. */
  isFirst?: boolean;
}

/**
 * A street of the game with its zombies, to hit. First it is a still picture, which comes with the page. What moves is
 * some code of its own, loaded when the place comes into sight and the browser has nothing else to do; a browser that
 * cannot draw it keeps the picture.
 */
export function ZombieStage({ stage, label, weapon, onHit, posters = ["", "-alto"], isFirst = false }: ZombieStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const playing = useRef<Play | null>(null);
  const tell = useRef(onHit);
  const still = useReducedMotion() ?? false;
  const [isReady, setIsReady] = useState(false);
  tell.current = onHit;

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let isGone = false;
    let idle = 0;
    const begin = async () => {
      const { play } = await import("./engine");
      if (isGone) return;
      const made = await play(element, stage, { still, onReady: () => !isGone && setIsReady(true), onHit: (hits) => tell.current?.(hits) }).catch(() => null);
      if (isGone) made?.stop();
      else playing.current = made;
    };
    const sight = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      sight.disconnect();
      idle = window.requestIdleCallback ? window.requestIdleCallback(() => void begin(), { timeout: 2500 }) : window.setTimeout(() => void begin(), 600);
    }, { rootMargin: "120px" });
    sight.observe(element);
    return () => {
      isGone = true;
      sight.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      playing.current?.stop();
      playing.current = null;
      setIsReady(false);
    };
  }, [stage, still]);
  useEffect(() => {
    if (weapon && isReady) playing.current?.take(weapon);
  }, [weapon, isReady]);

  const where = (event: MouseEvent): [number, number] => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - left) / width, (event.clientY - top) / height];
  };

  return (
    <div className="zombie-stage" data-stage={stage} data-ready={isReady || undefined}>
      {/* A new one too, or the last street stays there while the next one loads. */}
      <picture key={stage}>
        <source media="(max-width: 699px)" srcSet={`/games/voxel-zombie/${stage}${posters[1]}.webp`} />
        <img src={`/games/voxel-zombie/${stage}${posters[0]}.webp`} alt="" loading={isFirst ? "eager" : "lazy"} fetchPriority={isFirst ? "high" : undefined} decoding="async" />
      </picture>
      {/* A new canvas for each stage: one that lost its drawing does not take another. */}
      <canvas key={`${stage}-${still}`} ref={canvas} aria-hidden="true" />
      <button
        type="button"
        aria-label={label}
        onPointerMove={(event) => playing.current?.point(where(event))}
        onPointerLeave={() => playing.current?.point(null)}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button) return;
          playing.current?.strike(where(event));
        }}
        // A finger may be scrolling the page, so its blow waits for the tap to end. From the keyboard, a blow finds by
        // itself what to hit.
        onClick={(event) => {
          if (event.detail === 0) return playing.current?.strike(null);
          if ((event.nativeEvent as globalThis.PointerEvent).pointerType === "mouse") return;
          const at = where(event);
          playing.current?.point(at);
          playing.current?.strike(at);
        }}
      />
    </div>
  );
}

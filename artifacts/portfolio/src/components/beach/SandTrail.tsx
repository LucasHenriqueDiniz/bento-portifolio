import { useEffect, useRef } from "react";
import { Crab } from "@/components/crab/Crab";

/**
 * A strip of sand along the bottom of the screen. The crab crosses it as the page is read, and
 * leaves its footprints: it is at the other side when the page ends. Only decoration.
 */
export function SandTrail() {
  const strip = useRef<HTMLDivElement>(null);
  const crab = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let before: number | null = null;
    let walked = 0;
    let stride = 0;
    const paint = () => {
      frame = 0;
      if (!strip.current || !crab.current) return;
      const width = strip.current.clientWidth;
      const long = document.documentElement.scrollHeight - window.innerHeight;
      const read = long > 0 ? Math.min(1, Math.max(0, window.scrollY / long)) : 0;
      const [from, to] = width >= 900 ? [0.4, 0.93] : [0.14, 0.88];
      const x = (from + (to - from) * read) * width;
      const moved = before === null ? 0 : x - before;
      before = x;
      walked += moved;
      stride += (Math.min(1, Math.abs(moved) / 2.5) - stride) * 0.2;
      strip.current.style.setProperty("--trail", `${read > 0 ? x - 26 : 0}px`);
      crab.current.style.transform = `translate3d(${x}px,0,0) translateX(-50%)`;
      crab.current.style.setProperty("--crab-step", (walked / 9).toFixed(3));
      crab.current.style.setProperty("--crab-stride", stride < 0.02 ? "0" : stride.toFixed(3));
      if (moved) crab.current.style.setProperty("--crab-lean", String(Math.sign(moved)));
      if (stride >= 0.02) frame = requestAnimationFrame(paint);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(paint);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={strip} className="beach-sand beach-strip" aria-hidden="true">
      <div className="beach-dune" />
      <div className="beach-trail" />
      <div ref={crab} className="beach-strip-crab">
        <Crab alive />
      </div>
    </div>
  );
}

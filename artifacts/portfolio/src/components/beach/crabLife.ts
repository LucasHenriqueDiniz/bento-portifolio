import { useEffect, useState } from "react";

/** True for a moment each time `on` changes to something other than null, and from the start. */
export function useMoment(on: unknown, ms: number): boolean {
  const [passed, setPassed] = useState<unknown>(null);
  useEffect(() => {
    if (on === null) return;
    const timer = setTimeout(() => setPassed(on), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return on !== null && passed !== on;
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

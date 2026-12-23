import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * A page opened by a link starts at its top: without a new document, the browser leaves the scroll
 * where it was. Not when going back or forward, where the browser returns to where the page was left,
 * nor for an address with a place in it, which is for the page to find.
 */
export function useStartAtTop(location: string) {
  const shown = useRef(location);
  const wentBackTo = useRef<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      wentBackTo.current = window.location.pathname;
    };
    // In the capture phase, to know it before the router shows the page.
    window.addEventListener("popstate", onPopState, true);
    return () => window.removeEventListener("popstate", onPopState, true);
  }, []);

  useLayoutEffect(() => {
    if (shown.current === location) return;
    shown.current = location;
    const wentBack = wentBackTo.current === window.location.pathname;
    wentBackTo.current = null;
    if (!wentBack && !window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
}

import { useRef, type TouchEvent } from "react";

/**
 * A finger taken to one side goes on (1) or back (-1). Not two fingers, which are there to enlarge the page, nor one
 * on a page already large, which moves it around, nor one that goes more down than sideways.
 */
export function useSwipe(onSwipe: (way: 1 | -1) => void, far: number) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: ({ touches }: TouchEvent) => {
      const isOne = touches.length === 1 && (window.visualViewport?.scale ?? 1) < 1.05;
      start.current = isOne ? { x: touches[0].clientX, y: touches[0].clientY } : null;
    },
    onTouchEnd: ({ changedTouches }: TouchEvent) => {
      if (!start.current) return;
      const x = changedTouches[0].clientX - start.current.x;
      const y = changedTouches[0].clientY - start.current.y;
      start.current = null;
      if (Math.abs(x) > far && Math.abs(x) > Math.abs(y) * 2) onSwipe(x < 0 ? 1 : -1);
    },
    onTouchCancel: () => {
      start.current = null;
    },
  };
}

/** The same for something on a project's page, where a finger to the side would go to the next project. */
export function useOwnSwipe(onSwipe: (way: 1 | -1) => void, far: number) {
  const swipe = useSwipe(onSwipe, far);
  return {
    ...swipe,
    onTouchStart: (event: TouchEvent) => {
      if (event.touches.length === 1) event.stopPropagation();
      swipe.onTouchStart(event);
    },
    onTouchEnd: (event: TouchEvent) => {
      event.stopPropagation();
      swipe.onTouchEnd(event);
    },
  };
}

const STEP_PX = 34;
/** Pixels per millisecond: it hurries when it is far, and the last steps are slow. */
const speedFor = (left: number) => Math.min(1.7, Math.max(0.09, Math.abs(left) / 260));

interface Walk {
  /** Where the crab is, and where the ground under it is. */
  x: number;
  ground: number;
}

/**
 * Walks the crab along: `to` gives it somewhere to be and, where the ground moves under it, how far that
 * goes too. It moves the elements itself, frame by frame, and the legs keep the pace (crab.css).
 */
export function makeWalker(crab: HTMLElement, onMove: (now: Readonly<Walk>) => void) {
  const now: Walk = { x: NaN, ground: 0 };
  const goal: Walk = { x: 0, ground: 0 };
  let frame = 0;
  let before = 0;
  let walked = 0;
  let stride = 0;

  const place = () => {
    crab.style.transform = `translate3d(${now.x.toFixed(1)}px,0,0)`;
    onMove(now);
  };
  const paint = (time: number) => {
    const elapsed = Math.min(40, time - before || 16);
    before = time;
    let moved = 0;
    for (const axis of ["x", "ground"] as const) {
      const left = goal[axis] - now[axis];
      const step = Math.sign(left) * Math.min(Math.abs(left), speedFor(left) * elapsed);
      now[axis] += step;
      moved += step;
    }
    walked += moved;
    stride += (Math.min(1, Math.abs(moved) / (elapsed * 0.28)) - stride) * 0.24;
    crab.style.setProperty("--crab-step", (walked / STEP_PX).toFixed(3));
    crab.style.setProperty("--crab-stride", stride < 0.02 ? "0" : stride.toFixed(3));
    if (moved) crab.style.setProperty("--crab-lean", String(Math.sign(moved)));
    place();
    const isThere = goal.x === now.x && goal.ground === now.ground && stride < 0.02;
    frame = isThere ? 0 : requestAnimationFrame(paint);
  };

  return {
    to(next: Partial<Walk>, atOnce = false) {
      Object.assign(goal, next);
      if (atOnce || Number.isNaN(now.x)) {
        Object.assign(now, goal);
        place();
      } else if (!frame) {
        before = 0;
        frame = requestAnimationFrame(paint);
      }
    },
    now: now as Readonly<Walk>,
    stop: () => cancelAnimationFrame(frame),
  };
}

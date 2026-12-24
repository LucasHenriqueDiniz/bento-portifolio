import { describe, expect, it } from "vitest";
import { approach, type Standing } from "./camera";

const STEPS = 24;
const SCREEN = { width: 1366, height: 768 };
const size = { width: 120, height: 110 };
// A sign in the second of three rows, on a laptop's screen.
const sign: Standing = { x: 600, foot: 420, ...size };
const { moments, see } = approach(
  {
    frame: { from: { x: 600, y: 350, width: 120 }, to: { x: 980, y: 340, width: 600 } },
    foot: { from: 420, to: 750 },
    shore: { from: 160, to: 700 },
    screen: SCREEN,
  },
  STEPS
);
const row = (foot: number) => [60, 210, 390, 470, 740, 900, 1100, 1300].map((x): Standing => ({ x, foot, ...size }));
const before = [...row(408), ...row(420), ...row(428), ...row(560)];
const behind = [...row(300), ...row(215)];

const others = before.filter(({ x, foot }) => x !== sign.x || foot !== sign.foot);

const boxOf = ({ width, height }: Standing, { x, foot, scale }: { x: number; foot: number; scale: number }) => ({
  left: x - (width * scale) / 2,
  right: x + (width * scale) / 2,
  top: foot - height * scale,
});

describe("approach", () => {
  it("starts with everything where it is on the map", () => {
    const things = [...others, ...behind];
    see(things).forEach(([first], i) => {
      const thing = things[i];
      expect(first.x).toBeCloseTo(thing.x);
      expect(first.foot).toBeCloseTo(thing.foot);
      expect(first).toMatchObject({ scale: 1, clear: 1 });
    });
  });

  it("ends in front of the sign, having gone straight to it", () => {
    expect(moments[STEPS]).toMatchObject({ x: 980, y: 340, foot: 750, shore: 700 });
    // The sign grows out of one point: where it is and how large it is go together.
    const { near, x } = moments[10];
    expect((x - 600) / (980 - 600)).toBeCloseTo((near - 1) / (5 - 1));
  });

  it("leaves nothing of what was before the sign on the screen, and takes none of it over the sign", () => {
    see(others).forEach((seen, n) => {
      const thing = others[n];
      const { left, right, top } = boxOf(thing, seen[STEPS]);
      expect(right < 0 || left > SCREEN.width || top > SCREEN.height, `${thing.x}, ${thing.foot}`).toBe(true);
      seen.forEach(({ scale }, i) => expect(scale).toBeGreaterThanOrEqual(seen[Math.max(0, i - 1)].scale));
    });
  });

  it("leaves what was behind the sign on the sand, smaller and smaller, and covered by it in the end", () => {
    see(behind).forEach((seen, n) => {
      const thing = behind[n];
      seen.forEach(({ foot, scale }, i) => {
        expect(foot).toBeGreaterThanOrEqual(moments[i].shore);
        expect(foot).toBeLessThanOrEqual(moments[i].foot);
        if (i > 0) expect(scale).toBeLessThan(seen[i - 1].scale);
      });
      const { left, right } = boxOf(thing, seen[STEPS]);
      expect(left).toBeGreaterThan(980 - 300);
      expect(right).toBeLessThan(980 + 300);
    });
  });

  it("keeps the signs of a row apart as they leave", () => {
    const beside = see(row(560));
    for (let i = 0; i <= STEPS; i++) {
      for (let n = 1; n < beside.length; n++) {
        const gap = (things: { x: number }[]) => things[n].x - things[n - 1].x;
        expect(gap(beside.map((seen) => seen[i])) / beside[n][i].scale).toBeGreaterThanOrEqual(gap(beside.map((seen) => seen[0])) - 0.001);
      }
    }
  });

  it("goes on without a jump from one picture to the next", () => {
    const widest = Math.max(...moments.slice(1).map(({ y }, i) => Math.abs(y - moments[i].y)));
    expect(widest).toBeLessThan(40);
    for (let i = 1; i <= STEPS; i++) expect(moments[i].near / moments[i - 1].near).toBeLessThan(1.25);
  });
});

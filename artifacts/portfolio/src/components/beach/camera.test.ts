import { describe, expect, it } from "vitest";
import { walkUp } from "./camera";

const STEPS = 20;
const box = (left: number, top: number, width: number) => ({ left, top, width, height: width / 1.6 }) as DOMRect;
// A sign in the second of three rows, on a laptop's screen.
const sign = { x: 600, y: 420 };
const picture = { from: box(550, 320, 100), to: box(680, 100, 600) };
const { see, down } = walkUp({ sign, picture, shore: { from: 160, to: 690 }, row: 130 }, STEPS);

describe("walkUp", () => {
  it("starts with everything where it is on the map", () => {
    for (const spot of [sign, { x: 100, y: 290 }, { x: 900, y: 550 }]) {
      expect(see(spot)[0]).toEqual({ ...spot, scale: 1, passed: false });
    }
  });

  it("stops where the picture of the sign is the one on the board", () => {
    const { x, y, scale } = see(sign)[STEPS];

    expect(scale).toBeCloseTo(6);
    // From the sign's foot to the middle of its picture, 6 times larger.
    expect(x + (600 - sign.x) * scale).toBeCloseTo(980);
    expect(y + (351.25 - sign.y) * scale).toBeCloseTo(100 + 375 / 2);
  });

  it("passes the signs before it, and leaves the ones after it smaller and on the sand", () => {
    const before = see({ x: 600, y: 550 });
    const after = see({ x: 600, y: 290 });

    expect(before[STEPS].passed).toBe(true);
    expect(after[STEPS].passed).toBe(false);
    after.forEach(({ scale, y }, i) => {
      expect(scale).toBeLessThanOrEqual(see(sign)[i].scale);
      expect(y).toBeGreaterThanOrEqual(160 + (690 - 160) * down[i] - 1);
    });
  });
});

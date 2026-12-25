import { describe, expect, it } from "vitest";
import { EMPTY, FULL, INSIDE, airOf, follow, megabytesAt, partAt, type Ball } from "./weight";

const after = (ball: Ball, second: number, seconds: number) => {
  let now = ball;
  for (let i = 0; i < seconds * 60; i++) now = follow(now, second, 1 / 60);
  return now;
};

describe("the ball of DropCut", () => {
  it("has the area of the file: a twentieth of the size is not a twentieth of the width", () => {
    expect(airOf(409.04)).toBe(1);
    expect(EMPTY).toBeCloseTo(0.218, 3);
  });

  it("is full until the export begins, and goes down with it", () => {
    expect(megabytesAt(0)).toBe(409.04);
    expect(megabytesAt(4.4)).toBe(409.04);
    expect(megabytesAt(6)).toBeLessThan(megabytesAt(5.5));
    expect(megabytesAt(7)).toBeCloseTo(19.43);
    expect(megabytesAt(12)).toBeCloseTo(19.43);
  });

  it("gets into the ring only once it is small", () => {
    expect(after(FULL, 5.5, 3).hop).toBe(0);
    expect(after(FULL, 8, 3)).toEqual(INSIDE);
  });

  it("comes out of the ring before it fills up again", () => {
    const leaving = after(INSIDE, 0, 0.3);
    expect(leaving.air).toBe(EMPTY);
    expect(leaving.hop).toBeLessThan(1);
    expect(after(INSIDE, 0, 3)).toEqual(FULL);
  });

  it("names the part of the film at each second", () => {
    expect([0, 4.4, 4.45, 6.9, 7, 12].map(partAt)).toEqual([0, 0, 1, 1, 2, 2]);
  });
});

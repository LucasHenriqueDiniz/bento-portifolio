import { describe, expect, it } from "vitest";
import { crabSpot, layOut, pageBeyond, progressAt, restAfterThrow, restFor, type Place } from "./walk";

const place = (kind: Place["kind"], i: number): Place => ({ id: `${kind}-${i}`, kind, sky: "#a3dcef" });
const beach = (panels: number, signs: number) => [
  ...Array.from({ length: panels }, (_, i) => place("panel", i)),
  ...Array.from({ length: signs }, (_, i) => place("sign", i)),
];

describe("progressAt", () => {
  const at = [0, 1000, 2000];

  it.each([
    [0, 0],
    [500, 0.5],
    [999.6, 1], // The page scrolls in whole pixels, so a stop is reached within one.
    [1250, 1.25],
    [2000, 2],
    [5000, 2],
  ])("at %i the walk is at place %f", (x, expected) => {
    expect(progressAt(at, x)).toBeCloseTo(expected);
  });

  it("takes the first of the places that share a spot", () => {
    expect(progressAt([0, 300, 300, 300], 300)).toBe(1);
  });
});

describe("restFor", () => {
  const rests = [0, 1000, 2000];

  it("leaves alone a walk that is at a stop", () => {
    expect(restFor(rests, 1001, 0)).toBeNull();
  });

  it("goes on in the direction of the walk, however little was left to go back", () => {
    expect(restFor(rests, 200, 0)).toBe(1000);
    expect(restFor(rests, 800, 1000)).toBe(0);
  });

  it("goes back when it had barely left", () => {
    expect(restFor(rests, 1040, 1000)).toBe(1000);
    expect(restFor(rests, 960, 1000)).toBe(1000);
  });
});

describe("pageBeyond", () => {
  const pages = [0, 700, 1400];

  it("goes one stop each way from a stop, and not from it to itself", () => {
    expect(pageBeyond(pages, 700, 1)).toBe(1400);
    expect(pageBeyond(pages, 700, -1)).toBe(0);
    expect(pageBeyond(pages, 699.5, 1)).toBe(1400);
  });

  it("stays at both ends", () => {
    expect(pageBeyond(pages, 0, -1)).toBe(0);
    expect(pageBeyond(pages, 1400, 1)).toBe(1400);
  });
});

describe("restAfterThrow", () => {
  const rests = [0, 1000, 2000, 3000];

  it("goes to the nearest stop when let go still", () => {
    expect(restAfterThrow(rests, 1400, 0)).toBe(1000);
  });

  it("goes the way it was thrown, even from close to a stop", () => {
    expect(restAfterThrow(rests, 1050, 0.5)).toBe(2000);
    expect(restAfterThrow(rests, 1950, -0.5)).toBe(1000);
  });
});

describe("layOut", () => {
  const width = 1000;
  const places = beach(3, 8);
  // Three panels, the archive's title, and four columns of two signs.
  const lefts = [0, 1000, 2000, ...[3300, 3300, 3640, 3640, 3980, 3980, 4320, 4320]];
  const end = 4600 - width;
  const { at, rests, pages } = layOut(places, lefts, { archiveLeft: 3000, end, width, gutter: 60 });

  it("gives every place a spot, none before the one that comes earlier and none past the end", () => {
    expect(at).toHaveLength(places.length);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(at.slice(0, 4)).toEqual([0, 1000, 2000, 3000]);
    expect(at.at(-1)).toBe(end);
  });

  it("stops at every panel, at every whole column and at the end", () => {
    expect(rests).toEqual([0, 1000, 2000, 3000, 3240, 3580, end]);
  });

  it("has the arrows reach the end, a screen at most at a time", () => {
    expect(pages.at(-1)).toBe(end);
    pages.slice(1).forEach((page, i) => {
      expect(page).toBeGreaterThan(pages[i]);
      expect(page - pages[i]).toBeLessThanOrEqual(width);
    });
  });

  it("works with a single sign, and with none", () => {
    expect(layOut(beach(1, 1), [0, 1300], { archiveLeft: 1000, end: 700, width, gutter: 60 }).at).toEqual([0, 700]);
    expect(layOut(beach(1, 0), [0], { archiveLeft: 0, end: 0, width, gutter: 60 })).toEqual({ at: [0], rests: [0], pages: [0] });
  });
});

it("keeps the crab on the screen at every place", () => {
  for (const places of [beach(10, 23), beach(1, 1), beach(1, 2), beach(4, 0)]) {
    places.forEach((_, i) => {
      for (const wide of [true, false]) {
        expect(crabSpot(places, i, wide)).toBeGreaterThan(0.1);
        expect(crabSpot(places, i, wide)).toBeLessThan(0.9);
      }
    });
  }
});

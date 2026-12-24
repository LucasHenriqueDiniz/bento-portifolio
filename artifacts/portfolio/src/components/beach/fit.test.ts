import { describe, expect, it } from "vitest";
import { fitSigns, rowsOf, signHeight } from "./fit";

const GAP = { x: 14, y: 24 };

describe("fitSigns", () => {
  // The ground of the map on common screens, below what is on top of it.
  it.each([
    [1314, 490],
    [1314, 365],
    [1860, 805],
    [2508, 1165],
    [900, 490],
  ])("has any number of signs all in sight in %i×%i, and leaves no room for them to be larger", (width, height) => {
    for (let count = 1; count <= 32; count++) {
      const { columns, sign } = fitSigns(count, { width, height, gap: GAP });
      const rows = Math.ceil(count / columns);

      expect(columns * sign + GAP.x * (columns - 1), `${count} across`).toBeLessThanOrEqual(width);
      expect(rows * signHeight(sign) + GAP.y * (rows - 1), `${count} down`).toBeLessThanOrEqual(height);
      expect(sign, `${count} signs`).toBeGreaterThan(80);
    }
  });

  it("makes the signs larger the fewer they are", () => {
    const sizes = [32, 15, 9, 4, 1].map((count) => fitSigns(count, { width: 1314, height: 490, gap: GAP }).sign);

    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(sizes[0]).toBeLessThan(sizes[4]);
  });
});

describe("rowsOf", () => {
  it.each([
    [32, 4, [9, 8, 8, 7]],
    [33, 4, [9, 8, 8, 8]],
    [33, 3, [12, 11, 10]],
    [5, 1, [5]],
  ])("puts %i signs in %i rows with fewer of them nearer", (count, rows, each) => {
    expect(rowsOf(count, rows)).toEqual(each);
  });
});

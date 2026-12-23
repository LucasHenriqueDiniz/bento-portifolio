import { describe, expect, it } from "vitest";
import { ARRANGEMENTS, CARDS, cardsOf, gridAreas, type ArrangementName, type CardName } from "./arrangements";

const COLUMNS = { "--phone": 2, "--tablet": 4, "--wide": 6 };
const CAN_BE_MISSING: CardName[] = ["music", "wow", "steam", "workout"];
/** Every way the sources of the cards may fail together. */
const FAILURES = Array.from({ length: 2 ** CAN_BE_MISSING.length }, (_, n) => CAN_BE_MISSING.filter((_, i) => n & (1 << i)));

const rowsOf = (areas: string) => [...areas.matchAll(/"([^"]+)"/g)].map(([, row]) => row.split(" "));

/** The cards whose cells are not one rectangle: CSS drops the whole grid for one of those. */
const broken = (rows: string[][]) =>
  [...new Set(rows.flat())].filter((name) => {
    const cells = rows.flatMap((row, y) => row.flatMap((cell, x) => (cell === name ? [[x, y]] : [])));
    const [xs, ys] = [cells.map(([x]) => x), cells.map(([, y]) => y)];
    return cells.length !== (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1);
  });

describe.each(Object.keys(ARRANGEMENTS) as ArrangementName[])("arrangement %s", (name) => {
  it.each(FAILURES.map((missing) => [missing.join(" and ") || "nothing", missing] as const))("leaves no hole with %s missing", (_, missing) => {
    for (const [width, areas] of Object.entries(gridAreas(name, [...missing]))) {
      const rows = rowsOf(areas);

      expect(new Set(rows.map((row) => row.length)), width).toEqual(new Set([COLUMNS[width as keyof typeof COLUMNS]]));
      expect(broken(rows), width).toEqual([]);
      expect(new Set(rows.flat()), width).toEqual(new Set(cardsOf(name).filter((card) => !missing.includes(card))));
      if (width === "--wide") expect(rows).toHaveLength(4);
    }
  });

  it("has every card it promises on each width", () => {
    for (const width of ["phone", "tablet", "wide"] as const) {
      const letters = new Set(ARRANGEMENTS[name][width].trim().split(/\s+/));
      expect([...letters].map((letter) => CARDS[letter as keyof typeof CARDS]).sort(), width).toEqual([...cardsOf(name)].sort());
    }
  });
});

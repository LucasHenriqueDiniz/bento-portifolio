import { describe, expect, it } from "vitest";
import { axisOf, lanesOf, monthsBetween, roomsOf } from "./timeline";

const NOW = new Date(2026, 11, 15);
const span = (start: string, end: string | null) => ({ start, end });

it("counts months with both ends included, in local time", () => {
  expect(monthsBetween("2026-05", "2026-08")).toBe(4);
  expect(monthsBetween("2019-01", "2020-12")).toBe(24);
  expect(monthsBetween("2026-08", null, new Date(2026, 10, 24))).toBe(4);
});

describe("axisOf", () => {
  const job = span("2024-03", "2025-06");
  const now = span("2025-06", null);
  const axis = axisOf([span("2020-01", "2020-12"), job, now], NOW);

  it("goes from the first year to today, with the busy years wider than the quiet ones", () => {
    const { years } = axis;
    expect(years.map(({ year }) => year)).toEqual([2020, 2021, 2022, 2023, 2024, 2025, 2026]);
    expect(years[0].from).toBe(0);
    expect(years.reduce((sum, { width }) => sum + width, 0)).toBeCloseTo(1);
    const wide = (year: number) => years.find((one) => one.year === year)!.width;
    expect(wide(2025)).toBeGreaterThan(wide(2024));
    expect(wide(2024)).toBeGreaterThan(wide(2022));
  });

  it("ends what goes on today, and starts a thing where the other ended in the same month", () => {
    expect(axis.of(now).to).toBe(1);
    expect(axis.of(now).from).toBe(axis.of(job).to);
  });
});

describe("lanesOf", () => {
  it("puts in one row what comes one after the other, and in another what happens at the same time", () => {
    const [first, second, beside] = [span("2023-01", "2024-01"), span("2024-01", null), span("2023-06", "2024-03")];

    expect(lanesOf([second, beside, first])).toEqual([[first, second], [beside]]);
  });
});

describe("roomsOf", () => {
  it("has the name after the start of its bar, up to the next one", () => {
    expect(roomsOf([{ from: 0.1, to: 0.2, needs: 0.3 }, { from: 0.6, to: 1, needs: 0.2 }])).toEqual([
      { from: 0.1, to: 0.6, side: "start" },
      { from: 0.6, to: 1, side: "start" },
    ]);
  });

  it("has it before the end when it only fits there", () => {
    expect(roomsOf([{ from: 0, to: 0.3, needs: 0.2 }, { from: 0.875, to: 1, needs: 0.25 }])).toEqual([
      { from: 0, to: 0.75, side: "start" },
      { from: 0.75, to: 1, side: "end" },
    ]);
  });
});

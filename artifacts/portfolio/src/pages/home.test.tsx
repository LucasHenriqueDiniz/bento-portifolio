import { expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import "@/i18n";
import Home from "./home";

// Only the grid is under test: the cards are empty and nothing is fetched.
vi.mock("@/components/home", async (importOriginal) =>
  Object.fromEntries(Object.keys(await importOriginal<object>()).map((name) => [name, () => null]))
);
vi.mock("@/hooks/usePortfolioQueries", async (importOriginal) =>
  Object.fromEntries(
    Object.keys(await importOriginal<object>()).map((name) => [name, () => (name === "useVisitorCount" ? 0 : {})])
  )
);

const GAP = 8; // gap-2
const ROWS = 8; // lg:grid-rows-8

// jsdom lays nothing out, so this reads the numbers from the classes: a cell taller than the
// rows it spans covers the card below it, which hid links on notebook screens.
it("keeps every card inside its rows on the shortest desktop screen", () => {
  const { container } = render(
    <HelmetProvider>
      <Home />
    </HelmetProvider>
  );
  const grid = container.querySelector(".lg\\:grid-rows-8")!;
  const shortest = Number(/lg:h-\[max\([^\]]*,(\d+)px\)\]/.exec(grid.className)?.[1]);
  const row = (shortest - GAP * (ROWS - 1)) / ROWS;

  const cells = [...grid.children].map(({ className }) => {
    const span = Number(/lg:row-span-(\d)/.exec(className)?.[1]);
    return {
      className,
      minHeight: Number(/lg:min-h-(\d+)/.exec(className)?.[1] ?? /min-h-\[(\d+)px\]/.exec(className)?.[1]),
      room: span * row + GAP * (span - 1),
    };
  });

  expect(cells.length).toBeGreaterThan(0);
  // A height of exactly one screen would leave the last row out of reach.
  expect(container.querySelector(".min-h-screen")?.className).not.toMatch(/(^|[\s:])h-screen/);
  expect(cells.filter(({ minHeight, room }) => !(minHeight <= room))).toEqual([]);
});

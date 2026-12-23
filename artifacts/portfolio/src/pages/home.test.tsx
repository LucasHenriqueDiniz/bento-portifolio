import { expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import "@/i18n";
import Home from "./home";

const music = vi.hoisted(() => ({ track: false, artists: false, tracks: false, isLoading: false }));

// Only the grid is under test: the cards are empty, named after what they are, and nothing is fetched.
vi.mock("@/components/home", async (importOriginal) =>
  Object.fromEntries(Object.keys(await importOriginal<object>()).map((name) => [name, () => <i data-card={name} />]))
);
vi.mock("@/hooks/usePortfolioQueries", async (importOriginal) => ({
  ...Object.fromEntries(
    Object.keys(await importOriginal<object>()).map((name) => [name, () => (name === "useVisitorCount" ? 0 : {})])
  ),
  useGetNowPlaying: () => ({ isLoading: music.isLoading, data: music.track ? { track: "Tourniquet" } : null }),
  useGetTopArtists: () => ({ isLoading: music.isLoading, data: music.artists ? [{ name: "Evanescence" }] : undefined }),
  useGetTopTracks: () => ({ isLoading: music.isLoading, data: music.tracks ? [{ name: "Tourniquet" }] : undefined }),
}));

const GAP = 8; // gap-2
const ROWS = 13;
const COLS = 4; // lg:grid-cols-4

const BOTH = { track: true, artists: true, tracks: true, isLoading: false };
const NONE = { track: false, artists: false, tracks: false, isLoading: false };

function renderGrid(answers: typeof music) {
  Object.assign(music, answers);
  const { container } = render(
    <HelmetProvider>
      <Home />
    </HelmetProvider>
  );
  const grid = container.querySelector(".lg\\:grid-cols-4")!;
  return { container, grid, cells: [...grid.children] };
}

const numberIn = (className: string, pattern: RegExp) => Number(pattern.exec(className)?.[1] ?? 1);

// jsdom lays nothing out, so this reads the numbers from the classes: a cell taller than the
// rows it spans covers the card below it, which hid links on notebook screens.
it("keeps every card inside its rows on the shortest desktop screen", () => {
  const { container, grid, cells } = renderGrid(BOTH);
  const row = Number(/lg:auto-rows-\[clamp\((\d+)px,/.exec(grid.className)?.[1]);

  const heights = cells.map(({ className }) => {
    const span = Number(/lg:row-span-(\d)/.exec(className)?.[1]);
    return {
      className,
      minHeight: Number(/lg:min-h-(\d+)/.exec(className)?.[1] ?? /min-h-\[(\d+)px\]/.exec(className)?.[1]),
      room: span * row + GAP * (span - 1),
    };
  });

  expect(heights.length).toBeGreaterThan(0);
  // A height of exactly one screen would leave the last row out of reach.
  expect(container.querySelector(".min-h-screen")?.className).not.toMatch(/(^|[\s:])h-screen/);
  expect(heights.filter(({ minHeight, room }) => !(minHeight <= room))).toEqual([]);
});

/** How many of the cells of a tablet's two columns stay empty, with the cards placed in order as CSS does. */
function tabletHoles(cells: Element[]) {
  const taken = new Set<number>();
  let next = 0;
  for (const { className } of cells) {
    const wide = numberIn(className, /md:col-span-(\d)/);
    const spots = (at: number) => [at, at + 2 * (numberIn(className, /md:row-span-(\d)/) - 1), ...(wide === 2 ? [at + 1] : [])];
    while (spots(next).some((spot) => taken.has(spot)) || (wide === 2 && next % 2)) next++;
    spots(next).forEach((spot) => taken.add(spot));
  }
  const rows = Math.ceil((Math.max(...taken) + 1) / 2);
  return rows * 2 - taken.size;
}

it.each([
  ["both", BOTH, ["AlbumArtCard", "TopArtistsCard"]],
  ["both, still waiting for the first answer,", { ...NONE, isLoading: true }, ["AlbumArtCard", "TopArtistsCard"]],
  ["the track alone", { ...NONE, track: true }, ["AlbumArtCard"]],
  ["the top lists alone", { ...BOTH, track: false }, ["TopArtistsCard"]],
  ["none, with half of the top lists", { ...NONE, artists: true }, []],
  ["none", NONE, []],
])("leaves no hole in the grid with %s of the music cards", (_, answers, shown) => {
  const { container, cells } = renderGrid(answers);

  const desktop = Array.from({ length: ROWS * COLS }, () => 0);
  for (const { className } of cells) {
    const col = numberIn(className, /lg:col-start-(\d)/);
    const row = numberIn(className, /lg:row-start-(\d+)/);
    for (let r = row; r < row + numberIn(className, /lg:row-span-(\d)/); r++) {
      for (let c = col; c < col + numberIn(className, /lg:col-span-(\d)/); c++) desktop[(r - 1) * COLS + c - 1]++;
    }
  }

  expect([...container.querySelectorAll("[data-card]")].map((card) => card.getAttribute("data-card")).filter((name) => /AlbumArt|TopArtists/.test(name!))).toEqual(shown);
  expect(desktop).toEqual(Array.from({ length: ROWS * COLS }, () => 1));
  expect(tabletHoles(cells)).toBe(0);
});

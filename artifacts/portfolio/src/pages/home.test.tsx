import { expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import "@/i18n";
import Home from "./home";

type Answer = { data: unknown; isLoading: boolean };
const answers = vi.hoisted(() => ({ current: {} as Record<string, { data: unknown; isLoading: boolean }> }));

// Only the grid is under test: the cards are empty and nothing is fetched.
vi.mock("@/components/home", async (importOriginal) =>
  Object.fromEntries(Object.keys(await importOriginal<object>()).map((name) => [name, () => null]))
);
vi.mock("@/hooks/usePortfolioQueries", async (importOriginal) =>
  Object.fromEntries(
    Object.keys(await importOriginal<object>()).map((name) => [
      name,
      () => (name === "useVisitorCount" ? 0 : (answers.current[name] ?? { data: undefined, isLoading: false })),
    ])
  )
);

const ALL: Record<string, Answer> = {
  useGetNowPlaying: { data: { track: "Tourniquet" }, isLoading: false },
  useGetTopArtists: { data: [{ name: "Evanescence" }], isLoading: false },
  useGetTopTracks: { data: [{ name: "Tourniquet" }], isLoading: false },
  useGetSteamDataCached: { data: { recentGames: [{ name: "Hades" }] }, isLoading: false },
  useGetLastWorkoutCached: { data: { exercises: [{ name: "Squat" }] }, isLoading: false },
  useGetWowCharacterCached: { data: { name: "Pequeno" }, isLoading: false },
};
const NOTHING: Answer = { data: null, isLoading: false };
const WAITING: Answer = { data: undefined, isLoading: true };

/** The cards on the page, with the sources in `changed` answering that instead. */
function cardsWith(changed: Record<string, Answer> = {}) {
  answers.current = { ...ALL, ...changed };
  const { container } = render(
    <HelmetProvider>
      <Home />
    </HelmetProvider>
  );
  return {
    grid: container.querySelector<HTMLElement>(".home-grid")!,
    names: [...container.querySelectorAll("[data-card]")].map((card) => card.getAttribute("data-card")!),
  };
}

it("has no tech stack card, not even in the place of a card without data", () => {
  const { names } = cardsWith({ useGetLastWorkoutCached: NOTHING });

  expect(names).not.toContain("workout");
  expect(names).toHaveLength(10);
});

it.each([
  ["steam", { useGetSteamDataCached: { data: { recentGames: [] }, isLoading: false } }],
  ["workout", { useGetLastWorkoutCached: NOTHING }],
  ["music", { useGetNowPlaying: NOTHING, useGetTopArtists: NOTHING, useGetTopTracks: NOTHING }],
])("gives the place of the %s card to another when it has nothing to show", (card, changed) => {
  const { grid, names } = cardsWith(changed);

  expect(names).not.toContain(card);
  expect(grid.style.getPropertyValue("--wide")).not.toContain(card);
});

it("has the game in the place of Warcraft, with no need of data", () => {
  const { grid, names } = cardsWith({ useGetWowCharacterCached: NOTHING });

  expect(names).toContain("wow");
  expect(grid.querySelector("[data-card='wow'] a")).toHaveAttribute("href", "/games/voxel-zombie");
});

it("keeps the place of a card that is still waiting for its first answer", () => {
  const { names } = cardsWith(Object.fromEntries(Object.keys(ALL).map((source) => [source, WAITING])));

  expect(names).toEqual(expect.arrayContaining(["wow", "steam", "workout", "music"]));
});

it.each([
  ["the track alone", { useGetTopArtists: NOTHING, useGetTopTracks: NOTHING }],
  ["the top lists alone", { useGetNowPlaying: NOTHING }],
])("has a music card with %s", (_, changed) => {
  expect(cardsWith(changed).names).toContain("music");
});

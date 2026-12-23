import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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

const visit = (address: string) => {
  const url = new URL(address);
  vi.stubGlobal("location", { ...window.location, hostname: url.hostname, search: url.search, pathname: url.pathname, href: url.href, origin: url.origin });
};

beforeEach(() => {
  localStorage.clear();
  visit("https://lucashdo.com/");
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("has no tech stack card, not even in the place of a card without data", () => {
  const { names } = cardsWith({ useGetWowCharacterCached: NOTHING });

  expect(names).not.toContain("wow");
  expect(names).toHaveLength(11);
});

it.each([
  ["wow", { useGetWowCharacterCached: NOTHING }],
  ["steam", { useGetSteamDataCached: { data: { recentGames: [] }, isLoading: false } }],
  ["workout", { useGetLastWorkoutCached: NOTHING }],
  ["music", { useGetNowPlaying: NOTHING, useGetTopArtists: NOTHING, useGetTopTracks: NOTHING }],
])("gives the place of the %s card to another when it has nothing to show", (card, changed) => {
  const { grid, names } = cardsWith(changed);

  expect(names).not.toContain(card);
  expect(grid.style.getPropertyValue("--wide")).not.toContain(card);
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

it("has one arrangement on the site, and the choice between the two only on a preview", () => {
  visit("https://lucashdo.com/?home=b");
  cardsWith();
  expect(screen.queryByRole("group", { name: /Arrumação/ })).not.toBeInTheDocument();
  expect(document.querySelector("[data-card=hello]")).toBeNull();
});

it("remembers on a preview the arrangement picked", () => {
  visit("https://branch.lucashdo-portfolio.pages.dev/");
  cardsWith();

  fireEvent.click(screen.getByRole("button", { name: /^B/ }));

  expect(document.querySelector("[data-card=hello]")).not.toBeNull();
  expect(localStorage.getItem("home-arrangement")).toBe("b");
});

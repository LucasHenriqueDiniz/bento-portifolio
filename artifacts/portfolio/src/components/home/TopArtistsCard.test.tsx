import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18n from "@/i18n";
import { TopArtistsCard } from "./TopArtistsCard";

const COVER = "https://coverartarchive.org/release/f1418001/32916450708-250.jpg";
const FOUND = "https://art.test/300x300bb.jpg";

const artists = [{ name: "Evanescence", playcount: "42", url: "https://listenbrainz.org/artist/1/" }];
// The same song in two recordings, as a live version and the studio one.
const tracks = [
  { name: "Tourniquet", artist: "Evanescence", playcount: "12", url: "https://listenbrainz.org/track/1/", imageUrl: COVER },
  { name: "Tourniquet", artist: "Evanescence", playcount: "3", url: "https://listenbrainz.org/track/2/", imageUrl: null },
];

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ results: [{ artworkUrl100: "https://art.test/100x100bb.jpg" }] }))));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("shows the cover a track came with, and looks up only the ones that are missing", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const { container } = render(<TopArtistsCard topArtists={artists} topTracks={tracks} isLoading={false} isDark />);
  fireEvent.click(screen.getByRole("tab", { name: "Músicas" }));

  await waitFor(() => expect([...container.querySelectorAll("img")].map((img) => img.src)).toEqual([COVER, FOUND]));

  expect(vi.mocked(fetch).mock.calls.map(([url]) => new URL(String(url)).searchParams.get("term"))).toEqual(["Evanescence", "Evanescence Tourniquet"]);
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(tracks.map(({ url }) => url));
  expect(error).not.toHaveBeenCalled(); // Two rows with one key.
});

it("looks up a cover that does not load, and shows the initials when that one does not either", async () => {
  const { container } = render(<TopArtistsCard topArtists={artists} topTracks={tracks.slice(0, 1)} isLoading={false} isDark />);
  fireEvent.click(screen.getByRole("tab", { name: "Músicas" }));

  fireEvent.error(container.querySelector("img")!);
  await waitFor(() => expect(container.querySelector("img")?.src).toBe(FOUND));
  expect(fetch).toHaveBeenCalledTimes(2); // The artist, and now the track.

  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByText("TO")).toBeInTheDocument();
});

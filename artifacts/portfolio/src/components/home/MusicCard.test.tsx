import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import type { NowPlaying } from "@/lib/apiClient";
import { MusicCard } from "./MusicCard";

const HOUR = 3600 * 1000;
const TRACK: NowPlaying = { track: "Tourniquet", artist: "Evanescence", album: null, albumArt: null, isPlaying: false, timestamp: null, trackUrl: null };
const ARTISTS = [{ name: "Amy Lee", playcount: "42", url: "https://listenbrainz.org/artist/1/" }];

const renderCard = (track: Partial<NowPlaying> | null, lists = false) => (
  <MusicCard nowPlaying={track && { ...TRACK, ...track }} topArtists={lists ? ARTISTS : []} topTracks={[]} hasLists={lists} isLoading={false} />
);

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

describe("MusicCard", () => {
  it("shows the last track even when it has no album art", () => {
    render(renderCard({ timestamp: Date.now() - 26 * HOUR }));

    expect(screen.getByText("Tourniquet")).toBeInTheDocument();
    expect(screen.getByText("Evanescence")).toBeInTheDocument();
    expect(screen.getByText("Ouvi por último ontem")).toBeInTheDocument();
    expect(screen.getByTestId("album-art-placeholder")).toBeInTheDocument();
  });

  it("shows the album art and the playing state while a track plays", () => {
    const { container } = render(renderCard({ albumArt: "https://art.test/a.jpg", isPlaying: true }));

    expect(container.querySelector("img")).toHaveAttribute("src", "https://art.test/a.jpg");
    expect(screen.getByText("Ouvindo")).toBeInTheDocument();
  });

  it("opens the track where it was played, when the API says where", () => {
    const { rerender } = render(renderCard({ trackUrl: "https://music.youtube.com/watch?v=abc" }));

    expect(screen.getByRole("link", { name: "Tourniquet — Evanescence" })).toHaveAttribute("href", "https://music.youtube.com/watch?v=abc");

    rerender(renderCard({}));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("has the track and the top lists together, and either one without the other", () => {
    const { rerender } = render(renderCard({}, true));
    expect(screen.getByText("Tourniquet")).toBeInTheDocument();
    expect(screen.getByText("Amy Lee")).toBeInTheDocument();

    rerender(renderCard(null, true));
    expect(screen.queryByText("Tourniquet")).not.toBeInTheDocument();
    expect(screen.getByText("Amy Lee")).toBeInTheDocument();

    rerender(renderCard({}));
    expect(screen.getByText("Tourniquet")).toBeInTheDocument();
    expect(screen.queryByText("Amy Lee")).not.toBeInTheDocument();
  });

  it("turns to the top lists and back, with the side out of sight out of reach", () => {
    const { container } = render(renderCard({}, true));
    const inReach = () => [...container.querySelectorAll(".flip-side:not([inert])")].map((side) => side.textContent);
    expect(inReach()).toEqual([expect.stringContaining("Tourniquet")]);

    fireEvent.click(screen.getByRole("button", { name: "Mais ouvidas do mês" }));
    expect(inReach()).toEqual([expect.stringContaining("Amy Lee")]);

    fireEvent.click(screen.getByRole("button", { name: "Voltar ao disco" }));
    expect(inReach()).toEqual([expect.stringContaining("Tourniquet")]);
  });
});

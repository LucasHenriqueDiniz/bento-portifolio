import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { SteamCard } from "./SteamCard";

const DAY = 24 * 3600 * 1000;

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

describe("SteamCard", () => {
  it("shows the game played last with its hours and how long ago", () => {
    render(
      <SteamCard
        steam={{
          totalGames: 806,
          recentGames: [
            { name: "Hades", hoursPlayed: 51.3, appId: "1145360", imageUrl: "https://img.test/h.jpg", lastPlayedAt: Date.now() - 21 * DAY },
          ],
        }}
        isLoading={false}
      />
    );

    expect(screen.getByText("Hades")).toBeInTheDocument();
    expect(screen.getByText("51,3h jogadas · há 3 semanas")).toBeInTheDocument();
    expect(screen.getByText("806 jogos")).toBeInTheDocument();
  });

  it("tells of the game picked in the open pile, and each one goes to its page in the store", () => {
    const games = ["Hades", "Celeste", "Portal", "Braid"].map((name, i) => ({ name, hoursPlayed: i + 1, appId: String(i), imageUrl: null, lastPlayedAt: null }));
    render(<SteamCard steam={{ recentGames: games }} isLoading={false} />);

    const inPile = screen.getAllByRole("link");
    expect(inPile.map((link) => link.getAttribute("href"))).toEqual([0, 1, 2].map((id) => `https://store.steampowered.com/app/${id}`));
    fireEvent.focus(inPile[1]);

    expect(screen.getByText("Celeste")).toBeInTheDocument();
    expect(screen.getByText("2h jogadas")).toBeInTheDocument();
    expect(screen.queryByText("Hades")).not.toBeInTheDocument();
  });

  it("is empty when there is no game to show", () => {
    render(<SteamCard steam={{ totalGames: 806, recentGames: [] }} isLoading={false} />);

    expect(screen.getByText("Nenhum jogo recente")).toBeInTheDocument();
  });
});

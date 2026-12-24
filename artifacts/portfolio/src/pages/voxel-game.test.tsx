import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import fs from "node:fs";
import path from "node:path";
import i18n from "@/i18n";
import { DEVLOG } from "@/constants/devlog";
import { GAME_PICTURES, voxelGame } from "@/constants/voxelGame";
import VoxelGamePage from "./voxel-game";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

const renderPage = () =>
  render(
    <HelmetProvider>
      <VoxelGamePage />
    </HelmetProvider>
  );

describe("voxel game page", () => {
  it("says what the game is, what it does today and what is only a plan", () => {
    renderPage();

    expect(screen.getByRole("heading", { level: 1, name: voxelGame.name })).toBeInTheDocument();
    expect(screen.getByText("nome provisório")).toBeInTheDocument();
    for (const [name, items] of [["Já funciona", voxelGame.works], ["Pela metade", voxelGame.halfway], [/^Ainda é plano/, voxelGame.planned]] as const) {
      const card = screen.getByRole("heading", { level: 3, name }).closest("article")!;
      expect(within(card).getAllByRole("listitem").map((item) => item.textContent)).toEqual(items.map(({ pt }) => pt));
    }
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Protótipo");
  });

  it("shows only pictures that exist", () => {
    const { container } = renderPage();
    const files = [...container.querySelectorAll("img"), ...container.querySelectorAll("source")].map((image) => image.getAttribute("src") ?? image.getAttribute("srcset")!);

    expect(files.length).toBeGreaterThan(12);
    expect(files.filter((file) => !fs.existsSync(path.resolve(__dirname, "../../public", `.${file}`)))).toEqual([]);
  });

  it("shows only films that exist", () => {
    const films = [voxelGame.top, voxelGame.card, ...voxelGame.gore, ...voxelGame.cars, ...voxelGame.houses, ...DEVLOG.map(({ picture }) => picture)]
      .flatMap(({ film, tall }) => (film ? (tall ? [film, `${film}-pe`] : [film]) : []));

    expect(films.filter((film) => !fs.existsSync(path.resolve(__dirname, "../../public", `.${GAME_PICTURES}/${film}.mp4`)))).toEqual([]);
  });

  it("tells what changed from the newest to the oldest, with the day of each", () => {
    renderPage();
    const diary = screen.getByRole("region", { name: "Diário de desenvolvimento" });

    expect(within(diary).getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(DEVLOG.map(({ title }) => title.pt));
    expect(within(diary).getAllByRole("article")[0]).toHaveTextContent("24 dez 2026");
    expect(DEVLOG.map(({ date }) => date)).toEqual(DEVLOG.map(({ date }) => date).sort().reverse());
  });

  it("keeps the sky that was picked", () => {
    renderPage();
    const skies = screen.getByRole("group", { name: "Andar na chuva, na neve e no escuro" });
    fireEvent.click(within(skies).getByRole("button", { name: "Neve" }));
    expect(within(skies).getByRole("button", { pressed: true })).toHaveTextContent("Neve");
  });

  it("reads in English when the site does", async () => {
    await i18n.changeLanguage("en");
    renderPage();

    expect(screen.getByText(voxelGame.tagline.en)).toBeInTheDocument();
    expect(screen.getByText("working title")).toBeInTheDocument();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import fs from "node:fs";
import path from "node:path";
import i18n from "@/i18n";
import { Crash } from "@/components/game/Crash";
import { DEVLOG } from "@/constants/devlog";
import { GAME_PICTURES, voxelGame } from "@/constants/voxelGame";
import VoxelGamePage from "./voxel-game";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});
afterEach(() => {
  vi.useRealTimers();
});

const renderPage = () =>
  render(
    <HelmetProvider>
      <VoxelGamePage />
    </HelmetProvider>
  );

describe("voxel game page", () => {
  it("says what the game is and where it comes from", () => {
    renderPage();

    expect(screen.getByRole("heading", { level: 1, name: voxelGame.name })).toBeInTheDocument();
    expect(screen.getByText("nome provisório")).toBeInTheDocument();
    expect(screen.getByText(/inspirada em Project Zomboid, mas em primeira pessoa/)).toBeInTheDocument();
  });

  it("names each system that works", () => {
    renderPage();
    const systems = screen.getByRole("region", { name: "O que já funciona" });

    expect(within(systems).getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual([
      "Clima e tempo", "Combate", "Gore reativo", "Ferimentos", "Inventário", "Veículos", "Mapa", "Nova York",
    ]);
  });

  it("tells the week apart from what comes after it", () => {
    vi.useFakeTimers({ now: new Date(`${voxelGame.sprint.to}T12:00:00Z`), toFake: ["Date"] });
    renderPage();
    const week = screen.getByRole("region", { name: "Esta sprint" });
    const done = voxelGame.sprint.items.filter((item) => item.done).length;

    expect(week).toHaveTextContent(`${done} de ${voxelGame.sprint.items.length} prontos`);
    expect(within(week).getAllByRole("listitem")).toHaveLength(voxelGame.sprint.items.length);
    expect(within(screen.getByRole("region", { name: "O que vem" })).getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(["Em seguida", "Depois", "Mais longe"]);
  });

  it("does not call an old week this one", () => {
    vi.useFakeTimers({ now: new Date("2027-06-01T12:00:00Z"), toFake: ["Date"] });
    renderPage();

    expect(screen.getByRole("region", { name: "Última sprint" })).toBeInTheDocument();
  });

  it("shows only pictures that exist", () => {
    const { container } = renderPage();
    const files = [...container.querySelectorAll("img"), ...container.querySelectorAll("source")].map((image) => image.getAttribute("src") ?? image.getAttribute("srcset")!);

    expect(files.length).toBeGreaterThan(12);
    expect(files.filter((file) => !fs.existsSync(path.resolve(__dirname, "../../public", `.${file}`)))).toEqual([]);
  });

  it("shows only films that exist", () => {
    const films = [...voxelGame.top, voxelGame.card, ...voxelGame.gore, ...voxelGame.combat, ...voxelGame.skies, voxelGame.driving, ...voxelGame.city, ...DEVLOG.flatMap(({ picture }) => picture ?? [])]
      .flatMap(({ film, tall }) => (film ? (tall ? [film, `${film}-pe`] : [film]) : []));

    expect(films.filter((film) => !fs.existsSync(path.resolve(__dirname, "../../public", `.${GAME_PICTURES}/${film}.mp4`)))).toEqual([]);
  });

  it("tells the story from the idea to today, by months and with no day", () => {
    renderPage();
    const diary = screen.getByRole("region", { name: "Diário de desenvolvimento" });
    const entries = within(diary).getAllByRole("article");

    expect(within(diary).getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(DEVLOG.map(({ title }) => title.pt));
    expect(entries[0]).toHaveTextContent("fevereiro 2026");
    expect(entries.at(-1)).toHaveTextContent("dezembro 2026");
    expect(DEVLOG.map(({ month }) => month)).toEqual(DEVLOG.map(({ month }) => month).sort());
  });

  it("shows the car whole and dented, as much of each as one drags", () => {
    const { container } = render(<Crash before="inteiro" after="amassado" />);

    fireEvent.change(screen.getByRole("slider", { name: "Arrastar entre o carro inteiro e o amassado" }), { target: { value: "80" } });
    expect(container.querySelector<HTMLElement>(".crash")!.style.getPropertyValue("--cut")).toBe("0.8");
  });

  it("draws the map again when asked", () => {
    const { container } = renderPage();
    const map = container.querySelector(".city-map")!;

    expect(map).toHaveAttribute("data-phase", "blank");
    fireEvent.click(within(map as HTMLElement).getByRole("button", { name: "Ver pronto" }));
    expect(map).toHaveAttribute("data-phase", "done");
    expect(fs.existsSync(path.resolve(__dirname, "../../public", `.${map.querySelector("image")!.getAttribute("href")}`))).toBe(true);
    fireEvent.click(within(map as HTMLElement).getByRole("button", { name: "Desenhar de novo" }));
    expect(map).not.toHaveAttribute("data-phase", "done");
  });

  it("keeps the sky that was picked", () => {
    renderPage();
    const skies = screen.getByRole("group", { name: "Clima e tempo" });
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

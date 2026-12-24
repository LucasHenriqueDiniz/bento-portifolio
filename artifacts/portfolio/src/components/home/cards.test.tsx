import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import i18n from "@/i18n";
import { AboutCard } from "./AboutCard";
import { GalleryCard } from "./GalleryCard";
import { GameCard } from "./GameCard";
import { ProjectsCard } from "./ProjectsCard";
import { skyOf } from "./Sky";
import { WowCard, raceBackdropUrl } from "./WowCard";
import { SHELF, shortName } from "@/components/beach/shelf";
import { WOW_CHARACTER } from "@/test/fixtures/wowCharacter";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  localStorage.clear();
  vi.stubGlobal("fetch", async () => Response.json({ current: { temperature_2m: 25.6, weather_code: 61 } }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("AboutCard", () => {
  it("types the role out, and names it whole for screen readers from the start", () => {
    vi.useFakeTimers();
    render(<AboutCard visits={1217} />);
    const whole = screen.getByText("Desenvolvedor full-stack");
    const typed = whole.nextElementSibling;
    expect(typed).toHaveAttribute("aria-hidden", "true");
    expect(typed).toHaveTextContent("");

    act(() => vi.advanceTimersByTime(500 + 34 * 5));
    expect(typed).toHaveTextContent("Desen");

    act(() => vi.advanceTimersByTime(34 * 40));
    expect(typed).toHaveTextContent("Desenvolvedor full-stack");
  });

  it("is the heading the home page is named by", () => {
    render(<AboutCard visits={1217} />);

    expect(screen.getByRole("heading", { level: 1, name: "Oi, eu sou Lucas Diniz" })).toBeInTheDocument();
  });

  it("links to the projects, the gallery and the five profiles", () => {
    render(<AboutCard visits={1217} />);

    expect(screen.getByRole("link", { name: "codar" })).toHaveAttribute("href", "/projects");
    expect(screen.getByRole("link", { name: "desenhar" })).toHaveAttribute("href", "/gallery");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/LucasHenriqueDiniz");
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:lucashdo@protonmail.com");
    expect(within(screen.getByRole("list")).getAllByRole("link")).toHaveLength(5);
  });
});

describe("ProjectsCard", () => {
  const [first, second, third] = SHELF;
  const open = () => document.querySelector(".towel[data-open=true]")!;

  it("goes on to the next project by itself, and to the one that is reached for", () => {
    vi.useFakeTimers();
    render(<ProjectsCard />);
    expect(open()).toHaveTextContent(first.highlight);

    act(() => vi.advanceTimersByTime(6000));
    expect(open()).toHaveTextContent(second.highlight);

    fireEvent.focus(screen.getByRole("link", { name: new RegExp(`^${shortName(third)}`) }));
    expect(open()).toHaveTextContent(third.highlight);
    act(() => vi.advanceTimersByTime(20_000));
    expect(open()).toHaveTextContent(third.highlight);
  });

  it("goes to each project on it, to all of them and to the one being built", () => {
    render(<ProjectsCard />);

    for (const project of SHELF.slice(0, 5)) {
      expect(screen.getByRole("link", { name: new RegExp(`^${shortName(project)}`) })).toHaveAttribute("href", `/projects/${project.id}`);
    }
    expect(screen.getByRole("link", { name: "ver todos" })).toHaveAttribute("href", "/projects?type=all");
    expect(screen.getByRole("link", { name: /^Em desenvolvimento: / })).toHaveAttribute("href", "/games/voxel-zombie");
  });
});

describe("the sky of the introduction", () => {
  it("tells the hour, the weather and the visits", async () => {
    const { container } = render(<AboutCard visits={1217} />);

    expect(await screen.findByText(/26°C/)).toBeInTheDocument();
    expect(screen.getByText("Chuva fraca")).toBeInTheDocument();
    expect(screen.getByText("1.217")).toBeInTheDocument();
    expect(container.querySelector(".home-sky")).toHaveAttribute("data-weather", "rain");
  });

  it("changes the theme when the sun is touched", () => {
    const onToggleTheme = vi.fn();
    render(<AboutCard visits={1217} onToggleTheme={onToggleTheme} />);

    fireEvent.click(screen.getByRole("button", { name: /dia pela noite/ }));

    expect(onToggleTheme).toHaveBeenCalledOnce();
  });

  it.each([
    [null, "some"],
    [0, "clear"],
    [2, "some"],
    [3, "clouds"],
    [48, "fog"],
    [81, "rain"],
    [73, "clouds"],
    [95, "storm"],
  ])("draws for the weather code %s a sky with %s", (code, sky) => {
    expect(skyOf(code)).toBe(sky);
  });
});

describe("GalleryCard", () => {
  it("opens one drawing at a time, and the one the mouse reaches at once", () => {
    vi.useFakeTimers();
    const { container } = render(<GalleryCard />);
    const drawings = [...container.querySelectorAll(".drawing")];
    const open = () => drawings.map((drawing) => drawing.getAttribute("data-open")).indexOf("true");

    expect(screen.getByRole("link", { name: /Galeria/ })).toHaveAttribute("href", "/gallery");
    act(() => vi.advanceTimersByTime(6000));
    expect(open()).toBe(1);

    fireEvent.mouseEnter(screen.getByRole("link"));
    fireEvent.mouseEnter(drawings[4]);
    act(() => vi.advanceTimersByTime(20_000));
    expect(open()).toBe(4);
  });
});

describe("GameCard", () => {
  it("leads to the page of the game, with a picture that asks for nothing until the mouse comes", () => {
    const { container } = render(<GameCard />);

    expect(screen.getByRole("link", { name: /Meu jogo de zumbi/ })).toHaveAttribute("href", "/games/voxel-zombie");
    expect(container.querySelector("img")).toHaveAttribute("src", "/games/voxel-zombie/cartao.webp");
    expect(container.querySelector("video")).toBeNull();
  });
});

describe("WowCard", () => {
  it("keeps to the character: no gear list", () => {
    render(<WowCard character={WOW_CHARACTER} />);

    expect(screen.getByLabelText("Nível 31")).toHaveTextContent("31");
    expect(screen.getByText("Gnome Priest · Alliance")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Profissões" }).children).toHaveLength(3);
    expect(screen.queryByText("Enchanter's Cowl")).not.toBeInTheDocument();
  });

  it("builds the armory's scene: the race's backdrop, the ground shadow and the render", () => {
    const { container } = render(<WowCard character={WOW_CHARACTER} />);

    const sources = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(sources).toEqual([
      "/wow/backdrops/gnome.webp",
      "https://render.worldofwarcraft.com/profile-foreground/foreground-shadow.png",
      WOW_CHARACTER.renderUrl,
    ]);
    expect(raceBackdropUrl("Night Elf")).toBe("/wow/backdrops/night_elf.webp");
    // A race without a local copy still asks Blizzard, and the card drops it on a 403.
    expect(raceBackdropUrl("Blood Elf")).toBe("https://render.worldofwarcraft.com/profile-backgrounds/v2/armory_bg_race_blood_elf.jpg");
    expect(raceBackdropUrl(null)).toBeNull();
  });

  it("drops the backdrop when Blizzard has none for the race", () => {
    render(<WowCard character={{ ...WOW_CHARACTER, race: "Blood Elf" }} />);

    fireEvent.error(screen.getByTestId("wow-backdrop"));

    expect(screen.queryByTestId("wow-backdrop")).not.toBeInTheDocument();
    expect(screen.getByText("Blood Elf Priest · Alliance")).toBeInTheDocument();
  });
});

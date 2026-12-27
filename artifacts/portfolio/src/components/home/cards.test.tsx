import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import i18n from "@/i18n";
import { AboutCard } from "./AboutCard";
import { GalleryCard } from "./GalleryCard";
import { GameCard } from "./GameCard";
import { ProjectsCard } from "./ProjectsCard";
import { skyOf } from "./Sky";
import { SHELF, shortName } from "@/components/beach/shelf";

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
  const withMouse = (hasMouse: boolean) => vi.stubGlobal("matchMedia", (query: string) => ({ matches: hasMouse && query.includes("hover: hover"), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const inSight = () => vi.stubGlobal("IntersectionObserver", class {
    constructor(private tell: (entries: { isIntersecting: boolean }[]) => void) {}
    observe() { this.tell([{ isIntersecting: true }]); }
    disconnect() {}
  });
  beforeEach(() => {
    inSight();
    vi.stubGlobal("fetch", async (address: string) => ({ ok: true, blob: async () => address }));
    URL.createObjectURL = (film) => `blob:${film}`;
    URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
  });
  afterEach(() => vi.restoreAllMocks());

  it("leads to the site of the games, in the language of the page", async () => {
    withMouse(true);
    render(<GameCard />);
    expect(screen.getByRole("link", { name: /Faço jogos.*Olha os meus jogos/ })).toHaveAttribute("href", "https://games.lucashdo.com/pt");

    await act(() => i18n.changeLanguage("en"));
    expect(screen.getByRole("link", { name: /I make games.*See my games/ })).toHaveAttribute("href", "https://games.lucashdo.com/");
  });

  it("asks for nothing but its picture until the mouse comes, and plays while the mouse stays", async () => {
    withMouse(true);
    const { container } = render(<GameCard />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/games/corrida.webp");
    expect(container.querySelector("video")).toBeNull();

    fireEvent.pointerEnter(screen.getByRole("link"), { pointerType: "mouse" });
    await waitFor(() => expect(container.querySelector("video")).toHaveAttribute("src", "blob:/games/corrida.mp4"));
    expect(container.querySelector("video")).toHaveProperty("loop", true);
  });

  it("plays once by itself where there is no mouse", async () => {
    withMouse(false);
    const { container } = render(<GameCard />);
    await waitFor(() => expect(container.querySelector("video")).not.toBeNull());
    const film = container.querySelector("video")!;
    expect(film.loop).toBe(false);

    const played = vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length;
    fireEvent.ended(film);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(played);
  });

  it("shows a picture and a film that exist", () => {
    for (const file of ["corrida.webp", "corrida.mp4", "corrida-pe.webp", "corrida-pe.mp4"]) expect(fs.existsSync(path.resolve(__dirname, "../../../public/games", file))).toBe(true);
  });
});

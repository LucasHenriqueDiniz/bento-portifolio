import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { FirstPage } from "@/components/FirstPage";
import { projects } from "@/constants";
import { PROGRAMS } from "@/constants/programs";
import Projects from "@/pages/projects";

const openPage = (id: string, fromServer = false) => {
  window.history.replaceState(null, "", `/projects/${id}`);
  return render(
    <HelmetProvider>
      <FirstPage fromServer={fromServer}>
        <Projects />
      </FirstPage>
    </HelmetProvider>
  );
};

/** What was asked to play, in order. */
let played: string[];
let play: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  vi.stubGlobal("scrollTo", vi.fn());
  played = [];
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    played.push(decodeURIComponent(this.src.split("/packs/")[1] ?? this.src));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  await i18n.changeLanguage("pt");
});
afterEach(() => vi.restoreAllMocks());

describe.each(Object.keys(PROGRAMS))("the page of %s", (id) => {
  const project = projects.find((each) => each.id === id)!;

  it("has the download on the first screen and with the steps to install, and says what Windows does", () => {
    openPage(id);
    const downloads = screen.getAllByRole("link", { name: /Baixar para Windows/ });
    expect(downloads.map((link) => link.getAttribute("href"))).toEqual([project.storeUrl, project.storeUrl]);
    expect(downloads[0]).toHaveTextContent(`Versão ${project.release!.version}`);
    expect(screen.getByRole("region", { name: "Instalar" })).toHaveTextContent("Executar assim mesmo");
    expect(screen.getByRole("link", { name: "Código no GitHub" })).toHaveAttribute("href", project.repoUrl);
  });

  it("shows the sign's copy until the picture of the program arrives, except to who opens the site here", () => {
    const thumb = `/projects/thumbs/${id}.webp`;
    const shown = ({ container }: ReturnType<typeof openPage>) => container.querySelector<HTMLElement>(".beach-screen")!.style.backgroundImage;
    const inside = openPage(id);
    expect(shown(inside)).toContain(thumb);
    inside.unmount();
    expect(shown(openPage(id, true))).toBe("");
  });

  it("goes down to the steps and leaves the address alone, for Back to go to where the visitor came from", () => {
    Element.prototype.scrollIntoView = vi.fn();
    openPage(id);
    fireEvent.click(screen.getByRole("link", { name: "O que fazer" }));

    expect(screen.getByRole("heading", { name: "Instalar" })).toHaveFocus();
    expect(window.location.hash).toBe("");
  });

  it("brings to the top of the pile the picture that is picked, or the next one", () => {
    openPage(id);
    const top = () => screen.getByRole("button", { pressed: true, name: new RegExp(PROGRAMS[id].photos.map(({ title }) => title.pt).join("|")) });
    const { photos } = PROGRAMS[id];
    expect(top()).toHaveTextContent(photos[0].title.pt);

    fireEvent.click(screen.getByRole("button", { name: new RegExp(photos[2].title.pt) }));
    expect(top()).toHaveTextContent(photos[2].title.pt);
    expect(screen.getByRole("img", { name: photos[2].title.pt })).toHaveAttribute("src", `/projects/${id}/pt-${photos[2].file}`);

    fireEvent.click(screen.getByRole("button", { name: "Próxima foto" }));
    expect(top()).toHaveTextContent(photos[0].title.pt);
  });
});

describe("the shells of Chimer", () => {
  const shell = (name: string) => screen.getByRole("button", { name });

  it("play nothing before a touch, and then the sound of the Windows that is picked", () => {
    openPage("chimer");
    expect(played).toEqual([]);

    fireEvent.click(shell("Lixeira"));
    expect(played).toEqual(["xp-real/Windows XP Recycle.wav"]);
    expect(shell("Lixeira")).toHaveAttribute("aria-pressed", "true");
  });

  it("play the same sound of another Windows, for the two to be compared", () => {
    openPage("chimer");
    fireEvent.click(screen.getByRole("radio", { name: "Windows Vista" }));
    expect(played).toEqual([]);

    fireEvent.click(shell("Erro"));
    fireEvent.click(screen.getByRole("radio", { name: "Windows 7" }));
    expect(played).toEqual(["vista/Windows Critical Stop.wav", "win7/Windows Critical Stop.wav"]);
    expect(shell("Erro")).toHaveAttribute("aria-pressed", "true");
  });

  it("stop with a second touch", () => {
    openPage("chimer");
    fireEvent.click(shell("Início"));
    fireEvent.click(shell("Início"));
    expect(shell("Início")).toHaveAttribute("aria-pressed", "false");
    expect(played).toHaveLength(1);
  });

  it("say when a sound did not arrive", async () => {
    play.mockImplementation(() => Promise.reject(new DOMException("no source", "NotSupportedError")));
    openPage("chimer");
    await act(async () => void fireEvent.click(shell("Aviso")));

    expect(screen.getByRole("status")).toHaveTextContent("O som não chegou");
    expect(shell("Aviso")).toHaveAttribute("aria-pressed", "false");
  });
});

describe("the film of DropCut", () => {
  const film = () => screen.getByLabelText<HTMLVideoElement>(/^Gravação do DropCut/);

  it("brings the whole film before it plays the part that was picked", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(new Blob(["film"]))));
    URL.createObjectURL = vi.fn(() => "blob:film");
    URL.revokeObjectURL = vi.fn();
    openPage("dropcut");
    expect(film()).not.toHaveAttribute("src");

    fireEvent.click(screen.getByRole("button", { name: "Pronto: cabe no Discord" }));
    await waitFor(() => expect(film()).toHaveAttribute("src", "blob:film"));
    expect(fetch).toHaveBeenCalledWith("/projects/dropcut/pt-film.mp4");
    expect(film().currentTime).toBe(7);
  });

  it("goes by the screen to know if it is in sight, since the video grows past it", () => {
    const watched: Element[] = [];
    vi.stubGlobal("IntersectionObserver", class { observe = (element: Element) => void watched.push(element); unobserve() {} disconnect() {} });
    openPage("dropcut");
    vi.unstubAllGlobals();
    expect(watched).toContain(film().parentElement);
    expect(watched).not.toContain(film());
  });

  it("asks for the film again after it failed to arrive", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
    openPage("dropcut");
    const button = screen.getByRole("button", { name: "Tocar a gravação" });
    fireEvent.click(button);
    await act(async () => {});
    fireEvent.click(button);
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(film()).not.toHaveAttribute("src");
  });

  it("is a picture of each part for who asked for less movement", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduced-motion"), addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }));
    openPage("dropcut");
    expect(film()).toHaveAttribute("poster", "/projects/dropcut/pt-done.webp");

    fireEvent.click(screen.getByRole("button", { name: /^Corta/ }));
    expect(film()).toHaveAttribute("poster", "/projects/dropcut/pt-cut.webp");
    expect(played).toEqual([]);
    vi.unstubAllGlobals();
  });
});

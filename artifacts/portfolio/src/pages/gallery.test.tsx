import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { pictureOf } from "@/components/gallery/pictures";
import { ONE_A_YEAR, PIECES, PIECES_BY_YEAR, ROOMS, SENSITIVE } from "@/constants/gallery";
import Gallery from "./gallery";

const publicDir = path.resolve(__dirname, "../../public");

const openPage = (address = "/gallery") => {
  window.history.replaceState(null, "", address);
  return render(
    <HelmetProvider>
      <Gallery />
    </HelmetProvider>
  );
};
const hung = (id: string) => document.getElementById(id)!.querySelector("a")!;
const closeUp = () => screen.queryByRole("dialog", { name: "Desenho de perto" });
const goBack = async () => {
  const popped = new Promise((done) => window.addEventListener("popstate", done, { once: true }));
  await act(async () => {
    window.history.back();
    await popped;
  });
};

beforeEach(async () => {
  sessionStorage.clear();
  // jsdom has no modal dialogs, and plays no videos.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  await i18n.changeLanguage("pt");
});

describe("what the gallery shows", () => {
  it("has every lighter copy it asks for", () => {
    const asked = [...PIECES, ...SENSITIVE].flatMap((piece) => {
      const { src, srcSet = "" } = pictureOf(piece);
      return [src, ...srcSet.split(", ").map((one) => one.split(" ")[0])].filter((file) => file.startsWith("/"));
    });

    expect(asked.length).toBeGreaterThan(PIECES.length);
    expect(asked.filter((file) => !fs.existsSync(path.join(publicDir, file)))).toEqual([]);
  });

  it("shows every drawing there is a file of, but the one kept out for now", () => {
    const shown = new Set([...PIECES, ...SENSITIVE].map(({ file }) => path.basename(file)));
    const files = fs.readdirSync(path.join(publicDir, "gallery"), { withFileTypes: true }).filter((file) => file.isFile());

    // The component is shown alive, and its picture is of the project of this site.
    expect(files.map(({ name }) => name).filter((name) => !shown.has(name))).toEqual(["lili_bed.webp", "portfolio-character-component.png"]);
  });

  it("goes from the oldest to the newest in each part, and in the walk through the years", () => {
    const inOrder = (years: string[]) => expect(years).toEqual([...years].sort());

    ROOMS.forEach(({ ropes }) => inOrder(ropes.flat().map(({ year }) => year)));
    inOrder(PIECES_BY_YEAR.map(({ year }) => year));
    inOrder(ONE_A_YEAR.map(({ year }) => year));
    expect(new Set(ONE_A_YEAR.map(({ year }) => year)).size).toBe(ONE_A_YEAR.length);
  });
});

describe("the exhibition", () => {
  it("links each piece to its own file, for where there is no script", () => {
    openPage();

    PIECES.forEach(({ id, file }) => expect(hung(id)).toHaveAttribute("href", file));
  });

  it("opens a drawing at its own address, goes on with the arrows, and closes by going back", async () => {
    openPage();
    fireEvent.click(hung("neko"));
    expect(within(closeUp()!).getByRole("img", { name: "Neko" })).toBeInTheDocument();
    expect(window.location.hash).toBe("#neko");

    fireEvent.keyDown(closeUp()!, { key: "ArrowRight" });
    expect(within(closeUp()!).getByRole("img", { name: "One Punch Man" })).toBeInTheDocument();
    expect(window.location.hash).toBe("#one-punch-man");

    await goBack();
    expect(closeUp()).toBeNull();
    expect(window.location.pathname + window.location.hash).toBe("/gallery");
  });

  it("goes through the years when it was opened from them", () => {
    openPage();
    fireEvent.click(screen.getByRole("link", { name: "2019: Twitch Badges" }));

    expect(screen.getByRole("button", { name: "Anterior" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(closeUp()).toHaveTextContent(PIECES_BY_YEAR[1].title);
  });

  it("enlarges by the button also after a finger went from one drawing to the next", () => {
    openPage("/gallery#neko");
    const picture = within(closeUp()!).getByRole("img", { name: "Neko" });
    fireEvent.pointerDown(picture, { pointerType: "touch", clientX: 300, buttons: 1 });
    fireEvent.pointerMove(picture, { pointerType: "touch", clientX: 200, buttons: 1 });
    fireEvent.pointerUp(picture, { pointerType: "touch", clientX: 200 });
    expect(window.location.hash).toBe("#one-punch-man");

    const enlarge = screen.getByRole("button", { name: "Ampliar" });
    fireEvent.click(enlarge);
    expect(enlarge).toHaveAttribute("aria-pressed", "true");
  });

  it("opens the drawing of the address it was given, and closes to the page without it", () => {
    openPage("/gallery#snake-babe");
    expect(within(closeUp()!).getByRole("img", { name: "Snake Babe" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(closeUp()).toBeNull();
    expect(window.location.hash).toBe("");
  });

  it("changes what the cinema shows without leaving the page", () => {
    openPage();
    expect(document.querySelector(".cinema-screen video")).toHaveAttribute("src", "/gallery/animated-beach.mp4");

    fireEvent.click(hung("siot-login-animation"));
    expect(document.querySelector(".cinema-screen video")).toHaveAttribute("src", "/gallery/siot-login-animation.mp4");
    expect(closeUp()).toBeNull();
  });
});

describe("the sensitive drawings", () => {
  const files = SENSITIVE.map(({ file }) => file);
  const loaded = () => [...document.querySelectorAll("img")].map((image) => image.getAttribute("src")!).filter((src) => files.includes(src));

  it("load nothing before the warning, and have no address that skips it", () => {
    openPage(`/gallery#${SENSITIVE[1].id}`);
    expect(closeUp()).toBeNull();
    expect(loaded()).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: /Rem/ }));
    expect(screen.getByRole("alertdialog", { name: "Conteúdo sensível" })).toBeInTheDocument();
    expect(loaded()).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Ver imagem" }));
    expect(loaded()).toEqual(["/gallery/NSFW-rem.webp"]);
  });
});

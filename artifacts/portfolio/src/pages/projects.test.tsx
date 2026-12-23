import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { projects } from "@/constants";
import Projects from "./projects";

const openPage = () =>
  render(
    <HelmetProvider>
      <Projects />
    </HelmetProvider>
  );

/** The projects standing on the beach, by the address each one opens. */
const standing = () =>
  [...new Set([...screen.getByRole("main").querySelectorAll('a[href^="/projects/"]')].map((link) => link.getAttribute("href")!.slice("/projects/".length)))];

const inTheSand = () => within(screen.getByRole("navigation", { name: /Paradas|Stops/ })).getAllByRole("link");

const search = (text: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value: text } });

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

describe("the projects' beach", () => {
  it("has every project standing on it, and by name in the sand", () => {
    openPage();

    expect(standing().sort()).toEqual(projects.map(({ id }) => id).sort());
    expect(inTheSand()).toHaveLength(projects.length + 1);
  });

  it("keeps only the kind that was picked", () => {
    openPage();
    fireEvent.click(screen.getByRole("button", { name: "Extensão" }));

    const extensions = projects.filter(({ category }) => category === "extension").map(({ id }) => id);
    expect(standing().sort()).toEqual(extensions.sort());
    expect(inTheSand()).toHaveLength(extensions.length + 1);
    expect(screen.getByRole("button", { name: "Extensão" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(`${extensions.length} projetos encontrados`)).toBeInTheDocument();
  });

  it("searches names, texts and technologies in the language of the page", async () => {
    await i18n.changeLanguage("en");
    openPage();
    search("tauri");

    expect(standing().sort()).toEqual(projects.filter(({ techStack }) => techStack.includes("Tauri")).map(({ id }) => id).sort());
  });

  it("says when nothing was found, and brings everything back", () => {
    openPage();
    search("nada tem este nome");

    expect(standing()).toEqual([]);
    expect(screen.getByText("Nenhum projeto encontrado.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(standing()).toHaveLength(projects.length);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { SHELF } from "@/components/beach/shelf";
import { projects } from "@/constants";
import Projects from "./projects";

// In the browser's own address bar, as on the site: the page reads and writes its history.
const openPage = (address = "/projects") => {
  window.history.replaceState(null, "", address);
  return render(
    <HelmetProvider>
      <Projects />
    </HelmetProvider>
  );
};

/** The projects on the map, by the address each one opens. */
const standing = () =>
  [...document.querySelectorAll(".sign:not([data-out]) .sign-link")].map((link) => link.getAttribute("href")!.slice("/projects/".length));
const idsOf = (category: string) => SHELF.filter((project) => project.category === category).map(({ id }) => id);

const kind = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name} \\d+$`) });
const search = (text: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value: text } });
const opened = () => screen.getByRole("article");
const namesInTheSand = () => within(within(screen.getByRole("navigation", { name: "Projetos na praia" })).getByRole("list")).getAllByRole("link");
const goBack = async () => {
  const popped = new Promise((done) => window.addEventListener("popstate", done, { once: true }));
  await act(async () => {
    window.history.back();
    await popped;
  });
};

beforeEach(async () => {
  vi.stubGlobal("scrollTo", vi.fn());
  await i18n.changeLanguage("pt");
});

describe("the map of the projects", () => {
  it("has every project at once", () => {
    openPage();

    expect(standing()).toEqual(SHELF.map(({ id }) => id));
    expect(screen.getByText(`${projects.length} projetos`, { exact: false })).toBeInTheDocument();
  });

  it("keeps only the kind that was picked, says how many, and leaves it in the address", () => {
    openPage();
    fireEvent.click(kind("Software"));

    expect(standing()).toEqual(idsOf("software"));
    expect(screen.getByText(`${idsOf("software").length} de software`)).toBeInTheDocument();
    expect(kind("Software")).toHaveAttribute("aria-pressed", "true");
    expect(window.location.search).toBe("?type=software");
  });

  it("opens with what its address asks for", () => {
    openPage("/projects?type=extension");

    expect(standing()).toEqual(idsOf("extension"));
  });

  it("searches in the language of the page", async () => {
    await i18n.changeLanguage("en");
    openPage();
    search("tauri");

    expect(standing().sort()).toEqual(projects.filter(({ techStack }) => techStack.includes("Tauri")).map(({ id }) => id).sort());
  });

  it("opens with Enter the only project found", () => {
    openPage();
    search("koto by pingo");
    expect(standing()).toEqual(["koto-by-pingo"]);
    fireEvent.submit(screen.getByRole("search"));

    expect(window.location.pathname).toBe("/projects/koto-by-pingo");
  });

  it("says when nothing was found, and brings everything back", () => {
    openPage();
    search("nada tem este nome");

    expect(standing()).toEqual([]);
    expect(screen.getAllByText("Nenhum projeto encontrado.")).not.toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(standing()).toHaveLength(projects.length);
  });
});

describe("going in and out of a project", () => {
  it("opens it on the same page, and Back finds the map with the same filter", async () => {
    openPage();
    fireEvent.click(kind("Software"));
    const [first] = idsOf("software");
    fireEvent.click(document.querySelector(`.sign[data-id="${first}"] a`)!);

    expect(window.location.pathname).toBe(`/projects/${first}`);
    expect(within(opened()).getByRole("heading", { level: 1 })).toHaveFocus();
    expect(document.querySelector("[data-part=map]")).not.toBeVisible();

    await goBack();

    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(document.querySelector("[data-part=map]")).toBeVisible();
    expect(standing()).toEqual(idsOf("software"));
    expect(window.location.search).toBe("?type=software");
  });

  it("goes from one project to the next among the ones the filter keeps, and Back still finds the map", async () => {
    openPage();
    fireEvent.click(kind("Software"));
    const software = idsOf("software");
    fireEvent.click(document.querySelector(`.sign[data-id="${software[0]}"] a`)!);

    expect(namesInTheSand().map((link) => link.getAttribute("href"))).toEqual(software.map((id) => `/projects/${id}`));
    fireEvent.click(screen.getByRole("button", { name: "Próximo projeto" }));
    expect(window.location.pathname).toBe(`/projects/${software[1]}`);
    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    expect(window.location.pathname).toBe(`/projects/${software[2]}`);

    await goBack();
    expect(window.location.pathname).toBe("/projects");
  });

  it("changes the filter without leaving the project", () => {
    openPage(`/projects/${SHELF[0].id}`);
    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar" }), { target: { value: "extension" } });

    expect(namesInTheSand()).toHaveLength(idsOf("extension").length);
    expect(window.location.pathname).toBe(`/projects/${SHELF[0].id}`);
  });

  it("goes to the map from an address of a project, with Escape too", async () => {
    openPage(`/projects/${SHELF[3].id}`);
    expect(document.querySelector("[data-part=map]")).toBeNull();
    fireEvent.keyDown(document.body, { key: "Escape" });

    await waitFor(() => expect(window.location.pathname).toBe("/projects"));
    expect(standing()).toHaveLength(projects.length);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { SHELF, SHOWN } from "@/components/beach/shelf";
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
  it("has the ones on show, and every project one touch away", () => {
    openPage();

    expect(standing()).toEqual(SHOWN.map(({ id }) => id));
    expect(screen.getByText(`${SHOWN.length} em destaque, de ${projects.length}`, { exact: false })).toBeInTheDocument();
    // The others are in the page too, for who does not run JavaScript to find them.
    expect(document.querySelectorAll(".sign-link")).toHaveLength(projects.length);

    fireEvent.click(kind("Todos"));
    expect(standing()).toEqual(SHELF.map(({ id }) => id));
    expect(window.location.search).toBe("?type=all");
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
    expect(standing()).toHaveLength(SHOWN.length);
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
    expect(standing()).toHaveLength(SHOWN.length);
  });

  it("gives Escape to the menu while it is open", () => {
    openPage(`/projects/${SHELF[3].id}`);
    const menu = screen.getByRole("button", { name: "Abrir menu" });
    fireEvent.click(menu);
    expect(menu).toHaveAccessibleName("Fechar menu");
    fireEvent.keyDown(menu, { key: "Escape" });

    expect(menu).toHaveAccessibleName("Abrir menu");
    expect(window.location.pathname).toBe(`/projects/${SHELF[3].id}`);
  });
});

describe("by touch", () => {
  /** Fingers from one place to another. */
  const touch = (element: Element, from: [number, number][], to: [number, number][]) => {
    const all = (points: [number, number][]) => points.map(([clientX, clientY], identifier) => ({ identifier, clientX, clientY, target: element }));
    from.forEach((_, i) => fireEvent.touchStart(element, { touches: all(from.slice(0, i + 1)) }));
    to.forEach((_, i) => fireEvent.touchEnd(element, { touches: all(to.slice(i + 1)), changedTouches: all(to).slice(i, i + 1) }));
  };
  const withPictures = SHELF.findIndex(({ images }) => (images?.length ?? 0) > 1);
  const project = SHELF[withPictures];
  const words = () => opened().querySelector("h1")!;
  const picture = () => opened().querySelector(".beach-screen")!;
  const shown = () => picture().querySelector("img:last-of-type")!.getAttribute("alt");

  it("one finger to the side goes to the next project, and over the picture to the next picture", () => {
    openPage(`/projects/${project.id}`);
    touch(picture(), [[300, 200]], [[180, 210]]);
    expect(shown()).toBe(`${project.name} — 2`);
    expect(window.location.pathname).toBe(`/projects/${project.id}`);

    touch(words(), [[300, 200]], [[180, 210]]);
    expect(window.location.pathname).toBe(`/projects/${SHELF[withPictures + 1].id}`);
  });

  it("neither two fingers, which enlarge the page, nor one that scrolls it changes anything", () => {
    openPage(`/projects/${project.id}`);
    [picture(), words()].forEach((element) => {
      touch(element, [[180, 300], [220, 300]], [[60, 300], [340, 300]]);
      touch(element, [[300, 500]], [[230, 200]]);
    });

    expect(shown()).toBe(`${project.name} — 1`);
    expect(window.location.pathname).toBe(`/projects/${project.id}`);
  });
});

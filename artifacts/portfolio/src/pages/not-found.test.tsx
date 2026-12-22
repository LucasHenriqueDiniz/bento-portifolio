import type { ComponentType } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import i18n from "@/i18n";
import NotFound from "./not-found";
import ProjectDetail from "./project-detail";

const openPage = (Page: ComponentType, path: string) =>
  render(
    <HelmetProvider>
      <Router hook={memoryLocation({ path }).hook}>
        <Page />
      </Router>
    </HelmetProvider>
  );

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

describe.each([
  { address: "an address without a page", Page: NotFound, path: "/nao-existe" },
  { address: "a project that does not exist", Page: ProjectDetail, path: "/projects/nao-existe" },
])("not-found page, for $address", ({ Page, path }) => {
  it.each([
    { lang: "pt", home: "Ir para o início", projects: "Ver os projetos" },
    { lang: "en", home: "Go to the home page", projects: "See the projects" },
  ])("has the menu and a way out in $lang", async ({ lang, home, projects }) => {
    await i18n.changeLanguage(lang);
    openPage(Page, path);

    const menu = within(within(screen.getByRole("banner")).getByRole("navigation"));
    expect(menu.getAllByRole("link").map((link) => link.getAttribute("href"))).toContain("/contact");

    const page = within(screen.getByRole("main"));
    expect(page.getByRole("link", { name: home })).toHaveAttribute("href", "/");
    expect(page.getByRole("link", { name: projects })).toHaveAttribute("href", "/projects");
  });
});

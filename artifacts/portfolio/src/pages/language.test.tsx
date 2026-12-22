import type { ComponentType } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import i18n from "@/i18n";
import enCommon from "@/i18n/locales/en/common.json";
import ptCommon from "@/i18n/locales/pt/common.json";
import { projects } from "@/constants";
import Contact from "./contact";
import Donate from "./donate";
import Gallery from "./gallery";
import Home from "./home";
import NotFound from "./not-found";
import ProjectDetail from "./project-detail";
import Projects from "./projects";
import Resume from "./resume";

// Only the texts of the pages are under test: the home cards are empty and nothing is fetched.
vi.mock("@/components/home", async (importOriginal) =>
  Object.fromEntries(Object.keys(await importOriginal<object>()).map((name) => [name, () => null]))
);
vi.mock("@/hooks/usePortfolioQueries", async (importOriginal) =>
  Object.fromEntries(
    Object.keys(await importOriginal<object>()).map((name) => [name, () => (name === "useVisitorCount" ? 0 : {})])
  )
);

const openPage = (Page: ComponentType, path = "/") =>
  render(
    <HelmetProvider>
      <Router hook={memoryLocation({ path }).hook}>
        <Page />
      </Router>
    </HelmetProvider>
  );

const metaContent = (selector: string) => document.head.querySelector(selector)?.getAttribute("content");

const seo = { pt: ptCommon.seo, en: enCommon.seo };

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

describe.each(["pt", "en"] as const)("pages read in %s", (lang) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
  });

  it.each([
    { name: "home", Page: Home, title: { pt: "Lucas Diniz — Desenvolvedor full-stack", en: "Lucas Diniz — Full-stack Developer" }, description: seo[lang].default.description },
    { name: "projects", Page: Projects, title: { pt: "Projetos — Lucas Diniz", en: "Projects — Lucas Diniz" }, description: seo[lang].projects.description },
    { name: "resume", Page: Resume, title: { pt: "Currículo — Lucas Diniz", en: "Resume — Lucas Diniz" }, description: seo[lang].resume.description },
    { name: "contact", Page: Contact, title: { pt: "Contato — Lucas Diniz", en: "Contact — Lucas Diniz" }, description: seo[lang].contact.description },
    { name: "gallery", Page: Gallery, title: { pt: "Galeria — Lucas Diniz", en: "Gallery — Lucas Diniz" }, description: seo[lang].gallery.description },
    { name: "donate", Page: Donate, title: { pt: "Doar — Lucas Diniz", en: "Donate — Lucas Diniz" }, description: seo[lang].donate.description },
    { name: "not found", Page: NotFound, title: { pt: "Página não encontrada — Lucas Diniz", en: "Page not found — Lucas Diniz" }, description: seo[lang].default.description },
  ])("$name has its title and description in that language", async ({ Page, title, description }) => {
    openPage(Page);

    await waitFor(() => expect(document.title).toBe(title[lang]));
    expect(metaContent('meta[property="og:title"]')).toBe(title[lang]);
    expect(metaContent('meta[name="description"]')).toBe(description);
  });

  it.each(projects.map((project) => [project.id, project] as const))("project %s has its subtitle in that language", (id, project) => {
    openPage(ProjectDetail, `/projects/${id}`);

    const subtitle = screen.getByRole("heading", { level: 1, name: project.name }).nextElementSibling;
    expect(subtitle).toHaveTextContent(lang === "en" ? project.highlightEn : project.highlight);
  });
});

it("no page keeps the Portuguese description in English", () => {
  const descriptions = (texts: object) => Object.values(texts).flatMap((page) => page.description ?? []);
  const portuguese = descriptions(ptCommon.seo);

  expect(portuguese.length).toBeGreaterThan(0);
  expect(descriptions(enCommon.seo).filter((text) => portuguese.includes(text))).toEqual([]);
});

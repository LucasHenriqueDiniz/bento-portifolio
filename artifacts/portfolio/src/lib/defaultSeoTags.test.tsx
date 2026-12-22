import { describe, expect, it, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import SEO from "@/components/SEO";
import { removeDefaultSeoTags } from "./defaultSeoTags";

const indexHtml = fs.readFileSync(path.resolve(__dirname, "..", "..", "index.html"), "utf8");

const metaContents = (selector: string) =>
  [...document.head.querySelectorAll(selector)].map((tag) => tag.getAttribute("content"));

describe("removeDefaultSeoTags", () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <meta name="author" content="Lucas Diniz" />
      <meta name="description" content="Default description" data-default-seo />
      <meta property="og:title" content="Default title" data-default-seo />
      <meta name="twitter:title" content="Default title" data-default-seo />
      <title data-default-seo>Default title</title>
      <link rel="canonical" href="https://lucashdo.com/default" data-default-seo />
    `;
  });

  it("removes only the tags marked as defaults, and keeps the title until the page has its own", () => {
    removeDefaultSeoTags();

    expect([...document.head.querySelectorAll("[data-default-seo]")].map((tag) => tag.tagName)).toEqual(["TITLE"]);
    expect(metaContents('meta[name="author"]')).toEqual(["Lucas Diniz"]);
  });

  it("leaves a page with only its own title, description, address and Open Graph title", async () => {
    removeDefaultSeoTags();
    render(
      <HelmetProvider>
        <SEO title="Projetos" description="Page description" url="/projects" />
      </HelmetProvider>,
    );

    await waitFor(() => expect(metaContents('meta[name="description"]')).toEqual(["Page description"]));
    expect(metaContents('meta[property="og:title"]')).toEqual(["Projetos — Lucas Diniz"]);
    expect(metaContents('meta[name="twitter:title"]')).toEqual(["Projetos — Lucas Diniz"]);
    expect([...document.head.querySelectorAll("title")].map((tag) => tag.textContent)).toEqual(["Projetos — Lucas Diniz"]);
    expect([...document.head.querySelectorAll('link[rel="canonical"]')].map((tag) => tag.getAttribute("href"))).toEqual(["https://lucashdo.com/projects"]);
  });

  it("covers the title and every description, Open Graph and Twitter tag in index.html", () => {
    const seoTags: string[] = indexHtml.match(/<title[^>]*>|<meta (?:name="description"|property="og:|name="twitter:)[^>]*>/g) ?? [];

    expect(seoTags.length).toBeGreaterThan(10);
    expect(seoTags.filter((tag) => !tag.includes("data-default-seo"))).toEqual([]);
  });
});

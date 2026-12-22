import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import App from "@/App";
import { projects } from "@/constants";
import i18n from "@/i18n";
import { removeDefaultSeoTags } from "@/lib/defaultSeoTags";
// @ts-expect-error plain .mjs build script, no type declarations
import { listRoutes } from "../scripts/generate-sitemap.mjs";

// HTMLRewriter and the way Pages answers an address with no file exist only in Cloudflare's
// runtime, so these tests ask the real thing: `wrangler pages dev`, on a small copy of the site.

vi.mock("@/components/home", async (importOriginal) =>
  Object.fromEntries(Object.keys(await importOriginal<object>()).map((name) => [name, () => null]))
);
vi.mock("@/hooks/usePortfolioQueries", async (importOriginal) =>
  Object.fromEntries(
    Object.keys(await importOriginal<object>()).map((name) => [name, () => (name === "useVisitorCount" ? 0 : {})])
  )
);

const root = path.resolve(__dirname, "..");
const PUBLIC_FILES = ["_headers", "robots.txt", "favicon.svg", "teste-de-qi/privacy.html", "documents/japanese-course-certificate.pdf"];

let site: string;
let server: ChildProcess;
let origin: string;

const startServer = () =>
  new Promise<string>((resolve, reject) => {
    const wrangler = path.join(path.dirname(createRequire(import.meta.url).resolve("wrangler/package.json")), "bin/wrangler.js");
    const args = ["pages", "dev", path.join(site, "public"), "--ip", "127.0.0.1", "--port", "0", "--inspector-port", "0", "--persist-to", path.join(site, "state")];
    let output = "";
    server = spawn(process.execPath, [wrangler, ...args], {
      cwd: root,
      env: { ...process.env, CI: "1", NO_COLOR: "1", WRANGLER_SEND_METRICS: "false", WRANGLER_LOG_PATH: path.join(site, "logs") },
    });
    const read = (chunk: Buffer) => {
      output += chunk;
      const url = output.match(/Ready on (http:\/\/[^\s]+)/)?.[1];
      if (url) resolve(url);
    };
    server.stdout?.on("data", read);
    server.stderr?.on("data", read);
    server.on("exit", () => reject(new Error(`wrangler stopped before it was ready:\n${output}`)));
  });

beforeAll(async () => {
  site = fs.mkdtempSync(path.join(os.tmpdir(), "pages-test-"));
  const copy = (from: string, to: string) => fs.cpSync(path.join(root, from), path.join(site, "public", to));
  copy("index.html", "index.html");
  PUBLIC_FILES.forEach((file) => copy(`public/${file}`, file));
  fs.mkdirSync(path.join(site, "public/assets"));
  fs.writeFileSync(path.join(site, "public/assets/index-HASH.js"), "export {}");
  fs.writeFileSync(path.join(site, "public/documents/tokyo-sakura-gaoka.pdf"), "taken down");
  origin = await startServer();
}, 120_000);

afterAll(async () => {
  if (server.exitCode === null) {
    const stopped = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await stopped;
  }
  fs.rmSync(site, { recursive: true, force: true });
}, 30_000);

const ask = (address: string, headers: Record<string, string> = {}, method = "GET") =>
  fetch(origin + address, { method, headers, redirect: "manual" });

const PORTUGUESE = { "accept-language": "pt-BR,pt;q=0.9,en;q=0.8" };

const SEO_TAGS = 'title, meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]';

/** Every tag link previews read, as [name, value]. A list, so a repeated tag shows. */
const seoTags = (doc: Document) =>
  [...doc.head.querySelectorAll(SEO_TAGS)]
    .map((tag) => [
      tag.getAttribute("property") ?? tag.getAttribute("name") ?? tag.getAttribute("rel") ?? "title",
      tag.getAttribute("content") ?? tag.getAttribute("href") ?? tag.textContent,
    ])
    .sort(([a], [b]) => String(a).localeCompare(String(b)));

const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

describe("the HTML of a page", () => {
  it("carries the project's own name, description, image and address", async () => {
    const res = await ask("/projects/heartopia-guide");
    const doc = parse(await res.text());

    expect(res.status).toBe(200);
    expect(doc.documentElement.lang).toBe("en");
    expect(seoTags(doc)).toEqual([
      ["canonical", "https://lucashdo.com/projects/heartopia-guide"],
      ["description", "Built a production content platform with Next.js App Router and dynamic routes"],
      ["og:description", "Built a production content platform with Next.js App Router and dynamic routes"],
      ["og:image", "https://lucashdo.com/projects/previews/heartopia-guide.jpg"],
      ["og:locale", "en_US"],
      ["og:site_name", "lucashdo"],
      ["og:title", "Heartopia Guide — Lucas Diniz"],
      ["og:type", "article"],
      ["og:url", "https://lucashdo.com/projects/heartopia-guide"],
      ["title", "Heartopia Guide — Lucas Diniz"],
      ["twitter:card", "summary_large_image"],
      ["twitter:description", "Built a production content platform with Next.js App Router and dynamic routes"],
      ["twitter:image", "https://lucashdo.com/projects/previews/heartopia-guide.jpg"],
      ["twitter:site", "@lucashdo"],
      ["twitter:title", "Heartopia Guide — Lucas Diniz"],
    ]);
  });

  it("comes in Portuguese for who asks for it, and tells caches so", async () => {
    const res = await ask("/projects", PORTUGUESE);
    const doc = parse(await res.text());

    expect(doc.documentElement.lang).toBe("pt-BR");
    expect(seoTags(doc)).toContainEqual(["og:locale", "pt_BR"]);
    expect(doc.title).toBe("Projetos — Lucas Diniz");
    expect(res.headers.get("vary")).toMatch(/accept-language/i);
    expect(res.headers.get("etag")).toBeNull();
    expect(res.headers.get("cache-control")).toBe("public, max-age=0, must-revalidate");
  });

  it("keeps the headers of public/_headers", async () => {
    const res = await ask("/");

    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(res.headers.get("link")).toContain('rel="api-catalog"');
  });

  const addresses = ["/", "/projects", "/resume", "/contact", "/gallery", "/donate", "/games/voxel-zombie", `/projects/${projects[0].id}`, "/projects/nao-existe", "/qualquer-coisa"];

  it.each(addresses.flatMap((address) => (["pt", "en"] as const).map((lang) => ({ address, lang }))))(
    "says at $address, in $lang, what React writes there, with no tag twice",
    async ({ address, lang }) => {
      const html = await (await ask(address, lang === "pt" ? PORTUGUESE : {})).text();
      const sent = parse(html);
      document.documentElement.lang = sent.documentElement.lang;
      document.head.innerHTML = sent.head.innerHTML;
      window.history.replaceState(null, "", address);
      await i18n.changeLanguage(lang);

      removeDefaultSeoTags();
      render(<App />);

      await waitFor(() => expect(document.head.querySelectorAll("[data-default-seo]")).toHaveLength(0), { timeout: 10_000 });
      expect(seoTags(document)).toEqual(seoTags(sent));
      expect(document.documentElement.lang).toBe(sent.documentElement.lang);
    },
    20_000
  );
});

describe("the status", () => {
  it("is 200 for every page of the sitemap", async () => {
    const routes: { route: string }[] = listRoutes(fs.readFileSync(path.join(root, "src/constants/projects.ts"), "utf8"));
    const answers = await Promise.all(routes.map(async ({ route }) => ({ route, status: (await ask(route)).status })));

    expect(answers.length).toBeGreaterThan(projects.length);
    expect(answers.filter(({ status }) => status !== 200)).toEqual([]);
  });

  it.each(["/projects/nao-existe", "/qualquer-coisa", "/locales/en/resume.json", "/projects/nao-existe.webp"])("is 404 at %s, with the site's own page", async (address) => {
    const res = await ask(address);

    expect(res.status).toBe(404);
    const html = await res.text();
    expect(html).toContain('<div id="root">');
    expect(html).not.toMatch(/canonical|og:url/); // It is no page's address, the home's included.
    expect((await ask(address, {}, "HEAD")).status).toBe(404);
    expect((await ask(address, { accept: "text/markdown" })).status).toBe(404);
  });

  it.each([
    ["/robots.txt", "text/plain"],
    ["/favicon.svg", "image/svg+xml"],
    ["/documents/japanese-course-certificate.pdf", "application/pdf"],
    ["/assets/index-HASH.js", "javascript"],
  ])("is 200 for the file %s, untouched", async (address, type) => {
    const res = await ask(address);

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain(type);
    expect(res.headers.get("vary")).toBeNull();
  });

  it("is 200 for an HTML file of public/, with its own title", async () => {
    const res = await ask("/teste-de-qi/privacy");
    const file = parse(fs.readFileSync(path.join(root, "public/teste-de-qi/privacy.html"), "utf8"));

    expect(res.status).toBe(200);
    expect(parse(await res.text()).title).toBe(file.title);
  });

  // The file is there, as it is for Pages in the week after it leaves the repository.
  it.each([
    "/documents/tokyo-sakura-gaoka.pdf",
    "/documents/tokyo%2Dsakura-gaoka.pdf?download=1",
    "/documents%2Ftokyo-sakura-gaoka.pdf",
    "/documents//tokyo-sakura-gaoka.pdf",
  ])("is an uncached 404 for the file taken down, at %s", async (address) => {
    const res = await ask(address);

    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.text()).not.toContain("taken down");
  });

  it("is still an uncached 404 for an asset that is not there", async () => {
    const res = await ask("/assets/index-OLDHASH.js");

    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});

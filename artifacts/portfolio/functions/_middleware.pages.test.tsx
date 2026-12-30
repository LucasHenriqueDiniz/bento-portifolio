import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import App from "@/App";
import { projects } from "@/constants";
import i18n from "@/i18n";
import enCommon from "@/i18n/locales/en/common.json";
import { removeDefaultSeoTags } from "@/lib/defaultSeoTags";
import { previewOf } from "@/lib/previews";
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
const PUBLIC_FILES = ["_headers", "robots.txt", "favicon.svg", "teste-de-qi/privacy.html", "teste-de-qi/terms.html", "documents/japanese-course-certificate.pdf", "projects/previews/dropcut.jpg"];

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
  // In a process of its own: there is a document here, and the build has none.
  const outDir = JSON.stringify(path.join(site, "public/server-html"));
  const prerender = `import("./scripts/prerender.mjs").then((m) => m.prerender(${outDir})).then(() => process.exit())`;
  execFileSync(process.execPath, ["-e", prerender], { cwd: root, stdio: ["ignore", "ignore", "inherit"], timeout: 90_000 });
  origin = await startServer();
}, 180_000);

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

const structuredData = (doc: Document): Record<string, unknown>[] =>
  [...doc.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent ?? ""));

const sitemapRoutes = (): string[] =>
  listRoutes(fs.readFileSync(path.join(root, "src/constants/projects.ts"), "utf8")).map(({ route }: { route: string }) => route);

const internalLinks = (doc: Document) => new Set([...doc.querySelectorAll("#root a[href^='/']")].map((link) => link.getAttribute("href")));

describe("the HTML of a page", () => {
  it("comes in the language the address asks for, over the browser's", async () => {
    const moved = await ask("/en", PORTUGUESE);
    expect([moved.status, moved.headers.get("location")]).toEqual([302, `${origin}/?lang=en`]);

    const doc = parse(await (await ask("/?lang=en", PORTUGUESE)).text());
    expect(doc.documentElement.lang).toBe("en");
    expect(doc.querySelector('meta[property="og:image"]')?.getAttribute("content")).toMatch(/^https:\/\/lucashdo\.com\/share\/crab-beach-en-[\da-f]{8}\.png$/);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://lucashdo.com");
  });

  it("carries the project's own name, description, image and address", async () => {
    const res = await ask("/projects/heartopia-guide");
    const doc = parse(await res.text());

    expect(res.status).toBe(200);
    expect(doc.documentElement.lang).toBe("en");
    expect(seoTags(doc)).toEqual([
      ["canonical", "https://lucashdo.com/projects/heartopia-guide"],
      ["description", "Built heartopia.guide, a guide to the game Heartopia with the island map, recipes, creatures, characters and what is left to collect"],
      ["og:description", "Built heartopia.guide, a guide to the game Heartopia with the island map, recipes, creatures, characters and what is left to collect"],
      ["og:image", `https://lucashdo.com${previewOf("/projects/previews/heartopia-guide.jpg").address}`],
      ["og:image:alt", "Heartopia Guide: Island map, recipes, creatures and collection tracker for the game Heartopia"],
      ["og:image:height", "750"],
      ["og:image:width", "1200"],
      ["og:locale", "en_US"],
      ["og:site_name", "lucashdo"],
      ["og:title", "Heartopia Guide: Game guide site project — Lucas Diniz"],
      ["og:type", "article"],
      ["og:url", "https://lucashdo.com/projects/heartopia-guide"],
      ["title", "Heartopia Guide: Game guide site project — Lucas Diniz"],
      ["twitter:card", "summary_large_image"],
      ["twitter:description", "Built heartopia.guide, a guide to the game Heartopia with the island map, recipes, creatures, characters and what is left to collect"],
      ["twitter:image", `https://lucashdo.com${previewOf("/projects/previews/heartopia-guide.jpg").address}`],
      ["twitter:image:alt", "Heartopia Guide: Island map, recipes, creatures and collection tracker for the game Heartopia"],
      ["twitter:site", "@lucashdo"],
      ["twitter:title", "Heartopia Guide: Game guide site project — Lucas Diniz"],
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
      expect(structuredData(document)).toEqual(structuredData(sent));
      expect(document.documentElement.lang).toBe(sent.documentElement.lang);
    },
    20_000
  );
});

describe("what a page shows without JavaScript", () => {
  it.each(sitemapRoutes())("is all there at %s, in both languages", async (route) => {
    for (const headers of [PORTUGUESE, {}]) {
      const doc = parse(await (await ask(route, headers)).text());
      const titles = [...doc.querySelectorAll("#root h1")];

      expect(titles).toHaveLength(1);
      expect(titles[0].textContent).not.toBe("");
      // Where an entrance starts: what has it would only show once React had played it.
      expect([...doc.querySelectorAll("#root [style]")].filter((el) => /(^|;)opacity:0(;|$)|scale\(0\)/.test(el.getAttribute("style") ?? ""))).toEqual([]);
      expect(internalLinks(doc)).toContain("/projects");
      expect(doc.querySelector("#root")?.textContent).not.toMatch(/undefined|\[object/);
    }
  });

  it.each(["/", "/projects"])("links to every project at %s", async (address) => {
    const links = internalLinks(parse(await (await ask(address)).text()));

    expect(projects.filter(({ id }) => !links.has(`/projects/${id}`)).map(({ id }) => id)).toEqual([]);
  });

  it.each(projects.map((project) => [project.id, project] as const))("tells what %s is, and links to where it lives", async (id, project) => {
    const doc = parse(await (await ask(`/projects/${id}`, PORTUGUESE)).text());

    expect(doc.querySelector("#root")?.textContent).toContain(project.highlight);
    for (const address of [project.url, project.repoUrl, project.orgUrl, project.storeUrl]) {
      if (!address) continue;
      const link = [...doc.querySelectorAll("#root a")].find((a) => a.getAttribute("href") === address);
      expect(link, address).toBeDefined();
      expect(link?.getAttribute("rel") ?? "").not.toContain("nofollow");
    }
  });

  it.each(["/server-html/en/projects.txt", "/%73erver-html/en/projects.txt", "/server-html%2Fen/projects.txt"])("has no address of its own, as %s", async (address) => {
    expect((await ask(address)).status).toBe(404);
  });
});

it("keeps every e-mail address out of the reach of Cloudflare, which would leave robots a broken link in its place", async () => {
  const addresses = [...sitemapRoutes(), "/teste-de-qi/privacy", "/teste-de-qi/terms"];
  const pages = await Promise.all(addresses.map(async (address) => ({ address, body: parse(await (await ask(address)).text()).body.innerHTML })));
  const having = (cut: RegExp | string) => pages.filter(({ body }) => /[\w.]@\w+\.\w/.test(body.replace(cut, ""))).map(({ address }) => address);

  expect(having("")).toEqual(expect.arrayContaining(["/", "/contact", "/resume", "/teste-de-qi/privacy", "/teste-de-qi/terms"]));
  expect(having(/<!--email_off-->[^]*?<!--\/email_off-->/g)).toEqual([]);
});

describe("the status", () => {
  it("is 200 for every page of the sitemap", async () => {
    const answers = await Promise.all(sitemapRoutes().map(async (route) => ({ route, status: (await ask(route)).status })));

    expect(answers.length).toBeGreaterThan(projects.length);
    expect(answers.filter(({ status }) => status !== 200)).toEqual([]);
  });

  it.each(["/projects/nao-existe", "/qualquer-coisa", "/locales/en/resume.json", "/projects/nao-existe.webp"])("is 404 at %s, with the site's own page", async (address) => {
    const res = await ask(address);

    expect(res.status).toBe(404);
    const html = await res.text();
    expect(parse(html).querySelector("#root h1")?.textContent).toBe(enCommon.notFound.title);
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

  // The second is the address of a picture that is no more: who has it gets the one of today.
  it.each([previewOf("/projects/previews/dropcut.jpg").address, "/projects/previews/dropcut-00000000.jpg", "/projects/previews/dropcut.jpg"])("is the picture of a link preview at %s", async (address) => {
    const res = await ask(address);

    expect([res.status, res.headers.get("content-type")]).toEqual([200, "image/jpeg"]);
    expect(Buffer.from(await res.arrayBuffer()).equals(fs.readFileSync(path.join(root, "public/projects/previews/dropcut.jpg")))).toBe(true);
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

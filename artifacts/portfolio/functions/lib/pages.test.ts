import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { projects } from "../../src/constants/projects";
import { pageHead } from "../../src/lib/seo";
import { findPage, visitorLang } from "./pages";

const root = path.resolve(__dirname, "..", "..");

describe("findPage", () => {
  // Without this, a page added to the site would open for visitors and answer 404 to everyone else.
  it("knows every route of src/App.tsx", () => {
    const app = fs.readFileSync(path.join(root, "src/App.tsx"), "utf8");
    const routes = [...app.matchAll(/<Route path="([^"]+)"/g)].map((match) => match[1]);
    const notFoundRoute = 1;

    expect(routes.length).toBe([...app.matchAll(/<Route\s/g)].length - notFoundRoute);
    expect(routes.filter((route) => !findPage(route.replace("/projects/:id", `/projects/${projects[0].id}`), "en"))).toEqual([]);
  });

  it.each(["/projects/", "/Projects", "/projects/heartopia-guide/", "/projects/heartopia%2Dguide"])("finds the page at %s, as the site's router does", (address) => {
    expect(findPage(address, "en")).not.toBeNull();
  });

  it.each(["/qualquer-coisa", "/projects/nao-existe", "/projects/Heartopia-Guide", "/projects/heartopia-guide/fotos", "/%E0%A4%A"])("finds nothing at %s", (address) => {
    expect(findPage(address, "en")).toBeNull();
  });
});

describe.each(["pt", "en"] as const)("link previews of projects in %s", (lang) => {
  const heads = projects.map((project) => ({ id: project.id, ...pageHead(findPage(`/projects/${project.id}`, lang) ?? {}, lang) }));

  it("start with words, not with the marker of a list", () => {
    expect(heads.filter(({ description }) => !/^[\p{L}\d]/u.test(description))).toEqual([]);
  });

  // `sips -s format jpeg -s formatOptions 80 --resampleWidth 1200 <cover> --out public/projects/previews/<id>.jpg`
  it("have a full address to a picture that exists", () => {
    const pictures = heads.map(({ image }) => new URL(image));

    expect(pictures.filter(({ origin }) => origin !== "https://lucashdo.com")).toEqual([]);
    expect(pictures.filter(({ pathname }) => !fs.existsSync(path.join(root, "public", pathname)))).toEqual([]);
    expect(pictures.filter(({ pathname }) => !/\.(jpg|png)$/.test(pathname))).toEqual([]);
  });
});

describe("visitorLang", () => {
  it.each([
    [null, "en"],
    ["", "en"],
    ["*", "en"],
    ["pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7", "pt"],
    ["en-US,en;q=0.9,pt-BR;q=0.8", "en"],
    ["en;q=0.5, pt;q=0.9", "pt"],
    ["fr-FR,fr;q=0.9,pt;q=0.4", "pt"],
    ["es-AR,es;q=0.9", "en"],
    ["pt;q=0", "en"],
  ] as const)("reads %j as %s", (header, lang) => {
    expect(visitorLang(header)).toBe(lang);
  });
});

it("the default preview image is small enough for link previews", () => {
  const image = fs.readFileSync(path.join(root, "public/ogImage.png"));

  expect(image.byteLength).toBeLessThan(300 * 1024);
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
});

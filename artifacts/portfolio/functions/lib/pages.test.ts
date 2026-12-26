import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { apps } from "../../src/constants/apps";
import { causes } from "../../src/constants/causes";
import { projects } from "../../src/constants/projects";
import { previewFile } from "../../src/lib/previews";
import { pageHead } from "../../src/lib/seo";
import { PAGES } from "../../src/routes";
import { projectDetailMarkdown } from "./markdown";
import { findPage, visitorLang } from "./pages";

const root = path.resolve(__dirname, "..", "..");

describe("findPage", () => {
  // Without this, a page added to the site would open for visitors and answer 404 to everyone else.
  it("knows every page of src/routes.ts", () => {
    expect(Object.keys(PAGES).filter((route) => !findPage(route.replace(":id?", projects[0].id).replace(":cause", causes[0].slug).replace(":app", apps[0].slug), "en"))).toEqual([]);
  });

  it.each(["/projects/", "/Projects", "/projects/heartopia-guide/", "/projects/heartopia%2Dguide"])("finds the page at %s, as the site's router does", (address) => {
    expect(findPage(address, "en")).not.toBeNull();
  });

  it.each(["/qualquer-coisa", "/projects/nao-existe", "/projects/Heartopia-Guide", "/projects/heartopia-guide/fotos", "/%E0%A4%A"])("finds nothing at %s", (address) => {
    expect(findPage(address, "en")).toBeNull();
  });
});

describe.each(["pt", "en"] as const)("descriptions in %s", (lang) => {
  // Shorter, a search shows an empty line; longer, it cuts the end.
  it("have the length a search shows whole", () => {
    const addresses = [...Object.keys(PAGES).filter((route) => !route.includes(":")), "/projects", ...projects.map(({ id }) => `/projects/${id}`), ...causes.map(({ slug }) => `/donate/${slug}`), ...apps.map(({ slug }) => `/apps/${slug}`)];
    const lengths = addresses.map((address) => [address, pageHead(findPage(address, lang) ?? {}, lang).description.length] as const);

    expect(lengths.filter(([, length]) => length < 110 || length > 160)).toEqual([]);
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
    expect(pictures.filter(({ pathname }) => !fs.existsSync(path.join(root, "public", previewFile(pathname) ?? pathname)))).toEqual([]);
    expect(pictures.filter(({ pathname }) => !/\.(jpg|png)$/.test(pathname))).toEqual([]);
  });
});

describe("titles of projects", () => {
  const titleOf = (id: string, lang: "pt" | "en") => pageHead(findPage(`/projects/${id}`, lang) ?? {}, lang).title;

  it.each([
    ["jikan-edge", "Jikan Edge: projeto de API de anime e mangá — Lucas Diniz", "Jikan Edge: Anime and manga API project — Lucas Diniz"],
    ["funsona", "FunSona: projeto de plataforma de quizzes — Lucas Diniz", "FunSona: Quiz platform project — Lucas Diniz"],
    ["botschannel", "BotsChannel: projeto de SaaS de automação de chatbots — Lucas Diniz", "BotsChannel: Chatbot automation SaaS project — Lucas Diniz"],
  ])("say what %s is, and that the page is about the project", (id, pt, en) => {
    expect(titleOf(id, "pt")).toBe(pt);
    expect(titleOf(id, "en")).toBe(en);
  });
});

describe("structured data", () => {
  const blocksOf = (id: string) => pageHead(findPage(`/projects/${id}`, "en") ?? {}, "en").structuredData;

  it("says where a project's code is, and never that this page is the project's own", () => {
    const [funsona, breadcrumb] = blocksOf("funsona");

    expect(funsona).toMatchObject({
      "@type": "SoftwareSourceCode",
      name: "FunSona",
      url: "https://lucashdo.com/projects/funsona",
      sameAs: ["https://funsona.com/", "https://github.com/LucasHenriqueDiniz/funsona"],
      codeRepository: "https://github.com/LucasHenriqueDiniz/funsona",
      dateCreated: "2025",
    });
    expect((breadcrumb.itemListElement as { name: string }[]).map(({ name }) => name)).toEqual(["Home", "Projects", "FunSona"]);
  });

  it.each([
    ["tglinks", "CreativeWork"],
    ["teste-de-qi", "SoftwareApplication"],
    ["botschannel", "SoftwareApplication"],
  ])("calls %s, with no public code, a %s", (id, type) => {
    expect(blocksOf(id)[0]["@type"]).toBe(type);
  });

  it("does not take the organization of a project for its repository", () => {
    expect(blocksOf("botschannel")[0]).toMatchObject({ sameAs: ["https://botschannel-showcase.pages.dev/"], codeRepository: undefined });
    expect(projectDetailMarkdown("botschannel")).toContain("**Organização no GitHub:** https://github.com/BotsChannel");
    expect(projectDetailMarkdown("botschannel")).not.toContain("Repositório");
  });

  it("gives this site no other address of its own", () => {
    expect(blocksOf("bento-portfolio")[0].sameAs).toEqual(["https://github.com/LucasHenriqueDiniz/bento-portifolio"]);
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

  it.each([
    ["en", "en"],
    ["en-US", "en"],
    ["fr", "pt"],
    ["", "pt"],
  ] as const)("asked for %j in the address by who reads Portuguese, opens in %s", (asked, lang) => {
    expect(visitorLang("pt-BR", asked)).toBe(lang);
  });
});

it.each(["pt", "en"] as const)("the default preview image in %s is small enough for link previews", (lang) => {
  const { pathname } = new URL(pageHead({}, lang).image);
  const image = fs.readFileSync(path.join(root, "public", previewFile(pathname)!));

  expect(image.byteLength).toBeLessThan(300 * 1024);
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
});

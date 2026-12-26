import { apps } from "../../src/constants/apps";
import { causes } from "../../src/constants/causes";
import { projects } from "../../src/constants/projects";
import { voxelGame } from "../../src/constants/voxelGame";
import { appSeo, causeSeo, homeSeo, projectSeo, seoTexts, type PageSeo, type SiteLang } from "../../src/lib/seo";

/** The pages of src/routes.ts, other than a project's, with what each page passes to `<SEO>`. */
const PAGES: Record<string, (lang: SiteLang) => PageSeo> = {
  "/": homeSeo,
  "/projects": (lang) => ({ ...seoTexts[lang].projects, url: "/projects" }),
  "/resume": (lang) => ({ ...seoTexts[lang].resume, url: "/resume" }),
  "/contact": (lang) => ({ ...seoTexts[lang].contact, url: "/contact" }),
  "/gallery": (lang) => ({ ...seoTexts[lang].gallery, url: "/gallery" }),
  "/donate": (lang) => ({ ...seoTexts[lang].donate, url: "/donate" }),
  [voxelGame.path]: (lang) => ({
    title: voxelGame.name,
    description: voxelGame.summary[lang],
    image: voxelGame.cover,
    url: voxelGame.path,
  }),
};

/** An address the way the site's router reads it: escaped or not, with or without a slash at the end. */
export const pagePath = (pathname: string): string => {
  let path = pathname;
  try {
    path = decodeURI(pathname);
  } catch {
    // Badly escaped: no page has such an address.
  }
  return path.replace(/(.)\/$/, "$1");
};

/**
 * The page the site shows at an address, or null where it shows the not-found page. As in the
 * site's router, letter case only matters in a project's id.
 */
export function findPage(pathname: string, lang: SiteLang): PageSeo | null {
  const path = pagePath(pathname);
  const page = PAGES[path.toLowerCase()];
  if (page) return page(lang);

  const cause = causes.find(({ slug }) => path === `/donate/${slug}`);
  if (cause) return causeSeo(cause, projects.find((project) => project.id === cause.project)!, lang);

  const app = apps.find(({ slug }) => path === `/apps/${slug}`);
  if (app) return appSeo(app, lang);

  const id = path.match(/^\/projects\/([^/]+)$/i)?.[1];
  const project = projects.find((p) => p.id === id);
  return project ? projectSeo(project, lang) : null;
}

export const notFoundPage = (lang: SiteLang): PageSeo => ({ title: seoTexts[lang].notFound.title, url: null });

/**
 * The language the site opens in for this visitor, by the rule of src/i18n: the first of theirs
 * that the site has, or English. Robots that build link previews rarely name one, so they get
 * English. A language picked on the site is only in the browser, and React applies it there.
 * One asked for in the address (`?lang=en`) comes before all.
 */
export function visitorLang(acceptLanguage: string | null, asked: string | null = null): SiteLang {
  const fromAddress = asked?.split("-")[0];
  if (fromAddress === "pt" || fromAddress === "en") return fromAddress;

  const preferred = (acceptLanguage ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().toLowerCase().split(";");
      const quality = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
      return { lang: tag.split("-")[0], quality: quality ? Number(quality.slice(2)) : 1 };
    })
    .filter(({ lang, quality }) => (lang === "pt" || lang === "en") && quality > 0)
    .sort((a, b) => b.quality - a.quality)[0];
  return preferred?.lang === "pt" ? "pt" : "en";
}

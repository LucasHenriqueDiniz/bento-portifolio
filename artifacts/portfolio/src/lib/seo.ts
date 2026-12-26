import enCommon from "../i18n/locales/en/common.json";
import ptCommon from "../i18n/locales/pt/common.json";
import type { AppPage } from "../constants/apps";
import type { Cause } from "../constants/causes";
import type { Project } from "../constants/projects";
import { SITE_URL } from "../constants/site";
import { sizeOfPreview } from "./previewSizes";
import { homeStructuredData, projectStructuredData } from "./structuredData";

// What a page's head says about it. `<SEO>` writes it in the browser, and functions/_middleware.ts
// writes the same thing in the HTML the server sends. The functions bundle reads this file too, so
// it has no React and no "@/" imports.

export type SiteLang = "pt" | "en";

/** What a page says about itself. Whatever it leaves out comes from the site's defaults. */
export interface PageSeo {
  title?: string;
  description?: string;
  /** A path from public/. */
  image?: string;
  /** What is in the picture, for who does not see it. Left out, the title of the page. */
  imageAlt?: string;
  type?: string;
  /** The page's path. Left out, the home page's; null for a page that is no address's own. */
  url?: string | null;
  /** What the page is about, for search engines: schema.org blocks, written as JSON-LD. */
  structuredData?: Record<string, unknown>[];
}

// The name and the crab are in the middle: chat apps cut a square out of it. Who shows it keeps a copy by its address,
// so a new drawing needs a new name.
const DEFAULT_IMAGE = {
  pt: { path: "/share/crab-beach-pt.png", alt: "O caranguejo do site na praia, de pinças para cima, com o nome Lucas Diniz e a frase Desenvolvedor full-stack" },
  en: { path: "/share/crab-beach-en.png", alt: "The crab of the site on the beach, with its claws up, the name Lucas Diniz and the words Full-stack developer" },
};

export const seoTexts = { pt: ptCommon.seo, en: enCommon.seo };

/** The values of the head's tags, complete: defaults filled in and addresses in full. */
export function pageHead({ title, description, image, imageAlt = title, type = "website", url = "", structuredData = [] }: PageSeo, lang: SiteLang) {
  const defaults = seoTexts[lang].default;
  const picture = image ? { path: image, alt: imageAlt } : DEFAULT_IMAGE[lang];
  const [imageWidth, imageHeight] = sizeOfPreview(picture.path);
  return {
    lang: lang === "en" ? "en" : "pt-BR",
    locale: lang === "en" ? "en_US" : "pt_BR",
    title: title ? `${title} — Lucas Diniz` : defaults.title,
    description: description || defaults.description,
    // Link previews do not resolve a relative image.
    image: new URL(picture.path, SITE_URL).href,
    imageWidth: String(imageWidth),
    imageHeight: String(imageHeight),
    imageAlt: picture.alt || defaults.title,
    type,
    url: url === null ? null : `${SITE_URL}${url}`,
    structuredData,
  };
}

export type PageHead = ReturnType<typeof pageHead>;

/** A project's description, one item per line, without the "• " the data starts each line with. */
export function projectDescriptionLines(project: Project, lang: SiteLang): string[] {
  const description = lang === "en" && project.descriptionEn ? project.descriptionEn : project.description;
  return description
    .split("\n")
    .map((line) => line.replace(/^•\s*/, ""))
    .filter(Boolean);
}

/**
 * What the project is, and that this page is about it: its own site is the one to come first in a
 * search for its name.
 */
function projectTitle({ name, type, typeEn }: Project, lang: SiteLang): string {
  if (lang === "en") return `${name}: ${typeEn} project`;
  // In the middle of the sentence it loses its capital, unless it is an acronym ("API", "SaaS").
  const kind = /^\p{Lu}\S*\p{Lu}/u.test(type) ? type : type[0].toLowerCase() + type.slice(1);
  return `${name}: projeto de ${kind}`;
}

/** What a search shows under the title: any shorter and it looks empty, any longer and it is cut. */
const DESCRIPTION = { enough: 110, most: 160 };

// What some projects have among their technologies that is a kind of work.
const NOT_A_TOOL = /Extension|Integration|Processing|Design|Scraping/;

/** The first thing the project says of itself and, when that is short, some of what it is made with that it did not say. */
function projectSummary(project: Project, lang: SiteLang): string {
  const [first] = projectDescriptionLines(project, lang);
  if (first.length >= DESCRIPTION.enough) return first;
  const list = new Intl.ListFormat(lang === "en" ? "en-GB" : "pt-BR");
  const made = lang === "en" ? "Made with" : "Feito com";
  const unsaid = project.techStack.filter((tech) => !first.includes(tech) && !NOT_A_TOOL.test(tech));
  const summaries = unsaid.map((_, i) => `${first}. ${made} ${list.format(unsaid.slice(0, i + 1))}.`).filter(({ length }) => length <= DESCRIPTION.most);
  return summaries.find(({ length }) => length >= DESCRIPTION.enough) ?? summaries.at(-1) ?? first;
}

/** The cover in JPEG: LinkedIn is not known to read WebP, which most covers are. */
const cover = (project: Project, lang: SiteLang) => ({
  image: `/projects/previews/${project.preview ?? project.id}.jpg`,
  imageAlt: `${project.name}: ${lang === "en" ? project.highlightEn : project.highlight}`,
});

export function projectSeo(project: Project, lang: SiteLang): PageSeo {
  return {
    title: projectTitle(project, lang),
    description: projectSummary(project, lang),
    ...((project.image || project.images?.length) && cover(project, lang)),
    type: "article",
    url: `/projects/${project.id}`,
    structuredData: projectStructuredData(project, lang),
  };
}

export const homeSeo = (): PageSeo => ({ structuredData: homeStructuredData() });

/** The donate page of one project. */
export function causeSeo(cause: Cause, project: Project, lang: SiteLang): PageSeo {
  return {
    title: lang === "en" ? `Help ${project.name} stay alive` : `Ajude ${project.name} a continuar vivo`,
    description: cause.pays[lang],
    ...cover(project, lang),
    url: `/donate/${cause.slug}`,
  };
}

/** The page of an app in the stores. */
export function appSeo(app: AppPage, lang: SiteLang): PageSeo {
  return {
    title: app.name[lang],
    description: `${app.line[lang]} ${lang === "en" ? "Free, for Android." : "Grátis, para Android."}`,
    image: `/projects/previews/${app.project}.jpg`,
    url: `/apps/${app.slug}`,
  };
}

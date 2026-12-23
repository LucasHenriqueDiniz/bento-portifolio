import enCommon from "../i18n/locales/en/common.json";
import ptCommon from "../i18n/locales/pt/common.json";
import type { Project } from "../constants/projects";
import { SITE_URL } from "../constants/site";
import { homeStructuredData, projectStructuredData } from "./structuredData";

// What a page's head says about it. `<SEO>` writes it in the browser, and functions/_middleware.ts
// writes the same thing in the HTML the server sends. The functions bundle reads this file too, so
// it has no React and no "@/" imports.

export type SiteLang = "pt" | "en";

/** What a page says about itself. Whatever it leaves out comes from the site's defaults. */
export interface PageSeo {
  title?: string;
  description?: string;
  /** A path from public/ or a full address. */
  image?: string;
  type?: string;
  /** The page's path. Left out, the home page's; null for a page that is no address's own. */
  url?: string | null;
  /** What the page is about, for search engines: schema.org blocks, written as JSON-LD. */
  structuredData?: Record<string, unknown>[];
}

const DEFAULT_IMAGE = "/ogImage.png";

export const seoTexts = { pt: ptCommon.seo, en: enCommon.seo };

/** The values of the head's tags, complete: defaults filled in and addresses in full. */
export function pageHead({ title, description, image, type = "website", url = "", structuredData = [] }: PageSeo, lang: SiteLang) {
  const defaults = seoTexts[lang].default;
  return {
    lang: lang === "en" ? "en" : "pt-BR",
    locale: lang === "en" ? "en_US" : "pt_BR",
    title: title ? `${title} — Lucas Diniz` : defaults.title,
    description: description || defaults.description,
    // Link previews do not resolve a relative image.
    image: new URL(image || DEFAULT_IMAGE, SITE_URL).href,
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

export function projectSeo(project: Project, lang: SiteLang): PageSeo {
  return {
    title: project.name,
    description: projectDescriptionLines(project, lang)[0],
    // The cover in JPEG: LinkedIn is not known to read WebP, which most covers are.
    image: project.image || project.images?.length ? `/projects/previews/${project.id}.jpg` : undefined,
    type: "article",
    url: `/projects/${project.id}`,
    structuredData: projectStructuredData(project, lang),
  };
}

export const homeSeo = (): PageSeo => ({ structuredData: homeStructuredData() });

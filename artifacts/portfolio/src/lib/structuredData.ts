import { ContactLinks } from "../constants/contacts";
import { personSchema } from "../constants/personSchema";
import type { Project } from "../constants/projects";
import { SITE_URL } from "../constants/site";
import enCommon from "../i18n/locales/en/common.json";
import ptCommon from "../i18n/locales/pt/common.json";
import type { SiteLang } from "./seo";

// What each page is about, in schema.org's terms, for search engines. It only repeats what the site
// already says: no rating, price or date that is not in src/constants. The functions bundle reads
// this file too, so it has no React and no "@/" imports.

const CONTEXT = "https://schema.org";
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const nav = { pt: ptCommon.nav, en: enCommon.nav };

/** The site's author, by the same id the home page describes in full. */
const author = { "@type": "Person", "@id": PERSON_ID, name: personSchema.name, url: `${SITE_URL}/` };

export const homeStructuredData = (): Record<string, unknown>[] => [
  {
    ...personSchema,
    "@id": PERSON_ID,
    // As the resume signs it.
    alternateName: "Lucas Henrique Diniz",
    sameAs: [ContactLinks.github, ContactLinks.linkedin, ContactLinks.instagram, ContactLinks.steam, ContactLinks.discord],
  },
  {
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: personSchema.name,
    alternateName: "lucashdo",
    url: `${SITE_URL}/`,
    inLanguage: ["pt-BR", "en"],
    publisher: { "@id": PERSON_ID },
  },
];

/** Code anyone can read, a website, or a program to install. */
function projectType({ repoUrl, category }: Project): string {
  if (repoUrl) return "SoftwareSourceCode";
  return category === "website" ? "CreativeWork" : "SoftwareApplication";
}

export function projectStructuredData(project: Project, lang: SiteLang): Record<string, unknown>[] {
  const page = `${SITE_URL}/projects/${project.id}`;
  const type = projectType(project);
  // The project's own addresses: this page is about it, and does not stand in for it.
  const elsewhere = [project.url, project.repoUrl].filter((url) => url && new URL(url).origin !== SITE_URL);

  return [
    {
      "@context": CONTEXT,
      "@type": type,
      "@id": `${page}#project`,
      name: project.name,
      description: lang === "en" ? project.highlightEn : project.highlight,
      url: page,
      image: project.image && new URL(project.image, SITE_URL).href,
      author,
      dateCreated: project.year?.split("-")[0],
      keywords: project.techStack.join(", "),
      sameAs: elsewhere.length ? elsewhere : undefined,
      codeRepository: project.repoUrl,
      installUrl: type === "SoftwareApplication" ? project.storeUrl : undefined,
      isPartOf: { "@id": WEBSITE_ID },
    },
    {
      "@context": CONTEXT,
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: nav[lang].home, item: `${SITE_URL}/` },
        { name: nav[lang].projects, item: `${SITE_URL}/projects` },
        { name: project.name, item: page },
      ].map((step, index) => ({ "@type": "ListItem", position: index + 1, ...step })),
    },
  ];
}

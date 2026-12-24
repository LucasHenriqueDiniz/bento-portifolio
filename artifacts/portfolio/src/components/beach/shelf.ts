import { projects, type Project } from "@/constants";
import { SHOWCASE } from "@/constants/showcase";

/** The projects on show, every one of them, or only one category. */
export type Kind = "show" | "all" | Project["category"];
export const KINDS: Kind[] = ["show", "all", "website", "software", "extension"];

export interface Filter {
  kind: Kind;
  query: string;
}
export const NO_FILTER: Filter = { kind: "show", query: "" };

/** Years are stored as "2025" or "2025-2026"; returns every year mentioned. */
export function parseYears(year?: string): number[] {
  if (!year) return [];
  return year.split("-").map((part) => Number(part.trim())).filter((n) => Number.isFinite(n) && n > 1990);
}

export const lastYear = (year?: string): number | null => parseYears(year).pop() ?? null;

/** The projects on show, in their order. */
export const SHOWN: Project[] = SHOWCASE.map((id) => projects.find((project) => project.id === id)!);
const isShown = (project: Project) => SHOWN.includes(project);

/** Every project in the order it stands on the beach: the ones on show, the featured ones, and then from the newest on. */
export const SHELF: Project[] = [...SHOWN, ...projects.filter((project) => !isShown(project)).sort((a, b) => {
  if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
  const byYear = a.featured ? 0 : (lastYear(b.year) ?? 0) - (lastYear(a.year) ?? 0);
  return byYear || (a.priority ?? 999) - (b.priority ?? 999);
})];

const LEANS = [-1.1, 0.8, -0.5, 1.2, -0.8, 0.5, 1];
/** How much a project's sign leans, on the map and from the sand. */
export const leanOf = ({ id }: Pick<Project, "id">) => `${LEANS[SHELF.findIndex((project) => project.id === id) % LEANS.length]}deg`;

/** The name of a project without what comes after a dash: "Teste de QI - Quiz de Lógica". */
export const shortName = ({ name }: Pick<Project, "name">) => name.split(" - ")[0];

const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** The projects a filter keeps, searching names, texts and technologies in the language of the page. */
export function find({ kind, query }: Filter, lang: "pt" | "en"): Project[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return SHELF.filter((project) => {
    if (kind === "show" ? !isShown(project) : kind !== "all" && project.category !== kind) return false;
    if (words.length === 0) return true;
    const isEn = lang === "en";
    const text = plain(
      [
        project.name,
        project.id.replaceAll("-", " "),
        isEn ? project.descriptionEn : project.description,
        isEn ? project.highlightEn : project.highlight,
        isEn ? project.typeEn : project.type,
        isEn ? project.roleEn : project.role,
        project.year,
        ...project.techStack,
      ].join(" ")
    );
    return words.every((word) => text.includes(word));
  });
}

/** The filter to search with: among all of them, and not only the ones on show, or in a kind while it has something. */
export function widen(filter: Filter, lang: "pt" | "en"): Filter {
  const all: Filter = { ...filter, kind: "all" };
  if (filter.kind === "show") return filter.query.trim() ? all : filter;
  return find(filter, lang).length === 0 && find(all, lang).length > 0 ? all : filter;
}

/**
 * The projects on each side of one, among those the filter keeps. One the filter left out still has
 * neighbors: the kept ones nearest to where it stands.
 */
export function neighbors(id: string, found: Project[]): { previous: Project | null; next: Project | null } {
  const spot = (project: Project) => SHELF.indexOf(project);
  const here = SHELF.findIndex((project) => project.id === id);
  return {
    previous: found.findLast((project) => spot(project) < here) ?? null,
    next: found.find((project) => spot(project) > here) ?? null,
  };
}

/** The filter as it goes in the map's address, so that reloading or sharing it keeps what was picked. */
export function filterToSearch({ kind, query }: Filter): string {
  const params = new URLSearchParams();
  if (kind !== NO_FILTER.kind) params.set("type", kind);
  if (query.trim()) params.set("q", query.trim());
  const search = params.toString();
  return search && `?${search}`;
}

export function filterFromSearch(search: string): Filter {
  const params = new URLSearchParams(search);
  const kind = params.get("type") as Kind;
  const query = params.get("q") ?? "";
  // A search looks among all of them, also in an address from before there were ones on show.
  return { kind: KINDS.includes(kind) ? kind : query.trim() ? "all" : NO_FILTER.kind, query };
}

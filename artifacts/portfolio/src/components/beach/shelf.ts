import { projects, type Project } from "@/constants";

export type Kind = "all" | Project["category"];
export const KINDS: Kind[] = ["all", "website", "software", "extension"];

export interface Filter {
  kind: Kind;
  query: string;
}
export const NO_FILTER: Filter = { kind: "all", query: "" };

/** Years are stored as "2025" or "2025-2026"; returns every year mentioned. */
export function parseYears(year?: string): number[] {
  if (!year) return [];
  return year.split("-").map((part) => Number(part.trim())).filter((n) => Number.isFinite(n) && n > 1990);
}

export const lastYear = (year?: string): number | null => parseYears(year).pop() ?? null;

/** Every project in the order it stands on the beach: the featured ones, and then from the newest on. */
export const SHELF: Project[] = [...projects].sort((a, b) => {
  if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
  const byYear = a.featured ? 0 : (lastYear(b.year) ?? 0) - (lastYear(a.year) ?? 0);
  return byYear || (a.priority ?? 999) - (b.priority ?? 999);
});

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
    if (kind !== "all" && project.category !== kind) return false;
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

/** The filter to search with: a kind with nothing of what is searched for gives way when another has it. */
export function widen(filter: Filter, lang: "pt" | "en"): Filter {
  const all: Filter = { ...filter, kind: "all" };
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
  if (kind !== "all") params.set("type", kind);
  if (query.trim()) params.set("q", query.trim());
  const search = params.toString();
  return search && `?${search}`;
}

export function filterFromSearch(search: string): Filter {
  const params = new URLSearchParams(search);
  const kind = params.get("type") as Kind;
  return { kind: KINDS.includes(kind) ? kind : "all", query: params.get("q") ?? "" };
}

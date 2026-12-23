import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FiSearch } from "react-icons/fi";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import { Decor } from "@/components/beach/Decor";
import { EVENING_SKIES, MORNING_SKY, lookOf } from "@/components/beach/look";
import { Sand } from "@/components/beach/Sand";
import { Scene } from "@/components/beach/Scene";
import { ArchiveSign, FeaturedStop } from "@/components/beach/Signs";
import { useBeachWalk, useMoment, useNobodyThere } from "@/components/beach/useBeachWalk";
import type { Place } from "@/components/beach/walk";
import { useTheme } from "@/hooks/useTheme";
import { projects, type Project } from "@/constants";

type ProjectTag = "all" | "website" | "software" | "extension";

const GREETS_FOR_MS = 4_000;
const ASLEEP_AFTER_MS = 40_000;

/** Years are stored as "2025" or "2025-2026"; returns every year mentioned. */
function parseYears(year?: string): number[] {
  if (!year) return [];
  return year.split("-").map((part) => Number(part.trim())).filter((n) => Number.isFinite(n) && n > 1990);
}

function lastYear(year?: string): string {
  const years = parseYears(year);
  return years.length ? String(years[years.length - 1]) : "—";
}

/** The evening falls along the archive: `share` is how far along it a project is, from 0 to 1. */
function eveningSky(share: number): string {
  const at = share * (EVENING_SKIES.length - 1);
  const i = Math.min(Math.floor(at), EVENING_SKIES.length - 2);
  return `color-mix(in oklab, ${EVENING_SKIES[i]}, ${EVENING_SKIES[i + 1]} ${Math.round((at - i) * 100)}%)`;
}

export default function ProjectsPage() {
  const { t, i18n } = useTranslation(["projects", "common"]);
  const lang = i18n.language?.split("-")[0] === "en" ? "en" : "pt";
  const isEn = lang === "en";
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<ProjectTag>("all");
  const { isDark, toggleTheme } = useTheme();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (activeTag !== "all" && p.category !== activeTag) return false;
      if (!q) return true;
      const localized = [
        p.name,
        isEn ? p.descriptionEn : p.description,
        isEn ? p.highlightEn : p.highlight,
        isEn ? p.typeEn : p.type,
        (isEn ? p.roleEn : p.role) ?? "",
        p.year ?? "",
        p.techStack.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return localized.includes(q);
    });
  }, [query, activeTag, isEn]);

  const featured = useMemo(
    () =>
      filtered
        .filter((p) => p.featured)
        .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999)),
    [filtered]
  );

  const rest = useMemo(
    () =>
      filtered
        .filter((p) => !p.featured)
        .sort((a, b) => {
          const byYear = (parseYears(b.year).pop() ?? 0) - (parseYears(a.year).pop() ?? 0);
          return byYear !== 0 ? byYear : (a.priority ?? 999) - (b.priority ?? 999);
        }),
    [filtered]
  );

  const stats = useMemo(() => {
    const allYears = projects.flatMap((p) => parseYears(p.year));
    const span = allYears.length ? Math.max(...allYears) - Math.min(...allYears) + 1 : 0;
    return {
      total: projects.length,
      live: projects.filter((p) => Boolean(p.url)).length,
      years: span,
    };
  }, []);

  const categoryTags = useMemo(
    () =>
      [
        { value: "all", label: t("index.all") },
        { value: "website", label: t("index.categories.website") },
        { value: "software", label: t("index.categories.software") },
        { value: "extension", label: t("index.categories.extension") },
      ] as const,
    [t]
  );

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLOListElement>(null);
  const crab = useRef<HTMLDivElement>(null);
  const beach = useMemo(() => ({ root, stage, track, names, crab }), []);
  const places = useMemo<Place[]>(
    () => [
      { id: "", kind: "panel", sky: MORNING_SKY },
      ...featured.map((project) => ({ id: project.id, kind: "panel" as const, sky: lookOf(project).sky })),
      ...rest.map((project, i) => ({ id: project.id, kind: "sign" as const, sky: eveningSky(i / Math.max(1, rest.length - 1)) })),
    ],
    [featured, rest]
  );
  const { current, resting, goTo, visit, turn } = useBeachWalk(beach, places);
  const greets = useMoment(resting && current === 0, GREETS_FOR_MS);
  const nobodyThere = useNobodyThere(ASLEEP_AFTER_MS);

  const namesInTheSand = useMemo(
    () => [{ id: "", name: t("beach.start") }, ...[...featured, ...rest].map(({ id, name }) => ({ id, name: name.split(" - ")[0] }))],
    [featured, rest, t]
  );

  const isFiltered = activeTag !== "all" || query.trim() !== "";
  const signProps = (project: Project, i: number) => ({
    project,
    number: projects.indexOf(project) + 1,
    year: lastYear(project.year),
    lang: lang as "pt" | "en",
    current: current === i,
    near: Math.abs(current - i) <= (i > featured.length ? 10 : 2),
  });

  return (
    <>
      <SEO
        title={t("common:seo.projects.title")}
        description={t("common:seo.projects.description")}
        url="/projects"
      />
      <div className="beach">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach />

        <main ref={root} className="beach-walk">
          <div ref={stage} className="beach-stage">
            <Scene />

            <div ref={track} className="beach-track">
              {/* ─── The start: what this is, and how to find something in it ─── */}
              <section data-place className="beach-intro">
                <p className="beach-eyebrow">{t("index.eyebrow")}</p>
                <h1 className="beach-title">{t("title")}</h1>
                <p className="beach-lead">{t("index.lead")}</p>

                <dl className="beach-numbers">
                  {[
                    { value: stats.total, label: t("index.stats.total") },
                    { value: stats.live, label: t("index.stats.live") },
                    { value: stats.years, label: t("index.stats.years") },
                  ].map(({ value, label }) => (
                    <div key={label} className="flex flex-col-reverse">
                      <dt>{label}</dt>
                      <dd className="beach-title">{value}</dd>
                    </div>
                  ))}
                </dl>

                <form
                  className="beach-find"
                  role="search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (filtered.length > 0) visit(1);
                  }}
                >
                  <div className="beach-search">
                    <FiSearch size={18} aria-hidden />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder={t("search.placeholder")}
                      aria-label={t("search.placeholder")}
                    />
                  </div>
                  <div role="group" aria-label={t("index.filter")} className="beach-filter">
                    {categoryTags.map(({ value, label }) => (
                      <button key={value} type="button" aria-pressed={activeTag === value} onClick={() => setActiveTag(value)}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="beach-found">
                    <p aria-live="polite">
                      {!isFiltered ? (
                        <>
                          <span className="pointer-coarse:hidden">{t("beach.hint")}</span>
                          <span className="hidden pointer-coarse:inline">{t("beach.hintTouch")}</span>
                        </>
                      ) : filtered.length > 0 ? (
                        t("beach.found", { count: filtered.length })
                      ) : (
                        t("index.empty")
                      )}
                    </p>
                    {isFiltered && filtered.length > 0 && <button type="submit">{t("beach.first")}</button>}
                    {isFiltered && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setActiveTag("all");
                        }}
                      >
                        {t("index.clearFilters")}
                      </button>
                    )}
                  </div>
                </form>
                <Decor kind="palm" className="beach-start-palm" />
                <Decor kind="parasol" className="beach-start-parasol" />
              </section>

              {featured.length > 0 && (
                <section aria-labelledby="featured" className="beach-highlights">
                  <h2 id="featured" className="beach-plank beach-title">
                    {t("index.featured")}
                  </h2>
                  <ul className="beach-featured">
                    {featured.map((project, i) => (
                      <FeaturedStop key={project.id} {...signProps(project, i + 1)} />
                    ))}
                  </ul>
                </section>
              )}

              {rest.length > 0 && (
                <section aria-labelledby="archive" data-archive className="beach-archive">
                  <div className="beach-archive-title">
                    <h2 id="archive" className="beach-title">
                      {t("index.fullArchive")} — {rest.length}
                    </h2>
                  </div>
                  <ul className="beach-signs">
                    {rest.map((project, i) => (
                      <ArchiveSign key={project.id} {...signProps(project, i + 1 + featured.length)} />
                    ))}
                  </ul>
                </section>
              )}

              {filtered.length > 0 && (
                <div className="beach-end">
                  <Decor kind="palm" className="beach-end-palm" />
                </div>
              )}
            </div>

            <Sand
              places={namesInTheSand}
              current={Math.min(current, namesInTheSand.length - 1)}
              mood={greets ? "wave" : nobodyThere ? "asleep" : "calm"}
              names={names}
              crab={crab}
              onGo={goTo}
              onTurn={turn}
            />
          </div>
        </main>
      </div>
    </>
  );
}

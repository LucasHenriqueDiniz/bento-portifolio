import { memo, useMemo, useRef, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { FiSearch, FiX } from "react-icons/fi";
import { projects, type Project } from "@/constants";
import { Decor } from "./Decor";
import { KINDS, NO_FILTER, SHELF, find, parseYears, widen, type Filter } from "./shelf";
import { Sign } from "./Sign";
import { useSigns } from "./useSigns";

const years = projects.flatMap(({ year }) => parseYears(year));
const STATS = {
  live: projects.filter(({ url }) => Boolean(url)).length,
  years: years.length ? Math.max(...years) - Math.min(...years) + 1 : 0,
};

/** How many rows the signs take on each number of columns beach.css may give them. */
const ROWS = Object.fromEntries([8, 11].map((columns) => [`--rows-${columns}`, Math.ceil(SHELF.length / columns)]));

interface BeachMapProps {
  filter: Filter;
  found: Project[];
  lang: "pt" | "en";
  onFilter: (filter: Filter) => void;
  /** A project is open, and the map waits behind it as it was. */
  away: boolean;
}

/** The beach from above: every project at once, and what finds one among them. */
export const BeachMap = memo(function BeachMap({ filter, found, lang, onFilter, away }: BeachMapProps) {
  const { t } = useTranslation("projects");
  const [, navigate] = useLocation();
  const signs = useRef<HTMLUListElement>(null);
  const isFiltered = filter.kind !== "all" || filter.query.trim() !== "";
  const kept = useMemo(() => new Set(found), [found]);
  // What each kind has of what is being searched for, so that nobody picks one with nothing in it.
  const perKind = useMemo(() => Object.fromEntries(KINDS.map((kind) => [kind, find({ kind, query: filter.query }, lang).length])), [filter.query, lang]);
  useSigns(signs, useMemo(() => found.map(({ id }) => id), [found]), isFiltered, away);

  // Enter opens the only one there is, or goes on to the first of them.
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (found.length === 1) navigate(`/projects/${found[0].id}`, { state: { fromMap: true } });
    else signs.current?.querySelector<HTMLElement>(".sign:not([data-out]) a")?.focus();
  };

  const query = filter.query.trim();
  const count = t(query ? "beach.count.query" : `beach.count.${filter.kind}`, { count: found.length, query });

  return (
    <section className="world-map" data-part="map" hidden={away}>
      <div className="world-top">
        <div className="world-title">
          <h1 className="beach-title">{t("title")}</h1>
          <p className="world-count" aria-live="polite">
            {found.length > 0 ? count : t("index.empty")}
            {!isFiltered && (
              <span>
                {" · "}{STATS.live} {t("index.stats.live").toLowerCase()} · {STATS.years} {t("index.stats.years").toLowerCase()}
              </span>
            )}
          </p>
        </div>
        <p className="world-lead">{t("index.lead")}</p>

        <form className="world-find" role="search" onSubmit={onSubmit}>
          <div role="group" aria-label={t("index.filter")} className="world-kinds">
            {KINDS.map((kind) => (
              <button key={kind} type="button" aria-pressed={filter.kind === kind} onClick={() => onFilter({ ...filter, kind })}>
                {kind === "all" ? t("index.all") : t(`index.categories.${kind}`)} <span>{perKind[kind]}</span>
              </button>
            ))}
          </div>
          <div className="world-search">
            <FiSearch size={17} aria-hidden />
            <input
              type="search"
              enterKeyHint="search"
              value={filter.query}
              onChange={(event) => onFilter(widen({ ...filter, query: event.target.value }, lang))}
              placeholder={t("search.placeholder")}
              aria-label={t("search.placeholder")}
            />
            {isFiltered && (
              <button type="button" className="world-clear" aria-label={t("index.clearFilters")} title={t("index.clearFilters")} onClick={() => onFilter(NO_FILTER)}>
                <FiX size={18} aria-hidden />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="world-ground" style={ROWS as Record<string, number>}>
        <div className="world-things" aria-hidden="true">
          <Decor kind="parasol" className="world-parasol" />
          <Decor kind="castle" colors={["#ff6542", "#e6b870"]} className="world-castle" />
          <Decor kind="ball" colors={["#1f9fb4", "#fffaf0"]} className="world-ball" />
          <Decor kind="ring" colors={["#ff6542", "#fffaf0"]} className="world-ring" />
          <Decor kind="shell" colors={["#ffb39a", "#e8866b"]} className="world-shell" />
        </div>
        <ul ref={signs} className="world-signs">
          {SHELF.map((project, i) => (
            <Sign key={project.id} project={project} lang={lang} i={i} out={!kept.has(project)} sizes={isFiltered ? "(min-width: 900px) 22vw, 45vw" : "(min-width: 900px) 11vw, 30vw"} />
          ))}
        </ul>
        <svg viewBox="0 0 100 70" className="world-gull" aria-hidden="true" focusable="false">
          <ellipse cx="62" cy="58" rx="26" ry="5" fill="#6b3f10" opacity="0.22" />
          <path className="world-gull-wing" d="M50 26C40 12 22 10 3 22c14 0 26 5 37 16h20c11-11 23-16 37-16C78 10 60 12 50 26z" fill="#fffaf0" stroke="#8d8798" strokeWidth="1.6" />
          <path d="M50 16c5 0 7 7 7 16s-3 20-7 20-7-11-7-20 2-16 7-16z" fill="#fffaf0" stroke="#8d8798" strokeWidth="1.6" />
          <path d="M47.5 17L50 9l2.5 8z" fill="#f0a030" />
        </svg>
        {found.length === 0 && (
          <div className="world-nothing">
            <p className="beach-title">{t("index.empty")}</p>
            <button type="button" className="beach-button" onClick={() => onFilter(NO_FILTER)}>
              {t("beach.showAll", { count: SHELF.length })}
            </button>
          </div>
        )}
      </div>
    </section>
  );
});

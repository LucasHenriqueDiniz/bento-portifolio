import { Fragment, memo, useMemo, useRef, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { FiSearch, FiX } from "react-icons/fi";
import { projects, type Project } from "@/constants";
import { Decor } from "./Decor";
import { KINDS, NO_FILTER, SHELF, SHOWN, find, widen, type Filter } from "./shelf";
import { Sign } from "./Sign";
import { rowsOf } from "./fit";
import { useSigns } from "./useSigns";
import { leaveMap } from "./useTravel";

const LIVE = projects.filter(({ url }) => Boolean(url)).length;

/**
 * How many signs stand in each row, in every arrangement beach.css may give the map: so many across on a phone and on a
 * tablet, where the page scrolls, and so many rows on a wide screen, tall, low or upright, where they are all in sight. It is
 * for the projects on show: the ones a filter brings are arranged by useSigns.ts.
 */
const COUNT = SHOWN.length;
const MANY = COUNT > 20;
const ACROSS_BY = { phone: MANY ? 3 : 2, tablet: MANY ? 5 : 4 };
const ROWS_BY = { tall: MANY ? 4 : 3, low: MANY ? 3 : 2, upright: 4 };
const LAYOUTS = [
  ...Object.entries(ACROSS_BY).map(([name, columns]) => ({ name, each: Array.from({ length: Math.ceil(COUNT / columns) }, () => columns) })),
  ...Object.entries(ROWS_BY).map(([name, rows]) => ({ name, each: rowsOf(COUNT, rows) })),
].map(({ name, each }) => ({ name, each, first: each.map((_, row) => each.slice(0, row).reduce((sum, n) => sum + n, 0)) }));
const ARRANGED = Object.fromEntries([
  ...Object.entries(ACROSS_BY).map(([name, columns]) => [`--cols-${name}`, columns]),
  ...Object.entries(ROWS_BY).flatMap(([name, rows]) => [[`--cols-${name}`, COUNT / rows], [`--rows-${name}`, rows]]),
]);
// A row with fewer of them has larger signs, but none larger than there is height for.
const ACROSS = SHELF.map((_, i) => Object.fromEntries(LAYOUTS.map(({ name, each, first }) => [`--in-${name}`, Math.max(each[first.findLastIndex((from) => from <= i)], COUNT / each.length)])));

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
  const isFiltered = filter.kind !== NO_FILTER.kind || filter.query.trim() !== "";
  const kept = useMemo(() => new Set(found), [found]);
  // What each kind has of what is being searched for, so that nobody picks one with nothing in it.
  const perKind = useMemo(() => Object.fromEntries(KINDS.map((kind) => [kind, find({ kind, query: filter.query }, lang).length])), [filter.query, lang]);
  useSigns(signs, useMemo(() => found.map(({ id }) => id), [found]), isFiltered, away);

  // Enter opens the only one there is, or goes on to the first of them.
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (found.length !== 1) return signs.current?.querySelector<HTMLElement>(".sign:not([data-out]) a")?.focus();
    leaveMap();
    navigate(`/projects/${found[0].id}`, { state: { fromMap: true } });
  };

  const query = filter.query.trim();
  const count = t(query ? "beach.count.query" : `beach.count.${filter.kind}`, { count: found.length, query, all: SHELF.length });

  return (
    <section className="world-map" data-part="map" hidden={away}>
      <div className="world-top">
        <div className="world-title">
          <h1 className="beach-title">{t("title")}</h1>
          <p className="world-count" aria-live="polite">
            {found.length > 0 ? count : t("index.empty")}
            {!isFiltered && (
              <span>
                {" · "}{LIVE} {t("index.stats.live").toLowerCase()}
              </span>
            )}
          </p>
        </div>
        <p className="world-lead">{t("index.lead")}</p>

        <form className="world-find" role="search" onSubmit={onSubmit}>
          <div role="group" aria-label={t("index.filter")} className="world-kinds">
            {KINDS.map((kind) => (
              <button key={kind} type="button" aria-pressed={filter.kind === kind} onClick={() => onFilter({ ...filter, kind })}>
                {kind === "all" || kind === "show" ? t(`index.${kind}`) : t(`index.categories.${kind}`)} <span>{perKind[kind]}</span>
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

      <div className="world-ground" style={ARRANGED as Record<string, number>}>
        <div className="world-things" aria-hidden="true">
          <Decor kind="palm" className="world-palm" />
          <Decor kind="parasol" className="world-parasol" />
          <Decor kind="surfboard" colors={["#1f9fb4", "#ffd45e"]} className="world-surfboard" />
          <Decor kind="castle" colors={["#ff6542", "#e6b870"]} className="world-castle" />
          <Decor kind="ball" colors={["#1f9fb4", "#fffaf0"]} className="world-ball" />
          <Decor kind="ring" colors={["#ff6542", "#fffaf0"]} className="world-ring" />
          <Decor kind="shell" colors={["#ffb39a", "#e8866b"]} className="world-shell" />
        </div>
        <ul ref={signs} className="world-signs">
          {SHELF.map((project, i) => (
            <Fragment key={project.id}>
              {LAYOUTS.filter(({ first }) => first.includes(i)).map(({ name, each, first }) => (
                <li key={name} aria-hidden="true" className="world-dune" data-layout={name} style={{ ["--near" as string]: (first.indexOf(i) + 1) / each.length }} />
              ))}
              <Sign project={project} lang={lang} i={i} across={ACROSS[i]} out={!kept.has(project)} sizes={isFiltered ? "(min-width: 900px) 22vw, 45vw" : "(min-width: 900px) 12vw, 30vw"} />
            </Fragment>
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
              {t("beach.showAll", { count: SHOWN.length })}
            </button>
          </div>
        )}
      </div>
    </section>
  );
});

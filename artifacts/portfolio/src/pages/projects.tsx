import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useRoute } from "wouter";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import { BeachMap } from "@/components/beach/BeachMap";
import { MORNING_SKY, lookOf } from "@/components/beach/look";
import { ProjectView } from "@/components/beach/ProjectView";
import { Scene } from "@/components/beach/Scene";
import { NO_FILTER, SHELF, SHOWN, filterFromSearch, filterToSearch, find, neighbors, type Filter } from "@/components/beach/shelf";
import { Shore } from "@/components/beach/Shore";
import { useTravel } from "@/components/beach/useTravel";
import { projects } from "@/constants";
import { PROGRAMS } from "@/constants/programs";
import { useTheme } from "@/hooks/useTheme";
import { prefersStill } from "@/lib/motion";
import { projectSeo } from "@/lib/seo";
import NotFound from "./not-found";

const byId = (id: string) => projects.find((project) => project.id === id);
const addressOf = (id: string) => (id ? `/projects/${id}` : "/projects");

/** What was picked, kept while the visitor goes in and out of projects, and in the map's address. */
function useFilter(isMap: boolean) {
  const [filter, setFilter] = useState<Filter>(NO_FILTER);
  const [isRead, setIsRead] = useState(false);

  // After mounting: the server's HTML is the same whatever the address asks for.
  useEffect(() => {
    if (window.location.search) setFilter(filterFromSearch(window.location.search));
    setIsRead(true);
  }, []);
  useEffect(() => {
    if (!isMap || !isRead) return;
    const { pathname, search } = window.location;
    const wanted = filterToSearch(filter);
    if (search !== wanted) window.history.replaceState(window.history.state, "", pathname + wanted);
  }, [filter, isMap, isRead]);

  return [filter, setFilter] as const;
}

/**
 * The projects, as one beach: seen from above with all of them on it, or from the sand in front of one.
 * Both addresses are this page, so going from one to the other moves what is on the screen and loads nothing.
 */
function Beach({ open }: { open: string }) {
  const { t, i18n } = useTranslation(["projects", "common"]);
  const isEn = i18n.language?.split("-")[0] === "en";
  const lang = isEn ? "en" : "pt";
  const { isDark, toggleTheme } = useTheme();
  const [, navigate] = useLocation();
  const world = useRef<HTMLDivElement>(null);

  const [{ at, from }, setTrip] = useState<{ at: string; from: string | null }>({ at: open, from: null });
  if (at !== open) setTrip({ at: open, from: at });
  useTravel(world, { at, from }, () => setTrip((trip) => ({ ...trip, from: null })));

  const [filter, setFilter] = useFilter(at === "");
  const found = useMemo(() => find(filter, lang), [filter, lang]);
  const project = byId(at);
  const { previous, next } = neighbors(at, found);

  // Once seen, the map stays behind the projects as it was left. An address of a project does not bring it.
  const [hasMap, setHasMap] = useState(open === "");
  if (!hasMap && at === "") setHasMap(true);

  const go = useCallback(
    (id: string) => {
      const cameFromMap = Boolean((window.history.state as { fromMap?: boolean } | null)?.fromMap);
      if (id === "" && cameFromMap) return window.history.back();
      // From the map, however many projects were seen, the browser's Back goes to the map.
      navigate(addressOf(id), { replace: cameFromMap && id !== "", state: cameFromMap && id !== "" ? { fromMap: true } : null });
    },
    [navigate]
  );

  useEffect(() => {
    if (at === "") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      if ((event.target as HTMLElement).closest?.("input, textarea, select, aside")) return;
      if (event.key === "Escape") go("");
      else if (event.key === "ArrowRight" && next) go(next.id);
      else if (event.key === "ArrowLeft" && previous) go(previous.id);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, next, previous, go]);

  const look = project && lookOf(project);
  // What is still leaving the scene keeps the colors of the project it was in.
  const last = useRef(look);
  if (look) last.current = look;
  const day = project ? Math.min(1, SHELF.indexOf(project) / (SHOWN.length - 1)) : 0;
  const views = [from, at].filter((id): id is string => Boolean(id)).map((id) => byId(id)!);

  return (
    <>
      {project ? (
        <SEO {...projectSeo(project, lang)} />
      ) : (
        <SEO title={t("common:seo.projects.title")} description={t("common:seo.projects.description")} url="/projects" />
      )}
      <div
        ref={world}
        className="beach world"
        data-at={at ? "project" : "map"}
        // From the first picture on: a new place of the scene comes in from out of sight (beach.css).
        data-travels={from !== null && !prefersStill() ? "" : undefined}
        data-hour={look?.hour}
        data-weather={look?.rain ? "rain" : undefined}
        data-place={look?.place}
        data-program={at in PROGRAMS ? at : undefined}
        style={{
          ["--sky-a" as string]: look?.sky ?? MORNING_SKY,
          ["--day" as string]: day.toFixed(3),
          ["--sun" as string]: last.current?.sun,
          ["--one" as string]: last.current?.colors[0],
          ["--two" as string]: last.current?.colors[1],
        }}
      >
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach atNight={look?.hour === "night"} />
        <Scene place={look?.place} />
        <div className="world-sand" aria-hidden="true" />
        <main>
          {hasMap && <BeachMap filter={filter} found={found} lang={lang} onFilter={setFilter} away={at !== "" && from !== ""} />}
          {views.map((view) => (
            <ProjectView key={view.id} project={view} isEn={isEn} {...neighbors(view.id, found)} onGo={go} />
          ))}
        </main>
        <Shore world={world} at={at} from={from} found={found} filter={filter} onFilter={setFilter} previous={previous} next={next} onGo={go} />
      </div>
    </>
  );
}

export default function ProjectsPage() {
  const [, params] = useRoute<{ id?: string }>("/projects/:id?");
  const id = params?.id ?? "";
  if (id && !byId(id)) return <NotFound />;
  return <Beach open={id} />;
}

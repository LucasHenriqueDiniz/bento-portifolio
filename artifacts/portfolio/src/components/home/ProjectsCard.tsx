import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ArrowRight, Globe } from "lucide-react";
import { Card } from "@/components/Card";
import { CAROUSEL_SLIDE_MS, CarouselProgress, useCarousel, useReady } from "@/components/CarouselProgress";
import { featuredProjects, projects } from "@/constants";
import { thumbOf } from "@/components/beach/Sign";
import { voxelGame } from "@/constants/voxelGame";

const FADE = "linear-gradient(to right, transparent 12%, black 60%)";

/**
 * The featured projects, one at a time, each over its own screenshot. Hovering pauses, and the arrow
 * keys move while it has focus.
 */
function Featured() {
  const { t, i18n } = useTranslation("home");
  const isEn = i18n.language?.startsWith("en");
  const still = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  const { index, setIndex, move } = useCarousel(featuredProjects.length, paused || still);
  const project = featuredProjects[index];
  useReady(thumbOf(featuredProjects[(index + 1) % featuredProjects.length]));

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t("project.featured")}
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }}
      className="relative min-h-0 flex-1 overflow-hidden bg-[#0d0f14] text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--accent)"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={project.id}
          className="absolute inset-y-0 right-0 w-[54%]"
          // The screenshot fades into the card on its left edge, so the text sits on
          // plain dark whatever the screenshot's own colours are.
          style={{ maskImage: FADE, WebkitMaskImage: FADE }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: still ? 0 : 0.7 }}
        >
          <motion.img
            src={project.image}
            srcSet={`${thumbOf(project)} 640w, ${project.image} 1600w`}
            sizes="(min-width: 1200px) 18vw, 50vw"
            alt=""
            className="h-full w-full object-cover object-left-top"
            initial={{ scale: 1.02, x: 0 }}
            animate={still ? undefined : { scale: 1.14, x: -10 }}
            transition={{ duration: CAROUSEL_SLIDE_MS / 1000 + 1, ease: "linear" }}
          />
        </motion.div>
      </AnimatePresence>

      <div className="relative flex h-full flex-col p-3.5">
        <CarouselProgress
          count={featuredProjects.length}
          index={index}
          paused={paused}
          still={still}
          onSelect={setIndex}
          label={t("project.featured")}
          tabLabel={(i) => `${t("project.goTo")} ${featuredProjects[i].name}`}
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={project.id}
            className="mt-2.5 max-w-[50%]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: still ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="line-clamp-1 text-[19px] font-black leading-tight tracking-tight">{project.name}</h2>
            {/* The one-line highlight: the description is an entry of the résumé, too long for here. */}
            <p className="home-brief mt-0.5 line-clamp-2 text-[12px] leading-snug text-white/85 [text-shadow:0_1px_6px_#0d0f14]">
              {isEn ? project.highlightEn : project.highlight}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-auto flex items-center gap-1.5 pt-2">
          <Link
            href={`/projects/${project.id}`}
            className="group inline-flex h-7 items-center gap-1 rounded-lg bg-white px-2.5 text-[11px] font-semibold text-black outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-(--accent) pointer-coarse:h-11"
          >
            {t("project.view")}
            <ArrowRight size={12} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${t("project.openSite")}: ${project.name}`}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/20 bg-black/40 px-2.5 text-[11px] font-medium outline-none backdrop-blur-sm hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white pointer-coarse:h-11"
            >
              <Globe size={12} aria-hidden />
              {t("project.openSite")}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** The featured projects over the way to all of them, and to the one being built now. */
export function ProjectsPanel() {
  const { t } = useTranslation("home");
  return (
    <div className="flex h-full min-w-0 flex-col">
      <Featured />
      <div className="flex shrink-0 items-stretch bg-panel text-[11px] leading-none">
        <Link
          href="/projects"
          aria-label={`${projects.length} ${t("projectsCta.count")}: ${t("projectsCta.subtitle")}`}
          className="group flex h-9 shrink-0 items-center gap-1.5 bg-brand px-3.5 text-on-brand outline-none transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white pointer-coarse:h-11"
        >
          <span className="text-[17px] font-black tabular-nums tracking-tight">{projects.length}</span>
          <span className="font-semibold">{t("projectsCta.count")}</span>
          <ArrowRight size={13} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href={voxelGame.path}
          aria-label={`${t("currentlyWorking.label")}: ${voxelGame.name}, ${voxelGame.progress}%`}
          title={t("currentlyWorking.label")}
          className="group/wip flex min-w-0 items-center gap-2 pl-3.5 pr-2 text-sub outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--accent)"
        >
          <span aria-hidden className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f59e0b] opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
          </span>
          <span className="truncate font-medium leading-normal transition-colors group-hover/wip:text-brand">{voxelGame.name}</span>
          <span className="shrink-0 tabular-nums text-faint">{voxelGame.progress}%</span>
        </Link>
        {/* The others by name, for whoever reaches for them: they run while the pointer is there. Out of the
            keyboard's way and of screen readers', which have them all, still, on the projects page. */}
        <div aria-hidden className="home-names min-w-[56px] flex-1 overflow-hidden">
          <div className="marquee-x flex h-full w-max items-center" style={{ ["--marquee-dur" as string]: "70s" }}>
            {[...projects, ...projects].map(({ id, name }, n) => (
              <Link key={n} href={`/projects/${id}`} tabIndex={-1} className="px-2 leading-normal text-faint hover:text-brand">
                {name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectsCard() {
  return (
    <Card className="h-full border border-base" glowColor="var(--accent-glow)">
      <ProjectsPanel />
    </Card>
  );
}

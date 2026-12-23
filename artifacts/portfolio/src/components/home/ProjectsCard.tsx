import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/Card";
import { useCarousel } from "@/components/CarouselProgress";
import { lookOf } from "@/components/beach/look";
import { shortName } from "@/components/beach/shelf";
import { thumbOf } from "@/components/beach/Sign";
import { featuredProjects, projects } from "@/constants";
import { voxelGame } from "@/constants/voxelGame";

const SHOWN = featuredProjects.slice(0, 5);
const FOLDED = projects.filter((project) => !SHOWN.includes(project));

/**
 * The first projects as towels piled up, each in the color it has on the beach of the projects page. One is
 * open, with its picture and what it is: it goes on to the next by itself, and to the one the mouse or the
 * keyboard reaches for. The others are the folded towels at the top, which say their name under the mouse.
 */
export function ProjectsCard() {
  const { t, i18n } = useTranslation("home");
  const isEn = i18n.language?.startsWith("en");
  const still = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  const { index, setIndex } = useCarousel(SHOWN.length, paused || still);

  return (
    <Card className="h-full border border-base bg-panel" glowColor="var(--accent-glow)">
      <div
        className="towels"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="flex h-9 shrink-0 items-center pl-4 pr-1.5 pointer-coarse:h-11">
          <h2 className="text-[13px] font-extrabold text-main">{t("projectsPage.title")}</h2>
          {/* A shortcut of the mouse's: the projects page has them all for the keyboard and for screen readers. */}
          <div className="folded" aria-hidden="true">
            {FOLDED.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`} tabIndex={-1} style={{ ["--towel" as string]: lookOf(project).sky }}>
                <span>{shortName(project)}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/projects"
            className="group inline-flex h-full items-center gap-1 rounded-lg px-2.5 text-[12px] font-semibold text-brand outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--accent)"
          >
            {t("projectsCta.all", { count: projects.length })}
            <ArrowRight size={13} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="towel-pile">
          {SHOWN.map((project, i) => {
            const open = i === index;
            return (
              <li key={project.id} className="towel" data-open={open} style={{ ["--towel" as string]: lookOf(project).sky }} onMouseEnter={() => setIndex(i)}>
                <Link href={`/projects/${project.id}`} onFocus={() => setIndex(i)} className="towel-link">
                  <span className="towel-name">{shortName(project)}</span>
                  <span className="towel-kind">{isEn ? project.typeEn : project.type}</span>
                  <span className="towel-brief">{isEn ? project.highlightEn : project.highlight}</span>
                  <span aria-hidden className="towel-go">
                    {t("project.view")} <ArrowRight size={12} />
                  </span>
                  <img
                    src={thumbOf(project)}
                    srcSet={`/projects/thumbs/small/${project.id}.webp 320w, ${thumbOf(project)} 640w`}
                    sizes="(min-width: 1200px) 17vw, (min-width: 700px) 24vw, 46vw"
                    alt=""
                    width={640}
                    height={400}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="towel-picture"
                  />
                </Link>
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${t("project.openSite")}: ${project.name}`}
                    tabIndex={open ? undefined : -1}
                    className="towel-site"
                  >
                    {t("project.openSite")}
                    <ArrowUpRight size={12} aria-hidden />
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <Link href={voxelGame.path} aria-label={`${t("currentlyWorking.label")}: ${voxelGame.name}, ${voxelGame.progress}%`} className="towel-next group">
          <span aria-hidden className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f59e0b] opacity-75 motion-reduce:hidden" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
          </span>
          <span className="shrink-0 text-faint">{t("currentlyWorking.label")}</span>
          <span className="min-w-0 truncate font-semibold text-main transition-colors group-hover:text-brand">{voxelGame.name}</span>
          <span aria-hidden className="ml-auto h-1 w-14 shrink-0 overflow-hidden rounded-full bg-(--border-base)">
            <span className="block h-full rounded-full bg-[#f59e0b]" style={{ width: `${voxelGame.progress}%` }} />
          </span>
          <span className="shrink-0 tabular-nums text-faint">{voxelGame.progress}%</span>
        </Link>
      </div>
    </Card>
  );
}

import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/constants";
import { Decor } from "./Decor";
import { lookOf } from "./look";

const STATUS: Record<NonNullable<Project["status"]>, { color: string; pt: string; en: string }> = {
  completed: { color: "#16935b", pt: "Concluído", en: "Completed" },
  workInProgress: { color: "#e08600", pt: "Em progresso", en: "In progress" },
  experimental: { color: "#7c3aed", pt: "Experimental", en: "Experimental" },
  discontinued: { color: "#d8283c", pt: "Descontinuado", en: "Discontinued" },
};

/** The number a project has in the whole list, whatever the filter. */
const numeral = (number: number) => String(number).padStart(2, "0");

/** Where a project can be seen or used: its site, its store page or its code, in that order. */
function outsideLink({ url, storeUrl, repoUrl }: Project): { href: string; label: string } | null {
  if (url) return { href: url, label: "beach.openSite" };
  if (storeUrl) return { href: storeUrl, label: "beach.openStore" };
  return repoUrl ? { href: repoUrl, label: "beach.openCode" } : null;
}

interface SignProps {
  project: Project;
  number: number;
  year: string;
  lang: "pt" | "en";
  current: boolean;
  /** Close enough to be seen soon: its picture is worth loading now. */
  near: boolean;
}

/** A featured project: a stop of its own on the beach, with a board as big as the screen allows. */
export const FeaturedStop = memo(function FeaturedStop({ project, number, year, lang, near }: SignProps) {
  const { t } = useTranslation("projects");
  const { decor, colors } = lookOf(project);
  const status = project.status && STATUS[project.status];
  const pictures = project.images?.length ?? (project.image ? 1 : 0);
  const outside = outsideLink(project);
  const page = `/projects/${project.id}`;

  return (
    <li data-place className="beach-stop" style={{ ["--tilt" as string]: number % 2 ? "-1deg" : "0.9deg" }}>
      <div className="beach-text">
        <p className="beach-facts">
          <span>{numeral(number)}</span>
          {status && (
            <span className="beach-status" style={{ ["--status" as string]: status.color }}>
              {status[lang]}
            </span>
          )}
          <span>{year}</span>
        </p>
        <h3 className="beach-title">{project.name}</h3>
        <p className="beach-line">{lang === "en" ? project.highlightEn : project.highlight}</p>
        <ul className="beach-chips">
          {project.techStack.slice(0, 4).map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <div className="beach-actions">
          <Link href={page} className="beach-button" draggable={false} aria-label={`${t("beach.inside")}: ${project.name}`}>
            {t("beach.inside")}
          </Link>
          {outside && (
            <a href={outside.href} target="_blank" rel="noopener" draggable={false} className="beach-button beach-button-quiet" aria-label={`${t(outside.label)}: ${project.name}`}>
              {t(outside.label)}
              <FiArrowUpRight size={17} aria-hidden />
            </a>
          )}
        </div>
      </div>
      <Link href={page} className="beach-board" draggable={false} tabIndex={-1} aria-hidden="true">
        {project.image ? (
          <img src={project.image} alt="" width={1440} height={900} loading={near ? "eager" : "lazy"} decoding="async" draggable={false} />
        ) : (
          <span className="beach-noimage beach-title" style={{ background: colors[0] }}>{project.name}</span>
        )}
        {pictures > 1 && <span className="beach-many">×{pictures}</span>}
      </Link>
      <Decor kind={decor} colors={colors} className={`beach-beside-${decor}`} />
    </li>
  );
});

/** A project of the archive: a sign the size of a card, two to a post. */
export const ArchiveSign = memo(function ArchiveSign({ project, number, year, lang, current, near }: SignProps) {
  const { t } = useTranslation("projects");
  const { colors } = lookOf(project);
  return (
    <li
      data-place
      data-current={current || undefined}
      className="beach-sign"
      style={{ ["--tilt" as string]: `${[-0.8, 0.9, 0.6, -1][number % 4]}deg` }}
    >
      <Link href={`/projects/${project.id}`} draggable={false}>
        {project.image ? (
          <img src={`/projects/thumbs/${project.id}.webp`} alt="" width={640} height={400} loading={near ? "eager" : "lazy"} decoding="async" draggable={false} />
        ) : (
          <span className="beach-noimage beach-title" aria-hidden="true" style={{ background: colors[0] }}>{project.name}</span>
        )}
        <div className="beach-sign-text">
          <h3 className="beach-title">{project.name}</h3>
          <p>{lang === "en" ? project.highlightEn : project.highlight}</p>
          <dl>
            <div>
              <dt className="sr-only">{t("index.columns.number")}</dt>
              <dd>{numeral(number)}</dd>
            </div>
            <div>
              <dt className="sr-only">{t("index.columns.category")}</dt>
              <dd>{t(`index.categories.${project.category}`)}</dd>
            </div>
            <div>
              <dt className="sr-only">{t("index.columns.year")}</dt>
              <dd>{year}</dd>
            </div>
          </dl>
        </div>
      </Link>
    </li>
  );
});

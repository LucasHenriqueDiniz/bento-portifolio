import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/constants";
import { Decor } from "./Decor";
import { lookOf } from "./look";
import { lastYear } from "./shelf";

export const STATUS: Record<NonNullable<Project["status"]>, { color: string; pt: string; en: string }> = {
  completed: { color: "#16935b", pt: "Concluído", en: "Completed" },
  workInProgress: { color: "#e08600", pt: "Em progresso", en: "In progress" },
  experimental: { color: "#7c3aed", pt: "Experimental", en: "Experimental" },
  discontinued: { color: "#d8283c", pt: "Descontinuado", en: "Discontinued" },
};

/** Where a project can be seen or used: its site, its store page or its code, in that order. */
function outsideLink({ url, storeUrl, repoUrl }: Project): { href: string; label: string } | null {
  if (url) return { href: url, label: "beach.openSite" };
  if (storeUrl) return { href: storeUrl, label: "beach.openStore" };
  return repoUrl ? { href: repoUrl, label: "beach.openCode" } : null;
}

export const thumbOf = ({ id }: Pick<Project, "id">) => `/projects/thumbs/${id}.webp`;

/** The project's own page has the picture whole: asking for it now, it is there when the sign opens. */
const bring = ({ image }: Project) => {
  if (image) new Image().src = image;
};

interface SignProps {
  project: Project;
  lang: "pt" | "en";
  /** The filter left it out. */
  out: boolean;
  /** How wide it is on the screen, for the browser to pick the size of the picture. */
  sizes: string;
  i: number;
}

/** A project on the beach: a sign with its picture and its name, and with more to say the larger it is. */
export const Sign = memo(function Sign({ project, lang, out, sizes, i }: SignProps) {
  const { t } = useTranslation("projects");
  const { id, name, image, featured, status, category, year } = project;
  const outside = outsideLink(project);

  return (
    <li className="sign" data-id={id} data-out={out || undefined} style={{ ["--tilt" as string]: `${[-0.9, 0.7, -0.4, 1][(i * 7) % 4]}deg` }}>
      <div className="sign-body">
        <Link
          href={`/projects/${id}`}
          state={{ fromMap: true }}
          draggable={false}
          className="sign-link"
          onPointerEnter={() => bring(project)}
          onFocus={() => bring(project)}
        >
          <span className="sign-board">
            {image ? (
              <img
                src={thumbOf(project)}
                srcSet={`/projects/thumbs/small/${id}.webp 320w, ${thumbOf(project)} 640w`}
                sizes={sizes}
                alt=""
                width={640}
                height={400}
                loading={i < 12 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
              />
            ) : (
              <span className="beach-noimage beach-title" aria-hidden="true" style={{ background: lookOf(project).colors[0] }}>{name}</span>
            )}
          </span>
          <span className="sign-text">
            <h2 className="sign-name beach-title">{name}</h2>
            <span className="sign-line">{lang === "en" ? project.highlightEn : project.highlight}</span>
            <span className="sign-facts">
              {status && <span className="beach-status" style={{ ["--status" as string]: STATUS[status].color }}>{STATUS[status][lang]}</span>}
              <span>{t(`index.categories.${category}`)}</span>
              {lastYear(year) && <span>{lastYear(year)}</span>}
            </span>
          </span>
        </Link>
        {outside && (
          <a href={outside.href} target="_blank" rel="noopener" draggable={false} className="sign-outside" aria-label={`${t(outside.label)}: ${name}`}>
            {t(outside.label)}
            <FiArrowUpRight size={14} aria-hidden />
          </a>
        )}
        {featured && <Decor kind="starfish" colors={["#ff6542", "#ffd9c2"]} className="sign-star" />}
      </div>
    </li>
  );
});

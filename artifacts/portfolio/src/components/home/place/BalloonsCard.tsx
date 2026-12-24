import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/Card";
import { lookOf } from "@/components/beach/look";
import { shortName } from "@/components/beach/shelf";
import { projects, type Project } from "@/constants";

const ON_AIR = projects.filter((project) => project.url);
// By turns, one near and one far, so that the first projects are in both winds.
const NEAR = ON_AIR.filter((_, i) => i % 2 === 0);
const FAR = ON_AIR.filter((_, i) => i % 2 === 1);

/**
 * The projects that are on the air, in the air: a balloon for each one, in its color and with its picture, carried
 * by two winds. They stop for whoever comes near, and each leads to its project.
 */
export function BalloonsCard() {
  const { t } = useTranslation("home");
  return (
    <Card className="h-full" glowColor="var(--accent-glow)">
      <div className="air">
        <span aria-hidden className="air-sun" />
        <svg className="air-hills" viewBox="0 0 480 80" preserveAspectRatio="none" aria-hidden="true">
          <path className="air-hill-far" d="M0 44Q60 8 130 34T270 26t110 6 100-14v62H0z" />
          <path className="air-hill-near" d="M0 60q70-26 150-8t170-2 160-6v36H0z" />
        </svg>
        <Wind balloons={FAR} far />
        <Wind balloons={NEAR} />
        <Link href="/projects" className="air-words group">
          <b>{t("place.air.title", { count: ON_AIR.length })}</b>
          <span>
            {t("place.air.all")}
            <ArrowRight size={13} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </Card>
  );
}

/** A row of balloons going by without an end. A shortcut of the mouse's, as the link in the card has them all. */
function Wind({ balloons, far = false }: { balloons: Project[]; far?: boolean }) {
  return (
    <div className={`wind ${far ? "wind-far" : "wind-near"}`} aria-hidden="true">
      <div className="wind-row">
        {[...balloons, ...balloons].map((project, i) => (
          <Link key={i} href={`/projects/${project.id}`} tabIndex={-1} className="balloon" style={{ ["--color" as string]: lookOf(project).sky, ["--i" as string]: i % balloons.length }}>
            <span className="balloon-rise">
              <span className="balloon-skin">
                <img src={`/projects/thumbs/small/${project.id}.webp`} alt="" loading="lazy" draggable={false} />
              </span>
              <span className="balloon-basket" />
              <span className="balloon-name">{shortName(project)}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

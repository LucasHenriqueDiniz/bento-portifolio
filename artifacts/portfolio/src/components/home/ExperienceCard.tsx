import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ArrowUpRight, Award, Briefcase, GraduationCap, Palette } from "lucide-react";
import { Card } from "@/components/Card";
import { jobExperiences } from "@/constants/jobExperiences";
import { academicExperiences, certificates } from "@/constants/academicExperiences";
import { axisOf, lanesOf, monthsBetween, roomsOf, type Span } from "./timeline";

interface Entry extends Span {
  id: string;
  kind: "work" | "study";
  title: string;
  place: string;
  logo?: string;
  icon: typeof Briefcase;
  description?: string;
}

const logoOf = (icon?: string) => (icon?.startsWith("/") ? icon : undefined);
/** "UERGS - Universidade Estadual do Rio Grande do Sul" goes by its first part, on a bar. */
const shortName = (place: string) => place.split(" - ")[0];

// About what a logo and each letter of a name take of the axis, to choose the side of the bar for them.
const LOGO = 0.07;
const LETTER = 0.016;

function entriesIn(lang: "pt" | "en"): Entry[] {
  const en = lang === "en";
  const work = jobExperiences
    .filter((job) => job.showInTimeline)
    .map((job): Entry => ({
      id: job.id,
      kind: "work",
      title: (en && job.titleEn) || job.title,
      place: (en && job.institutionEn) || job.institution,
      logo: logoOf(job.icon),
      icon: job.icon === "Palette" ? Palette : Briefcase,
      start: job.startDate,
      end: job.endDate ?? null,
      description: (en && job.descriptionEn) || job.description,
    }));
  const study = academicExperiences
    .filter((course) => course.showInTimeline)
    .map((course): Entry => ({
      id: course.id,
      kind: "study",
      title: (en && course.titleEn) || course.title,
      place: course.institution,
      logo: logoOf(course.icon),
      icon: GraduationCap,
      start: course.startDate,
      end: course.endDate ?? null,
      description: (en && course.descriptionEn) || course.description,
    }));
  return [...work, ...study];
}

/** The certificates that can be opened, by the year they came in. */
const AWARDS = [...new Set(certificates.map(({ issueDate }) => issueDate.slice(0, 4)))]
  .map((year) => ({ year, items: certificates.filter(({ issueDate, url }) => url && issueDate.startsWith(year)) }))
  .filter(({ items }) => items.length > 0);

function Logo({ entry, className }: { entry: Entry; className: string }) {
  const Icon = entry.icon;
  return (
    <span className={`timeline-logo ${className}`}>
      {entry.logo ? <img src={entry.logo} alt="" loading="lazy" /> : <Icon size="60%" aria-hidden />}
    </span>
  );
}

/**
 * Work and studies on one line of time that ends today: each as a bar as long as it lasted, over the years
 * the work and under them the studies, and at the end, where the bars of today run into, where he is now.
 * Reaching for a bar tells what it was there.
 */
export function ExperienceCard() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("en") ? "en" : "pt";
  const locale = lang === "en" ? "en-US" : "pt-BR";
  const [picked, setPicked] = useState<string | null>(null);

  const entries = entriesIn(lang);
  const axis = axisOf(entries);
  const of = (kind: Entry["kind"]) => entries.filter((entry) => entry.kind === kind);
  const shown = entries.find(({ id }) => id === picked);
  const award = AWARDS.find(({ year }) => year === picked);

  const monthYear = (month: string) => {
    const [year, number] = month.split("-").map(Number);
    return new Date(year, number - 1, 1).toLocaleDateString(locale, { month: "short", year: "numeric" }).replace(/\.? de |\. /, " ");
  };
  const range = ({ start, end }: Span) => `${monthYear(start)} — ${end ? monthYear(end) : t("timeline.present")}`;
  const duration = ({ start, end }: Span) => {
    const months = monthsBetween(start, end);
    const years = Math.floor(months / 12);
    return [years && t("timeline.yearsShort", { count: years }), months % 12 && t("timeline.monthsShort", { count: months % 12 })]
      .filter(Boolean)
      .join(" ");
  };
  /** What puts something in the panel: the mouse over it, the keyboard on it or a tap. */
  const picks = (id: string) => ({
    onPointerEnter: () => setPicked(id),
    onFocus: () => setPicked(id),
    onClick: () => setPicked(id),
    "data-picked": picked === id,
  });

  const lanes = (kind: Entry["kind"]) => (
    <ol className="timeline-lanes" aria-label={t(kind === "work" ? "timeline.tabWork" : "timeline.tabEducation")}>
      {lanesOf(of(kind)).map((lane, row) => {
        const bars = lane.map((entry) => ({ ...axis.of(entry), needs: LOGO + shortName(entry.place).length * LETTER }));
        const rooms = roomsOf(bars);
        return lane.map((entry, i) => {
          const { from, to, side } = rooms[i];
          return (
            <li key={entry.id} style={{ gridRow: row + 1, marginLeft: `${from * 100}%`, width: `${(to - from) * 100}%` }}>
              <button
                type="button"
                className="timeline-bar"
                style={{ ["--long" as string]: `${((bars[i].to - bars[i].from) / (to - from)) * 100}%` }}
                data-kind={kind}
                data-side={side}
                data-now={entry.end === null}
                aria-label={`${entry.title}, ${entry.place}, ${range(entry)}`}
                {...picks(entry.id)}
              >
                <Logo entry={entry} className="h-full" />
                <span className="timeline-name">{shortName(entry.place)}</span>
              </button>
            </li>
          );
        });
      })}
    </ol>
  );

  return (
    <Card className="h-full border border-base bg-panel" glowColor="var(--accent-glow)">
      <div
        className="timeline"
        onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
        onKeyDown={(e) => e.key === "Escape" && setPicked(null)}
      >
        <div className="timeline-chart" data-reading={picked !== null}>
          {lanes("work")}
          <div className="timeline-years" aria-hidden>
            {axis.years.map(({ year, from, width }) => (
              <span key={year} style={{ left: `${from * 100}%`, width: `${width * 100}%` }}>
                <span>
                  <i>{String(year).slice(0, 2)}</i>
                  {String(year).slice(2)}
                </span>
              </span>
            ))}
          </div>
          {lanes("study")}
          <ul className="timeline-awards" aria-label={t("timeline.certificates")}>
            {AWARDS.map(({ year, items }) => {
              const { from, width } = axis.years.find((one) => one.year === Number(year))!;
              return (
                <li key={year} style={{ left: `${(from + width / 2) * 100}%` }}>
                  <button type="button" aria-label={`${t("timeline.certificateCount", { count: items.length })}, ${year}`} {...picks(year)}>
                    <Award size={12} aria-hidden />
                    <span className="tabular-nums">{items.length}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="timeline-panel" aria-live="polite">
          {award ? (
            <div key={award.year} className="timeline-story">
              <p className="timeline-label" data-kind="study">
                {t("timeline.certificateCount", { count: award.items.length })} · {award.year}
              </p>
              <ul className="mt-1 space-y-1">
                {award.items.map((certificate) => (
                  <li key={certificate.title}>
                    <a href={certificate.url} target="_blank" rel="noreferrer" className="group block text-[11px] leading-tight">
                      <span className="line-clamp-1 font-bold text-main group-hover:text-brand">
                        {(lang === "en" && certificate.titleEn) || certificate.title}
                      </span>
                      <span className="text-faint">{certificate.issuer}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : shown ? (
            <div key={shown.id} className="timeline-story">
              <p className="timeline-label" data-kind={shown.kind}>
                {range(shown)} · {duration(shown)}
              </p>
              <p className="mt-1 text-[13px] font-extrabold leading-tight text-main">{shown.title}</p>
              <p className="text-[11px] font-medium leading-tight text-sub">{shown.place}</p>
              <p className="timeline-text">{shown.description?.replace(/^[•\s]+/, "").replace(/\s*\n[•\s]*/g, ". ")}</p>
            </div>
          ) : (
            <ul className="timeline-now">
              {entries
                .filter(({ end }) => end === null)
                .map((entry) => (
                  <li key={entry.id}>
                    <Logo entry={entry} className="h-9 w-9" />
                    <span className="min-w-0">
                      <span className="timeline-label" data-kind={entry.kind}>
                        <span aria-hidden className="timeline-pulse" />
                        {t(entry.kind === "work" ? "timeline.workingNow" : "timeline.studyingNow")}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] font-extrabold leading-[1.15] tracking-[-0.01em] text-main">{entry.title}</span>
                      <span className="block text-[11px] leading-tight text-sub">
                        {shortName(entry.place)} · {t("timeline.since", { date: monthYear(entry.start) })}
                      </span>
                    </span>
                  </li>
                ))}
            </ul>
          )}
          <Link href="/resume" className="timeline-resume group">
            {t("timeline.viewFullCV")}
            <ArrowUpRight size={12} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

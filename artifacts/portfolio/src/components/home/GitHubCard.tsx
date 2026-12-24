import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SiGithub } from "react-icons/si";
import { Flame } from "lucide-react";
import { Card } from "@/components/Card";
import CountUp from "@/components/CountUp";
import type { RecentCommit } from "@/lib/apiClient";
import { formatTimeAgo } from "@/lib/dateFormatter";
import { prefersStill } from "@/lib/motion";
import { formatCount } from "@/lib/numberFormat";

const WEEKS_SHOWN = 24;

interface GitHubStats {
  githubContributions?: number;
  githubRepos?: number;
  totalCommitsThisYear?: number;
  currentStreak?: number;
  longestStreak?: number;
  contributionDays?: Array<{ date: string; count: number }>;
}

export interface GitHubPanelProps {
  stats: GitHubStats | undefined;
  commits: RecentCommit[];
  isLoading?: boolean;
}

const COMMITS_SHOWN = 4;

// Opacity of the accent colour per activity level; level 0 is an empty cell.
const LEVEL_OPACITY = [0, 0.3, 0.52, 0.76, 1];
const levelOf = (count: number) => (count <= 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 10 ? 3 : 4);

/**
 * The API's days start on a Sunday, so slicing them in sevens gives calendar weeks: each
 * column is a week and each row a weekday, as on GitHub. The last weeks are kept.
 */
export function lastWeeks(days: Array<{ date: string; count: number }>, weeks = WEEKS_SHOWN) {
  const columns: Array<Array<{ date: string; count: number }>> = [];
  for (let i = 0; i < days.length; i += 7) columns.push(days.slice(i, i + 7));
  return columns.slice(-weeks);
}

/** The last public commits: the newest alone, or a short log where there is the height for it. */
function Commits({ commits }: { commits: RecentCommit[] }) {
  const { t, i18n } = useTranslation("home");
  if (commits.length === 0) return null;
  return (
    <ol aria-label={t("commits.title")} className="mt-auto flex shrink-0 flex-col gap-2 border-t border-base pt-2">
      {commits.slice(0, COMMITS_SHOWN).map((commit, i) => {
        const ago = formatTimeAgo(Date.parse(commit.date) || null, i18n.language);
        return (
          <li key={commit.sha} className={i > 0 ? "home-tall" : undefined}>
            <a
              href={commit.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${commit.message}. ${t("commits.open", { sha: commit.sha.slice(0, 7) })}`}
              className="group flex items-center gap-2 text-[11px] leading-tight outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
            >
              <span
                aria-hidden
                className="h-[7px] w-[7px] shrink-0 rounded-full border-2"
                style={{ borderColor: i === 0 ? "var(--accent)" : "var(--text-faint)" }}
              />
              <span className="min-w-0 flex-1 truncate font-medium text-main transition-colors group-hover:text-brand">{commit.message}</span>
              <span className="max-w-[45%] shrink-0 truncate text-[10px] text-faint">
                {[commit.repo.split("/")[1] ?? commit.repo, ago].filter(Boolean).join(" · ")}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** The days near the one under the pointer rise with it, less and less the farther they are. */
function swell(calendar: HTMLElement, at: number[] | null) {
  [...calendar.children].forEach((week, w) =>
    ([...week.children] as HTMLElement[]).forEach((cell, d) => {
      const far = at ? Math.hypot(w - at[0], d - at[1]) : Infinity;
      cell.style.scale = far < 3 ? (1 + 0.55 * Math.exp((-far * far) / 1.7)).toFixed(2) : "";
      cell.style.zIndex = far < 3 ? `${9 - Math.round(far * 3)}` : "";
    })
  );
}

/** From the day that was touched a ring goes out over the others. */
function ripple(calendar: HTMLElement, at: number[]) {
  if (prefersStill()) return;
  [...calendar.children].forEach((week, w) =>
    [...week.children].forEach((cell, d) =>
      cell.animate?.([{ scale: 1 }, { scale: 1.45, offset: 0.35 }, { scale: 0.8, offset: 0.7 }, { scale: 1 }], { duration: 460, delay: Math.hypot(w - at[0], d - at[1]) * 34, easing: "ease-out" })
    )
  );
}

/**
 * The work day by day: the contributions of the year, a calendar of the last weeks in the site's accent
 * color that fills in as a wave, and the last commits under it. The number tells of the day under the
 * pointer, and a ring goes out from a day that is touched.
 */
export function GitHubPanel({ stats, commits, isLoading = false }: GitHubPanelProps) {
  const { t, i18n } = useTranslation("home");
  const days = useMemo(() => stats?.contributionDays ?? [], [stats?.contributionDays]);
  const columns = useMemo(() => lastWeeks(days), [days]);
  const today = days[days.length - 1]?.date;
  const monthLabel = useMemo(() => new Intl.DateTimeFormat(i18n.language, { month: "short" }), [i18n.language]);
  const dateLabel = useMemo(() => new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short" }), [i18n.language]);

  const [reading, setReading] = useState<number[] | null>(null);

  if (!stats || (!days.length && !stats.githubRepos)) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2">
        <SiGithub size={22} className={isLoading ? "text-brand animate-pulse" : "text-faint"} />
        {!isLoading && <p className="text-[11px] text-faint">{t("github.empty")}</p>}
      </div>
    );
  }

  const noonOf = (date: string) => new Date(`${date}T12:00:00`);
  /** The day under the pointer, and where in the calendar it is. */
  const dayAt = (target: EventTarget) => {
    const cell = (target as HTMLElement).dataset;
    return cell.at ? cell.at.split(",").map(Number) : null;
  };
  const day = reading && columns[reading[0]]?.[reading[1]];
  return (
    <div className="flex h-full min-w-0 flex-col p-3.5">
      <div className="github-body flex min-h-0 gap-4">
        <div className="github-words flex w-[104px] shrink-0 flex-col">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
            <SiGithub size={12} aria-hidden />
            {t("github.title")}
          </span>
          <p className="mt-1.5 text-[27px] font-black leading-none tracking-tight text-main tabular-nums">
            {day && day.count}
            <CountUp to={stats.githubContributions ?? 0} duration={1.4} className={day ? "hidden" : undefined} />
          </p>
          <p className="mt-0.5 text-[10px] leading-tight text-faint">
            {day ? `${t("github.onDayShort", { count: day.count })} ${dateLabel.format(noonOf(day.date)).replace(".", "")}` : t("github.contribsLastYear")}
          </p>
          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-sub" title={t("github.best", { count: stats.longestStreak ?? 0 })}>
            <Flame size={12} aria-hidden className={stats.currentStreak ? "text-brand" : "text-faint"} />
            <span className="font-bold text-main tabular-nums">{stats.currentStreak ?? 0}</span>
            {t("github.streakDays", { count: stats.currentStreak ?? 0 })}
          </p>
          <div className="github-totals home-tall mt-3 space-y-0.5 text-[11px] text-faint">
            <p>
              <span className="font-semibold text-sub tabular-nums">{formatCount(stats.totalCommitsThisYear ?? 0, i18n.language)}</span> {t("github.commits")}
            </p>
            <p>
              <span className="font-semibold text-sub tabular-nums">{stats.githubRepos ?? 0}</span> {t("github.repos")}
            </p>
          </div>
        </div>

        <div className="github-calendar flex min-w-0 flex-1 flex-col">
          {/* Month names over the column where each month starts. */}
          <div className="flex h-[11px] gap-[2px] text-[9px] leading-none text-faint" aria-hidden>
            {columns.map((week, w) => {
              const month = week[0] ? noonOf(week[0].date).getMonth() : -1;
              const previous = columns[w - 1]?.[0] ? noonOf(columns[w - 1][0].date).getMonth() : -1;
              return (
                <span key={week[0]?.date ?? w} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">
                  {w > 0 && w < columns.length - 1 && month !== previous && week[0] ? monthLabel.format(noonOf(week[0].date)).replace(".", "") : ""}
                </span>
              );
            })}
          </div>
          <div
            className="mt-1 flex items-start gap-[2px]"
            role="img"
            aria-label={t("github.calendar", { weeks: columns.length })}
            onPointerOver={(e) => {
              const at = dayAt(e.target);
              setReading(at);
              if (at) swell(e.currentTarget, at);
            }}
            onPointerLeave={(e) => {
              setReading(null);
              swell(e.currentTarget, null);
            }}
            onClick={(e) => {
              const from = dayAt(e.target);
              if (from) ripple(e.currentTarget, from);
            }}
          >
            {columns.map((week, w) => (
              <div key={week[0]?.date ?? w} className="flex min-w-0 flex-1 flex-col gap-[2px]">
                {week.map((day, d) => {
                  const level = levelOf(day.count);
                  return (
                    <span
                      key={day.date}
                      data-at={`${w},${d}`}
                      className={`gh-cell aspect-square rounded-[3px] ${day.date === today ? "gh-cell-today" : ""}`}
                      style={{
                        animationDelay: `${Math.hypot(w, d - 3) * 22}ms`,
                        backgroundColor: level ? `rgba(var(--accent-glow), ${LEVEL_OPACITY[level]})` : "var(--bg-field)",
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Commits commits={commits} />
    </div>
  );
}

export function GitHubCard(props: GitHubPanelProps) {
  return (
    <Card className="h-full rounded-2xl bg-panel border border-base" glowColor="var(--accent-glow)">
      <GitHubPanel {...props} />
    </Card>
  );
}

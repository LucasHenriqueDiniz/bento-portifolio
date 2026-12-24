import { DEVLOG, type DevlogEntry } from "@/constants/devlog";
import { Film } from "./Film";

const MONTHS = DEVLOG.reduce<{ month: string; entries: DevlogEntry[] }[]>((months, entry) => {
  const month = entry.from.slice(0, 7);
  if (months.at(-1)?.month === month) months.at(-1)!.entries.push(entry);
  else months.push({ month, entries: [entry] });
  return months;
}, []);

const dayOf = (date: string) => Number(date.slice(8));

/** The diary of the game: a sheet for each month, with a photo taped to it for each week that changed something. */
export function Devlog({ lang }: { lang: "pt" | "en" }) {
  // By its parts, so that the day is the same whatever the time zone of who reads.
  const nameOf = (date: string, month: "long" | "short") =>
    new Intl.DateTimeFormat(lang, { month, timeZone: "UTC" }).format(new Date(date)).replace(".", "");

  return MONTHS.map(({ month, entries }) => (
    <section key={month} className="devlog-month" aria-labelledby={`devlog-${month}`}>
      <h3 id={`devlog-${month}`}>
        <span className="beach-title">{nameOf(month, "long")}</span> {month.slice(0, 4)}
      </h3>
      <ol className="devlog-entries">
        {entries.map(({ from, to, title, text, picture, alt }) => (
          <li key={from}>
            <article className="entry" data-note={!picture || undefined}>
              {picture && (
                <div className="entry-photo">
                  <Film take={picture} alt={alt?.[lang]} />
                </div>
              )}
              <div className="entry-words">
                <time dateTime={from}>
                  <b>{dayOf(from)}{lang === "pt" ? " a " : "–"}{dayOf(to)}</b> {nameOf(from, "short")}
                </time>
                <h4>{title[lang]}</h4>
                <p>{text[lang]}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  ));
}

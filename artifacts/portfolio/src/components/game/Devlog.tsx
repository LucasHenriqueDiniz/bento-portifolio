import { DEVLOG } from "@/constants/devlog";
import { Film } from "./Film";

/** The diary of the game: photos and notes taped on a sheet, in the order things happened. */
export function Devlog({ lang }: { lang: "pt" | "en" }) {
  // In UTC, so that the month is the same whatever the time zone of who reads.
  const month = new Intl.DateTimeFormat(lang, { month: "long", timeZone: "UTC" });

  return (
    <ol className="devlog-entries">
      {DEVLOG.map((entry) => (
        <li key={entry.title.en}>
          <article className="entry" data-note={!entry.picture || undefined}>
            {entry.picture && (
              <div className="entry-photo">
                <Film take={entry.picture} alt={entry.alt?.[lang]} />
              </div>
            )}
            <div className="entry-words">
              <time dateTime={entry.month}>
                <b>{month.format(new Date(entry.month))}</b> {entry.month.slice(0, 4)}
              </time>
              <h3>{entry.title[lang]}</h3>
              <p>{entry.text[lang]}</p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}

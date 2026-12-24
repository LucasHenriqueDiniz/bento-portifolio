import { DEVLOG } from "@/constants/devlog";
import { Film } from "./Film";

/** The diary of the game: a photo taped to the page for each thing that changed, the newest one bigger. */
export function Devlog({ lang }: { lang: "pt" | "en" }) {
  // By its parts, so that the day is the same whatever the time zone of who reads.
  const monthOf = new Intl.DateTimeFormat(lang, { month: "short", timeZone: "UTC" });

  return (
    <ol className="devlog-entries">
      {DEVLOG.map(({ date, title, text, picture, alt }) => (
        <li key={title.pt}>
          <article className="entry">
            <div className="entry-photo">
              <Film take={picture} alt={alt[lang]} />
            </div>
            <div className="entry-words">
              <time dateTime={date}>
                <b>{Number(date.slice(8))}</b> {monthOf.format(new Date(date)).replace(".", "")} {date.slice(0, 4)}
              </time>
              <h3>{title[lang]}</h3>
              <p>{text[lang]}</p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}

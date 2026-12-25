import { useTranslation } from "react-i18next";
import { voxelGame } from "@/constants/voxelGame";

const { sprint, forecast } = voxelGame;

/** What the week is for, with what is already done, and what comes after it. */
export function Sprint({ lang }: { lang: "pt" | "en" }) {
  const { t } = useTranslation("game");
  const done = sprint.items.filter((item) => item.done).length;
  const isOver = new Date().toISOString().slice(0, 10) > sprint.to;
  const days = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone: "UTC" }).formatRange(new Date(sprint.from), new Date(sprint.to));

  return (
    <div className="sprint">
      <section aria-labelledby="sprint">
        <h2 id="sprint" className="beach-title">{t(isOver ? "sprint.last" : "sprint.now")}</h2>
        <p className="sprint-days">{days}</p>
        <p className="sprint-count">
          <span className="sprint-voxels" aria-hidden>
            {sprint.items.map((item, i) => <i key={item.pt} data-done={i < done || undefined} />)}
          </span>
          {t("sprint.count", { done, all: sprint.items.length })}
        </p>
        <ul>
          {sprint.items.map((item) => (
            <li key={item.pt} data-done={item.done || undefined}>
              {item[lang]}
              <span className="sr-only"> ({t(item.done ? "sprint.done" : "sprint.doing")})</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="forecast">
        <h2 id="forecast" className="beach-title">{t("forecast.title")}</h2>
        <ol>
          {forecast.map(({ when, items }) => (
            <li key={when.pt}>
              <h3>{when[lang]}</h3>
              <ul>{items.map((item) => <li key={item.pt}>{item[lang]}</li>)}</ul>
            </li>
          ))}
        </ol>
        <p>{t("forecast.text")}</p>
      </section>
    </div>
  );
}

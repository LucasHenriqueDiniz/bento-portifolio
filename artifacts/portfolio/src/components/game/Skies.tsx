import { useState } from "react";
import { useTranslation } from "react-i18next";
import { voxelGame } from "@/constants/voxelGame";
import { Reel } from "./Reel";

const { skies } = voxelGame;

/** The street of the game under each sky, from the same place. It goes on to the next by itself until someone picks one. */
export function Skies({ lang }: { lang: "pt" | "en" }) {
  const { t } = useTranslation("game");
  const [sky, setSky] = useState(0);
  const [picked, setPicked] = useState<number>();

  return (
    <article className="shot shot-skies">
      <Reel takes={skies} picked={picked} onTurn={setSky} />
      <div className="shot-words">
        <h3>{t("today.skies.title")}</h3>
        <p>{t("today.skies.text")}</p>
        <div role="group" aria-label={t("today.skies.title")} className="shot-picks">
          {skies.map(({ still, name }, i) => (
            <button key={still} type="button" aria-pressed={i === sky} onClick={() => setPicked(i)}>
              {name[lang]}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

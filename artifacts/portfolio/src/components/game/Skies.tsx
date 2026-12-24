import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { GAME_PICTURES, voxelGame } from "@/constants/voxelGame";

const { skies } = voxelGame;

/** The street of the game under each sky. It goes on to the next by itself until someone picks one. */
export function Skies({ lang }: { lang: "pt" | "en" }) {
  const { t } = useTranslation("game");
  const still = useReducedMotion() ?? false;
  const [sky, setSky] = useState(0);
  const [isPicked, setIsPicked] = useState(false);

  useEffect(() => {
    if (still || isPicked) return;
    const next = window.setInterval(() => !document.hidden && setSky((now) => (now + 1) % skies.length), 4200);
    return () => window.clearInterval(next);
  }, [still, isPicked]);

  return (
    <article className="shot shot-skies">
      {skies.map(({ id, picture }, i) => (
        <img key={id} src={`${GAME_PICTURES}/${picture}.webp`} alt="" loading="lazy" decoding="async" data-on={i === sky || undefined} />
      ))}
      <div className="shot-words">
        <h3>{t("today.skies.title")}</h3>
        <p>{t("today.skies.text")}</p>
        <div role="group" aria-label={t("today.skies.title")} className="shot-picks">
          {skies.map(({ id, name }, i) => (
            <button
              key={id}
              type="button"
              aria-pressed={i === sky}
              onClick={() => {
                setSky(i);
                setIsPicked(true);
              }}
            >
              {name[lang]}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

import { ArrowUpRight } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { Film } from "@/components/game/Film";
import { GAMES_RUN, GAMES_SITE } from "@/constants/gamesSite";

const mouse = () => window.matchMedia("(hover: hover)");
const watchMouse = (tell: () => void) => {
  const query = mouse();
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

/** The way to the site of the games. Its crab runs through them while the mouse is over the card or, where there is no mouse, once, when the card comes into sight. */
export function GameCard() {
  const { t, i18n } = useTranslation("home");
  const hasMouse = useSyncExternalStore(watchMouse, () => mouse().matches, () => true);
  const [isOver, setIsOver] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  return (
    <Card className="h-full" glowColor="255, 160, 80">
      <a
        href={GAMES_SITE[i18n.language?.startsWith("en") ? "en" : "pt"]}
        target="_blank"
        rel="noreferrer"
        className="game-card group"
        onPointerEnter={(event) => event.pointerType === "mouse" && setIsOver(true)}
        onPointerLeave={() => setIsOver(false)}
      >
        <Film take={GAMES_RUN} isOn={hasMouse ? isOver : !hasRun} onEnd={hasMouse ? undefined : () => setHasRun(true)} />
        <div className="game-card-words">
          <h2 className="beach-title">{t("game.title")}</h2>
          <span className="game-card-line">{t("game.line")}</span>
          <span className="game-card-open">
            {t("game.open")}
            <ArrowUpRight size={14} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </a>
    </Card>
  );
}

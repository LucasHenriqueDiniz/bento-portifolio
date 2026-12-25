import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Card } from "@/components/Card";
import { Film } from "@/components/game/Film";
import { voxelGame } from "@/constants/voxelGame";

/** The game being made: a picture of it, which moves while the mouse is over the card. */
export function GameCard() {
  const { t } = useTranslation("home");
  const [isOn, setIsOn] = useState(false);

  return (
    <Card className="h-full" glowColor="255, 160, 80">
      <Link
        href={voxelGame.path}
        className="game-card group"
        onPointerEnter={(event) => event.pointerType === "mouse" && setIsOn(true)}
        onPointerLeave={() => setIsOn(false)}
      >
        <Film take={voxelGame.card} isOn={isOn} />
        <div className="game-card-words">
          <span className="game-card-status">{t("currentlyWorking.label")}</span>
          <h2 className="beach-title">{t("game.title")}</h2>
          <span className="game-card-line">{t("game.line")}</span>
          <span className="game-card-open">
            {t("game.open")}
            <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </Card>
  );
}

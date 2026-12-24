import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Card } from "@/components/Card";
import { ZombieStage } from "@/components/zombie/ZombieStage";
import type { StageName } from "@/components/zombie/stages";
import { voxelGame } from "@/constants/voxelGame";

/** The game being made, as a piece of it to hit. */
export function ZombieCard({ stage }: { stage: StageName }) {
  const { t } = useTranslation("home");
  return (
    <Card className="h-full" glowColor="255, 120, 70">
      <div className="undead" data-stage={stage}>
        <ZombieStage stage={stage} label={t("zombie.hit")} />
        <div className="undead-words">
          <p className="undead-status">{t("currentlyWorking.label")}</p>
          <h2 className="beach-title">{t("zombie.title")}</h2>
          <p className="undead-line">{t(`zombie.${stage}`)}</p>
          <Link href={voxelGame.path} className="group">
            {t("zombie.open")}
            <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

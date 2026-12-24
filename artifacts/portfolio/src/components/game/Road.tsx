import { useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { voxelGame } from "@/constants/voxelGame";
import { ToCheck } from "./ToCheck";

/** How far the game is, as a street with a sign for each step. The zombies come walking up to the one it is at. */
export function Road({ lang }: { lang: "pt" | "en" }) {
  const { t } = useTranslation("game");
  const road = useRef<HTMLDivElement>(null);
  const isIn = useInView(road, { once: true, margin: "-80px" });

  return (
    <div ref={road} className="road" data-in={isIn || undefined}>
      <ol>
        {voxelGame.steps.map((step, i) => (
          <li key={step.pt} aria-current={i === 0 ? "step" : undefined}>
            <span className="road-sign">{step[lang]}</span>
            <span className="road-note">
              {i === 0 ? t("status.here") : t("status.noDate")}
              {i === 1 && <ToCheck>{t("check")}</ToCheck>}
            </span>
          </li>
        ))}
      </ol>
      <div className="road-walkers" aria-hidden>
        {[2, 0, 1].map((who) => <i key={who} data-who={who} />)}
      </div>
    </div>
  );
}

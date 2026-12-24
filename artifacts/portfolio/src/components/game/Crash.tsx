import { useInView } from "framer-motion";
import { useRef, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { GAME_PICTURES, voxelGame } from "@/constants/voxelGame";

const { before, after } = voxelGame.crash;

/** The same car whole and after a crash, one over the other, with a line to drag from one to the other. */
export function Crash() {
  const { t } = useTranslation("game");
  const box = useRef<HTMLDivElement>(null);
  const isSeen = useInView(box, { once: true, amount: 0.5 });
  const [cut, setCut] = useState<number>();

  return (
    // Until someone drags it, the line goes once from side to side by itself (game.css).
    <div ref={box} className="crash" data-shows={(isSeen && cut === undefined) || undefined} style={{ "--cut": (cut ?? 50) / 100 } as CSSProperties}>
      <img src={`${GAME_PICTURES}/${after}.webp`} alt={t("today.vehicles.alt")} loading="lazy" decoding="async" />
      <img src={`${GAME_PICTURES}/${before}.webp`} alt="" loading="lazy" decoding="async" className="crash-before" />
      <span className="crash-tag" aria-hidden>{t("today.vehicles.before")}</span>
      <span className="crash-tag" aria-hidden>{t("today.vehicles.after")}</span>
      <i className="crash-line" aria-hidden />
      <input type="range" min={0} max={100} value={cut ?? 50} onChange={(event) => setCut(Number(event.target.value))} aria-label={t("today.vehicles.drag")} />
    </div>
  );
}

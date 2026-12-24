import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Take } from "@/constants/voxelGame";
import { Film } from "./Film";

const EACH = 7000;

/** Streets of the game behind the name, one after the other. The others only come after the first has had its time. */
export function Streets({ takes }: { takes: Take[] }) {
  const { t } = useTranslation("game");
  const still = useReducedMotion() ?? false;
  const [turn, setTurn] = useState(0);
  const [isStopped, setIsStopped] = useState(false);
  const moves = !still && (takes.length > 1 || Boolean(takes[0]?.film));

  useEffect(() => {
    if (!moves || isStopped || takes.length < 2) return;
    const next = window.setInterval(() => !document.hidden && setTurn((now) => now + 1), EACH);
    return () => window.clearInterval(next);
  }, [moves, isStopped, takes]);

  return (
    <div className="streets" data-stopped={isStopped || undefined}>
      {takes.map((take, i) => (i === 0 || turn > 0) && (
        <div key={take.still} className="street" data-on={i === turn % takes.length || undefined}>
          <Film take={take} isFirst={i === 0} isOn={i === turn % takes.length && !isStopped} />
        </div>
      ))}
      {moves && (
        <button type="button" className="film-stop" onClick={() => setIsStopped(!isStopped)} aria-label={t(isStopped ? "film.play" : "film.stop")}>
          {isStopped ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
      )}
    </div>
  );
}

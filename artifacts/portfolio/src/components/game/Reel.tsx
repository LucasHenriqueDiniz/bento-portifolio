import { useInView, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Take } from "@/constants/voxelGame";
import { Film } from "./Film";

/** How long a picture stays, and how long a film has to start before the turn passes without it. */
const EACH = 7000;

/** Takes of the game in the same place, one after the other: a film passes the turn when it ends, a picture after its time. */
export function Reel({ takes, isFirst = false }: { takes: Take[]; isFirst?: boolean }) {
  const { t } = useTranslation("game");
  const box = useRef<HTMLDivElement>(null);
  const isSeen = useInView(box, { amount: 0.2 });
  const still = useReducedMotion() ?? false;
  const [turn, setTurn] = useState(0);
  /** The last turn whose film started. */
  const [playing, setPlaying] = useState<number>();
  const [isStopped, setIsStopped] = useState(false);
  const isAlone = takes.length < 2;
  const moves = !still && (!isAlone || Boolean(takes[0]?.film));
  const isPlaying = playing === turn;

  useEffect(() => {
    if (!moves || isAlone || !isSeen || isStopped || isPlaying) return;
    const next = window.setInterval(() => !document.hidden && setTurn((now) => now + 1), EACH);
    return () => window.clearInterval(next);
  }, [moves, isAlone, isSeen, isStopped, isPlaying, turn]);

  return (
    <div ref={box} className="reel" data-stopped={isStopped || undefined}>
      {/* The others only come after the first has started. */}
      {takes.map((take, i) => (i === 0 || turn > 0 || isPlaying) && (
        <div key={take.still} className="reel-take" data-on={i === turn % takes.length || undefined} data-still={!take.film || undefined}>
          <Film
            take={take}
            isFirst={isFirst && i === 0}
            isOn={i === turn % takes.length && !isStopped}
            isNext={i === (turn + 1) % takes.length && isPlaying}
            onPlay={() => setPlaying(turn)}
            onEnd={isAlone ? undefined : () => setTurn(turn + 1)}
          />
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

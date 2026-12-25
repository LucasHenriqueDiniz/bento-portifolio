import { useInView, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Take } from "@/constants/voxelGame";
import { Film } from "./Film";

/** How long a picture stays, and how long a film has to start before the turn passes without it. */
const EACH = 7000;

interface ReelProps {
  takes: Take[];
  /** It is what the page opens with. */
  isFirst?: boolean;
  /** The one to stay on, over and over, instead of passing the turn. */
  picked?: number;
  /** Told of the one that is on. */
  onTurn?: (at: number) => void;
}

/** Takes of the game in the same place, one after the other: a film passes the turn when it ends, a picture after its time. */
export function Reel({ takes, isFirst = false, picked, onTurn }: ReelProps) {
  const { t } = useTranslation("game");
  const box = useRef<HTMLDivElement>(null);
  const isSeen = useInView(box, { amount: 0.2 });
  const still = useReducedMotion() ?? false;
  const [turn, setTurn] = useState(0);
  /** The last turn whose film started. */
  const [playing, setPlaying] = useState<number>();
  const [isStopped, setIsStopped] = useState(false);
  const at = picked ?? turn % takes.length;
  const stays = takes.length < 2 || picked !== undefined;
  const moves = !still && (!stays || Boolean(takes[at]?.film));
  const isPlaying = playing === turn;
  const isBegun = turn > 0 || isPlaying || picked !== undefined;

  useEffect(() => onTurn?.(at), [at, onTurn]);

  useEffect(() => {
    if (!moves || stays || !isSeen || isStopped || isPlaying) return;
    const next = window.setInterval(() => !document.hidden && setTurn((now) => now + 1), EACH);
    return () => window.clearInterval(next);
  }, [moves, stays, isSeen, isStopped, isPlaying, turn]);

  return (
    <div ref={box} className="reel" data-stopped={isStopped || undefined}>
      {/* The others only come after the first has started. */}
      {takes.map((take, i) => (i === 0 || isBegun) && (
        <div key={take.still} className="reel-take" data-on={i === at || undefined} data-still={!take.film || undefined}>
          <Film
            take={take}
            isFirst={isFirst && i === 0}
            isOn={i === at && !isStopped}
            isNext={i === (turn + 1) % takes.length && isPlaying && !stays}
            onPlay={() => setPlaying(turn)}
            onEnd={stays ? undefined : () => setTurn(turn + 1)}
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

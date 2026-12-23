import type { RefObject } from "react";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { Crab, type CrabMood } from "@/components/crab/Crab";

interface SandProps {
  /** Every place of the walk, in order, by the name it has in the sand. */
  places: { id: string; name: string }[];
  current: number;
  mood: CrabMood;
  names: RefObject<HTMLOListElement | null>;
  crab: RefObject<HTMLDivElement | null>;
  onGo: (i: number) => void;
  onTurn: (direction: 1 | -1) => void;
}

/** The sand along the bottom: the names of the places, the crab that walks over them and the arrows. */
export function Sand({ places, current, mood, names, crab, onGo, onTurn }: SandProps) {
  const { t } = useTranslation("projects");
  return (
    <nav className="beach-sand" aria-label={t("beach.nav")}>
      <div className="beach-dune" aria-hidden="true" />
      <div className="beach-trail" aria-hidden="true" />
      <ol ref={names} className="beach-names">
        {places.map(({ id, name }, i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              draggable={false}
              aria-current={i === current ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                onGo(i);
              }}
            >
              {name}
            </a>
          </li>
        ))}
      </ol>
      <div className="beach-turn">
        <button type="button" aria-label={t("beach.previous")} disabled={current === 0} onClick={() => onTurn(-1)}>
          <FiArrowLeft size={20} aria-hidden />
        </button>
        <button type="button" aria-label={t("beach.next")} disabled={current === places.length - 1} onClick={() => onTurn(1)}>
          <FiArrowRight size={20} aria-hidden />
        </button>
      </div>
      <div ref={crab} className="beach-crab">
        <Crab alive mood={mood} />
      </div>
    </nav>
  );
}

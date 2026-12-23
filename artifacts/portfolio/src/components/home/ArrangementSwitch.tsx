import { useEffect, useState } from "react";
import { ARRANGEMENTS, cardsOf, type ArrangementName } from "./arrangements";

const REMEMBERED = "home-arrangement";
const FIRST: ArrangementName = "a";

// The addresses of a preview and of the computer it is made on, never the site's.
const isPreview = () => /(\.pages\.dev|^localhost|^127\.0\.0\.1|^192\.168\.[\d.]+)$/.test(window.location.hostname);

const isArrangement = (name: string | null): name is ArrangementName => name !== null && Object.hasOwn(ARRANGEMENTS, name);

/** The arrangement of the home. On a preview, where Lucas is choosing one, it is the one last picked there. */
export function useArrangement() {
  const [name, setName] = useState<ArrangementName>(FIRST);
  const [canPick, setCanPick] = useState(false);

  // After mounting: the server's HTML has the first arrangement and knows nothing of this visit.
  useEffect(() => {
    if (!isPreview()) return;
    setCanPick(true);
    const asked = new URLSearchParams(window.location.search).get("home") ?? localStorage.getItem(REMEMBERED);
    if (isArrangement(asked)) setName(asked);
  }, []);

  const pick = (next: ArrangementName) => {
    localStorage.setItem(REMEMBERED, next);
    setName(next);
  };
  return { name, pick: canPick ? pick : null };
}

interface ArrangementSwitchProps {
  name: ArrangementName;
  onPick: (name: ArrangementName) => void;
}

/** The two arrangements side by side to choose from. Only on previews, until one is chosen. */
export function ArrangementSwitch({ name, onPick }: ArrangementSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Arrumação da home (só na prévia)"
      className="fixed bottom-3 left-1/2 z-[1000] flex -translate-x-1/2 gap-0.5 whitespace-nowrap rounded-full bg-[#111] p-0.5 text-[12px] font-semibold text-white shadow-[0_4px_20px_rgba(0,0,0,0.35)] min-[1200px]:bottom-auto min-[1200px]:left-[calc(50%+202px)] min-[1200px]:top-2 min-[1200px]:translate-x-0"
    >
      {(Object.keys(ARRANGEMENTS) as ArrangementName[]).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === name}
          onClick={() => onPick(option)}
          className="h-11 rounded-full px-3 min-[1200px]:h-9 aria-pressed:bg-white aria-pressed:text-black"
        >
          {option.toUpperCase()} · {cardsOf(option).length} cartões
        </button>
      ))}
    </div>
  );
}

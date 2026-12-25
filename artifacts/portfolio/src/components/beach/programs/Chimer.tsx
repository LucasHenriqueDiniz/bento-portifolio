import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/constants";
import { EVENTS, EVENT_NAMES, WINDOWS, programPicture, soundUrl, type Lang, type SoundEvent } from "@/constants/programs";
import { useIsOnScreenAlready } from "@/components/FirstPage";
import { Board } from "../Board";
import { swellPath } from "./swell";
import { useSounds } from "./useSounds";

/** A shell for each event of Windows, in two colors, as everything on the beach: `--one` and `--two`. */
const SHELLS: Record<SoundEvent, { colors: [string, string]; art: ReactNode }> = {
  // A scallop
  start: {
    colors: ["#ffb52e", "#b8620f"],
    art: (
      <>
        <path d="M60 96L8 52C2 24 26 4 60 4s58 20 52 48z" fill="var(--one)" />
        <path d="M60 92L25 27M60 92L46 14M60 92L74 14M60 92L95 27" fill="none" stroke="var(--two)" strokeWidth="5" strokeLinecap="round" />
        <path d="M43 83h34l6 13H37z" fill="var(--two)" />
      </>
    ),
  },
  // An auger
  bin: {
    colors: ["#3fbf8f", "#0f6e4d"],
    art: (
      <g transform="rotate(-20 60 54)">
        <path d="M3 64C30 40 62 28 92 24c16 0 26 14 26 31S108 88 92 88C62 86 30 76 3 64Z" fill="var(--one)" />
        <path d="M27 50q8 11 3 23M48 38q13 18 5 43M70 30q18 26 7 56" fill="none" stroke="var(--two)" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="98" cy="58" rx="12" ry="21" fill="var(--two)" />
      </g>
    ),
  },
  // A moon snail
  notice: {
    colors: ["#7fa2ff", "#2743a6"],
    art: (
      <>
        <path d="M58 6C30 6 10 25 10 50s21 44 50 44h50c5-15 2-28-9-37V48C101 24 83 6 58 6Z" fill="var(--one)" />
        <path d="M100 54c0 17-15 28-33 28-17 0-31-10-31-26 0-13 10-22 23-22 11 0 19 6 19 16 0 8-6 13-14 13" fill="none" stroke="var(--two)" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  // A turban
  warning: {
    colors: ["#ff9a4d", "#a03c0e"],
    art: (
      <>
        <path d="M58 2C67 12 74 20 79 29 95 34 109 49 107 68 104 88 84 97 60 97 32 97 11 85 12 63 13 47 25 36 39 31 43 20 49 10 58 2Z" fill="var(--one)" />
        <path d="M46 17Q58 25 70 16M39 31Q60 43 79 29M14 57Q52 78 104 50" fill="none" stroke="var(--two)" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="78" cy="75" rx="20" ry="13" transform="rotate(-24 78 75)" fill="var(--two)" />
      </>
    ),
  },
  // A murex, all spikes
  error: {
    colors: ["#f0526a", "#94122c"],
    art: (
      <>
        <path d="M6 66L27 49 14 24 42 32 54 6 69 29 97 11 91 39 116 46 96 64Q92 95 60 95 22 95 6 66Z" fill="var(--one)" stroke="var(--one)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M47 66C54 47 82 41 88 50S78 82 61 82 44 74 47 66Z" fill="var(--two)" />
        <path d="M42 32L50 52M69 29L67 46M27 49L42 60" fill="none" stroke="var(--two)" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
};

const FIRST = "xp";
/** How wide the program shows, for the browser to choose between the two sizes of its picture. */
const SIZES = "(min-width: 900px) 52vw, 92vw";
const pictureOf = (id: string, lang: Lang) => programPicture("chimer", lang, `${id}.webp`, 1440);
/** A shorter sound still takes this long to cross the sea. */
const SLOWEST_MS = 900;

interface Wave {
  /** The touch that made it, or 0 for the one that is there when the visitor arrives. */
  touch: number;
  shape: string;
  ms: number;
}

/**
 * The sea with the shape of a sound. Each one comes from behind the board as it plays, and what it leaves on the horizon
 * is lower, until the next one.
 */
function Swell({ waves, isPlaying }: { waves: Wave[]; isPlaying: boolean }) {
  // The sea belongs to the scene of the page (Scene.tsx).
  const [sea, setSea] = useState<Element | null>(null);
  useEffect(() => setSea(document.querySelector(".beach-sea")), []);
  if (!sea) return null;
  return createPortal(
    waves.map(({ touch, shape, ms }, i) => {
      const isLast = i === waves.length - 1;
      return (
        <svg key={touch} className="swell" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" data-is={!isLast ? "gone" : isPlaying ? "playing" : undefined} style={ms ? { animation: `swell-come ${Math.max(ms, SLOWEST_MS)}ms linear` } : undefined}>
          <path d={swellPath(shape)} />
        </svg>
      );
    }),
    sea
  );
}

/** The program with the pack of each Windows, and in front of it a shell for each sound: touched, it plays. */
export function ChimerShow({ project, lang }: { project: Project; lang: Lang }) {
  const isEn = lang === "en";
  const onScreen = useIsOnScreenAlready();
  const [id, setId] = useState(FIRST);
  const [last, setLast] = useState<SoundEvent | null>(null);
  const { playing, hasFailed, bring, play, stop } = useSounds();
  const system = WINDOWS.find((each) => each.id === id)!;
  const urlOf = (event: SoundEvent, { pack, sounds } = system) => soundUrl(pack, sounds[event]);
  const on = playing && EVENTS.find((event) => urlOf(event) === playing.url);

  const [waves, setWaves] = useState<Wave[]>([{ touch: 0, shape: system.sounds.start[2], ms: 0 }]);
  const touched = playing?.time;
  useEffect(() => {
    if (!on || !touched) return;
    const [, ms, shape] = system.sounds[on];
    setWaves((before) => [...before.slice(-1), { touch: touched, shape, ms }]);
    // Each touch is one wave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touched]);

  /** With the mouse or the keys near them, the sounds and the pictures arrive before the touch. A finger only asks for what it touches. */
  const prepare = () => {
    EVENTS.forEach((event) => bring(urlOf(event)));
    WINDOWS.forEach((each) => Object.assign(new Image(), { sizes: SIZES, srcset: pictureOf(each.id, lang).srcSet }));
  };

  const touch = (event: SoundEvent) => {
    if (on === event) return stop();
    setLast(event);
    play(urlOf(event));
  };

  /** Another Windows plays the same sound, for the two to be compared. */
  const choose = (next: (typeof WINDOWS)[number]) => {
    setId(next.id);
    if (last) play(urlOf(last, next));
  };

  return (
    <>
      <Board
        project={project}
        screenProps={{ className: "chimer-screen" }}
        isScreenLight
        screen={
          <>
            <AnimatePresence initial={false}>
              <motion.img
                key={id}
                {...pictureOf(id, lang)}
                sizes={SIZES}
                width={1440}
                height={900}
                alt={isEn ? `Chimer with the ${system.name} pack picked` : `Chimer com o pacote do ${system.name} escolhido`}
                draggable={false}
                initial={onScreen ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.25 } }}
                transition={{ duration: 0.25 }}
              />
            </AnimatePresence>
            <p className="chimer-failed" role="status">{hasFailed && (isEn ? "The sound did not arrive. Try again." : "O som não chegou. Tente de novo.")}</p>
          </>
        }
        plank={
          <div
            className="shelf"
            onPointerEnter={({ pointerType }) => pointerType === "mouse" && prepare()}
            onFocus={({ target }) => target.matches(":focus-visible") && prepare()}
          >
            <div className="shells" role="group" aria-label={isEn ? `Sounds of ${system.name}` : `Sons do ${system.name}`}>
              {EVENTS.map((event) => {
                const { colors, art } = SHELLS[event];
                const isOn = on === event;
                return (
                  <button
                    key={event}
                    type="button"
                    className="shell"
                    data-on={isOn || undefined}
                    aria-pressed={isOn}
                    onClick={() => touch(event)}
                    style={{ ["--one" as string]: colors[0], ["--two" as string]: colors[1] }}
                  >
                    <span className="shell-body">
                      {isOn && <i key={touched} aria-hidden="true" />}
                      <svg viewBox="0 0 120 100" aria-hidden="true">{art}</svg>
                    </span>
                    {EVENT_NAMES[event][lang]}
                  </button>
                );
              })}
            </div>
            <fieldset className="pills pills-even">
              <legend className="sr-only">{isEn ? "Which Windows" : "Qual Windows"}</legend>
              {WINDOWS.map((each) => (
                <label key={each.id}>
                  <input type="radio" name="chimer-windows" checked={each.id === id} aria-label={each.name} onChange={() => choose(each)} />
                  <span>{each.label}</span>
                </label>
              ))}
            </fieldset>
          </div>
        }
      />
      <Swell waves={waves} isPlaying={Boolean(on)} />
    </>
  );
}

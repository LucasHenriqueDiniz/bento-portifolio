import { useRef, useState } from "react";
import { programPicture, type Lang, type ProgramPhoto } from "@/constants/programs";
import { prefersStill } from "@/lib/motion";
import { useOwnSwipe } from "../useSwipe";

/** How each photo lies: turned, and out of the middle, in shares of the pile. */
const LYING = [
  [-1.4, 0, 0],
  [2.6, 1.6, -1.2],
  [-3.4, -1.8, 1.4],
  [4.2, 1, 2],
  [-2.2, 1.8, -2],
];
const MOVE_MS = 560;
const SWIPE_PX = 40;

interface PhotoPileProps {
  id: string;
  photos: ProgramPhoto[];
  lang: Lang;
  title: string;
}

/**
 * Pictures of a program in a pile on the sand, with what each one shows written beside them. The one that is picked
 * comes out by the side and lands on top.
 */
export function PhotoPile({ id, photos, lang, title }: PhotoPileProps) {
  const isEn = lang === "en";
  /** From the top of the pile down. */
  const [order, setOrder] = useState(() => photos.map((_, i) => i));
  const prints = useRef<(HTMLElement | null)[]>([]);
  const [top] = order;

  /** Takes a photo out by the side and puts it back above or below the others. */
  const move = (photo: number, to: "top" | "bottom") => {
    const from = order.indexOf(photo);
    if (from === (to === "top" ? 0 : photos.length - 1)) return;
    const rest = order.filter((each) => each !== photo);
    setOrder(to === "top" ? [photo, ...rest] : [...rest, photo]);
    const print = prints.current[photo];
    if (!print?.animate || prefersStill()) return;
    const [before, after] = [photos.length - from, to === "top" ? photos.length : 1];
    print.animate(
      [
        { translate: "0 0", zIndex: before },
        { translate: "58% -7%", zIndex: before, offset: 0.48, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { translate: "58% -7%", zIndex: after, offset: 0.481, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { translate: "0 0", zIndex: after },
      ],
      { duration: MOVE_MS, easing: "cubic-bezier(0.3, 0, 0.3, 1)" }
    );
  };
  const turn = (way: 1 | -1) => (way > 0 ? move(top, "bottom") : move(order[order.length - 1], "top"));
  const swipe = useOwnSwipe(turn, SWIPE_PX);

  return (
    <section className="pile" aria-labelledby={`pile-${id}`}>
      <div className="pile-prints" {...swipe}>
        {photos.map(({ file, width, height, title: name }, i) => {
          const [turned, x, y] = LYING[i % LYING.length];
          return (
            <figure
              key={file}
              ref={(element) => {
                prints.current[i] = element;
              }}
              className="pile-print"
              style={{ zIndex: photos.length - order.indexOf(i), rotate: `${turned}deg`, ["--x" as string]: `${x}%`, ["--y" as string]: `${y}%` }}
            >
              <img
                {...programPicture(id, lang, file, width)}
                sizes="(min-width: 900px) 48vw, 88vw"
                width={width}
                height={height}
                alt={i === top ? name[lang] : ""}
                loading="lazy"
                fetchPriority="low"
                draggable={false}
              />
            </figure>
          );
        })}
        <button type="button" className="pile-next" onClick={() => turn(1)} aria-label={isEn ? "Next picture" : "Próxima foto"} />
      </div>
      <div className="pile-text">
        <h2 id={`pile-${id}`} className="beach-title">{title}</h2>
        <ul>
          {photos.map(({ file, title: name, text }, i) => (
            <li key={file}>
              <button type="button" onClick={() => move(i, "top")} aria-pressed={i === top}>
                <b>{name[lang]}</b>
                <span>{text[lang]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

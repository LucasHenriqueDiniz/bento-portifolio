import { useEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import type { Project } from "@/constants";
import { FILM_PARTS, FILM_SECONDS, FRAMES, MEGABYTES, programFile, type Lang } from "@/constants/programs";
import { prefersStill } from "@/lib/motion";
import { Board } from "../Board";
import { Decor } from "../Decor";
import { FULL, INSIDE, follow, partAt, type Ball } from "./weight";
import { useFilm } from "./useFilm";

const megabytes = (mb: number, lang: Lang) => `${mb.toLocaleString(lang === "en" ? "en-US" : "pt-BR", { maximumFractionDigits: 1 })} MB`;
const partEnd = (part: number) => FILM_PARTS[part + 1]?.from ?? FILM_SECONDS;

/**
 * The program at work, and beside it the size of the video: a beach ball that loses its air as the export goes on, until
 * it fits the ring.
 */
export function DropCutShow({ project, lang }: { project: Project; lang: Lang }) {
  const isEn = lang === "en";
  const { film, isPlaying, events, toggle, playFrom } = useFilm(programFile("dropcut", lang, "film.mp4"));
  const scene = useRef<HTMLDivElement>(null);
  const parts = useRef<HTMLDivElement>(null);
  const ball = useRef<Ball>(FULL);
  const [part, setPart] = useState(0);
  /** Without movement, each part is a picture. It begins with the last one, which has both sizes. */
  const [isStill, setIsStill] = useState(false);

  const draw = (now: Ball) => {
    ball.current = now;
    scene.current?.style.setProperty("--air", now.air.toFixed(4));
    scene.current?.style.setProperty("--hop", now.hop.toFixed(4));
  };

  useEffect(() => {
    if (!prefersStill()) return;
    setIsStill(true);
    setPart(FILM_PARTS.length - 1);
    draw(INSIDE);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    let before = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const second = film.current?.currentTime ?? 0;
      const at = partAt(second);
      setPart(at);
      const { from } = FILM_PARTS[at];
      parts.current?.style.setProperty("--done", String(Math.min(1, (second - from) / (partEnd(at) - from))));
      // A tab that was away comes back with one long step.
      draw(follow(ball.current, second, Math.min(0.05, (now - before) / 1000)));
      before = now;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, film]);

  const goTo = (to: number) => {
    if (!isStill || isPlaying) return playFrom(FILM_PARTS[to].from);
    setPart(to);
    draw(to === FILM_PARTS.length - 1 ? INSIDE : FULL);
    // Once it was played, the film itself is what shows, and no longer the picture of the part.
    if (film.current?.currentSrc) film.current.currentTime = partEnd(to) - 0.2;
  };

  return (
    <>
      <Board
        project={project}
        screenProps={{ className: "recording" }}
        isScreenLight
        screen={
          <>
            <video
              ref={film}
              data-near={part > 0 || undefined}
              poster={programFile("dropcut", lang, isStill ? FILM_PARTS[part].still : "start.webp")}
              width={1600}
              height={1076}
              muted
              loop
              playsInline
              preload="none"
              aria-label={isEn ? "Recording of DropCut: a video is trimmed, compressed and saved" : "Gravação do DropCut: um vídeo é cortado, comprimido e salvo"}
              {...events}
            />
            <button type="button" className="recording-toggle" onClick={toggle} aria-label={isPlaying ? (isEn ? "Pause the recording" : "Pausar a gravação") : isEn ? "Play the recording" : "Tocar a gravação"}>
              {isPlaying ? <FiPause size={19} aria-hidden /> : <FiPlay size={19} aria-hidden />}
            </button>
          </>
        }
        plank={
          <div ref={parts} className="recording-parts">
            {FILM_PARTS.map(({ from, name, what, said }, i) => (
              <button key={from} type="button" onClick={() => goTo(i)} aria-current={i === part ? "step" : undefined} data-past={i < part || undefined} aria-label={`${name[lang]}: ${said[lang]}`}>
                <span>{name[lang]}</span>
                <b>{what[lang]}</b>
              </button>
            ))}
          </div>
        }
      />
      <div ref={scene} className="beach-decor weight" aria-hidden="true">
        <span className="weight-was" />
        <Decor kind="ring" colors={["#ff6542", "#fffaf0"]} className="weight-ring" />
        <span className="weight-way">
          <Decor kind="ball" colors={["#2f6fe4", "#fffaf0"]} className="weight-ball" />
        </span>
        <b className="weight-before">{megabytes(Math.floor(MEGABYTES.before), lang)}</b>
        <b className="weight-after">{megabytes(MEGABYTES.after, lang)}</b>
        <b className="weight-most">{isEn ? "up to 20 MB" : "até 20 MB"}</b>
      </div>
    </>
  );
}

/** One moment of the video, before and after, with the line between them where the visitor puts it. */
export function DropCutStory({ lang }: { lang: Lang }) {
  const isEn = lang === "en";
  const picture = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(0);
  const { file, verdict } = FRAMES.saved[saved];

  // The line moves by itself once, when it comes into sight, to show that it moves.
  useEffect(() => {
    const element = picture.current;
    if (!element || prefersStill() || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.hint = "";
        observer.disconnect();
      },
      { threshold: 0.6 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="compare" aria-labelledby="compare-dropcut">
      <div className="compare-text">
        <h2 id="compare-dropcut" className="beach-title">{isEn ? "Spot the difference" : "Ache a diferença"}</h2>
        <p>
          {isEn
            ? "On one side the original video, on the other what DropCut saved. Drag the line."
            : "De um lado o vídeo original, do outro o que o DropCut salvou. Arraste a linha."}
        </p>
        <fieldset className="pills">
          <legend>{isEn ? "How much video in 20 MB" : "Quanto vídeo em 20 MB"}</legend>
          {FRAMES.saved.map(({ file, length }, i) => (
            <label key={file}>
              <input type="radio" name="compare-length" checked={i === saved} onChange={() => setSaved(i)} />
              <span>{length[lang]}</span>
            </label>
          ))}
        </fieldset>
        <p className="compare-verdict" aria-live="polite">{verdict[lang]}</p>
        <p className="compare-note">
          {isEn
            ? "A drawing is easy to compress: games and filmed scenes lose more detail."
            : "Desenho é fácil de comprimir: jogo e filmagem perdem mais detalhe."}
        </p>
      </div>
      <div
        ref={picture}
        className="compare-picture"
        // A finger to the side here moves the line, and does not go to the next project.
        onTouchStart={(event) => event.stopPropagation()}
        onTouchEnd={(event) => event.stopPropagation()}
      >
        <img src={FRAMES.original} width={1280} height={720} loading="lazy" fetchPriority="low" alt="" draggable={false} />
        {FRAMES.saved.map(({ file: each }) => (
          <img key={each} src={each} width={1280} height={720} loading="lazy" fetchPriority="low" alt="" draggable={false} className="compare-saved" data-on={each === file || undefined} />
        ))}
        <span className="compare-name">Original</span>
        <span className="compare-name compare-name-saved">DropCut</span>
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={50}
          aria-label={isEn ? "How much of the original is in sight" : "Quanto do original aparece"}
          onPointerDown={() => delete picture.current?.dataset.hint}
          onInput={({ currentTarget }) => {
            delete picture.current?.dataset.hint;
            picture.current?.style.setProperty("--cut", `${currentTarget.value}%`);
          }}
        />
        <i aria-hidden="true" />
      </div>
    </section>
  );
}

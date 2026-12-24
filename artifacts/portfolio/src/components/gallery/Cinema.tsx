import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FILMS, type Piece } from "@/constants/gallery";
import { Crab } from "@/components/crab/Crab";
import { pictureOf } from "./pictures";
import { openFrom, type OnOpen } from "./Rope";

const AboutCharacterCard = lazy(() => import("./AboutCharacterCard").then((file) => ({ default: file.AboutCharacterCard })));

/** What a piece that moves shows, on the screen of the cinema and from close. */
export function Moving({ piece, controls = false }: { piece: Piece; controls?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);

  // It plays by itself only while it is on the screen, and never for who asked for less motion.
  useEffect(() => {
    const player = video.current;
    if (!player || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      player.controls = true;
      return;
    }
    const watching = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void player.play()?.catch(() => (player.controls = true));
      else player.pause();
    }, { threshold: 0.3 });
    watching.observe(player);
    return () => watching.disconnect();
  }, [piece.id]);

  if (piece.kind === "component") {
    return (
      <Suspense fallback={null}>
        <AboutCharacterCard showFrameBorder={false} />
      </Suspense>
    );
  }
  if (piece.kind === "video") {
    return <video ref={video} key={piece.id} src={piece.file} poster={piece.poster} aria-label={piece.title} width={piece.width} height={piece.height} controls={controls} muted loop playsInline preload="none" />;
  }
  return <img {...pictureOf(piece)} alt={piece.title} width={piece.width} height={piece.height} />;
}

/** The open-air cinema: a cloth between two posts at night, and the list of what it shows. */
export function Cinema({ onOpen }: { onOpen: OnOpen }) {
  const { t } = useTranslation("gallery");
  const [film, setFilm] = useState(FILMS[0]);

  return (
    <div className="cinema">
      <div className="cinema-cloth">
        <div className="cinema-screen" data-kind={film.kind}>
          <Moving piece={film} />
        </div>
        <Crab alive className="cinema-crab" />
      </div>
      <div className="cinema-list">
        <ul>
          {FILMS.map((one) => (
            <li key={one.id} id={one.id}>
              <a href={one.file} aria-current={one === film || undefined} onClick={openFrom(one, () => setFilm(one))}>
                <b>{one.title}</b>
                <span>{one.year}</span>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="beach-button" aria-haspopup="dialog" onClick={(event) => onOpen(film, event.currentTarget.closest(".cinema")!.querySelector<HTMLElement>(".cinema-screen")!)}>
          {t("cinema.open")}
        </button>
      </div>
    </div>
  );
}

import { lazy, memo, Suspense, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { PHOTOS } from "./photos";

const bringTable = () => import("./PhotoTable");
const PhotoTable = lazy(bringTable);

const ON_TOP = PHOTOS.slice(0, 4);

/** A pile of Polaroids that stirs under the mouse. Opening it spreads every photo over the page. */
export const PolaroidStack = memo(function PolaroidStack() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("en") ? "en" : "pt";
  const pile = useRef<HTMLButtonElement>(null);
  // Where the pile is on the screen, for the photos to leave from there and come back to it.
  const [from, setFrom] = useState<{ x: number; y: number } | null>(null);

  const open = () => {
    const box = pile.current!.getBoundingClientRect();
    setFrom({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    <Card className="h-full border border-base bg-panel" glowColor="var(--accent-glow)">
      <button ref={pile} type="button" className="photos" data-away={from !== null} aria-haspopup="dialog" onClick={open} onPointerEnter={bringTable} onFocus={bringTable}>
        <span className="photos-pile">
          {ON_TOP.map((photo, i) => (
            <span key={photo.src} className="polaroid" style={{ ["--n" as string]: i }}>
              <img src={photo.src} alt={i === 0 ? photo.caption[lang] : ""} loading="lazy" draggable={false} />
              <span aria-hidden className="polaroid-caption">{photo.caption[lang]}</span>
            </span>
          ))}
        </span>
        <span className="photos-open">{t("photos.open", { count: PHOTOS.length })}</span>
      </button>
      {from && (
        <Suspense fallback={null}>
          <PhotoTable from={from} onClosed={() => setFrom(null)} />
        </Suspense>
      )}
    </Card>
  );
});

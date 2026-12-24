import { lazy, memo, Suspense, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { PHOTOS } from "./photos";

const bringTable = () => import("./PhotoTable");
const PhotoTable = lazy(bringTable);

/** About how wide a photo of the pile is on the screen. */
const PRINT_SIZES = "(min-width: 700px) 13vw, 37vw";

/** Where each photo of the pile lies, from the middle of the card and as a share of it, and how it is turned. */
const ON_TOP = [
  { photo: PHOTOS[0], x: -20, y: -16, turn: -7 },
  { photo: PHOTOS[1], x: 21, y: -17, turn: 5 },
  { photo: PHOTOS[3], x: 26, y: 21, turn: -7 },
  { photo: PHOTOS[2], x: 2, y: 6, turn: 3 },
  { photo: PHOTOS[4], x: -30, y: 21, turn: 8 },
];

/**
 * Polaroids thrown on a beach towel, some over its edge, that stir under the mouse. Opening it spreads
 * every photo over the page.
 */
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
    <Card className="photos-towel h-full" glowColor="255, 236, 200" allowOverflow>
      <button ref={pile} type="button" className="photos" data-away={from !== null} aria-haspopup="dialog" onClick={open} onPointerEnter={bringTable} onFocus={bringTable}>
        <span className="photos-pile">
          {ON_TOP.map(({ photo, x, y, turn }, i) => (
            <span key={photo.src} className="polaroid" style={{ ["--x" as string]: x, ["--y" as string]: y, ["--turn" as string]: turn, zIndex: i === 0 ? 6 : i }}>
              <img src={photo.src} srcSet={photo.small && `${photo.small} 400w, ${photo.src} ${photo.width}w`} sizes={PRINT_SIZES} alt={i === 0 ? photo.caption[lang] : ""} loading="lazy" draggable={false} />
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

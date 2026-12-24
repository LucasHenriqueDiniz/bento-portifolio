import { lazy, memo, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { PHOTOS, type Lying } from "./photos";

const bringTable = () => import("./PhotoTable");
const PhotoTable = lazy(bringTable);

/** About how wide a photo of the pile is on the screen. */
const PRINT_SIZES = "(min-width: 700px) 15vw, 45vw";

/**
 * The first photo is whole on top, with a corner of the others showing, and they open to its sides like a hand
 * of cards. From the middle of the card and in shares of it: where each one lies, and where it goes.
 */
const HAND = [
  { pile: [0, 0, -2], fan: [0, -2, 0] },
  { pile: [-6, -2, -9], fan: [-19.5, 1, -9] },
  { pile: [6.5, -1, 8], fan: [19.5, 1, 9] },
  { pile: [-3, 3, 5], fan: [-35, 8, -18] },
  { pile: [4, 4, -6], fan: [35, 8, 18] },
];
/** Photos of any shape take about the same room: how wide each is, against one that is three by four. */
const girthOf = ({ width, height }: { width: number; height: number }) => Math.min(1.14, Math.max(0.82, Math.sqrt(width / height / 0.75)));

/** Where the photos of the pile are on the screen just now, for them to leave from there and come back to it. */
function lyingIn(pile: HTMLElement): Lying[] {
  const zoom = pile.getBoundingClientRect().width / pile.offsetWidth;
  return [...pile.querySelectorAll<HTMLElement>(".polaroid")].map((photo) => {
    const box = photo.getBoundingClientRect();
    const { a, b } = new DOMMatrixReadOnly(getComputedStyle(photo).transform);
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, rotate: (Math.atan2(b, a) * 180) / Math.PI, width: photo.offsetWidth * zoom * Math.hypot(a, b) };
  });
}

/**
 * A small pile of Polaroids on a beach towel. The mouse opens them to the sides, and a click spreads every photo over
 * the page, each from where it was. Without a mouse the first touch opens them, and the second spreads them.
 */
export const PolaroidStack = memo(function PolaroidStack() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("en") ? "en" : "pt";
  const card = useRef<HTMLButtonElement>(null);
  const pile = useRef<HTMLSpanElement>(null);
  const byTouch = useRef(false);
  const [isFan, setIsFan] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  /** The photos are on the table, and not here. */
  const [isAway, setIsAway] = useState(false);

  // Who opened it with a finger closes it by touching anything else.
  useEffect(() => {
    if (!isFan || isOpen) return;
    const onTouch = (event: PointerEvent) => !card.current?.contains(event.target as Node) && setIsFan(false);
    document.addEventListener("pointerdown", onTouch);
    return () => document.removeEventListener("pointerdown", onTouch);
  }, [isFan, isOpen]);

  const onClick = (event: MouseEvent) => {
    // A key has no pointer, and its click counts zero.
    if (byTouch.current && event.detail > 0 && !isFan) return setIsFan(true);
    setIsOpen(true);
  };
  const lying = useCallback(() => lyingIn(pile.current!), []);

  return (
    <Card className="photos-towel h-full" glowColor="255, 236, 200" allowOverflow>
      <button
        ref={card}
        type="button"
        className="photos"
        data-fan={isFan || undefined}
        data-away={isAway || undefined}
        aria-haspopup="dialog"
        onPointerDown={({ pointerType }) => (byTouch.current = pointerType !== "mouse")}
        onClick={onClick}
        onPointerEnter={bringTable}
        onFocus={bringTable}
      >
        <span ref={pile} className="photos-pile">
          {HAND.map((place, i) => {
            const photo = PHOTOS[i];
            const [x, y, turn] = place.pile;
            const [fanX, fanY, fanTurn] = place.fan;
            const vars = { "--girth": girthOf(photo), "--x": x, "--y": y, "--turn": turn, "--fan-x": fanX, "--fan-y": fanY, "--fan-turn": fanTurn, "--late": Math.ceil(i / 2), zIndex: HAND.length - i };
            return (
              <span key={photo.src} className="polaroid" style={vars as CSSProperties}>
                <img src={photo.src} srcSet={photo.small && `${photo.small} 400w, ${photo.src} ${photo.width}w`} sizes={PRINT_SIZES} width={photo.width} height={photo.height} alt={i === 0 ? photo.caption[lang] : ""} loading="lazy" draggable={false} />
                <span aria-hidden className="polaroid-caption">{photo.caption[lang]}</span>
              </span>
            );
          })}
        </span>
        <span className="photos-open">{t("photos.open", { count: PHOTOS.length })}</span>
      </button>
      {isOpen && (
        <Suspense fallback={null}>
          <PhotoTable
            lying={lying}
            onShown={() => setIsAway(true)}
            onClosed={() => {
              setIsOpen(false);
              setIsAway(false);
              setIsFan(false);
            }}
          />
        </Suspense>
      )}
    </Card>
  );
});

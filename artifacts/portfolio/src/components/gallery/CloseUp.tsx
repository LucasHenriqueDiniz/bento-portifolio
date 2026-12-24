import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, ExternalLink, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Piece } from "@/constants/gallery";
import { Moving } from "./Cinema";
import { pictureOf } from "./pictures";

const MOVE_MS = 420;
const EASE = "cubic-bezier(0.25, 0.8, 0.25, 1)";
/** How far a finger takes a drawing for it to go on to the next one. */
const SWIPE = 56;

const isStill = () => !Element.prototype.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The picture itself in what was clicked, or in the piece's place on the page. */
const pictureIn = (place: HTMLElement | null) => place?.querySelector<HTMLElement>("img, video") ?? place;

const isInSight = (box: DOMRect) => box.width > 0 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;

interface CloseUpProps {
  /** The pieces the arrows go through, in their order. */
  order: Piece[];
  /** Which one is open. With null it puts the last one back where it was, and is done. */
  id: string | null;
  /** What was clicked to open it. */
  from: HTMLElement | null;
  onMove: (piece: Piece) => void;
  onClose: () => void;
  onClosed: () => void;
}

/** One piece with the whole screen for it: it comes from its place on the page, and goes back there. */
export function CloseUp({ order, id, from, onMove, onClose, onClosed }: CloseUpProps) {
  const { t } = useTranslation("gallery");
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLDivElement>(null);
  const opened = useRef(id);
  const [now, setNow] = useState(() => order.find((piece) => piece.id === id)!);
  /** The one before it, on its way out, and to which side the visitor went. */
  const [gone, setGone] = useState<{ piece: Piece; way: 1 | -1 } | null>(null);
  const [isLarge, setIsLarge] = useState(false);
  /** Where in the picture was the click that made it large, in shares of it. */
  const point = useRef({ x: 0.5, y: 0.5 });
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);

  if (id !== null && id !== now.id) {
    const next = order.find((piece) => piece.id === id)!;
    setGone({ piece: now, way: order.indexOf(next) > order.indexOf(now) ? 1 : -1 });
    setNow(next);
    setIsLarge(false);
  }

  const at = order.indexOf(now);
  const place = () => (now.id === opened.current && from?.isConnected ? from : document.getElementById(now.id));

  /** From where the picture is on the page to where it is here. */
  const fromPlace = () => {
    const box = pictureIn(place())?.getBoundingClientRect();
    const own = view.current!.getBoundingClientRect();
    if (!box || !isInSight(box)) return { opacity: 0, transform: "scale(0.94)", transformOrigin: "50% 50%" };
    return { opacity: 1, transform: `translate(${box.left - own.left}px, ${box.top - own.top}px) scale(${box.width / own.width}, ${box.height / own.height})`, transformOrigin: "0 0" };
  };

  useLayoutEffect(() => {
    const box = dialog.current!;
    if (!box.open) box.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    if (!isStill()) {
      const start = fromPlace();
      view.current!.animate([start, { opacity: 1, transform: "none", transformOrigin: start.transformOrigin }], { duration: MOVE_MS, easing: EASE });
    }
    return () => {
      document.documentElement.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening
  }, []);

  // The one that is here is not on its rope.
  useLayoutEffect(() => {
    const hung = pictureIn(place());
    hung?.setAttribute("data-taken", "");
    return () => hung?.removeAttribute("data-taken");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- its place only changes with it
  }, [now]);

  // One goes out by a side while the other comes in by the other, from where the finger left it.
  useLayoutEffect(() => {
    if (!gone) return;
    const held = view.current!.style.translate || "0px";
    view.current!.style.translate = "";
    if (isStill()) return setGone(null);
    const timing = { duration: MOVE_MS, easing: EASE };
    view.current!.animate([{ translate: `${gone.way * 90}vw`, rotate: `${gone.way * 3}deg` }, { translate: "0px", rotate: "0deg" }], timing);
    const leaving = before.current!.animate([{ translate: held, rotate: "0deg" }, { translate: `${gone.way * -90}vw`, rotate: `${gone.way * -3}deg` }], { ...timing, fill: "forwards" });
    leaving.onfinish = () => setGone(null);
    return () => leaving.cancel();
  }, [gone]);

  useEffect(() => {
    if (id !== null) return;
    const finish = () => {
      dialog.current?.close(); // The focus goes back to what opened it.
      onClosed();
    };
    if (isStill()) return finish();
    dialog.current!.setAttribute("data-leaving", "");
    const end = fromPlace();
    const leaving = view.current!.animate([{ opacity: 1, transform: "none", transformOrigin: end.transformOrigin }, end], { duration: MOVE_MS * 0.8, easing: EASE, fill: "forwards" });
    leaving.onfinish = finish;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it is asked to close
  }, [id]);

  // Large, the point that was touched stays where it was.
  useLayoutEffect(() => {
    const box = stage.current!;
    if (!isLarge) return;
    box.scrollLeft = point.current.x * box.scrollWidth - box.clientWidth / 2;
    box.scrollTop = point.current.y * box.scrollHeight - box.clientHeight / 2;
  }, [isLarge]);

  const go = (step: 1 | -1) => {
    const next = order[at + step];
    if (next && id !== null) onMove(next);
    return Boolean(next);
  };

  const canGrow = !now.kind;
  const grow = (event?: MouseEvent) => {
    // Of the picture, and not of its button: a click that ends a drag is not one.
    if (!canGrow || (event && (drag.current?.moved ?? 0) > 6)) return;
    const box = view.current!.getBoundingClientRect();
    point.current = event?.detail ? { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height } : { x: 0.5, y: 0.5 };
    setIsLarge(!isLarge);
  };

  const onPointerDown = (event: PointerEvent) => {
    drag.current = { x: event.clientX, y: event.clientY, moved: 0 };
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current || event.buttons === 0) return;
    const x = event.clientX - drag.current.x;
    const y = event.clientY - drag.current.y;
    drag.current.moved = Math.max(drag.current.moved, Math.hypot(x, y));
    if (!isLarge) {
      if (event.pointerType !== "mouse") view.current!.style.translate = `${x}px`;
    } else if (event.pointerType === "mouse") {
      stage.current!.scrollBy({ left: -x, top: -y, behavior: "instant" });
      drag.current = { ...drag.current, x: event.clientX, y: event.clientY };
    }
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!drag.current || isLarge || event.pointerType === "mouse") return;
    const x = event.clientX - drag.current.x;
    if (event.type === "pointerup" && Math.abs(x) > SWIPE && go(x < 0 ? 1 : -1)) return;
    const box = view.current!;
    if (!isStill()) box.animate([{ translate: box.style.translate }, { translate: "0px" }], { duration: 200, easing: EASE });
    box.style.translate = "";
  };

  const show = (piece: Piece, isBefore: boolean) => (
    <div
      key={piece.id}
      ref={isBefore ? before : view}
      className="closeup-view"
      aria-hidden={isBefore || undefined}
      data-cut-out={piece.isCutOut}
      data-kind={piece.kind}
      style={{ "--ratio": piece.width / piece.height, "--own": `${piece.width}px`, "--small": piece.copies ? `url("${pictureOf(piece).src}")` : undefined } as CSSProperties}
      onClick={isBefore ? undefined : grow}
    >
      {piece.kind ? (
        <Moving piece={piece} controls />
      ) : isLarge && !isBefore ? (
        <img src={piece.file} alt={piece.title} draggable={false} />
      ) : (
        <img {...pictureOf(piece)} alt={piece.title} sizes="92vw" draggable={false} />
      )}
    </div>
  );

  return (
    <dialog
      ref={dialog}
      className="closeup"
      aria-label={t("viewer.label")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        const step = ({ ArrowLeft: -1, ArrowRight: 1 } as const)[event.key as "ArrowLeft" | "ArrowRight"];
        if (!step || isLarge || (event.target as HTMLElement).tagName === "VIDEO") return;
        event.preventDefault();
        go(step);
      }}
    >
      <div
        ref={stage}
        className="closeup-stage"
        data-large={isLarge || undefined}
        tabIndex={isLarge ? 0 : -1}
        onClick={(event) => event.target === event.currentTarget && (drag.current?.moved ?? 0) <= 6 && onClose()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {gone && show(gone.piece, true)}
        {show(now, false)}
      </div>

      {/* At the ends an arrow stays where it was, for whoever is on it by keyboard not to lose their place. */}
      <div className="closeup-plank">
        <button type="button" onClick={() => go(-1)} aria-disabled={at === 0} aria-label={t("viewer.previous")}>
          <ArrowLeft size={20} aria-hidden />
        </button>
        <p aria-live="polite">
          <b>
            {now.title}
            {now.isDetail && <>, {t("detail")}</>}
          </b>
          <span>
            {now.year}
            {order.length > 1 && <> · {t("viewer.count", { at: at + 1, count: order.length })}</>}
          </span>
        </p>
        <button type="button" onClick={() => go(1)} aria-disabled={at === order.length - 1} aria-label={t("viewer.next")}>
          <ArrowRight size={20} aria-hidden />
        </button>
        {canGrow && (
          <button type="button" onClick={() => grow()} aria-pressed={isLarge} aria-label={t("viewer.larger")} title={t("viewer.larger")}>
            {isLarge ? <ZoomOut size={20} aria-hidden /> : <ZoomIn size={20} aria-hidden />}
          </button>
        )}
        <a href={now.file} target="_blank" rel="noreferrer" aria-label={t("viewer.openOriginal")} title={t("viewer.openOriginal")}>
          <ExternalLink size={19} aria-hidden />
        </a>
      </div>
      <button type="button" className="closeup-close" onClick={onClose} aria-label={t("viewer.close")}>
        <X size={20} aria-hidden />
      </button>
    </dialog>
  );
}

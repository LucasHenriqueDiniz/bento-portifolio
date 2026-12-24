import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { PHOTOS, type Lying, type Photo } from "./photos";

interface Point {
  x: number;
  y: number;
}
interface Spot extends Point {
  rotate: number;
  /** The width of the photo there. */
  width: number;
}

const STEP = 40;
/** How long the photos take back to the pile, where the ones showing arrive at the same time. */
const LEAVE_MS = 420;
/** The white around the picture, and the caption's strip, in shares of the width. As in cards.css. */
const FRAME = 0.06;
const CAPTION = 0.17;
const heightOf = ({ width, height }: Photo) => ((1 - 2 * FRAME) * height) / width + FRAME + CAPTION;

// The hand that throws them: how far from the middle of its place each photo lands, and turned how much.
const THROWS = [
  [-0.14, 0.1, -7],
  [0.1, -0.12, 5],
  [-0.06, 0.14, 9],
  [0.12, 0.02, -5],
  [0.08, -0.1, 6],
  [-0.1, 0.06, -9],
  [0.05, 0.12, 4],
  [-0.08, -0.08, -4],
];

const IN_PILE = PHOTOS.map((_, i) => PHOTOS.length - 1 - i);

/** A place for each photo that leaves none of them covered, on a screen of any shape. */
export function spread(width: number, height: number): Spot[] {
  const columns = width < 600 ? 2 : width < 1000 && width < height ? 3 : 4;
  const rows = Math.ceil(PHOTOS.length / columns);
  const top = 64;
  const bottom = 56;
  const cell = { width: width / columns, height: (height - top - bottom) / rows };
  return PHOTOS.map((photo, i) => {
    const [dx, dy, rotate] = THROWS[i % THROWS.length];
    const wide = Math.min(cell.width * 0.86, (cell.height * 0.94) / heightOf(photo));
    const free = { x: Math.max(0, cell.width - wide), y: Math.max(0, cell.height - wide * heightOf(photo)) };
    return {
      x: cell.width * ((i % columns) + 0.5) + dx * 2 * free.x,
      y: top + cell.height * (Math.floor(i / columns) + 0.5) + dy * 2 * free.y,
      rotate,
      width: wide,
    };
  });
}

interface PolaroidProps {
  photo: Photo;
  caption: string;
  index: number;
  /** Where it is in the pile, when it is one of those showing there, or the middle of the pile. */
  from: Lying | Point;
  spot: Spot;
  /** The photo's width with the whole screen for it. */
  full: number;
  place: "pile" | "table" | "front";
  screen: { width: number; height: number };
  still: boolean;
  onPick: () => void;
  buttonRef: (button: HTMLButtonElement | null) => void;
}

/**
 * One photo, laid out at the size it has in front and made smaller on the table, so it is as sharp in both.
 * Its place is its middle.
 */
function Polaroid({ photo, caption, index, from, spot, full, place, screen, still, onPick, buttonRef }: PolaroidProps) {
  const height = full * heightOf(photo);
  const corner = (point: Point) => ({ x: point.x - full / 2, y: point.y - height / 2 });
  // The ones under the others in the pile come out from behind them.
  const inPile = () => ("width" in from ? { ...corner(from), rotate: from.rotate, scale: from.width / full, opacity: 1 } : { ...corner(from), rotate: spot.rotate * 2, scale: 0.12, opacity: 0 });
  const start = useRef(inPile());
  const x = useMotionValue(start.current.x);
  const y = useMotionValue(start.current.y);
  const rotate = useMotionValue(start.current.rotate);
  const scale = useMotionValue(start.current.scale);
  const opacity = useMotionValue(start.current.opacity);
  /** Where it was left on the table: the first place, until somebody drags it. */
  const left = useRef<Point>(spot);
  const dragged = useRef(false);

  useEffect(() => {
    left.current = spot;
  }, [spot]);

  useEffect(() => {
    const to =
      place === "front"
        ? { ...corner({ x: screen.width / 2, y: screen.height / 2 }), rotate: 0, scale: 1, opacity: 1 }
        : place === "table"
          ? { ...corner(left.current), rotate: spot.rotate, scale: spot.width / full, opacity: 1 }
          : inPile();
    const move = still
      ? { duration: 0 }
      : place === "pile"
        ? { duration: LEAVE_MS / 1000, ease: [0.4, 0, 0.2, 1] as const, delay: 0 }
        : { type: "spring" as const, stiffness: 210, damping: 25, mass: 0.9, delay: place === "front" ? 0 : index * 0.028 };
    const moves = [
      animate(x, to.x, move),
      animate(y, to.y, move),
      animate(rotate, to.rotate, move),
      animate(scale, to.scale, move),
      animate(opacity, to.opacity, still ? { duration: 0 } : { duration: 0.18, delay: move.delay }),
    ];
    return () => moves.forEach((one) => one.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `corner` is made of what is here
  }, [place, spot, full, screen.width, screen.height, still]);

  const inside = (point: Point) => ({
    x: Math.min(Math.max(point.x, 24), screen.width - 24),
    y: Math.min(Math.max(point.y, 24), screen.height - 24),
  });
  const push = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
    if (!step || place !== "table") return;
    e.preventDefault();
    left.current = inside({ x: left.current.x + step[0], y: left.current.y + step[1] });
    const to = corner(left.current);
    animate(x, to.x, { duration: still ? 0 : 0.15 });
    animate(y, to.y, { duration: still ? 0 : 0.15 });
  };

  const edges = { a: corner({ x: 24, y: 24 }), b: corner({ x: screen.width - 24, y: screen.height - 24 }) };
  return (
    <motion.div
      className="table-photo"
      data-place={place}
      style={{ x, y, rotate, scale, opacity, width: full }}
      drag={place === "table"}
      dragConstraints={{ left: edges.a.x, top: edges.a.y, right: edges.b.x, bottom: edges.b.y }}
      dragElastic={0.12}
      dragTransition={{ power: 0.12, timeConstant: 160 }}
      onPointerDown={() => (dragged.current = false)}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={(_, { velocity }) => {
        // Where it comes to rest after being let go, and not where it was let go.
        left.current = inside({ x: x.get() + full / 2 + velocity.x * 0.12, y: y.get() + height / 2 + velocity.y * 0.12 });
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="polaroid"
        aria-label={caption}
        aria-pressed={place === "front"}
        onKeyDown={push}
        onClick={() => {
          if (!dragged.current) onPick();
          dragged.current = false;
        }}
      >
        <img src={photo.src} alt="" width={photo.width} height={photo.height} draggable={false} />
        <span aria-hidden className="polaroid-caption" style={{ fontSize: full * 0.062 }}>
          {caption}
        </span>
      </button>
    </motion.div>
  );
}

/** The size of the screen, and whether it changed since the photos were spread. */
function useScreen(dialog: RefObject<HTMLDialogElement | null>) {
  const measure = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight });
  const [screen, setScreen] = useState(measure);
  useEffect(() => {
    const observer = new ResizeObserver(() => setScreen((old) => (old.width === measure().width && old.height === measure().height ? old : measure())));
    if (dialog.current) observer.observe(dialog.current);
    return () => observer.disconnect();
  }, [dialog]);
  return screen;
}

interface PhotoTableProps {
  /** Where the photos of the pile are, now. */
  lying: () => Lying[];
  /** They are here, and the pile can let go of them. */
  onShown: () => void;
  onClosed: () => void;
}

/**
 * Every photo thrown over the page as Polaroids: they can be dragged around, and one at a time comes to the
 * front. With the keyboard, the arrows push the photo that has the focus, or change the one in front.
 */
export default function PhotoTable({ lying, onShown, onClosed }: PhotoTableProps) {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("en") ? "en" : "pt";
  const still = useReducedMotion() ?? false;
  const dialog = useRef<HTMLDialogElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const screen = useScreen(dialog);
  const [front, setFront] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [pile, setPile] = useState(lying);
  /** From the bottom of the pile to the top: whoever is touched goes on top. */
  const [order, setOrder] = useState(IN_PILE);
  const spots = useMemo(() => spread(screen.width, screen.height), [screen]);

  useLayoutEffect(() => {
    const box = dialog.current!;
    if (!box.open) box.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    onShown();
    return () => {
      document.documentElement.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it opens
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      dialog.current?.close(); // The focus goes back to the pile.
      onClosed();
    }, still ? 0 : LEAVE_MS + 20);
    return () => clearTimeout(timer);
  }, [leaving, still, onClosed]);

  const raise = (index: number) => setOrder((old) => [...old.filter((i) => i !== index), index]);
  const back = () => {
    if (front !== null) return setFront(null);
    setPile(lying());
    setOrder(IN_PILE);
    setLeaving(true);
  };
  const show = (index: number) => {
    raise(index);
    setFront(index);
    buttons.current[index]?.focus();
  };

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={t("photos.title")}
      className="table"
      data-front={front !== null}
      data-leaving={leaving}
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onClick={(e) => e.target === e.currentTarget && back()}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (front === null || !step) return;
        e.preventDefault();
        show((front + step + PHOTOS.length) % PHOTOS.length);
      }}
    >
      {PHOTOS.map((photo, i) => (
        <div key={photo.src} className="table-layer" style={{ zIndex: order.indexOf(i) + (front === i ? 20 : 1) }} onPointerDownCapture={() => raise(i)}>
          <Polaroid
            photo={photo}
            caption={photo.caption[lang]}
            index={i}
            from={pile[i] ?? { x: pile[0].x, y: pile[0].y }}
            spot={spots[i]}
            full={Math.min(screen.width * 0.86, (screen.height * 0.84) / heightOf(photo), photo.width * 1.15)}
            place={leaving ? "pile" : front === i ? "front" : "table"}
            screen={screen}
            still={still}
            onPick={() => (front === i ? setFront(null) : show(i))}
            buttonRef={(button) => {
              buttons.current[i] = button;
            }}
          />
        </div>
      ))}
      <p className="table-hint">{t(front === null ? "photos.hint" : "photos.hintFront")}</p>
      <button type="button" onClick={back} aria-label={t(front === null ? "photos.close" : "photos.putBack")} className="table-close">
        <X size={20} aria-hidden />
      </button>
    </dialog>,
    document.body
  );
}

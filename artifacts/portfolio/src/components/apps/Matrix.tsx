import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

type Shape = "circle" | "triangle" | "square";
type Fill = "full" | "half" | "empty";
interface Piece {
  shape: Shape;
  fill: Fill;
}

const OUTLINES: Record<Shape, ReactNode> = {
  circle: <circle cx="50" cy="50" r="27" />,
  triangle: <path d="M50 21L81 76H19z" />,
  square: <rect x="24" y="24" width="52" height="52" rx="5" />,
};

// Each row and each column has every shape once, and each column fills them its own way. The last one is missing.
const ORDER: Shape[][] = [
  ["circle", "triangle", "square"],
  ["triangle", "square", "circle"],
  ["square", "circle", "triangle"],
];
const FILLS: Fill[] = ["full", "half", "empty"];
const PIECES: Piece[] = ORDER.flatMap((row) => row.map((shape, x) => ({ shape, fill: FILLS[x] })));
const MISSING = PIECES.length - 1;
const OPTIONS: Piece[] = [
  { shape: "square", fill: "empty" },
  { shape: "triangle", fill: "full" },
  { shape: "triangle", fill: "empty" },
  { shape: "circle", fill: "half" },
];
const isRight = ({ shape, fill }: Piece) => shape === PIECES[MISSING].shape && fill === PIECES[MISSING].fill;

function Drawing({ shape, fill }: Piece) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g className={`matrix-${fill}`} stroke="currentColor" strokeWidth="6" strokeLinejoin="round">
        {OUTLINES[shape]}
      </g>
      {fill === "half" && (
        <g fill="currentColor" style={{ clipPath: "inset(50% 0 0 0)" }}>
          <rect width="100" height="100" fill="none" />
          {OUTLINES[shape]}
        </g>
      )}
    </svg>
  );
}

/** A question of the kind the app has, drawn after its icon: which piece is missing? It can be answered right here. */
export function Matrix() {
  const { t } = useTranslation("apps");
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked !== null && isRight(OPTIONS[picked]);
  const nameOf = ({ shape, fill }: Piece) => `${t(`matrix.shapes.${shape}`)}, ${t(`matrix.fills.${fill}`)}`;

  return (
    <div className="matrix" data-answer={picked === null ? undefined : right ? "right" : "wrong"}>
      <p className="matrix-asks" id="matrix-asks">{t("matrix.asks")}</p>
      <div className="matrix-grid" role="img" aria-label={t("matrix.grid")}>
        {PIECES.map((piece, i) => (
          <span key={i} className="matrix-tile" data-missing={i === MISSING || undefined} style={{ ["--i" as string]: (i % 3) + Math.floor(i / 3) }}>
            {i !== MISSING ? <Drawing {...piece} /> : picked !== null && <span key={picked} className="matrix-put"><Drawing {...OPTIONS[picked]} /></span>}
          </span>
        ))}
      </div>
      <div className="matrix-options" role="group" aria-labelledby="matrix-asks">
        {OPTIONS.map((piece, i) => (
          <button key={i} type="button" aria-label={nameOf(piece)} aria-pressed={picked === i} onClick={() => setPicked(i)}>
            <Drawing {...piece} />
          </button>
        ))}
      </div>
      <p className="matrix-says" role="status">{picked === null ? t("matrix.hint") : t(right ? "matrix.right" : "matrix.wrong")}</p>
    </div>
  );
}

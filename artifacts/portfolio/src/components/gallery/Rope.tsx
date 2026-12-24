import type { CSSProperties, MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import type { Piece } from "@/constants/gallery";
import { pictureOf, sagsOf } from "./pictures";

/** Opens a piece from close, out of where it is on the page. */
export type OnOpen = (piece: Piece, from: HTMLElement) => void;

/** A link to the drawing's own file, which opens it from close where there is a script to do so. */
export function openFrom(piece: Piece, onOpen: OnOpen) {
  return (event: MouseEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen(piece, event.currentTarget);
  };
}

const LEANS = [-0.9, 0.7, -0.4, 1.1, -0.7];

interface HungProps {
  piece: Piece;
  sag?: number;
  lean?: number;
  sizes: string;
  /** Not by the time the visitor scrolls to it, but with the page. */
  soon?: boolean;
  onOpen: OnOpen;
}

/** One drawing on a rope, with its name under it. */
export function Hung({ piece, sag = 0, lean = 0, sizes, soon, onOpen }: HungProps) {
  const { t } = useTranslation("gallery");
  const { id, title, year, file, width, height, isCutOut, isDetail } = piece;
  return (
    <li id={id} className="piece" data-cut-out={isCutOut} style={{ "--ratio": width / height, "--sag": sag, "--lean": `${lean}deg` } as CSSProperties}>
      <a href={file} aria-haspopup="dialog" onClick={openFrom(piece, onOpen)}>
        <span className="piece-paper">
          <img {...pictureOf(piece)} alt="" sizes={sizes} width={width} height={height} loading={soon ? "eager" : "lazy"} decoding="async" draggable={false} />
        </span>
        <span className="piece-name">
          {title}
          {isDetail && <>, {t("detail")}</>} <span className="piece-year">{year}</span>
        </span>
      </a>
    </li>
  );
}

/** A rope between two posts, with drawings pegged to it from the oldest to the newest. */
export function Rope({ pieces, turn, layer, soon, onOpen }: { pieces: Piece[]; turn: number; layer: number; soon?: boolean; onOpen: OnOpen }) {
  const sags = sagsOf(pieces);
  const all = pieces.reduce((sum, { width, height }) => sum + width / height, 0);
  return (
    <ul className="rope" style={{ "--all": all, "--count": pieces.length, zIndex: layer } as CSSProperties}>
      {pieces.map((piece, i) => (
        <Hung
          key={piece.id}
          piece={piece}
          sag={sags[i]}
          lean={LEANS[(i + turn) % LEANS.length]}
          sizes={`(min-width: 700px) ${Math.round((88 * piece.width) / piece.height / all)}vw, 92vw`}
          soon={soon}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

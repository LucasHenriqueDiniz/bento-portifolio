import { useCallback, useEffect, useState } from "react";
import { PIECES, type Piece } from "@/constants/gallery";

interface Open {
  order: Piece[];
  /** Null while it goes back to its place. */
  id: string | null;
  from: HTMLElement | null;
}

const pieceAt = (hash: string) => PIECES.find(({ id }) => `#${id}` === hash);

/**
 * Which piece is open from close. Each has its address, /gallery#id, which opens it for whoever gets
 * the link, and going back closes it.
 */
export function useCloseUp() {
  const [open, setOpen] = useState<Open | null>(null);

  useEffect(() => {
    const piece = pieceAt(window.location.hash);
    if (piece) setOpen({ order: PIECES, id: piece.id, from: null });

    const onPopState = () => {
      const back = pieceAt(window.location.hash);
      if (back && window.history.state?.closeUp) setOpen((old) => ({ order: old?.order.includes(back) ? old.order : PIECES, id: back.id, from: null }));
      else setOpen((old) => old && { ...old, id: null });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const show = useCallback((piece: Piece, order: Piece[], from: HTMLElement) => {
    // What needs a warning has no address of its own, which would open it without one.
    window.history.pushState({ closeUp: true }, "", pieceAt(`#${piece.id}`) ? `#${piece.id}` : window.location.href);
    setOpen({ order, id: piece.id, from });
  }, []);

  const move = useCallback((piece: Piece) => {
    window.history.replaceState(window.history.state, "", `#${piece.id}`);
    setOpen((old) => old && { ...old, id: piece.id });
  }, []);

  const close = useCallback(() => {
    if (window.history.state?.closeUp) return window.history.back();
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setOpen((old) => old && { ...old, id: null });
  }, []);

  const closed = useCallback(() => setOpen(null), []);

  return { open, show, move, close, closed };
}

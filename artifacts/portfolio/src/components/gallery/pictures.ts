import type { Piece } from "@/constants/gallery";

/** The lighter copies of a drawing, as an <img> asks for them, or the drawing itself where it has none. */
export function pictureOf({ file, copies, poster }: Piece) {
  if (poster) return { src: poster };
  if (!copies) return { src: file };
  const name = file.slice(file.lastIndexOf("/") + 1, file.lastIndexOf("."));
  const copy = (width: number) => `/gallery/web/${name}-${width}.webp`;
  return { src: copy(copies[0]), srcSet: copies.map((width) => `${copy(width)} ${width}w`).join(", ") };
}

/** The first and the last year of some pieces, as one text. */
export function yearsOf(pieces: Piece[], to: string) {
  const years = pieces.map(({ year }) => Number(year));
  const [first, last] = [Math.min(...years), Math.max(...years)];
  return first === last ? String(first) : `${first} ${to} ${last}`;
}

/**
 * How low the rope hangs where each drawing is pegged, from 0 by a post to 0.25 halfway between the two.
 * Each takes as much of the rope as it is wide for its height.
 */
export function sagsOf(pieces: Piece[]) {
  const wide = pieces.map(({ width, height }) => width / height);
  const all = wide.reduce((sum, one) => sum + one, 0);
  return wide.map((one, i) => {
    const at = (wide.slice(0, i).reduce((sum, before) => sum + before, 0) + one / 2) / all;
    return at * (1 - at);
  });
}

/** What a sign says grows with its width: how tall the plank with the words is. The same widths are in beach.css. */
const WORDS = [
  { from: 300, height: 122 },
  { from: 230, height: 98 },
  { from: 185, height: 46 },
  { from: 0, height: 27 },
];
/** The frame with its picture, and the gap to the plank under it, for each pixel of width (.signpost). */
const FRAME = 0.67;
const LARGEST = 420;

export const signHeight = (width: number) => width * FRAME + WORDS.find(({ from }) => width >= from)!.height;

interface Room {
  width: number;
  height: number;
  gap: { x: number; y: number };
}

/** The columns, and the width of each, that make `count` signs as large as they can be all in sight. */
export function fitSigns(count: number, { width, height, gap }: Room): { columns: number; sign: number } {
  let best = { columns: 1, sign: 0 };
  for (let columns = 1; columns <= Math.max(1, count); columns++) {
    const rows = Math.ceil(count / columns);
    let sign = Math.min(LARGEST, Math.floor((width - gap.x * (columns - 1)) / columns));
    while (sign > best.sign && rows * signHeight(sign) + gap.y * (rows - 1) > height) sign--;
    if (sign > best.sign) best = { columns, sign };
  }
  return best;
}

/**
 * How many signs stand in each row, from the water to whoever is looking, with about `columns` in each: the
 * same width of beach takes more of them the farther they are.
 */
export function rowsOf(count: number, columns: number): number[] {
  const rows = Math.ceil(count / columns);
  const each = Array.from({ length: rows }, (_, row) => Math.ceil((count - row) / rows));
  if (rows > 2 && each[0] === each[rows - 1]) {
    each[0]++;
    each[rows - 1]--;
  }
  return each;
}

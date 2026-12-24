/**
 * Where each card of the home goes. A map is drawn with one letter per cell of the grid, the same letter
 * in every cell a card covers, for each of the three widths home.css knows: phone, tablet and wide,
 * where the four rows fill the screen.
 */
export const CARDS = {
  A: "about",
  P: "projects",
  D: "photos",
  N: "anime",
  E: "experience",
  M: "music",
  W: "wow",
  G: "github",
  T: "workout",
  S: "steam",
  Y: "gallery",
} as const;

type Letter = keyof typeof CARDS;
export type CardName = (typeof CARDS)[Letter];

export const MAPS = {
  wide: `
    A A P P D D
    N N P P D D
    E E E M W W
    G G T S Y Y`,
  tablet: `
    A A D D
    P P D D
    P P N N
    E E E M
    W W G G
    T S Y Y`,
  phone: `
    A A
    A A
    A A
    P P
    P P
    P P
    P P
    D D
    D D
    D D
    E E
    E E
    E E
    W W
    W W
    N N
    N N
    M S
    M S
    G G
    G G
    T Y
    T Y`,
};
type Width = keyof typeof MAPS;

/** Who takes the place of a card with nothing to show, by preference. Without one here, any neighbor. */
const HEIRS: Partial<Record<Letter, string>> = { W: "D", M: "ES", S: "YM", T: "GY" };

/**
 * The map without the cards in `missing`, and with no hole where they were: a row that was only theirs
 * goes, unless the rows have a screen to fill, and in the others a card beside them grows into their cells.
 */
export function settle(map: string, missing: string, keepRows = false): string[][] {
  let rows = map.trim().split("\n").map((row) => row.trim().split(/\s+/));
  if (!keepRows) rows = rows.filter((row) => row.some((letter) => !missing.includes(letter)));

  const grow = (gone: string): boolean => {
    const present = [...new Set(rows.flat())].filter((letter) => !missing.includes(letter));
    const heir = [...(HEIRS[gone as Letter] ?? ""), ...present].find((letter) => present.includes(letter) && isBlock(rows, gone, letter));
    if (heir) rows = rows.map((row) => row.map((letter) => (letter === gone ? heir : letter)));
    return Boolean(heir);
  };
  // One card's cells may only make a block with a neighbor's after another card has gone.
  let waiting = [...missing].filter((letter) => rows.flat().includes(letter));
  for (let before = Infinity; waiting.length < before; ) {
    before = waiting.length;
    waiting = waiting.filter((letter) => !grow(letter));
  }
  return rows;
}

/** Whether the cells of the two letters make one rectangle. */
function isBlock(rows: string[][], one: string, other: string) {
  const cells = rows.flatMap((row, y) => row.flatMap((letter, x) => (letter === one || letter === other ? [{ x, y }] : [])));
  const xs = cells.map(({ x }) => x);
  const ys = cells.map(({ y }) => y);
  return cells.length === (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1);
}

/** The maps as the variables home.css reads, for the cards there are. */
export function gridAreas(missing: CardName[]): Record<`--${Width}`, string> {
  const letters = Object.keys(CARDS).filter((letter) => missing.includes(CARDS[letter as Letter])).join("");
  const areas = (width: Width) =>
    settle(MAPS[width], letters, width === "wide")
      .map((row) => `"${row.map((letter) => CARDS[letter as Letter]).join(" ")}"`)
      .join(" ");
  return { "--phone": areas("phone"), "--tablet": areas("tablet"), "--wide": areas("wide") };
}

/** The cards in the order the map of the phone shows them. */
export const CARDS_IN_ORDER = [...new Set(MAPS.phone.trim().split(/\s+/))].map((letter) => CARDS[letter as Letter]);

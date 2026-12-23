/**
 * Where each card of the home goes. A map is drawn with one letter per cell of the grid, the same letter
 * in every cell a card covers, for each of the three widths home.css knows: phone, tablet and wide,
 * where the four rows fill the screen.
 */
export const CARDS = {
  A: "about",
  H: "hello",
  P: "projects",
  W: "wow",
  E: "experience",
  G: "github",
  N: "anime",
  D: "photos",
  Y: "gallery",
  M: "music",
  S: "steam",
  T: "workout",
  K: "sky",
} as const;

type Letter = keyof typeof CARDS;
export type CardName = (typeof CARDS)[Letter];

const WIDTHS = ["phone", "tablet", "wide"] as const;

interface Arrangement extends Record<(typeof WIDTHS)[number], string> {
  /** Who takes the place of a card with nothing to show, by preference. Without one here, any neighbor. */
  heirs: Partial<Record<Letter, string>>;
}

export const ARRANGEMENTS = {
  a: {
    wide: `
      A A P P W W
      D D P P N N
      G G E E E M
      T T Y Y K S`,
    tablet: `
      A A A A
      P P N N
      P P W W
      E E E M
      D D G G
      T T K S
      Y Y Y Y`,
    phone: `
      A A
      A A
      P P
      P P
      P P
      P P
      E E
      E E
      E E
      W W
      W W
      N N
      N N
      M S
      M S
      D Y
      D Y
      G G
      G G
      T T
      T T
      K K`,
    heirs: { W: "N", M: "ES", S: "KM", T: "YG" },
  },
  b: {
    wide: `
      H H P P N N
      H H P P D S
      H H E E E M
      W W G G T Y`,
    tablet: `
      H H H H
      H H H H
      P P N N
      P P D S
      E E E M
      W W G G
      T T Y Y`,
    phone: `
      H H
      H H
      H H
      H H
      P P
      P P
      P P
      P P
      E E
      E E
      E E
      W W
      W W
      N N
      N N
      M S
      M S
      D Y
      D Y
      G G
      G G
      T T
      T T`,
    heirs: { W: "H", M: "E", S: "DM", T: "YG" },
  },
} satisfies Record<string, Arrangement>;

export type ArrangementName = keyof typeof ARRANGEMENTS;

/**
 * The map without the cards in `missing`, and with no hole where they were: a row that was only theirs
 * goes, unless the rows have a screen to fill, and in the others a card beside them grows into their cells.
 */
export function settle(map: string, missing: string, heirs: Arrangement["heirs"] = {}, keepRows = false): string[][] {
  let rows = map.trim().split("\n").map((row) => row.trim().split(/\s+/));
  if (!keepRows) rows = rows.filter((row) => row.some((letter) => !missing.includes(letter)));

  const grow = (gone: string): boolean => {
    const present = [...new Set(rows.flat())].filter((letter) => !missing.includes(letter));
    const heir = [...(heirs[gone as Letter] ?? ""), ...present].find((letter) => present.includes(letter) && isBlock(rows, gone, letter));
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

/** The arrangement as the variables home.css reads, for the cards there are. */
export function gridAreas(name: ArrangementName, missing: CardName[]): Record<`--${(typeof WIDTHS)[number]}`, string> {
  const { heirs, ...maps } = ARRANGEMENTS[name];
  const letters = Object.keys(CARDS).filter((letter) => missing.includes(CARDS[letter as Letter])).join("");
  const areas = (width: (typeof WIDTHS)[number]) =>
    settle(maps[width], letters, heirs, width === "wide")
      .map((row) => `"${row.map((letter) => CARDS[letter as Letter]).join(" ")}"`)
      .join(" ");
  return { "--phone": areas("phone"), "--tablet": areas("tablet"), "--wide": areas("wide") };
}

/** The cards of an arrangement, in the order the map of the phone shows them. */
export const cardsOf = (name: ArrangementName): CardName[] =>
  [...new Set(ARRANGEMENTS[name].phone.trim().split(/\s+/))].map((letter) => CARDS[letter as Letter]);

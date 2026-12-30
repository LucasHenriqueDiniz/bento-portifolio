/** Each letter is five columns of seven lamps, one byte a column, the top lamp first. From the machine of jikan-edge. */
const LETTERS: Record<string, string> = {
  $: "242a7f2a12", "-": "080808", "=": "141414", "!": "5f", 1: "427f40", 2: "4261514946", 3: "2141454b31", 4: "1814127f10",
  A: "7e1111117e", B: "7f49494936", C: "3e41414122", D: "7f4141221c", E: "7f49494941", F: "7f09090901", G: "3e4149497a", H: "7f0808087f",
  I: "417f41", K: "7f08142241", L: "7f40404040", M: "7f020c027f", N: "7f0408107f", O: "3e4141413e", P: "7f09090906", R: "7f09192946",
  S: "4649494931", T: "01017f0101", U: "3f4040403f", X: "6314081463", Y: "0708700807",
};

const COLUMNS = 76;

/** A board of lamps that spells a few words, in capitals. */
export function Display({ says }: { says: string }) {
  const columns = [...says].flatMap((letter) => (letter === " " ? [0, 0] : [...LETTERS[letter].match(/../g)!.map((byte) => parseInt(byte, 16)), 0]));
  const left = Math.floor((COLUMNS - columns.length) / 2);
  const lit = columns.flatMap((byte, x) => [0, 1, 2, 3, 4, 5, 6].filter((y) => (byte >> y) & 1).map((y) => `M${left + x + 0.5} ${y + 2.5}h.01`)).join("");
  return (
    <svg viewBox={`0 0 ${COLUMNS} 11`} className="station-display" focusable="false">
      <defs>
        <pattern id="station-lamps" width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx=".5" cy=".5" r=".36" fill="#33270f" />
        </pattern>
      </defs>
      <path d={`M0 0h${COLUMNS}v11H0z`} fill="url(#station-lamps)" />
      <path d={lit} stroke="#ffbf47" strokeWidth=".92" strokeLinecap="round" />
    </svg>
  );
}

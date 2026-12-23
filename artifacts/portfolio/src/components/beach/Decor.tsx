import type { ReactNode } from "react";

export type DecorKind = "parasol" | "ball" | "boat" | "palm" | "surfboard" | "castle" | "kite" | "bucket" | "starfish" | "ring" | "shell";

/** Five gores of a parasol, each hanging from the top to the scalloped edge, in the two colors by turns. */
const GORES = Array.from({ length: 5 }, (_, i) => {
  const left = 10 + 36 * i;
  const right = left + 36;
  const bend = (x: number) => (100 + (x - 100) * 0.7).toFixed(1);
  return `M100 14C${bend(left)} 24 ${left} 62 ${left} 104q18-15 36 0C${right} 62 ${bend(right)} 24 100 14Z`;
});

const PALM_LEAVES = [[-164, 1], [-128, 0.86], [-88, 0.8], [-46, 0.92], [-8, 1.04], [28, 0.84], [168, 0.84]];

// Everything on the beach is flat and in two colors: `--one` and `--two`, given by who puts it there.
const DRAWINGS: Record<DecorKind, { viewBox: string; art: ReactNode }> = {
  parasol: {
    viewBox: "0 0 200 270",
    art: (
      <>
        <path d="M97 40h6v230h-6z" fill="var(--wood)" />
        {GORES.map((d, i) => <path key={d} d={d} fill={i % 2 ? "var(--two)" : "var(--one)"} />)}
        <circle cx="100" cy="13" r="6" fill="var(--one)" />
      </>
    ),
  },
  ball: {
    viewBox: "0 0 100 100",
    art: (
      <>
        <circle cx="50" cy="50" r="50" fill="var(--two)" />
        {[0, 120, 240].map((turn) => (
          <path key={turn} transform={`rotate(${turn} 50 50)`} fill="var(--one)" d="M50 50C42 30 42 14 50 0A50 50 0 0 1 93.3 25C76 28 62 36 50 50Z" />
        ))}
        <circle cx="50" cy="50" r="8" fill="var(--two)" />
      </>
    ),
  },
  boat: {
    viewBox: "0 0 220 200",
    art: (
      <>
        <path d="M106 6h6v142h-6z" fill="var(--wood)" />
        <path d="M118 14c44 34 62 76 66 118h-66z" fill="var(--two)" />
        <path d="M100 34c-32 28-48 62-54 98h54z" fill="var(--one)" />
        <path d="M12 146h196c-8 34-30 50-52 50H62c-24 0-42-18-50-50z" fill="var(--one)" />
        <path d="M18 162h184l-5 12H24z" fill="var(--two)" />
      </>
    ),
  },
  palm: {
    viewBox: "0 0 300 420",
    art: (
      <>
        <path d="M150 118c-6 96-2 196-30 302h44c14-104 6-206 8-300z" fill="var(--wood)" />
        {PALM_LEAVES.map(([turn, size]) => (
          <path key={turn} transform={`translate(160 116) rotate(${turn}) scale(${size})`} fill="var(--leaf)" d="M0 0C38-44 96-44 148 4 98-10 44-8 0 14Z" />
        ))}
        <circle cx="146" cy="128" r="15" fill="#a3643a" />
        <circle cx="176" cy="132" r="15" fill="#a3643a" />
      </>
    ),
  },
  surfboard: {
    viewBox: "0 0 90 300",
    art: (
      <>
        <path d="M45 0c30 40 44 96 44 158 0 54-10 104-22 142H23C11 262 1 212 1 158 1 96 15 40 45 0z" fill="var(--one)" />
        <path d="M41 12h8v288h-8zM4 190h82l-3 24H7z" fill="var(--two)" />
      </>
    ),
  },
  castle: {
    viewBox: "0 0 200 200",
    art: (
      <>
        <path d="M97 4h6v64h-6z" fill="var(--wood)" />
        <path d="M103 6l44 15-44 15z" fill="var(--one)" />
        <path d="M58 200V64h16v14h16V64h20v14h16V64h16v136zM0 200v-92h14v13h15v-13h16v13h15v-13h14v92zM126 200v-92h14v13h15v-13h16v13h15v-13h14v92z" fill="var(--two)" />
        <path d="M82 200v-34a18 18 0 0 1 36 0v34z" fill="var(--one)" />
      </>
    ),
  },
  kite: {
    viewBox: "0 0 160 260",
    art: (
      <>
        <path d="M80 0l56 70-56 82-56-82z" fill="var(--one)" />
        <path d="M80 0l56 70H24zM80 152V70H24z" fill="var(--two)" fillRule="evenodd" />
        <path d="M80 152c-26 26 30 40 4 68-12 14-8 26 2 38" fill="none" stroke="var(--one)" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  bucket: {
    viewBox: "0 0 160 170",
    art: (
      <>
        <path d="M30 56C30 2 130 2 130 56" fill="none" stroke="var(--two)" strokeWidth="8" strokeLinecap="round" />
        <path d="M18 54h124l-16 104c-1 7-6 12-13 12H47c-7 0-12-5-13-12z" fill="var(--one)" />
        <path d="M24 92h112l-5 30H29z" fill="var(--two)" />
        <rect x="10" y="46" width="140" height="18" rx="9" fill="var(--one)" />
      </>
    ),
  },
  starfish: {
    viewBox: "0 0 120 116",
    art: (
      <>
        <path d="M60 8q7 0 9 8l7 22q1 3 4 3l23 1q9 1 11 7t-5 12L91 76q-3 2-2 5l7 22q2 8-3 12t-13-1L62 101q-2-2-5 0l-18 13q-8 5-13 1t-3-12l7-22q1-3-2-5L10 61q-7-6-5-12t11-7l23-1q3 0 4-3l7-22q2-8 10-8z" fill="var(--one)" />
        <path d="M60 32v.01M60 46v.01M38 54h.01M82 54h.01M46 84h.01M74 84h.01M60 66h.01" stroke="var(--two)" strokeWidth="7" strokeLinecap="round" />
      </>
    ),
  },
  shell: {
    viewBox: "0 0 120 100",
    art: (
      <>
        <path d="M60 96L8 52C2 24 26 4 60 4s58 20 52 48z" fill="var(--one)" />
        <path d="M60 94L26 24M60 94L46 12M60 94L74 12M60 94L94 24" fill="none" stroke="var(--two)" strokeWidth="5" strokeLinecap="round" />
        <path d="M44 84h32l6 12H38z" fill="var(--two)" />
      </>
    ),
  },
  ring: {
    viewBox: "0 0 140 140",
    art: (
      <>
        <circle cx="70" cy="70" r="50" fill="none" stroke="var(--two)" strokeWidth="38" />
        <circle cx="70" cy="70" r="50" fill="none" stroke="var(--one)" strokeWidth="38" strokeDasharray="39.27 39.27" transform="rotate(-22 70 70)" />
      </>
    ),
  },
};

interface DecorProps {
  kind: DecorKind;
  colors?: [string, string];
  className?: string;
}

/** Something lying around on the beach. Only decoration: screen readers skip it. */
export function Decor({ kind, colors = ["#ff6542", "#fffaf0"], className = "" }: DecorProps) {
  const { viewBox, art } = DRAWINGS[kind];
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      className={`beach-decor ${className}`}
      style={{ ["--one" as string]: colors[0], ["--two" as string]: colors[1] }}
    >
      {art}
    </svg>
  );
}

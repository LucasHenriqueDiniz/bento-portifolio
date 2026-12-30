import { memo, useState, type ReactNode } from "react";

const INK = "#3d141b";

/** An advert is 156 by 146: its words above and its picture under them. */
interface Poster {
  words: { pt: [string, string]; en: [string, string] };
  paper: string;
  ink: string;
  x: number;
  y: number;
  tilt: number;
  art: ReactNode;
}

const POSTERS: Poster[] = [
  {
    words: { pt: ["Meias", "para peixe"], en: ["Socks", "for fish"] },
    paper: "#35b5c9",
    ink: "#fffdfb",
    x: 58,
    y: 78,
    tilt: -2,
    art: (
      <>
        <circle cx="26" cy="72" r="5" fill="#fffdfb" opacity="0.7" />
        <circle cx="17" cy="90" r="3.5" fill="#fffdfb" opacity="0.7" />
        <path d="M112 96 142 76Q147 98 142 120Z" fill="#f2872e" />
        <ellipse cx="78" cy="98" rx="43" ry="25" fill="#ffa53d" />
        <path d="M66 75Q82 58 96 77Z" fill="#f2872e" />
        <path d="M62 82Q72 98 62 114" fill="none" stroke="#e07a22" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="92" r="6.5" fill="#fff" />
        <circle cx="48.5" cy="92.5" r="3.2" fill={INK} />
        <path d="M37 104Q43 109 49 105" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        {[68, 94].map((x) => (
          <g key={x} transform={`translate(${x} 116)`}>
            <path d="M-7 0H7V13Q7 24-4 24H-13Q-17 24-17 19-17 15-12 14L-7 12Z" fill="#fffdfb" />
            <path d="M-7 5H7M-7 11H7" stroke="#d2342c" strokeWidth="3" />
          </g>
        ))}
      </>
    ),
  },
  {
    words: { pt: ["Você ganhou", "uma pedra!"], en: ["You won", "a rock!"] },
    paper: "#ffc845",
    ink: INK,
    x: 221,
    y: 76,
    tilt: 1.5,
    art: (
      <>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M78 102 71 52H85Z" fill="#ffe08f" transform={`rotate(${i * 30 + 15} 78 102)`} />)}
        <path d="M32 134Q28 106 48 88 66 70 92 76 122 82 126 112 128 128 122 134Z" fill="#9aa0ad" />
        <path d="M48 88Q66 70 92 76L84 92 58 98Z" fill="#b9bec9" />
        <path d="M84 134 92 76 110 82 104 134Z" fill="#d2342c" />
        <path d="M98 80Q72 56 72 76 74 88 98 80 122 88 124 74 120 56 98 80Z" fill="#ea5147" />
        <circle cx="98" cy="80" r="7" fill="#b3251f" />
        <circle cx="52" cy="112" r="3.5" fill={INK} />
        <circle cx="70" cy="112" r="3.5" fill={INK} />
        <path d="M57 119Q61 123 65 119" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
  {
    words: { pt: ["Batata solteira", "busca molho"], en: ["Lonely potato", "seeks gravy"] },
    paper: "#f7a8bd",
    ink: "#57202a",
    x: 384,
    y: 79,
    tilt: -1.2,
    art: (
      <>
        <path d="M24 74c-6-9-18-1-10 8l10 9 10-9c8-9-4-17-10-8Z" fill="#d2342c" />
        <path d="M134 98c-4-7-14-1-8 6l8 7 8-7c6-7-4-13-8-6Z" fill="#d2342c" />
        <path d="M44 106Q40 66 76 64 112 60 114 98 118 138 80 138 48 138 44 106Z" fill="#d99b52" />
        <path d="M56 78Q66 68 80 68" fill="none" stroke="#eebb7a" strokeWidth="6" strokeLinecap="round" />
        <circle cx="100" cy="84" r="3" fill="#b0732f" />
        <circle cx="58" cy="122" r="3.5" fill="#b0732f" />
        <circle cx="98" cy="124" r="2.5" fill="#b0732f" />
        <path d="M56 96Q63 88 70 96M84 96Q91 88 98 96" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M56 95 51 91M70 95 73 90M84 95 81 90M98 95 103 91" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="56" cy="106" r="6" fill="#f2872e" opacity="0.55" />
        <circle cx="98" cy="106" r="6" fill="#f2872e" opacity="0.55" />
        <path d="M66 110Q77 124 88 110Z" fill="#a9201c" />
      </>
    ),
  },
  {
    words: { pt: ["Baixe", "mais sopa"], en: ["Download", "more soup"] },
    paper: "#fffdfb",
    ink: "#b3251f",
    x: 60,
    y: 226,
    tilt: 1.5,
    art: (
      <>
        <path d="M52 78Q44 70 52 62M78 76Q70 68 78 60M104 78Q96 70 104 62" fill="none" stroke="#f1cbbd" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="78" cy="88" rx="52" ry="11" fill="#c22a23" />
        <ellipse cx="78" cy="88" rx="44" ry="7.5" fill="#ffa53d" />
        <circle cx="62" cy="87" r="4" fill="#38894f" />
        <circle cx="90" cy="89" r="4" fill="#ffd25e" />
        <path d="M26 89Q30 128 60 130H96Q126 128 130 89 104 101 78 101 50 101 26 89Z" fill="#d2342c" />
        <rect x="47" y="104" width="62" height="28" rx="14" fill="#2f7a45" />
        <path d="M78 109V121M71 116 78 123 85 116" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    words: { pt: ["Patos odeiam", "este truque"], en: ["Ducks hate", "this trick"] },
    paper: "#5b4bb8",
    ink: "#ffd25e",
    x: 222,
    y: 228,
    tilt: -1.5,
    art: (
      <>
        <path d="M38 146Q34 112 60 106 98 100 116 122L132 114Q132 136 122 146Z" fill="#fffdfb" />
        <path d="M72 124Q92 116 106 130 92 142 72 134Z" fill="#e8dccf" />
        <circle cx="60" cy="88" r="25" fill="#fffdfb" />
        <path d="M40 90Q14 88 14 97 18 105 42 102Z" fill="#ffa53d" />
        <path d="M18 97H40" stroke="#c96a14" strokeWidth="2.5" />
        <circle cx="54" cy="84" r="4" fill={INK} />
        <path d="M43 73 61 80" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M92 66 88 78 98 76 94 88M112 74 104 84 114 86 106 96" fill="none" stroke="#ff7a6b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    words: { pt: ["Casa própria", "para lesmas"], en: ["Houses", "for slugs"] },
    paper: "#a9d86e",
    ink: "#1f4d2d",
    x: 384,
    y: 226,
    tilt: 1.2,
    art: (
      <>
        <rect x="-19" y="126" width="194" height="20" fill="#6fae45" />
        <circle cx="106" cy="98" r="34" fill="#c4703a" />
        <circle cx="106" cy="98" r="22" fill="none" stroke="#96491f" strokeWidth="6" strokeDasharray="106 40" />
        <rect x="120" y="58" width="11" height="18" fill="#96491f" />
        <path d="M94 131V112Q94 102 104 102 114 102 114 112V131Z" fill="#57202a" />
        <circle cx="110" cy="118" r="2" fill="#ffd25e" />
        <circle cx="88" cy="88" r="7.5" fill="#ffe08f" stroke="#96491f" strokeWidth="2.5" />
        <circle cx="122" cy="90" r="7.5" fill="#ffe08f" stroke="#96491f" strokeWidth="2.5" />
        <path d="M10 131Q16 122 26 122L28 100Q30 90 39 92 47 94 45 104L43 116Q56 120 66 131Z" fill="#f2b84b" />
        <path d="M33 94 27 78M41 94 45 78" stroke="#f2b84b" strokeWidth="4" strokeLinecap="round" />
        <circle cx="27" cy="77" r="5" fill="#fff" />
        <circle cx="45" cy="77" r="5" fill="#fff" />
        <circle cx="29" cy="77" r="2.5" fill={INK} />
        <circle cx="47" cy="77" r="2.5" fill={INK} />
        <path d="M36 104Q41 107 44 102" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
];

/** The letters are about this much of their size, so the longer line of an advert decides how large its words are. */
const LETTER = 0.6;

function Advert({ poster, isEn }: { poster: Poster; isEn: boolean }) {
  const { paper, ink, x, y, tilt, art } = poster;
  const lines = poster.words[isEn ? "en" : "pt"];
  const size = Math.min(23, 142 / (Math.max(...lines.map((line) => line.length)) * LETTER));
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt} 78 73)`}>
      <rect x="2" y="4" width="156" height="146" rx="9" fill="#57202a" opacity="0.18" />
      <rect width="156" height="146" rx="9" fill={paper} />
      <g transform="translate(78 143) scale(0.8) translate(-78 -143)">{art}</g>
      <text textAnchor="middle" fill={ink} fontSize={size} fontWeight="800" letterSpacing="-0.01em">
        <tspan x="74" y={16 + size * 0.7}>{lines[0]}</tspan>
        <tspan x="78" y={16 + size * 1.75}>{lines[1]}</tspan>
      </text>
      {/* The cross of every advert there ever was. */}
      <circle cx="148" cy="8" r="10" fill="#fffdfb" stroke={INK} strokeWidth="2" />
      <path d="M144 4 152 12M152 4 144 12" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

const around = (count: number, from = 0) => Array.from({ length: count }, (_, i) => from + (360 / count) * i);

/** Each kind is about 100 units wide, with its middle at 0,0. */
const FLOWERS = [
  <>
    {around(12).map((turn) => <ellipse key={turn} cy="-31" rx="9.5" ry="19" fill="#fffdfb" stroke="#f3d5c8" transform={`rotate(${turn})`} />)}
    <circle r="16" fill="#ffbf3c" />
    <circle r="16" fill="none" stroke="#e89a1c" strokeWidth="3" strokeDasharray="2 5" />
  </>,
  <>
    {around(8).map((turn) => <path key={turn} d="M0 0C-20-18-19-42-9-48-4-51-3-45 0-45 3-45 4-51 9-48 19-42 20-18 0 0Z" fill="#f9709a" stroke="#d94a78" strokeWidth="1.5" transform={`rotate(${turn})`} />)}
    <circle r="12" fill="#ffd25e" />
    <circle r="6" fill="#e89a1c" />
  </>,
  <>
    {around(14).map((turn) => <path key={turn} d="M-9-14Q-11-38 0-50 11-38 9-14Z" fill="#ffb01f" transform={`rotate(${turn})`} />)}
    {around(14, 13).map((turn) => <path key={turn} d="M-7-12Q-9-32 0-42 9-32 7-12Z" fill="#ffd25e" transform={`rotate(${turn})`} />)}
    <circle r="19" fill="#6b3a22" />
    <circle r="12" fill="none" stroke="#99592f" strokeWidth="4" strokeDasharray="3 4" />
  </>,
  <>
    {[[7, 27, 20, "#d2342c", 0], [6, 16, 17, "#ea5147", 25], [4, 7, 13, "#f87c6c", 10]].map(([count, out, size, fill, from]) =>
      around(Number(count), Number(from)).map((turn) => <circle key={`${out}-${turn}`} cy={-Number(out)} r={size} fill={String(fill)} stroke="#a9201c" strokeWidth="1.5" transform={`rotate(${turn})`} />)
    )}
    <circle r="7" fill="#ffd25e" />
  </>,
  <>
    {around(5, 36).map((turn) => <circle key={turn} cy="-26" r="22" fill="#8f6be0" stroke="#6d48c2" strokeWidth="1.5" transform={`rotate(${turn})`} />)}
    {around(5, 36).map((turn) => <path key={turn} d="M0-4Q-7-20 0-32 7-20 0-4Z" fill="#e5d8ff" transform={`rotate(${turn})`} />)}
    <circle r="9" fill="#ffd25e" />
  </>,
];

const ROWS = 5;
const IN_A_ROW = 6;
/** From the ground up, and along each row the way a vine goes: there and back. */
const SPOTS = Array.from({ length: ROWS * IN_A_ROW }, (_, n) => {
  const row = Math.floor(n / IN_A_ROW);
  const step = n % IN_A_ROW;
  return { x: 40 + (520 / IN_A_ROW) * ((row % 2 ? IN_A_ROW - 1 - step : step) + 0.5), y: 390 - (332 / ROWS) * (row + 0.5), kind: (n * 2 + row) % FLOWERS.length };
});

/** The flowers that take the place of the adverts. All the leaves go under all the flowers. */
const Flowers = memo(function Flowers() {
  return (
    <>
      <defs>
        {FLOWERS.map((flower, kind) => <g key={kind} id={`town-flower-${kind}`}>{flower}</g>)}
        <g id="town-leaves">
          <ellipse rx="60" ry="50" fill="#2f7a45" />
          {[42, 138, 222, 318, 90, 270].map((turn) => (
            <g key={turn} transform={`rotate(${turn})`}>
              <path d="M20-20Q58-24 74 0 58 24 20 20Z" fill={turn % 4 ? "#2f7a45" : "#38894f"} />
              <path d="M28 0H66" stroke="#57a86a" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
      </defs>
      {[true, false].map((leaves) =>
        SPOTS.map(({ x, y, kind }, n) => (
          <g key={`${leaves}-${n}`} transform={`translate(${x} ${y}) scale(${leaves ? 0.9 : 0.88}) rotate(${leaves ? 0 : (n * 47) % 30})`}>
            <use href={leaves ? "#town-leaves" : `#town-flower-${kind}`} className="town-bloom" style={{ ["--n" as string]: n }} />
          </g>
        ))
      )}
    </>
  );
});

/**
 * The billboard of heartopia.guide's support page and its made-up adverts. Flowers take their place while `inBloom`:
 * what is given on Ko-fi turns the adverts of that site off.
 */
export function Billboard({ isEn, inBloom }: { isEn: boolean; inBloom: boolean }) {
  // The flowers come the first time they are asked for: most visits never see them.
  const [hasBloomed, setHasBloomed] = useState(false);
  if (inBloom && !hasBloomed) setHasBloomed(true);
  return (
    <svg viewBox="22 10 556 478" className="town-billboard" data-bloom={inBloom || undefined} focusable="false">
      {[96, 480].map((x) => (
        <g key={x}>
          <path d={`M${x} 380h26v102h-26z`} fill="#96491f" />
          <path d={`M${x} 380h9v102h-9z`} fill="#b56234" />
          <rect x={x - 8} y="470" width="42" height="16" rx="6" fill="#7a3b2a" />
        </g>
      ))}
      {[150, 300, 450].map((x) => (
        <g key={x} transform={`translate(${x} 58)`}>
          <path d="M0 6V-20Q0-30 12-30" fill="none" stroke="#57202a" strokeWidth="6" strokeLinecap="round" />
          <path d="M8-38H26L34-20H4Z" fill="#ffbf3c" />
          <ellipse cx="19" cy="-19" rx="15" ry="5" fill="#fff3c9" />
        </g>
      ))}
      <rect x="40" y="63" width="520" height="332" rx="16" fill="#7a3b2a" />
      <rect x="40" y="58" width="520" height="332" rx="16" fill="#b56234" />
      <path d="M54 66H546" stroke="#d2834f" strokeWidth="5" strokeLinecap="round" />
      <rect x="54" y="72" width="492" height="304" rx="8" fill="#7a3b2a" />
      {[0, 1, 2, 3, 4].map((plank) => <rect key={plank} x="56" y={74 + plank * 60.2} width="488" height="58" rx="4" fill="#a3542b" />)}
      {POSTERS.map((poster) => <Advert key={poster.paper} poster={poster} isEn={isEn} />)}
      <path className="town-beams" d="M151 38h36l62 340H89zM301 38h36l62 340H239zM451 38h36l62 340H389z" fill="#fff3c9" />
      {[[49, 67], [551, 67], [49, 381], [551, 381]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#57202a" />)}
      {hasBloomed && <Flowers />}
    </svg>
  );
}

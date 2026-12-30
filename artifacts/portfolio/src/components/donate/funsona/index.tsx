import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { SiBuymeacoffee, SiKofi, SiPaypal, SiPix } from "react-icons/si";
import { Stand } from "@/components/beach/Stand";
import { Crab } from "@/components/crab/Crab";
import type { WayId } from "../Ways";
import type { World, WorldPart } from "../world";
import { Land } from "./Fair";

/** The roof of the tent, its stripes going up to the point, and the name in the letters of its logo. */
function Roof() {
  const at = (n: number) => 10 + n * 48;
  return (
    <>
      <svg className="fair-roof" viewBox="0 -34 500 166" preserveAspectRatio="none" focusable="false">
        <path d="M250-30v44" stroke="#fff6fb" strokeWidth="5" strokeLinecap="round" />
        <path className="fair-flag" d="M253-30l42 12-42 14z" fill="#ffc24d" />
        {Array.from({ length: 10 }, (_, n) => (
          <g key={n} fill={n % 2 ? "#fff0f8" : "#7a5cff"}>
            <path d={`M250 8Q${250 + (at(n) - 250) * 0.44} 72 ${at(n)} 100H${at(n + 1)}Q${250 + (at(n + 1) - 250) * 0.44} 72 250 8Z`} />
            <path d={`M${at(n)} 100h48v10a24 20 0 0 1-48 0z`} />
          </g>
        ))}
        <path d="M10 98h480v7H10z" fill="#ffc24d" />
        <path d="M10 105h480v7H10z" fill="#2a1145" opacity="0.14" />
      </svg>
      <p className="fair-name">
        FunSona<i />
      </p>
    </>
  );
}

const VISIONS: Record<WayId, { icon: IconType; color: string }> = {
  pix: { icon: SiPix, color: "#bff7ee" },
  kofi: { icon: SiKofi, color: "#ffd3d2" },
  paypal: { icon: SiPaypal, color: "#cfe6ff" },
  buymeacoffee: { icon: SiBuymeacoffee, color: "#fff2a0" },
};

/** What the ball shows: the way to give under the pointer, a heart when it was chosen, and until then a question. */
function Ball({ pointed, isGlad }: Pick<WorldPart, "pointed" | "isGlad">) {
  const vision = !isGlad && pointed ? VISIONS[pointed] : null;
  const Icon = vision?.icon;
  return (
    <svg className="fair-ball" viewBox="-14 -14 148 158" focusable="false" data-lit={isGlad || !!pointed || undefined}>
      <defs>
        <radialGradient id="fair-glass" cx="0.38" cy="0.3" r="0.8">
          <stop stopColor="#f3e2ff" />
          <stop offset="0.4" stopColor="#b48bff" />
          <stop offset="1" stopColor="#4a1fa8" />
        </radialGradient>
      </defs>
      <circle className="fair-halo" cx="60" cy="58" r="70" fill="#c9a0ff" />
      <path d="M22 134q-6-2-4-8 10-22 42-22t42 22q2 6-4 8z" fill="#ffc24d" />
      <path d="M22 134q-6-2-4-8h84q2 6-4 8z" fill="#d98f1a" />
      <circle cx="60" cy="58" r="54" fill="url(#fair-glass)" />
      <path className="fair-mist" d="M14 72q20-20 44-6t48-8M20 90q24-12 42 0t36-4" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.28" />
      <g className="fair-vision" key={isGlad ? "heart" : (pointed ?? "open")}>
        {Icon ? (
          <Icon x={34} y={32} size={52} color={vision.color} />
        ) : isGlad ? (
          <path d="M60 88C34 68 28 54 36 44 44 36 56 40 60 50 64 40 76 36 84 44 92 54 86 68 60 88Z" fill="#ff4f86" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        ) : (
          <text x="60" y="79" textAnchor="middle" fill="#fff">
            ?
          </text>
        )}
      </g>
      <path d="M24 44Q30 24 48 17" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/** A deck of cards, for whoever does not trust the ball. */
function Cards() {
  return (
    <svg className="fair-cards" viewBox="0 0 110 96" focusable="false">
      {[
        { turn: -20, x: 26, color: "#5ce1f2" },
        { turn: -3, x: 52, color: "#ff6b95" },
        { turn: 15, x: 78, color: "#ffc24d" },
      ].map(({ turn, x, color }) => (
        <g key={x} transform={`translate(${x} 96) rotate(${turn})`}>
          <path d="M-19-84h38q5 0 5 5V6h-48v-85q0-5 5-5z" fill="#fff6fb" />
          <path d="M-15-76h30v70h-30z" fill={color} />
          <path d="M0-60l4.6 10.6 11.4 1-8.6 7.6 2.6 11.2-10-6-10 6 2.6-11.2-8.6-7.6 11.4-1z" fill="#fff6fb" />
        </g>
      ))}
    </svg>
  );
}

const TURBAN = (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M124 58Q108 20 134-8 152 22 134 60Z" fill="#7de9f6" />
    <path d="M129 52Q124 22 135 2" fill="none" stroke="#38c6da" strokeWidth="4" />
    <path d="M62 98Q50 46 96 38 120 26 146 38 190 46 178 98 150 80 120 80T62 98Z" fill="#ff6b95" />
    <path d="M66 82Q92 44 146 40M64 94Q104 58 172 66M96 80Q136 70 178 86" fill="none" stroke="#d93f72" strokeWidth="5" />
    <circle cx="120" cy="70" r="14" fill="#ffc24d" />
    <circle cx="120" cy="70" r="8.5" fill="#7a5cff" />
    <path d="M117 66.5h.01" stroke="#fff" strokeWidth="5" />
  </g>
);

const CONFETTI = ["#ff6b95", "#ffc24d", "#5ce1f2", "#7a5cff", "#ffffff"];

/** The tent of the fortune-teller, where the ways to give are the answers of a personality quiz. */
function Counter({ isEn, pointed, isGlad, children }: WorldPart & { children: ReactNode }) {
  return (
    <div className="cause-world-counter fair-tent">
      <Stand
        over={<Roof />}
        behind={
          <>
            <Cards />
            <Crab alive mood={isGlad ? "happy" : pointed ? "point" : "calm"} wears={TURBAN} />
            <Ball pointed={pointed} isGlad={isGlad} />
          </>
        }
      >
        {/* The question and the answer take the same place, so nothing moves under the pointer. */}
        <p className="fair-ask">
          <span data-off={isGlad || undefined}>{isEn ? "Which way of helping is so you?" : "Qual jeito de ajudar combina com você?"}</span>
          <span data-off={!isGlad || undefined} aria-hidden={!isGlad}>
            {isEn ? "Your result: a heart of gold!" : "Seu resultado: coração de ouro!"}
          </span>
        </p>
        {children}
      </Stand>
      {isGlad && (
        <div className="fair-confetti" aria-hidden="true">
          {Array.from({ length: 30 }, (_, n) => <i key={n} style={{ ["--n" as string]: n, left: `${(n * 37) % 100}%`, background: CONFETTI[n % CONFETTI.length] }} />)}
        </div>
      )}
    </div>
  );
}

const LEVELS = [
  { label: ["Lenda", "Legend"], color: "#ffc24d", ink: "#4a2a00" },
  { label: ["Gente boa", "Sweetheart"], color: "#ff6b95", ink: "#4a0420" },
  { label: ["Curioso", "Curious"], color: "#a08aff", ink: "#1d0f52" },
  { label: ["Tímido", "Shy"], color: "#5ce1f2", ink: "#04353d" },
];

const BALLOONS = [
  { x: 24, y: 74, color: "#ff6b95" },
  { x: 60, y: 40, color: "#7a5cff" },
  { x: 86, y: 92, color: "#ffc24d" },
];

/** The strength game: it goes up as somebody chooses a way to give, and rings the bell when they do. */
function Aside({ isEn, pointed, isGlad }: WorldPart) {
  return (
    <div className="cause-world-aside fair-aside" aria-hidden="true">
      <svg className="fair-striker" viewBox="0 0 330 372" focusable="false" data-at={isGlad ? "bell" : pointed ? "kind" : undefined}>
        <g className="fair-balloons">
          {BALLOONS.map(({ x, y, color }) => (
            <g key={x}>
              <path d={`M${x} ${y + 34}Q${x + 8} ${y + 120} 74 316`} fill="none" stroke="currentColor" strokeWidth="2.5" />
              <path d={`M${x - 6} ${y + 39}l6-9 6 9z`} fill={color} />
              <ellipse cx={x} cy={y} rx="27" ry="33" fill={color} />
              <path d={`M${x - 14} ${y - 6}q2-13 11-17`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
            </g>
          ))}
        </g>
        <path d="M60 372q2-26 22-28h176q20 2 22 28z" fill="#5a2fd0" />
        <path d="M66 352q6-8 16-8h176q10 0 16 8z" fill="#7a5cff" />
        <path d="M112 78h124v270H112z" fill="#fff6fb" />
        <path d="M100 68h148v16H100z" fill="#ff1a66" />
        {LEVELS.map(({ label, color, ink }, n) => (
          <g key={label[1]}>
            <path d={`M143 ${94 + n * 61}h87v53h-87z`} fill={color} />
            <text x="186.5" y={94 + n * 61 + 32} textAnchor="middle" fill={ink} fontSize={label[isEn ? 1 : 0].length > 8 ? 14.5 : 16.5}>
              {label[isEn ? 1 : 0]}
            </text>
          </g>
        ))}
        <path d="M121 92h16v248h-16z" fill="#2a1145" />
        <g className="fair-puck">
          <rect x="115" y="318" width="28" height="18" rx="7" fill="#ff1a66" />
          <path d="M121 323h16" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        </g>
        <g className="fair-bell">
          <path d="M129 12q28 2 30 38l8 12H91l8-12q2-36 30-38z" fill="#ffc24d" />
          <path d="M129 12q28 2 30 38l8 12h-22q4-34-16-50z" fill="#e09a1c" />
          <circle cx="129" cy="10" r="7" fill="#e09a1c" />
        </g>
        <path className="fair-ding" d="M74 20l-20-9M70 44H48M184 20l20-9M188 44h22" fill="none" stroke="#ffc24d" strokeWidth="7" strokeLinecap="round" />
        {/* The hammer, resting on the pad. */}
        <g transform="rotate(24 286 300)">
          <path d="M281 238h10v116h-10z" fill="#c97f3a" />
          <rect x="256" y="216" width="60" height="38" rx="9" fill="#ff6b95" />
          <path d="M256 225q0-9 9-9h5v38h-5q-9 0-9-9zM316 225q0-9-9-9h-5v38h5q9 0 9-9z" fill="#ffc24d" />
        </g>
      </svg>
    </div>
  );
}

/** FunSona: a fair, by day with a sky of cotton candy and at night with its lights on. */
export const funsona: World = { Land, Aside, Counter };

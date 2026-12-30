import type { ReactNode } from "react";
import { Stand } from "@/components/beach/Stand";
import { Crab } from "@/components/crab/Crab";
import type { World, WorldPart } from "../world";
import { Beaver } from "./Beaver";
import { Billboard } from "./Billboard";
import { Land } from "./Town";

/** What the stand serves here: the soup of the billboard. */
function Soup() {
  return (
    <svg viewBox="16 52 124 84" className="town-soup" focusable="false">
      <path className="town-steam" d="M52 78Q44 70 52 62M78 76Q70 68 78 60M104 78Q96 70 104 62" fill="none" stroke="#fff3e0" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="78" cy="88" rx="52" ry="11" fill="#c22a23" />
      <ellipse cx="78" cy="88" rx="44" ry="7.5" fill="#ffa53d" />
      <circle cx="62" cy="87" r="4" fill="#38894f" />
      <circle cx="90" cy="89" r="4" fill="#ffd25e" />
      <path d="M26 89Q30 128 60 130H96Q126 128 130 89 104 101 78 101 50 101 26 89Z" fill="#d2342c" />
      <path d="M78 124C65 114 61 107 67 103 72 100 77 103 78 107 79 103 84 100 89 103 95 107 91 114 78 124Z" fill="#fffdfb" />
    </svg>
  );
}

const STEMS = [
  { x: 24, y: 34, turn: -16, color: "#fffdfb" },
  { x: 46, y: 20, turn: -2, color: "#f9709a" },
  { x: 68, y: 32, turn: 14, color: "#ffbf3c" },
];

/** A box of flowers, on the ground at each side of the stand. */
function Planter({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="-6 0 104 116" className={`town-planter town-planter-${side}`} focusable="false">
      {STEMS.map(({ x, y, turn, color }) => (
        <g key={x}>
          <path d={`M46 76Q${x} 66 ${x} ${y}`} fill="none" stroke="#2f7a45" strokeWidth="5" strokeLinecap="round" />
          <g transform={`translate(${x} ${y}) rotate(${turn})`}>
            {[0, 72, 144, 216, 288].map((petal) => <circle key={petal} cy="-10" r="9" fill={color} transform={`rotate(${petal})`} />)}
            <circle r="6.5" fill={color === "#ffbf3c" ? "#96491f" : "#ffd25e"} />
          </g>
        </g>
      ))}
      <path d="M8 78Q4 58 22 60 30 46 46 56 62 44 70 60 90 56 86 78Z" fill="#38894f" />
      <path d="M22 72Q26 62 36 66M58 68Q66 60 76 68" fill="none" stroke="#57a86a" strokeWidth="4" strokeLinecap="round" />
      <path d="M4 80H88L80 114H12Z" fill="#c4703a" />
      <path d="M7 92H85M10 104H82" stroke="#96491f" strokeWidth="2.5" />
      <rect x="-1" y="74" width="94" height="11" rx="5" fill="#d98a4c" />
    </svg>
  );
}

const PETALS = ["#f9709a", "#ffbf3c", "#ea5147", "#fffdfb", "#8f6be0"];

/** The stand of the town: the crab came from its beach to help the beaver. */
function Counter({ isGlad, pointed, children }: WorldPart & { children: ReactNode }) {
  return (
    <div className="cause-world-counter town-stand">
      <Planter side="left" />
      <Planter side="right" />
      <Stand
        over={
          <div className="town-sign">
            <img src="/heartopia/heart.webp" alt="" width={178} height={121} data-glad={isGlad || undefined} />
            <span>heartopia.guide</span>
          </div>
        }
        behind={
          <>
            <Crab alive mood={isGlad ? "happy" : pointed ? "point" : "wave"} />
            <Soup />
            <Beaver isGlad={isGlad} />
          </>
        }
      >
        {children}
      </Stand>
      {isGlad && (
        <div className="town-petals" aria-hidden="true">
          {Array.from({ length: 22 }, (_, n) => (
            <svg key={n} viewBox="0 0 20 14" style={{ ["--n" as string]: n, left: `${(n * 37) % 100}%` }}>
              <path d="M1 8Q6-2 19 3 16 14 6 13 2 12 1 8Z" fill={PETALS[n % PETALS.length]} />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
}

const BUTTERFLIES = ["#5ab0e0", "#ffbf3c"];

function Aside({ isEn, pointed }: WorldPart) {
  return (
    <div className="cause-world-aside town-aside" aria-hidden="true">
      <Billboard isEn={isEn} inBloom={pointed === "kofi"} />
      {BUTTERFLIES.map((color, n) => (
        <span key={color} className={`town-butterfly town-butterfly-${n}`}>
          <svg viewBox="-20 -18 40 36" focusable="false">
            <path d="M0-2Q-18-22-20-6-18 4 0 2-14 8-10 16-2 18 0 4 2 18 10 16 14 8 0 2 18 4 20-6 18-22 0-2Z" fill={color} />
            <path d="M0-9V10" stroke="#3d141b" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Heartopia: the town square and the billboard that its readers take down with flowers. */
export const heartopia: World = { Land, Aside, Counter };

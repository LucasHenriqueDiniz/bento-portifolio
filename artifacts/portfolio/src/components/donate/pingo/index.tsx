import type { ReactNode } from "react";
import { Crab } from "@/components/crab/Crab";
import type { WayId } from "../Ways";
import type { World, WorldPart } from "../world";

/** The mountains of pingoestudos.com's front page, once in the middle and once more on each side of a wide screen. */
function Land() {
  return (
    <div className="cause-world-land">
      <svg className="cause-world-row" viewBox="0 0 3600 330" focusable="false">
        <defs>
          <g id="quiz-peaks">
            <path className="quiz-peak" d="M-120 330L150 60 214 136 276 70 540 330Z" />
            <path className="quiz-cap" d="M150 60L214 136 184 162 150 124 120 156 88 122Z" />
            <path className="quiz-peak quiz-peak-far" d="M380 330L600 172 664 228 742 150 980 330Z" />
            <path className="quiz-peak" d="M940 330L1160 100 1214 156 1320 20 1600 330Z" />
            <path className="quiz-cap" d="M1320 20L1398 129 1360 146 1322 106 1290 142 1246 115Z" />
          </g>
        </defs>
        {[-600, 1080, 2760].map((x) => <use key={x} href="#quiz-peaks" x={x} />)}
      </svg>
      <svg className="quiz-aurora" viewBox="0 0 1440 430" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id="quiz-green" x2="0" y2="1">
            <stop stopColor="#5ef2b8" stopOpacity="0" />
            <stop offset="1" stopColor="#5ef2b8" stopOpacity="0.66" />
          </linearGradient>
          <linearGradient id="quiz-violet" x2="0" y2="1">
            <stop stopColor="#9a7bff" stopOpacity="0" />
            <stop offset="1" stopColor="#9a7bff" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path fill="url(#quiz-violet)" d="M0 60C220 0 330 120 560 90S980-20 1180 40 1380 90 1440 60V250C1340 300 1260 210 1080 220S800 330 560 290 230 200 0 280Z" />
        <path fill="url(#quiz-green)" d="M0 150C180 90 360 230 600 170S1000 40 1200 120 1390 170 1440 140V330C1330 390 1220 270 1040 300S780 420 540 370 200 280 0 390Z" />
      </svg>
      <div className="cause-world-ground" />
      <i className="quiz-snowfall" />
    </div>
  );
}

type Pose = "calm" | "up" | "left" | "right" | "glad";

/** Where he looks for each way to give: the Pix is on the board over him, and the others are the blocks at his feet. */
const LOOKS: Record<WayId, Pose> = { pix: "up", kofi: "calm", buymeacoffee: "left", paypal: "right" };
const POSES: Pose[] = ["calm", "up", "left", "right", "glad"];

const SAYS: Record<WayId | "open" | "thanks", [pt: string, en: string]> = {
  open: ["Todas as respostas estão certas!", "Every answer is right!"],
  pix: ["Essa é rapidinha!", "That one is quick!"],
  kofi: ["Essa aceita cartão!", "That one takes cards!"],
  buymeacoffee: ["Essa aceita cartão!", "That one takes cards!"],
  paypal: ["Essa serve até de longe!", "That one works from afar!"],
  thanks: ["Resposta certa! Obrigado!", "Right answer! Thank you!"],
};

/**
 * A question like the ones of his site: the board planted in the snow has the Pix, the other ways are blocks of ice in
 * the lake, each with its letter, and Pingo waits between them.
 */
function Counter({ isEn, pointed, isGlad, children }: WorldPart & { children: ReactNode }) {
  const pose = isGlad ? "glad" : pointed ? LOOKS[pointed] : "calm";
  const says = SAYS[isGlad ? "thanks" : (pointed ?? "open")][isEn ? 1 : 0];
  return (
    <div className="cause-world-counter quiz">
      <i className="quiz-lake" aria-hidden="true" />
      <i className="quiz-board" aria-hidden="true" />
      <div className="quiz-band" aria-hidden="true">
        {isEn ? "Question 1 of 1" : "Questão 1 de 1"}
        <i data-right={isGlad || undefined} />
      </div>
      <p className="quiz-ask">{isEn ? "How would you like to help?" : "Como você quer ajudar?"}</p>
      {children}
      <div className="quiz-bank" aria-hidden="true">
        <p className="quiz-says" key={says}>
          {says}
        </p>
        <div className="quiz-pingo" data-glad={isGlad || undefined}>
          {/* All of them are there from the start, so he never blinks out while the next one loads. */}
          {POSES.map((name) => <img key={name} src={`/pingo/${name}.svg`} alt="" width={1100} height={1120} data-on={name === pose || undefined} />)}
        </div>
      </div>
    </div>
  );
}

const INK = "#141829";

const ARROWS = [
  { label: ["ENEM", "ENEM"], y: 34, color: "#e11d2a", ink: "#fff", left: false, turn: -3 },
  { label: ["CNH", "CNH"], y: 88, color: "#f5b700", ink: INK, left: true, turn: 4 },
  { label: ["Concursos", "Concursos"], y: 142, color: "#2563eb", ink: "#fff", left: false, turn: 2 },
  { label: ["Idiomas", "Languages"], y: 196, color: "#15843f", ink: "#fff", left: true, turn: -3 },
];

/** What Pingo teaches, on a signpost like the ones of the far south, and the crab, who is not from there. */
function Aside({ isEn, pointed, isGlad }: WorldPart) {
  return (
    <div className="cause-world-aside quiz-aside" aria-hidden="true">
      <svg className="quiz-post" viewBox="0 0 250 352" focusable="false">
        <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <path d="M116 14h20v320h-20z" fill="#c97f3a" />
          <path d="M118 16h5v318h-5z" fill="#e9a35b" stroke="none" />
          <path d="M112 16Q110 3 126 3 142 3 140 16 133 22 126 17 119 22 112 16Z" fill="#fff" />
          {ARROWS.map(({ label, y, color, ink, left, turn }) => (
            <g key={y} transform={`rotate(${turn} 126 ${y + 19})`}>
              <g transform={left ? "translate(252 0) scale(-1 1)" : undefined}>
                <path d={`M48 ${y}h144l26 20-26 20H48z`} fill={color} />
                <path d={`M44 ${y + 5}Q40 ${y - 9} 56 ${y - 8} 66 ${y - 15} 82 ${y - 8} 104 ${y - 14} 122 ${y - 8} 146 ${y - 14} 162 ${y - 8} 184 ${y - 13} 196 ${y - 3} 202 ${y + 9} 186 ${y + 7} 174 ${y + 13} 160 ${y + 6} 134 ${y + 12} 112 ${y + 6} 88 ${y + 13} 70 ${y + 6} 52 ${y + 13} 44 ${y + 5}Z`} fill="#fff" />
              </g>
              <text x={left ? 119 : 133} y={y + 31} textAnchor="middle" fill={ink} stroke="none">
                {label[isEn ? 1 : 0]}
              </text>
            </g>
          ))}
          <path d="M70 340Q72 318 98 320 112 304 134 314 160 306 168 324 188 326 188 340 160 350 128 348 92 350 70 340Z" fill="#fff" />
          <path d="M96 338q14 6 28 0M142 336q12 5 24-1" fill="none" stroke="#cfe3f5" strokeLinecap="round" />
        </g>
      </svg>
      <Crab
        alive
        mood={isGlad ? "happy" : pointed ? "point" : "calm"}
        wears={
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* A wool hat with the red of the site, and the scarf that goes with it. */}
            <path d="M70 90Q70 30 120 30T170 90Z" fill="#e11d2a" />
            <path d="M94 86Q92 52 108 34M120 86V32M146 86Q148 52 132 34" fill="none" stroke="#b0141f" strokeWidth="5" />
            <rect x="60" y="78" width="120" height="25" rx="12.5" fill="#fff" />
            <path d="M80 84v13M100 84v13M120 84v13M140 84v13M160 84v13" stroke="#cfe3f5" strokeWidth="5" />
            <circle cx="120" cy="22" r="17" fill="#fff" />
            <path d="M112 19h.01M125 14h.01M122 28h.01" stroke="#cfe3f5" strokeWidth="6" />
            <path d="M160 160q18 4 17 34l-20 1q1-20-8-30z" fill="#b0141f" />
            <path d="M52 150Q120 190 188 150L184 168Q120 206 56 168Z" fill="#e11d2a" />
            <path d="M84 168l-4 15M112 175l-1 16M140 174l3 16" stroke="#fff" strokeWidth="6" />
          </g>
        }
      />
    </div>
  );
}

/** Pingo: the lake of the front page of his site, with one question. */
export const pingo: World = { Land, Aside, Counter };

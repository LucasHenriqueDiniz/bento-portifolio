import type { ReactNode } from "react";
import { Crab } from "@/components/crab/Crab";
import type { WayId } from "../Ways";
import type { World, WorldPart } from "../world";
import { Display } from "./Display";

/** The town behind the platform, in the shapes of jikan-edge's own site: each layer is a mask over a color. */
function Land() {
  return (
    <div className="cause-world-land">
      <div className="station-view">
        {["orb", "peak", "peak-snow", "hills", "town-back", "town-back-lit", "town", "town-lit"].map((layer) => <i key={layer} className={`station-${layer}`} />)}
        <svg className="station-train" viewBox="0 0 960 76" focusable="false">
          <defs>
            <g id="station-car">
              <path fill="#2a3145" d="M20 64h52v12H20zM244 64h52v12h-52z" />
              <rect y="4" width="316" height="64" rx="12" fill="#f6eedc" />
              <path fill="#dccfb0" d="M12 4h292q10 0 12 9H0q2-9 12-9z" />
              <path fill="#ff4b33" d="M0 48h316v9H0z" />
              <path fill="#e8dcc0" d="M77 15h14a5 5 0 0 1 5 5v45H72V20a5 5 0 0 1 5-5zM225 15h14a5 5 0 0 1 5 5v45h-24V20a5 5 0 0 1 5-5z" />
              <path fill="#ffd98a" d="M20 19h38a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V25a6 6 0 0 1 6-6zM110 19h38a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6h-38a6 6 0 0 1-6-6V25a6 6 0 0 1 6-6zM168 19h38a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6h-38a6 6 0 0 1-6-6V25a6 6 0 0 1 6-6zM258 19h38a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6h-38a6 6 0 0 1-6-6V25a6 6 0 0 1 6-6zM77 20h14v22H77zM225 20h14v22h-14z" />
              <path fill="#6b4a2c" d="M22 42q0-9 8-9t8 9zM116 42q0-9 8-9t8 9zM190 42q0-9 8-9t8 9zM262 42q0-9 8-9t8 9z" />
              <path stroke="#6b4a2c" strokeWidth="9" strokeLinecap="round" d="M30 29h.01M124 29h.01M198 29h.01M270 29h.01" />
            </g>
          </defs>
          {[0, 322, 644].map((x) => <use key={x} href="#station-car" x={x} />)}
          <circle cx="953" cy="56" r="4" fill="#fff3c4" />
        </svg>
      </div>
      <div className="cause-world-ground" />
    </div>
  );
}

const CANS = ["#4a90ea", "#e8452f", "#2fb5a4", "#f0ac1f", "#9a7bea", "#b0743c", "#ff8a5e", "#ff8dba"];

function Can({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 22 37" className="station-can" style={{ color }} focusable="false">
      <path fill="currentColor" d="M4.5 0h13q1.5 0 2.2 1.2L22 5v27l-2.3 3.8q-.7 1.2-2.2 1.2h-13q-1.5 0-2.2-1.2L0 32V5l2.3-3.8Q3 0 4.5 0z" />
      <path fill="#fffdf2" opacity="0.72" d="M0 12h22v11H0z" />
    </svg>
  );
}

function Cat() {
  return (
    <svg className="station-cat" viewBox="24 0 136 66" focusable="false">
      <path className="station-tail" d="M122 55q19 0 20 13t-10 13" fill="none" stroke="#f08a2c" strokeWidth="10" strokeLinecap="round" />
      <path fill="#ffa14a" d="M46 62C44 42 62 29 88 29s44 13 42 33z" />
      <path fill="#f08a2c" d="M92 29q10 0 9 14h-7q1-9-2-14zM109 32q10 4 9 17h-7q1-10-2-17z" />
      <path fill="#ffa14a" d="M42 28V9l13 7h12l13-7v19z" />
      <path fill="#ff8dba" d="M46 21v-7l6 4zM76 21v-7l-6 4z" />
      <ellipse cx="61" cy="33" rx="21" ry="18" fill="#ffa14a" />
      <ellipse cx="61" cy="41" rx="10" ry="7" fill="#fff3e2" />
      <path fill="#1a1c26" d="M58.5 36h5l-2.5 3z" />
      <g className="station-cat-eyes" fill="#1a1c26">
        <ellipse cx="52" cy="31" rx="3" ry="4" />
        <ellipse cx="70" cy="31" rx="3" ry="4" />
      </g>
      <path fill="#fff3e2" d="M52 62q0-7 8-7t8 7zM72 62q0-7 8-7t8 7z" />
    </svg>
  );
}

/** What the display says of each way to give. One dollar is three days on jikan-edge, which counts what Ko-fi tells it. */
const SAYS: Record<WayId | "open" | "thanks", [pt: string, en: string]> = {
  open: ["ABERTO 24H", "OPEN 24H"],
  pix: ["PIX", "PIX"],
  kofi: ["$1 = 3 DIAS", "$1 = 3 DAYS"],
  paypal: ["PAYPAL", "PAYPAL"],
  buymeacoffee: ["UM CAFE", "A COFFEE"],
  thanks: ["OBRIGADO!", "THANK YOU!"],
};

/** The coffee machine of jikan-edge's support page. Behind its glass, below the cans, are the ways to give. */
function Counter({ isEn, pointed, isGlad, children }: WorldPart & { children: ReactNode }) {
  return (
    <div className="cause-world-counter station-machine">
      <div aria-hidden="true">
        <Cat />
        <div className="station-screen">
          <Display says={SAYS[isGlad ? "thanks" : (pointed ?? "open")][isEn ? 1 : 0]} />
        </div>
        <div className="station-shelf">
          {Array.from({ length: 11 }, (_, n) => <Can key={n} color={CANS[(n * 3) % CANS.length]} />)}
        </div>
      </div>
      <div className="station-glass">{children}</div>
      <div className="station-foot" aria-hidden="true">
        <p>COFFEE コーヒー</p>
        <div className="station-slot" data-glad={isGlad || undefined}>
          <Can color="#b0743c" />
        </div>
      </div>
    </div>
  );
}

const FACES = {
  drowsy: (
    <>
      <path fill="#6fd3c7" d="M332.5 336h15a7.5 7.5 0 0 1-15 0zM365.5 336h15a7.5 7.5 0 0 1-15 0z" />
      <ellipse cx="357" cy="357" rx="5" ry="6" fill="#6fd3c7" />
    </>
  ),
  awake: (
    <g fill="none" stroke="#6fd3c7" strokeWidth="6" strokeLinecap="round">
      <path d="M340 333v9M370 333v9" strokeWidth="8" />
      <path d="M346 354q9 8 18 0" />
    </g>
  ),
  happy: (
    <>
      <path d="M333 342q7.5-11 15 0M366 342q7.5-11 15 0" fill="none" stroke="#6fd3c7" strokeWidth="6" strokeLinecap="round" />
      <path fill="#6fd3c7" d="M347 351h20q-1 11-10 11t-10-11z" />
    </>
  ),
};

/** The server of jikan-edge. It wakes up when somebody comes near the coffee, and puts its hat on when they pay. */
function Server({ face }: { face: keyof typeof FACES }) {
  return (
    <svg className="station-server" data-face={face} viewBox="290 238 130 248" focusable="false">
      <g className="station-server-body">
        <path fill="#4a5478" d="M326 458h18v18h5q5 0 5 5v3h-28zM376 458h18v18h5q5 0 5 5v3h-28z" />
        <path d="M360 310v-20" stroke="#4a5478" strokeWidth="6" strokeLinecap="round" />
        <circle cx="360" cy="286" r="8" className="station-bulb" />
        <g className="station-hat">
          <path fill="#6fd3c7" d="M331 307l29-54 29 54q-29 9-58 0z" />
          <path fill="#ffbf47" d="M350.3 271h19.4l7.5 14h-34.4z" />
          <circle cx="360" cy="251" r="9" fill="#ff4b33" />
        </g>
        <rect x="312" y="304" width="96" height="162" rx="20" fill="#f6eedc" />
        <path fill="#dccfb0" d="M392 304q16 2 16 20v122q0 18-16 20z" />
        <rect x="320" y="314" width="74" height="58" rx="14" fill="#101632" />
        <path fill="#ff4b33" d="M312 380h96v9h-96z" />
        <path fill="#dccfb0" d="M329 397h56a9 9 0 0 1 9 9v6a9 9 0 0 1-9 9h-56a9 9 0 0 1-9-9v-6a9 9 0 0 1 9-9zM329 428h56a9 9 0 0 1 9 9v6a9 9 0 0 1-9 9h-56a9 9 0 0 1-9-9v-6a9 9 0 0 1 9-9z" />
        <path fill="#a99c7c" d="M364 403h5v12h-5zM373 403h5v12h-5zM382 403h5v12h-5zM364 434h5v12h-5zM373 434h5v12h-5zM382 434h5v12h-5z" />
        <g className="station-leds" strokeWidth="8" strokeLinecap="round">
          <path stroke="#3ecf7a" d="M331 409h.01M342 440h.01" />
          <path stroke="#ffbf47" d="M342 409h.01M353 440h.01" />
          <path stroke="#4a90ea" d="M353 409h.01M331 440h.01" />
        </g>
        {FACES[face]}
        <g>
          <path className="station-steam" d="M306 366q-6-7 0-14t0-14M317 366q-6-7 0-14t0-14" fill="none" stroke="#fff3e0" strokeWidth="3.5" strokeLinecap="round" />
          <svg x="300" y="371" width="22" height="37" viewBox="0 0 22 37">
            <path fill="#b0743c" d="M4.5 0h13q1.5 0 2.2 1.2L22 5v27l-2.3 3.8q-.7 1.2-2.2 1.2h-13q-1.5 0-2.2-1.2L0 32V5l2.3-3.8Q3 0 4.5 0z" />
            <path fill="#fffdf2" opacity="0.72" d="M0 12h22v11H0z" />
          </svg>
          <path d="M332 428q-24 6-22-20" fill="none" stroke="#c9bb97" strokeWidth="12" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

/** The platform: its sign, as the stations of Japan have it, the server with its coffee and the crab. */
function Aside({ isEn, pointed, isGlad }: WorldPart) {
  return (
    <div className="cause-world-aside station-aside" aria-hidden="true">
      <div className="station-sign">
        <p className="station-kana">じかん</p>
        <p className="station-name">jikan-edge</p>
        <div className="station-line">
          <i />
        </div>
        <p className="station-next">
          <span>anime</span>
          <span>{isEn ? "manga" : "mangá"}</span>
        </p>
      </div>
      <Crab alive mood={isGlad ? "happy" : pointed ? "point" : "calm"} />
      <Server face={isGlad ? "happy" : pointed ? "awake" : "drowsy"} />
    </div>
  );
}

/** Jikan: the platform of a small station, where the sun never quite sets, or at night. */
export const jikan: World = { atNight: true, Land, Aside, Counter };

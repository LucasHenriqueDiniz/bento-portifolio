import { useState, type ReactNode } from "react";
import { Crab } from "@/components/crab/Crab";
import type { World, WorldPart } from "../world";
import { Goods, type Good } from "./Goods";

type Row = readonly (readonly [good: Good, x: number, size?: number])[];

/** A shelf on the wall, with what is still to be sold and the number of each lot. */
function Shelf({ at, row, lots }: { at: string; row: Row; lots: readonly (readonly [x: number, lot: number, turn: number])[] }) {
  return (
    <svg className={`hall-shelf hall-shelf-${at}`} viewBox="0 -96 320 142" focusable="false">
      <path fill="#0004" d="M14 16h292l-10 12H24z" />
      <path fill="#4a2c0d" d="M40 12h12v26l-12-8zM268 12h12v18l-12 8z" />
      <Goods row={row} />
      <path fill="#8a5327" d="M0 0h320v12H0z" />
      <path fill="#b0713a" d="M0 0h320v4H0z" />
      <path fill="#b27a26" d="M0 12h320v4H0z" />
      <path fill="#ffe08a" d="M0 12h320v1.500H0z" />
      {lots.map(([x, lot, turn]) => (
        <g key={x} transform={`translate(${x} 15) rotate(${turn})`}>
          <path d="M0 0v7" stroke="#e6d7ac" strokeWidth="1.600" />
          <path fill="#efe2bb" d="M-13 11L-8 6H8l5 5v14h-26z" />
          <circle cy="10" r="1.800" fill="#6b3c1e" />
          <text y="22.500" textAnchor="middle">{lot}</text>
        </g>
      ))}
    </svg>
  );
}

/** What stands on the floor of the hall. */
function Pile({ at, row, width }: { at: string; row: Row; width: number }) {
  return (
    <svg className={`hall-pile hall-pile-${at}`} viewBox={`0 -180 ${width} 186`} style={{ width }} focusable="false">
      <ellipse cx={width / 2} cy="0" rx={width / 2 - 6} ry="6" fill="#0006" />
      <Goods row={row} />
    </svg>
  );
}

/** The auction house of goldreckon.com, with the boards, the beam and the lamps of its own pages. */
function Land() {
  return (
    <div className="cause-world-land">
      <div className="cause-world-ground">
        <div className="hall-boards">
          <i className="hall-carpet" />
        </div>
      </div>
      <Shelf at="near" row={[["flask", 40], ["books", 100], ["shield", 168, 0.94], ["vial", 220], ["crystals", 276]]} lots={[[66, 7, -4], [190, 12, 3], [262, 31, -2]]} />
      <Shelf at="left" row={[["scrolls", 48], ["candle", 108], ["ingots", 174], ["flask", 236, 0.9], ["vial", 280]]} lots={[[78, 4, 3], [206, 18, -4]]} />
      <Shelf at="right" row={[["crystals", 44, 0.9], ["vial", 96], ["ingots", 158], ["books", 226], ["candle", 284]]} lots={[[122, 25, -3], [252, 40, 4]]} />
      <Pile at="left" width={300} row={[["barrel", 60, 1.1], ["crate", 150, 1.05], ["sack", 236, 1.05]]} />
      <Pile at="right" width={330} row={[["chest", 66, 1.15], ["barrel", 176, 1.05], ["crate", 270]]} />
    </div>
  );
}

/** The auctioneer's gavel, in the claw that Crab gives it. */
const GAVEL = (
  <g strokeLinecap="round">
    <path d="M22-34L-52-92" stroke="#6b3c1e" strokeWidth="12" />
    <path d="M22-36L-50-93" stroke="#a9693a" strokeWidth="5" />
    <g transform="translate(-60 -99) rotate(38)">
      <rect x="-17" y="-37" width="34" height="74" rx="8" fill="#7f4a22" />
      <rect x="-17" y="-37" width="13" height="74" rx="6" fill="#a9693a" />
      <path d="M-17-22h34M-17 22h34" stroke="#e0a53c" strokeWidth="7" strokeLinecap="butt" />
    </g>
  </g>
);

/** What an auctioneer has on: a top hat, with a coin of the site on its band, and a glass on one eye. */
const FINERY = (
  <g strokeLinecap="round" strokeLinejoin="round">
    <g transform="rotate(-7 120 80)">
      <path fill="#141a35" d="M86 80L82 12Q120 2 158 12L154 80z" />
      <path fill="#273056" d="M92 78L89 14q8-3 16-4l1 68z" />
      <path fill="#7a1710" d="M85 58q35 9 70 0l-1.500 17h-67z" />
      <path fill="#141a35" d="M62 78Q120 98 178 78q6 10-8 14-50 12-100 0-14-4-8-14z" />
      <path d="M66 82q54 16 108 0" fill="none" stroke="#3b467a" strokeWidth="3.500" />
      <circle cx="120" cy="66" r="13" fill="#d98f12" />
      <circle cx="119" cy="65" r="10.500" fill="#ffd23c" />
      <path fill="#7a4a08" d="M119 57q1.300 6.600 8.300 8-7 1.500-8.300 8-1.300-6.500-8.300-8 7-1.400 8.300-8z" />
    </g>
    <circle cx="154" cy="119" r="21.500" fill="#ffffff22" stroke="#ffd23c" strokeWidth="5" />
    <path d="M174 128q10 14 5 34" fill="none" stroke="#e0a53c" strokeWidth="3.500" strokeDasharray="0.100 6" />
  </g>
);

/** The call of an auctioneer goes on with each way to give they look at, whatever the order. */
const CALLS: [pt: string, en: string][] = [
  ["Dou-lhe uma…", "Going once…"],
  ["Dou-lhe duas…", "Going twice…"],
  ["Dou-lhe três…", "Last call…"],
];
const OPEN = ["Quem dá mais?", "Do I hear a bid?"];
const SOLD = ["Vendido! Obrigado!", "Sold! Thank you!"];

const STACKS = [
  { x: 26, coins: 7, metal: "gold" },
  { x: 62, coins: 4, metal: "silver" },
  { x: 97, coins: 2, metal: "copper" },
];

/** The auctioneer's desk. The gavel comes down at each call, and the last time for good. */
function Aside({ isEn, pointed, isGlad }: WorldPart) {
  const [seen, setSeen] = useState(pointed);
  const [calls, setCalls] = useState(0);
  if (pointed !== seen) {
    setSeen(pointed);
    if (pointed) setCalls(calls + 1);
  }
  const says = (isGlad ? SOLD : pointed ? CALLS[(calls + 2) % 3] : OPEN)[isEn ? 1 : 0];

  return (
    <div className="cause-world-aside hall-desk" data-knock={isGlad ? "sold" : pointed ? calls % 2 : undefined} aria-hidden="true">
      <p className="hall-says" key={says}>
        {says}
      </p>
      <Crab alive mood={isGlad ? "happy" : pointed ? "wave" : "calm"} wears={FINERY} holds={GAVEL} />
      <svg className="hall-on-desk" viewBox="0 -60 440 66" focusable="false">
        {STACKS.map(({ x, coins, metal }) => (
          <g key={x} className={`hall-stack hall-${metal}`}>
            {Array.from({ length: coins }, (_, n) => (
              <g key={n} transform={`translate(${x + (n % 3) - 1} ${-6 * n})`}>
                <path className="hall-coin-side" d="M-16-7V0a16 5.500 0 0 0 32 0V-7z" />
                <ellipse className="hall-coin-top" cy="-7" rx="16" ry="5.500" />
              </g>
            ))}
          </g>
        ))}
        {/* What the gavel comes down on. */}
        <path fill="#6b3c1e" d="M338-19V-3a41 8 0 0 0 82 0v-16z" />
        <path fill="#e0a53c" d="M338-13a41 8 0 0 0 82 0v5a41 8 0 0 1-82 0z" />
        <ellipse cx="379" cy="-19" rx="41" ry="8.500" fill="#c98a4e" />
        <ellipse cx="379" cy="-19.500" rx="28" ry="5" fill="#e0ad74" />
      </svg>
      <i className="hall-desk-top" />
      <div className="hall-desk-front">
        <div className="hall-cloth">
          <img src="/gold-reckon/goblin.png" alt="" width={256} height={256} />
        </div>
      </div>
    </div>
  );
}

const COINS = ["gold", "gold", "silver", "gold", "copper"];

/** A window of the site: a frame of worked metal, who one talks to in a ring at its corner, and what to read from under it. */
function Counter({ isEn, isGlad, children }: WorldPart & { children: ReactNode }) {
  return (
    <div className="cause-world-counter hall-window">
      <i className="hall-chains" aria-hidden="true" />
      <div className="hall-head" aria-hidden="true">
        <span className="hall-ring">
          <img src="/gold-reckon/goblin.png" alt="" width={256} height={256} />
        </span>
        <p>{isEn ? "Bidding is open" : "Lances abertos"}</p>
        <small>{isEn ? "Every coin counts." : "Toda moeda conta."}</small>
      </div>
      <div className="hall-paper">
        {children}
        {isGlad && (
          <b className="hall-stamp" aria-hidden="true">
            {isEn ? "Sold" : "Vendido"}
          </b>
        )}
      </div>
      {isGlad && (
        <div className="hall-coins" aria-hidden="true">
          {Array.from({ length: 24 }, (_, n) => <i key={n} className={`hall-${COINS[n % COINS.length]}`} style={{ ["--n" as string]: n, left: `${(n * 37) % 97}%` }} />)}
        </div>
      )}
    </div>
  );
}

/** Gold Reckon: the hall of the auction house, dark in both themes. By day one reads from parchment, and at night from slate. */
export const goldReckon: World = { atNight: true, Land, Aside, Counter };

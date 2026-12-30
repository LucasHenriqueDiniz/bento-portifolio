import { useState, type ReactNode } from "react";

/** What can be behind a project besides the open sea. */
export type Place = "pier" | "lighthouse" | "island" | "meadow" | "seafloor";

const PIER_POSTS = [40, 150, 260, 370, 480, 582];

/** Drawings standing in the sea: the ones far away, before the first wave, and the ones nearer than it. */
const FAR: Partial<Record<Place, ReactNode>> = {
  lighthouse: (
    <svg viewBox="-300 0 760 250" className="beach-lighthouse">
      <g className="beach-beam">
        <path d="M80 47L460 4V106L80 55Z" fill="url(#beach-beam)" />
      </g>
      <path d="M8 250c4-26 20-40 40-44 10-10 54-10 64 0 22 4 36 18 42 44z" fill="#6d5a6b" />
      <path d="M48 206c10-10 54-10 64 0l-10 14H40z" fill="#85707f" />
      <path d="M62 66h36l10 146H52z" fill="#fffaf0" />
      <path d="M60 94h40l2.2 30H57.8zM56 150h48l2.2 32H53.8z" fill="var(--one)" />
      <path d="M80 66h18l10 146H80z" fill="#1c163322" />
      <path d="M52 60h56v9H52z" fill="#3c3656" />
      <path d="M65 38h30v22H65z" fill="#ffe9a8" />
      <path d="M79 38h3v22h-3zM65 38h2v22h-2zM93 38h2v22h-2z" fill="#3c3656" />
      <path d="M60 39c2-14 10-21 20-24 10 3 18 10 20 24z" fill="var(--one)" />
      <path d="M78 6h4v12h-4z" fill="#3c3656" />
      <path d="M74 212v-16a6 6 0 0 1 12 0v16z" fill="#3c3656" />
      <defs>
        <linearGradient id="beach-beam">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  ),
  island: (
    <svg viewBox="0 0 300 170" className="beach-island">
      <path d="M118 150C124 112 120 78 104 48l10-3c18 30 24 66 22 105z" fill="var(--wood)" />
      <path d="M168 152c-2-30 4-54 22-76l8 5c-14 22-18 44-16 71z" fill="var(--wood)" />
      {[[108, 46, 1], [193, 77, 0.74]].map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`} fill="var(--leaf)">
          {[-168, -130, -88, -44, -6, 24].map((turn) => (
            <path key={turn} transform={`rotate(${turn})`} d="M0 0C18-20 46-20 72 4 48-5 22-3 0 7Z" />
          ))}
        </g>
      ))}
      <path d="M0 170c30-20 78-28 150-28s120 8 150 28z" fill="var(--beach-dune)" />
      <path d="M150 142c72 0 120 8 150 28h-84c-20-14-42-24-66-28z" fill="var(--beach-sand)" />
    </svg>
  ),
  meadow: (
    <svg viewBox="0 0 1200 170" preserveAspectRatio="none" className="beach-hill">
      <path d="M0 96C190 8 420-14 660 44s380 62 540 20v106H0z" fill="var(--beach-sand)" />
      <path d="M0 150C260 74 520 66 800 104s300 30 400 12v54H0z" fill="color-mix(in oklab, var(--beach-sand), var(--beach-dune) 50%)" />
    </svg>
  ),
};

const NEAR: Partial<Record<Place, ReactNode>> = {
  pier: (
    <svg viewBox="0 0 640 190" className="beach-pier">
      {PIER_POSTS.map((x) => <path key={x} d={`M${x} 50h16v140h-16z`} fill="color-mix(in oklab, var(--wood), #1c1633 26%)" />)}
      <path d="M56 98L150 146M166 98L260 146M276 98L370 146M386 98L480 146M496 98L582 146" stroke="color-mix(in oklab, var(--wood), #1c1633 34%)" strokeWidth="7" />
      <path d="M48 52q55 30 110 0 55 30 110 0 55 30 110 0 55 30 110 0 51 28 102 0" fill="none" stroke="#fffaf0" strokeWidth="4" strokeLinecap="round" />
      <path d="M0 82h628a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H0z" fill="var(--wood)" />
      <path d="M0 82h628a6 6 0 0 1 6 6H0z" fill="color-mix(in oklab, var(--wood), #fff 26%)" />
      <path d="M62 84v18M126 84v18M190 84v18M254 84v18M318 84v18M382 84v18M446 84v18M510 84v18M574 84v18" stroke="color-mix(in oklab, var(--wood), #1c1633 34%)" strokeWidth="3" />
      <path d="M586 6h7v76h-7z" fill="#3c3656" />
      <circle cx="589.5" cy="22" r="34" className="beach-lamp-light" fill="#ffe08a" />
      <path d="M579 10h21l4 24h-29z" fill="#ffe9a8" />
      <path d="M575 34h29v5h-29zM577 6h25l-4-7h-17z" fill="#3c3656" />
      <circle cx="268" cy="78" r="17" fill="none" stroke="#fffaf0" strokeWidth="11" />
      <circle cx="268" cy="78" r="17" fill="none" stroke="var(--one)" strokeWidth="11" strokeDasharray="13.35 13.35" />
    </svg>
  ),
};

const FISH = ["one", "two", "three", "four", "five"];
const WEEDS: [left: string, height: number, lean: number][] = [["2%", 96, -6], ["5%", 62, 8], ["27%", 48, -4], ["41%", 78, 7], ["44%", 112, -5], ["94%", 104, 6], ["97%", 70, -8]];

/** Under water: it comes up from below until it covers the sky and the sea. */
function Seafloor() {
  return (
    <div className="beach-under">
      <div className="beach-rays" />
      {FISH.map((name) => (
        <div key={name} className={`beach-fish beach-fish-${name}`}>
          <svg viewBox="0 0 90 50">
            <path className="beach-tail" d="M66 25L88 7q-7 18 0 36z" fill="var(--two)" />
            <path d="M2 27C14 6 48 0 72 25 48 50 14 46 2 27z" fill="var(--one)" />
            <path d="M35 9.5c5 10 5 21-1 31.5 5 0 9-.5 13-1.5 5-9 5-20 0-28-4-1.5-8-2-12-2z" fill="var(--two)" />
            <circle cx="17" cy="22" r="4" fill="#1c1633" />
          </svg>
        </div>
      ))}
      <div className="beach-bubbles">{[0, 1, 2, 3, 4, 5].map((n) => <span key={n} style={{ ["--n" as string]: n }} />)}</div>
      <div className="beach-weeds">
        {WEEDS.map(([left, height, lean], n) => (
          <svg key={left} viewBox="0 0 40 120" style={{ left, height, rotate: `${lean}deg`, animationDelay: `${n * -0.7}s` }}>
            <path d="M16 120C2 96 28 84 14 60 4 42 20 30 14 4c18 22 6 34 14 54 10 24-10 36 0 62z" fill="var(--leaf)" />
          </svg>
        ))}
      </div>
    </div>
  );
}

/**
 * What is behind everything on the beach: the sky, in the color `--sky-a` gives it, with the sun or, in
 * the dark theme, the moon, and the sea with a boat far away. All of it is decoration.
 *
 * The hour and the weather are only attributes of whoever has it (`data-hour`, `data-weather`), and so is
 * the place, `data-place`: beach.css brings and takes away each of them. A place that was seen stays here
 * for it to have how to leave. Without a `sea` it is only the sky, for a page that has a land of its own.
 */
export function Scene({ place, sea = true }: { place?: Place; sea?: boolean }) {
  const [seen, setSeen] = useState<Place[]>(place ? [place] : []);
  if (place && !seen.includes(place)) setSeen([...seen, place]);

  return (
    <div className="beach-scene" aria-hidden="true">
      <div className="beach-glow" />
      <div className="beach-stars" />
      <div className="beach-sun" />
      <div className="beach-moon" />
      <div className="beach-clouds">
        {["one", "two", "three"].map((name) => (
          <svg key={name} viewBox="0 0 200 76" className={`beach-cloud beach-cloud-${name}`}>
            <path d="M34 76a30 30 0 0 1-2-60 24 24 0 0 1 20 6 42 42 0 0 1 74-8 28 28 0 0 1 40 18 23 23 0 0 1 2 44z" />
          </svg>
        ))}
      </div>
      <div className="beach-rain" />
      {["near", "far"].map((name) => (
        <svg key={name} viewBox="-24 -14 48 24" className={`beach-gull beach-gull-${name}`}>
          <path className="beach-wing" d="M0 2C-6 -7 -14 -9 -23 -4" />
          <path className="beach-wing beach-wing-other" d="M0 2C6 -7 14 -9 23 -4" />
        </svg>
      ))}
      {sea && (
        <div className="beach-sea">
          <svg viewBox="0 0 60 56" className="beach-sail">
            <path d="M29 2v38h3V2z" fill="#8a5a34" />
            <path d="M34 6c10 9 15 20 16 31H34z" fill="#fffaf0" />
            <path d="M27 11C19 19 14 28 12 37h15z" fill="#ff6542" />
            <path d="M5 42h50c-2 8-7 12-13 12H18c-6 0-11-4-13-12z" fill="#8a5a34" />
          </svg>
          {seen.map((name) => FAR[name] && <div key={name} className={`beach-place beach-place-${name}`}>{FAR[name]}</div>)}
          <div className="beach-wave beach-wave-far" />
          <div className="beach-shine" />
          {seen.map((name) => NEAR[name] && <div key={name} className={`beach-place beach-place-${name}`}>{NEAR[name]}</div>)}
          <div className="beach-wave beach-wave-near" />
        </div>
      )}
      {seen.includes("seafloor") && <Seafloor />}
    </div>
  );
}

import type { ReactNode } from "react";

const CORK = "#b5824a";
const GLASS = "#e8f3ee";

/** What waits for its auction, each thing standing on y = 0 with its middle on x = 0. */
const GOODS = {
  flask: (
    <>
      <circle cy="-25" r="25" fill={GLASS} opacity="0.28" />
      <path fill="#d93a2b" d="M-24.4-30A25 25 0 1 0 24.4-30Q12-26 0-30-12-34-24.4-30z" />
      <path fill="#8f1a1c" d="M4-.3A25 25 0 0 0 24.4-30q-4 1.200-8 1.300Q18-10 4-.3z" />
      <path fill={GLASS} opacity="0.42" d="M-7-66H7v18H-7z" />
      <path fill={CORK} d="M-9-77H9v13H-9z" />
      <path d="M-15-20q2 8 8 11" fill="none" stroke="#ff9d8b" strokeWidth="4.500" strokeLinecap="round" />
    </>
  ),
  vial: (
    <>
      <rect x="-13" y="-62" width="26" height="62" rx="8" fill={GLASS} opacity="0.3" />
      <path fill="#2f7fd6" d="M-13-44Q-6-48 0-44T13-44V-8Q13 0 5 0H-5Q-13 0-13-8z" />
      <path fill="#184a94" d="M5-43.500q4-1 8-.5V-8Q13 0 5 0z" />
      <path fill={GLASS} opacity="0.42" d="M-6-72H6v12H-6z" />
      <path fill={CORK} d="M-8-82H8v12H-8z" />
      <path fill="#e6d7ac" d="M-13-32h26v17h-26z" />
      <path d="M-7-26h14M-7-21h9" stroke="#8a5c1c" strokeWidth="2.200" strokeLinecap="round" />
    </>
  ),
  books: (
    <>
      <path fill="#7a1710" d="M-34-60h16V0h-16z" />
      <path fill="#1f4f9e" d="M-17-50H-4V0h-13z" />
      <path fill="#14655c" d="M-3-66h15V0H-3z" />
      <path fill="#0002" d="M-23-60h5V0h-5zM-8-50h4V0h-4zM7-66h5V0H7z" />
      <path fill="#5a3478" transform="rotate(14 27 0)" d="M15-56h13V0H15z" />
      <path d="M-34-49h16M-34-44h16M-17-40h13M-17-12h13M-3-54h15M-3-49h15M-3-12h15" stroke="#e0a53c" strokeWidth="2.600" />
      <path d="M15-46h13M15-12h13" stroke="#e0a53c" strokeWidth="2.600" transform="rotate(14 27 0)" />
    </>
  ),
  shield: (
    <>
      <circle cy="-37" r="37" fill="#8a5a17" />
      <path d="M-26-63A37 37 0 0 1 26-63" fill="none" stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" />
      <circle cy="-37" r="29" fill="#8f1f16" />
      <path fill="#e6d7ac" d="M0-66A29 29 0 0 1 29-37H0zM0-8A29 29 0 0 1-29-37H0z" />
      <path fill="#0001" d="M20-58A29 29 0 0 1-20-16 29 29 0 0 0 20-58z" />
      <circle cy="-37" r="10.500" fill="#b27a26" />
      <circle cx="-3" cy="-40" r="4" fill="#ffe08a" />
    </>
  ),
  crystals: (
    <>
      <path fill="#8a4bd0" d="M-32 0l-6-26 11-17 13 13 2 30z" />
      <path fill="#5a2a9c" d="M-22 0l5-31 3 1 2 30z" />
      <path fill="#b57bf5" d="M-14 0l-5-48L0-78l16 27L12 0z" />
      <path fill="#7a3cc4" d="M1 0L0-78l16 27L12 0z" />
      <path fill="#d9b8ff" d="M-14-46L0-78l1 78h-7z" opacity="0.6" />
      <path fill="#8a4bd0" d="M12 0l5-32 12-10 8 18-6 24z" />
      <path fill="#5a2a9c" d="M23 0l6-42 8 18-6 24z" />
    </>
  ),
  scrolls: (
    <>
      {[[-19, -11], [19, -11], [0, -31]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="11.500" fill="#e6d7ac" />
          <path d="M8 0a8 8 0 1 0-8 8 5.500 5.500 0 0 0 5.500-5.500A3.600 3.600 0 0 0 2-1" fill="none" stroke="#a67c3c" strokeWidth="2.400" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  ingots: (
    <>
      {[[-21, 0], [21, 0], [0, -19]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#d98f12" d="M-20 0l6-19h28l6 19z" />
          <path fill="#ffd23c" d="M-14-19h28l2 5h-32z" />
          <path fill="#fff3b8" d="M-15.500-14l1.500-5h12l-2 5z" />
          <path fill="#a8650a" d="M14-19l6 19h-7L8-19z" />
        </g>
      ))}
    </>
  ),
  candle: (
    <>
      <circle cy="-60" r="30" fill="#ffb54a" opacity="0.2" />
      <path fill="#8a5a17" d="M-17-5h34l-4 5h-26z" />
      <path fill="#f3e6c4" d="M-9-44Q-9-48-4-47T9-45V-4H-9z" />
      <path fill="#cdb88a" d="M3-46.500q4 .5 6 1.500V-4H3z" />
      <path className="hall-flame" fill="#ffb43c" d="M0-74q9 11 9 17a9 9 0 0 1-18 0q0-6 9-17z" />
      <path className="hall-flame" fill="#fffbe6" d="M0-64q4.500 5 4.500 9a4.500 4.500 0 0 1-9 0q0-4 4.500-9z" />
    </>
  ),
  chest: (
    <>
      <path fill="#5c3115" d="M-50-34H50V0H-50z" />
      <path fill="#7f4a22" d="M-50-34H50v7H-50z" />
      <path fill="#d98f12" d="M-44-34Q-38-54-22-50-12-64 4-56 20-66 30-50 42-50 44-34z" />
      {[[-32, -40], [-17, -46], [0, -52], [17, -50], [31, -41], [-8, -38], [10, -40], [22, -37], [-23, -36]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="8" fill="#ffd23c" />
          <circle cx={x - 2} cy={y - 2} r="3.500" fill="#fff3b8" />
        </g>
      ))}
      <path fill="#6b3c1e" d="M-50-31H50V0H-50z" />
      <path fill="#b27a26" d="M-50-31h11V0h-11zM39-31h11V0H39zM-50-31H50v5H-50z" />
      <path fill="#ffe08a" d="M-50-31h4V0h-4zM39-31h4V0h-4z" />
      <path fill="#e0a53c" d="M-9-34H9v18Q0-10-9-16z" />
      <path fill="#4a2c0d" d="M-2.500-27a2.500 2.500 0 1 1 5 0l1.500 7h-8z" />
    </>
  ),
  crate: (
    <>
      <path fill="#8a5327" d="M-44-84H44V0H-44z" />
      <path fill="#744219" d="M-34-74h68v64h-68z" />
      <path d="M-34-58h68M-34-42h68M-34-26h68" stroke="#4f2b10" strokeWidth="2.500" />
      <path fill="#9b6031" d="M-34-20L24-74h10v10L-24-10h-10z" />
      <path fill="none" stroke="#4f2b10" strokeWidth="2.500" d="M-44-84H44V0H-44zM-34-74h68v64h-68z" />
      <path d="M-39-79h.01M39-79h.01M-39-5h.01M39-5h.01" stroke="#d9a04d" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  barrel: (
    <>
      <path fill="#7f4a22" d="M-28-86h56q12 43 0 86h-56q-12-43 0-86z" />
      <path fill="#5f3415" d="M10-86h18q12 43 0 86H10q8-43 0-86z" />
      <path fill="#9b6031" d="M-20-86h9q-7 43 0 86h-9q-9-43 0-86z" />
      <path d="M-32-68h64M-32-18h64" stroke="#b27a26" strokeWidth="7" />
      <path d="M-32-70h26M-32-20h26" stroke="#ffe08a" strokeWidth="2.500" />
    </>
  ),
  sack: (
    <>
      <path fill="#b08a52" d="M-14-52Q-40-34-38-12-36 0-16 0h32q20 0 22-12 2-22-24-40z" />
      <path fill="#86642f" d="M8-52h6Q40-34 38-12 36 0 16 0H4q22-22 4-52z" />
      <path fill="#c9a468" d="M-12-54Q-24-68-16-72-4-66 0-68 4-66 16-72 24-68 12-54z" />
      <path d="M-14-53h28" stroke="#7a1710" strokeWidth="5" strokeLinecap="round" />
      <circle cx="-3" cy="-22" r="11" fill="#e0a53c" />
      <path fill="#7a4a08" d="M-3-30q1.200 6.500 8 8-6.800 1.500-8 8-1.200-6.500-8-8 6.800-1.500 8-8z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type Good = keyof typeof GOODS;

/** A group of them in a row, by what each is and where its middle goes. */
export function Goods({ row }: { row: readonly (readonly [good: Good, x: number, size?: number])[] }) {
  return row.map(([good, x, size = 1]) => (
    <g key={x} transform={`translate(${x} 0) scale(${size})`}>
      {GOODS[good]}
    </g>
  ));
}

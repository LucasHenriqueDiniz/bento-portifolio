/** Where the houses and the trees stand: under it is the square. */
const FLOOR = 244;

const HOUSES = [
  { x: 78, width: 108, height: 104, wall: "#ffd9c2", roof: "#d2342c" },
  { x: 214, width: 118, height: 84, wall: "#fff1d6", roof: "#4d8fc4" },
  { x: 366, width: 104, height: 98, wall: "#cfe9d6", roof: "#e58a2f" },
  { x: 496, width: 112, height: 112, wall: "#ffe08f", roof: "#b04a7c" },
  { x: 700, width: 120, height: 132, wall: "#fffdfb", roof: "#d2342c" },
  { x: 842, width: 112, height: 98, wall: "#cde4f5", roof: "#2f7a45" },
  { x: 982, width: 118, height: 140, wall: "#ffd9c2", roof: "#5b4bb8" },
];
const TREES = [
  { x: 30, size: 1.15 },
  { x: 646, size: 1.25 },
  { x: 1140, size: 1.4 },
];

type Home = (typeof HOUSES)[number];

const windowsOf = ({ x, width, height }: Home) => [x + width * 0.14, x + width * 0.86 - 28].map((left) => ({ left, top: FLOOR - height + 24 }));

function House({ home }: { home: Home }) {
  const { x, width, height, wall, roof } = home;
  const top = FLOOR - height;
  const door = x + width / 2;
  return (
    <>
      <path d={`M${x + width * 0.72} ${top - 52}h15v44h-15z`} fill="#96491f" />
      <path d={`M${x} ${top}h${width}v${height}H${x}z`} fill={wall} />
      <path d={`M${x} ${top}h${width}v13H${x}z`} fill="#57202a" opacity="0.12" />
      <path d={`M${x - 14} ${top + 4}L${x + width / 2} ${top - 54}L${x + width + 14} ${top + 4}Z`} fill={roof} />
      <path d={`M${x + width / 2} ${top - 54}L${x + width + 14} ${top + 4}H${x + width / 2}Z`} fill="#57202a" opacity="0.1" />
      {windowsOf(home).map(({ left, top }) => (
        <g key={left}>
          <rect x={left} y={top} width="28" height="32" rx="5" fill="#8fc6dc" stroke="#fffdfb" strokeWidth="5" />
          <path d={`M${left - 4} ${top + 36}h36l-4 9h-28z`} fill="#96491f" />
          {[3, 14, 25].map((at) => <circle key={at} cx={left + at} cy={top + 35} r="5" fill={at === 14 ? "#fffdfb" : "#ea5147"} />)}
        </g>
      ))}
      <path d={`M${door - 17} ${FLOOR}v-40a17 17 0 0 1 34 0v40Z`} fill="#7a3b2a" stroke="#fffdfb" strokeWidth="4" />
      <circle cx={door + 9} cy={FLOOR - 20} r="2.4" fill="#ffd25e" />
    </>
  );
}

function Tree({ x, size }: { x: number; size: number }) {
  return (
    <g transform={`translate(${x} ${FLOOR + 4}) scale(${size})`}>
      <path d="M-9 0-6-60H6L9 0Z" fill="#8a4e2c" />
      <circle cx="-26" cy="-72" r="30" fill="#3f9457" />
      <circle cx="26" cy="-74" r="32" fill="#38894f" />
      <circle cy="-104" r="36" fill="#4aa363" />
      <circle cx="-12" cy="-112" r="12" fill="#6cbd7f" />
      <path d="M24-70h.01M-26-66h.01M4-92h.01" stroke="#ea5147" strokeWidth="14" strokeLinecap="round" />
    </g>
  );
}

const SIDES = [-1200, 0, 1200];

const TUFTS: [x: number, y: number, flower?: string][] = [
  [24, 70, "#fffdfb"], [70, 82], [168, 74], [262, 76, "#ffbf3c"], [352, 84], [452, 72, "#8f6be0"], [560, 68, "#f9709a"], [612, 80],
  [664, 70, "#fffdfb"], [760, 78, "#ea5147"], [860, 74], [930, 80, "#ffbf3c"], [1040, 72, "#fffdfb"], [1100, 82], [1168, 70, "#f9709a"],
];

/** The grass at the reader's feet, with a flower here and there. */
function Grass() {
  return (
    <svg viewBox="-1200 0 3600 100" className="cause-world-front" focusable="false">
      <defs>
        <g id="town-grass">
          <path d="M0 58Q150 38 320 54 560 72 760 52 980 34 1200 58V101H0Z" fill="var(--grass)" />
          <path d="M0 80Q240 62 470 78 760 96 1200 80V101H0Z" fill="var(--grass-2)" />
          {TUFTS.map(([x, y, flower]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-14 0Q-14-16-22-22-8-18-6 0-4-22 2-28 6-18 6 0 10-14 20-18 13-10 14 0Z" fill="var(--grass-3)" />
              {flower && (
                <>
                  <path d="M1-10V-36" stroke="var(--grass-3)" strokeWidth="3" />
                  <g transform="translate(1-40)">
                    {[0, 72, 144, 216, 288].map((turn) => <circle key={turn} cy="-6.5" r="5.5" fill={flower} transform={`rotate(${turn})`} />)}
                    <circle r="4" fill="#ffd25e" />
                  </g>
                </>
              )}
            </g>
          ))}
        </g>
      </defs>
      {SIDES.map((x) => <use key={x} href="#town-grass" x={x} />)}
    </svg>
  );
}

/** The town of heartopia.guide's support page, as far as the screen goes, and the square in front of it. */
function Town() {
  return (
    <div className="cause-world-land">
      <svg viewBox="-1200 0 3600 250" className="cause-world-row" focusable="false">
        <defs>
          <g id="town-hills">
            <path d="M0 158C130 60 250 84 360 124S580 44 720 104 960 20 1200 158V250H0Z" fill="var(--hill)" />
            <path d="M0 200C200 128 330 156 470 186S760 116 900 168 1080 130 1200 200V250H0Z" fill="var(--hill-2)" />
          </g>
          <g id="town-homes">
            {TREES.map((tree) => <Tree key={tree.x} {...tree} />)}
            {HOUSES.map((home) => <House key={home.x} home={home} />)}
          </g>
          {/* At night somebody is home. */}
          <g id="town-lights">
            {HOUSES.flatMap(windowsOf).map(({ left, top }, n) => (n % 5 === 3 ? null : <rect key={left} x={left} y={top} width="28" height="32" rx="5" />))}
          </g>
        </defs>
        {SIDES.map((x) => <use key={x} href="#town-hills" x={x} />)}
        <g className="town-homes">{SIDES.map((x) => <use key={x} href="#town-homes" x={x} />)}</g>
        <g className="town-lights">{SIDES.map((x) => <use key={x} href="#town-lights" x={x} />)}</g>
      </svg>
      <div className="cause-world-ground" />
    </div>
  );
}

export function Land() {
  return (
    <>
      <Town />
      <Grass />
    </>
  );
}

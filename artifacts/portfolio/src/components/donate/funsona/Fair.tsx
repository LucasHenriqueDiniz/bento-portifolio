/** Where the stalls stand: under it is the ground of the fair. */
const FLOOR = 300;

/** A big top, with its stripes going up to the point. */
function Tent({ x, width, height, color }: { x: number; width: number; height: number; color: string }) {
  const eaves = FLOOR - height * 0.52;
  const top = FLOOR - height;
  const at = (n: number) => x + (width * n) / 8;
  const middle = x + width / 2;
  return (
    <g>
      <path d={`M${middle} ${top - 26}v28`} stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${middle + 2} ${top - 26}l26 8-26 9z`} fill="#ffc24d" />
      {Array.from({ length: 8 }, (_, n) => (
        <g key={n} fill={n % 2 ? "var(--cream)" : color}>
          <path d={`M${middle} ${top}Q${middle + (at(n) - middle) * 0.42} ${eaves - 14} ${at(n)} ${eaves}H${at(n + 1)}Q${middle + (at(n + 1) - middle) * 0.42} ${eaves - 14} ${middle} ${top}Z`} />
          <path d={`M${at(n) + 5} ${eaves}h${width / 8 - 5}V${FLOOR}h${5 - width / 8}z`} opacity="0.86" />
          <path d={`M${at(n)} ${eaves}h${width / 8}v6a${width / 16} 11 0 0 1-${width / 8} 0z`} />
        </g>
      ))}
      <path d={`M${x} ${eaves + 6}h${width}v9H${x}z`} fill="#2a1145" opacity="0.1" />
      <path d={`M${middle - 24} ${FLOOR}Q${middle - 16} ${eaves + 34} ${middle} ${eaves + 26} ${middle + 16} ${eaves + 34} ${middle + 24} ${FLOOR}Z`} fill="#3a1c63" />
    </g>
  );
}

const STALLS = [
  { x: 318, color: "#5ce1f2" },
  { x: 404, color: "#ff6b95" },
  { x: 490, color: "#ffc24d" },
  { x: 576, color: "#a08aff" },
];

/** A game with a row of ducks, or whatever is under that awning. */
function Stall({ x, color }: { x: number; color: string }) {
  return (
    <g>
      <path d={`M${x + 6} ${FLOOR}v-62h66v62z`} fill="#4b2a7d" />
      <path d={`M${x + 2} ${FLOOR}v-26h74v26z`} fill="var(--cream)" />
      <path d={`M${x + 2} ${FLOOR - 26}h74v6h-74z`} fill={color} />
      {[0, 1, 2, 3, 4, 5].map((n) => <path key={n} d={`M${x - 3 + n * 14} ${FLOOR - 80}h14v24a7 7 0 0 1-14 0z`} fill={n % 2 ? "var(--cream)" : color} />)}
      <path d={`M${x + 20} ${FLOOR - 36}h.01M${x + 39} ${FLOOR - 36}h.01M${x + 58} ${FLOOR - 36}h.01`} stroke={color} strokeWidth="13" strokeLinecap="round" />
    </g>
  );
}

/** Bulbs along a wire that hangs between two points. */
function Wire({ from, to, sag, count }: { from: [number, number]; to: [number, number]; sag: number; count: number }) {
  const low = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + sag];
  const spot = (t: number, axis: 0 | 1) => (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * low[axis] + t ** 2 * to[axis];
  return (
    <>
      <path className="fair-wire" d={`M${from.join(" ")}Q${low.join(" ")} ${to.join(" ")}`} />
      {Array.from({ length: count }, (_, n) => {
        const t = (n + 0.5) / count;
        return <circle key={n} className="fair-bulb" cx={spot(t, 0).toFixed(1)} cy={(spot(t, 1) + 6).toFixed(1)} r="5" fill={["#ffc24d", "#ff8fb4", "#7de9f6"][n % 3]} />;
      })}
    </>
  );
}

const CABINS = ["#ff6b95", "#ffc24d", "#5ce1f2", "#7a5cff", "#ff6b95", "#ffc24d", "#5ce1f2", "#7a5cff"];

/** It turns as a whole, and each cabin turns back as much, so nobody falls. */
function Wheel() {
  return (
    <div className="fair-wheel">
      <svg className="fair-legs" viewBox="0 0 320 340" focusable="false">
        <path d="M160 160 92 336M160 160l68 176M110 290h100" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" />
      </svg>
      <div className="fair-turn">
        <svg className="fair-ring" viewBox="-160 -160 320 320" focusable="false">
          {CABINS.map((_, n) => <path key={n} d="M0 0H134" transform={`rotate(${n * 45})`} stroke="currentColor" strokeWidth="4" />)}
          <circle r="134" fill="none" stroke="currentColor" strokeWidth="8" />
          <circle r="96" fill="none" stroke="currentColor" strokeWidth="4" />
          <g className="fair-bulbs">
            {Array.from({ length: 24 }, (_, n) => <circle key={n} cx="134" r="4.6" transform={`rotate(${n * 15 + 7.5})`} fill={n % 2 ? "#ffc24d" : "#fff"} />)}
          </g>
          <circle r="21" fill="#ff1a66" />
          <circle r="11" fill="#ffc24d" />
        </svg>
        {CABINS.map((color, n) => (
          <span key={n} className="fair-cabin" style={{ ["--at" as string]: `${n * 45}deg` }}>
            <svg viewBox="-22 -6 44 50" focusable="false" style={{ color }}>
              <path d="M0 0v10" stroke="#fff" strokeWidth="4" />
              <path d="M-19 14Q0 0 19 14z" fill="currentColor" />
              <path d="M-15 14h30v10h-30z" fill="#fff6fb" opacity="0.75" />
              <path d="M-19 23h38l-4 14q-2 6-8 6H-7q-6 0-8-6z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}

const SIDES = [-1200, 0, 1200];

/** The fair behind the tent. */
export function Land() {
  return (
    <div className="cause-world-land">
      <Wheel />
      <svg className="cause-world-row" viewBox={`0 0 3600 ${FLOOR + 4}`} focusable="false">
        <defs>
          <g id="fair-far">
            <path d="M660 300V190q0-90 80-90 70 0 100 90t96 90q60 0 88-110t96-110q88 0 100 150v90z" />
          </g>
          <g id="fair-near">
            <Tent x={-150} width={210} height={196} color="#ff6b95" />
            <Tent x={150} width={150} height={132} color="#7a5cff" />
            {STALLS.map((stall) => <Stall key={stall.x} {...stall} />)}
            <Tent x={690} width={190} height={150} color="#ffb02e" />
          </g>
          <g id="fair-wires">
            <Wire from={[-45, 82]} to={[225, 146]} sag={42} count={11} />
            <Wire from={[225, 146]} to={[785, 128]} sag={56} count={21} />
            <Wire from={[785, 128]} to={[1155, 82]} sag={60} count={15} />
          </g>
        </defs>
        <g transform="translate(1200 0)">
          {SIDES.map((x) => <use key={x} href="#fair-far" x={x} className="fair-far" />)}
          <g className="fair-near">{SIDES.map((x) => <use key={x} href="#fair-near" x={x} />)}</g>
          {SIDES.map((x) => <use key={x} href="#fair-wires" x={x} />)}
        </g>
      </svg>
      <div className="cause-world-ground" />
    </div>
  );
}

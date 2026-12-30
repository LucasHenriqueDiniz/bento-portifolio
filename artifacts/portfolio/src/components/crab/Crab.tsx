import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

export type CrabMood = "calm" | "wave" | "point" | "happy" | "lost" | "asleep";

interface CrabProps {
  mood?: CrabMood;
  /** Walks on the spot. Whoever moves it along sets `--crab-step` and `--crab-stride` instead (crab.css). */
  walking?: boolean;
  /** The drawing for icon sizes, under some 48px: larger eyes, no fine detail and nothing moving by itself. */
  small?: boolean;
  /** Its eyes follow the pointer, and it jumps when touched. */
  alive?: boolean;
  /** What it has on, in its own coordinates: it goes over the shell and moves with it. */
  wears?: ReactNode;
  /** What it has in its right claw, in the claw's own coordinates and seen in a mirror: it goes behind the claw. */
  holds?: ReactNode;
  className?: string;
}

const HAPPY_MS = 1100;

// The legs of the left side: the hip and the knee, for the thigh between them, and the shin's shape.
const LEGS = [
  { hip: [60, 134], knee: [24, 131], shin: "M17.6 128.1Q8.4 145 5.6 164.9A2.6 2.6 0 0 0 10.4 167.1Q16.3 148.6 30.4 133.9A7 7 0 0 0 17.6 128.1Z" },
  { hip: [66, 150], knee: [33, 155], shin: "M26.3 153.1Q20 170.2 20.5 189.3A2.6 2.6 0 0 0 25.5 190.7Q28.3 172.6 39.7 156.9A7 7 0 0 0 26.3 153.1Z" },
  { hip: [82, 163], knee: [60, 177], shin: "M53 176.3Q52.2 190.8 54.4 205.7A2.6 2.6 0 0 0 59.6 206.3Q60.8 191.7 67 177.7A7 7 0 0 0 53 176.3Z" },
];

const MIRRORED = "translate(240 0) scale(-1 1)";
const pivot = (x: number, y: number) => ({ transformOrigin: `${x}px ${y}px` });

function Legs({ side }: { side: "left" | "right" }) {
  return (
    <g className={`crab-side crab-side-${side}`} transform={side === "right" ? MIRRORED : undefined}>
      {LEGS.map(({ hip, knee, shin }, i) => (
        <g key={shin} className="crab-leg" style={{ ...pivot(hip[0], hip[1]), ["--leg" as string]: i }}>
          <path className="crab-limb" d={`M${hip.join(" ")}L${knee.join(" ")}`} strokeWidth="14" />
          <path className="crab-shin" style={pivot(knee[0], knee[1])} d={shin} />
        </g>
      ))}
    </g>
  );
}

function Arm({ side, small, holds }: { side: "left" | "right"; small: boolean; holds?: ReactNode }) {
  return (
    <g className={`crab-side-${side}`} transform={side === "right" ? MIRRORED : undefined}>
      <g className="crab-arm" style={pivot(68, 118)}>
        <path className="crab-limb" d="M68 118C48 124 24 122 22 108C21 101 23 97 24 92" strokeWidth="15" />
        <g transform="translate(24 90) rotate(-3) scale(.96)">
          {holds}
          <g className="crab-claw">
            <path className="crab-finger" style={pivot(6, -20)} d="M-2 -28C10 -36 22 -47 28 -61C30 -67 37 -66 38 -60C43 -38 36 -13 15 -4C2 0 -8 -18 -2 -28Z" />
            <path className="crab-shell" d="M-3 6C-28 1 -45 -22 -42 -48C-39 -74 -17 -92 7 -95C15 -96 18 -89 12.5 -83.5C3 -74 -3 -62 -4 -49.5C-4 -43 1 -39 7 -37C18 -33 23 -25 21 -14.5C19 -2 8 8 -3 6Z" />
            {!small && <path className="crab-shine" d="M-31.5 -46C-29 -61 -20 -72 -8 -79" strokeWidth="5.5" />}
          </g>
        </g>
      </g>
    </g>
  );
}

const EYES = [87, 153];

function Face() {
  return (
    <g className="crab-face">
      <g className="crab-blush">
        <ellipse cx="66" cy="139" rx="9.5" ry="6" />
        <ellipse cx="174" cy="139" rx="9.5" ry="6" />
      </g>
      {EYES.map((x) => (
        <g key={x} className="crab-eye-open" style={pivot(x, 119)}>
          <circle cx={x} cy="118" r="17" fill="#fff" />
          <g className="crab-pupil">
            <circle className="crab-ink" cx={x} cy="119" r="11.4" />
            <circle cx={x + 4} cy="114" r="4.1" fill="#fff" />
            <circle cx={x - 4} cy="124" r="2" fill="#fff" />
          </g>
        </g>
      ))}
      <path className="crab-line crab-eye-happy" d="M74 124Q87 106 100 124M140 124Q153 106 166 124" strokeWidth="5.4" />
      <path className="crab-line crab-eye-asleep" d="M74 117Q87 130 100 117M140 117Q153 130 166 117" strokeWidth="5.4" />
      <path className="crab-line crab-mouth-smile" d="M110 132Q120 142 130 132" strokeWidth="4.8" />
      <path className="crab-line crab-mouth-lost" d="M110 137Q115 132 120 137T130 137" strokeWidth="4.8" />
      <g className="crab-mouth-open">
        <path className="crab-ink" d="M106 129.5Q120 133 134 129.5Q133 149 120 149Q107 149 106 129.5Z" />
        <path className="crab-tongue" d="M111.5 144Q120 136 128.5 144Q125 149 120 149Q115 149 111.5 144Z" />
      </g>
    </g>
  );
}

/** The same face with less in it: at 20px the two lights in each eye are a blur. */
function SmallFace() {
  return (
    <g className="crab-face">
      {EYES.map((x) => (
        <g key={x} className="crab-eye-open" style={pivot(x, 118)}>
          <circle cx={x} cy="118" r="20" fill="#fff" />
          <circle className="crab-ink crab-pupil" cx={x} cy="119" r="12" />
        </g>
      ))}
      <path className="crab-line" d="M107 136Q120 149 133 136" strokeWidth="6.5" />
    </g>
  );
}

/** Points `--look-x` and `--look-y`, from -1 to 1, at the pointer, or at where the last touch was. */
function useGaze(crab: RefObject<SVGSVGElement | null>, on: boolean) {
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pointer = { x: 0, y: 0 };
    let frame = 0;
    const look = () => {
      frame = 0;
      const svg = crab.current;
      if (!svg) return;
      const box = svg.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height * 0.58);
      // Within a crab's width the eyes turn little by little; farther than that they are all the way.
      const reach = Math.max(Math.hypot(dx, dy), box.width);
      svg.style.setProperty("--look-x", (dx / reach).toFixed(2));
      svg.style.setProperty("--look-y", (dy / reach).toFixed(2));
    };
    const onPointer = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      frame ||= requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [crab, on]);
}

/**
 * The site's crab. It is decoration wherever it shows, so screen readers skip it, and all of its
 * movement is in crab.css, which also has the variables for walking it along.
 */
export function Crab({ mood = "calm", walking = false, small = false, alive = false, wears, holds, className = "" }: CrabProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [touched, setTouched] = useState(false);
  useGaze(ref, alive);

  useEffect(() => {
    if (!touched) return;
    const id = setTimeout(() => setTouched(false), HAPPY_MS);
    return () => clearTimeout(id);
  }, [touched]);

  return (
    <svg
      ref={ref}
      viewBox="-26 -12 292 226"
      aria-hidden="true"
      focusable="false"
      className={`crab ${small ? "crab-small" : ""} ${walking ? "crab-walking" : ""} ${className}`}
      data-mood={touched ? "happy" : mood}
      onClick={alive ? () => setTouched(true) : undefined}
    >
      <Legs side="left" />
      <Legs side="right" />
      <g className="crab-torso">
        <g className="crab-breath">
          <Arm side="left" small={small} />
          <Arm side="right" small={small} holds={holds} />
          <path className="crab-under" d="M120 72C166 72 199 91 199 124C199 156 165 173 120 173C75 173 41 156 41 124C41 91 74 72 120 72Z" />
          <path className="crab-shell" d="M120 72C166 72 199 90 199 120C199 147 165 161 120 161C75 161 41 147 41 120C41 90 74 72 120 72Z" />
          {!small && (
            <>
              <path className="crab-shine" d="M61 103C69 91 84 84 101 81.5M114 80.5h.01" strokeWidth="6.5" />
              <path className="crab-freckles" d="M150 86h.01M163 93h.01M160.5 83h.01" strokeWidth="6" />
            </>
          )}
          {small ? <SmallFace /> : <Face />}
          {wears}
        </g>
      </g>
      {mood === "asleep" && <path className="crab-line crab-snore" d="M196 58h12l-12 13h12M216 36h9l-9 10h9" strokeWidth="4" />}
    </svg>
  );
}

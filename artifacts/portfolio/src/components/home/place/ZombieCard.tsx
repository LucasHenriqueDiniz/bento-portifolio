import { memo, useEffect, useRef, useState, type MouseEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/Card";
import { voxelGame } from "@/constants/voxelGame";
import { BONE, FLESH, PARTS, nearest, newZombie, strike, type Chip, type PartName, type Voxel } from "./zombie";

/** The joint each part turns on, in the drawing. */
const JOINTS: Record<PartName, string> = {
  head: "8px 9px",
  torso: "8px 18px",
  armLeft: "2.5px 10px",
  armRight: "13.5px 10px",
  legLeft: "6px 18px",
  legRight: "10px 18px",
};
const NEXT_ONE_AFTER = 1500;
/** For the keyboard, which has no aim. */
const TURNS: PartName[] = ["torso", "armLeft", "head", "armRight", "head", "head"];

interface Burst {
  id: number;
  chips: Chip[];
}

/**
 * The game in development, playable the size of a card: the zombie comes up the street, and every blow of the
 * crowbar tears a piece off it, which is what the game is about.
 */
export function ZombieCard() {
  const { t, i18n } = useTranslation("home");
  const lang = i18n.language?.startsWith("en") ? "en" : "pt";
  const [zombie, setZombie] = useState(newZombie);
  const [round, setRound] = useState(0);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const blows = bursts.at(-1)?.id ?? 0;
  const still = useReducedMotion();
  const body = useRef<SVGSVGElement>(null);
  const groups = useRef(new Map<PartName, SVGGElement>());
  const recoil = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!zombie.down) return;
    const wait = window.setTimeout(() => {
      setZombie(newZombie());
      // The pieces of the last one go with it.
      setBursts([]);
      setRound((n) => n + 1);
    }, NEXT_ONE_AFTER);
    return () => window.clearTimeout(wait);
  }, [zombie.down]);

  const swing = (event: MouseEvent) => {
    if (zombie.down) return;
    const standing = PARTS.filter((name) => !zombie.parts[name].off && zombie.parts[name].voxels.length > 0);
    // Each part is turned its own way, so the blow is measured by each one's own ruler.
    const aimed = standing.map((name) => {
      const ruler = groups.current.get(name)?.getScreenCTM?.();
      if (!ruler || !event.detail) return { name, voxel: zombie.parts[name].voxels[0], far: Infinity };
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ruler.inverse());
      return { name, ...nearest(zombie.parts[name], point.x, point.y) };
    });
    let { name, voxel } = aimed.reduce((best, one) => (one.far < best.far ? one : best));
    if (aimed.every((one) => one.far === Infinity)) {
      name = TURNS.slice(blows % TURNS.length).find((part) => standing.includes(part)) ?? "torso";
      const { voxels } = zombie.parts[name];
      voxel = voxels[(blows * 17 + 7) % voxels.length];
    }

    const { zombie: after, chips } = strike(zombie, name, voxel);
    const from = groups.current.get(name)?.getScreenCTM?.();
    const to = body.current?.getScreenCTM?.();
    const place = from && to ? to.inverse().multiply(from) : null;
    const loose = chips.map((chip) => {
      if (!place) return chip;
      const { x, y } = new DOMPoint(chip.x, chip.y).matrixTransform(place);
      return { ...chip, x, y };
    });
    setBursts((all) => [...all.slice(-3), { id: blows + 1, chips: loose }]);
    setZombie(after);
    if (!still) recoil.current?.animate?.([{ transform: "none" }, { transform: "translate(0.9px, -0.5px) rotate(5deg)", offset: 0.25 }, { transform: "none" }], { duration: 340, easing: "ease-out" });
  };

  return (
    <Card className="h-full" glowColor="255, 138, 61">
      <div className="street">
        <Street />
        <svg key={round} ref={body} viewBox="0 0 16 26" className="zombie" data-down={zombie.down} aria-hidden="true">
          <ellipse className="zombie-shadow" cx="8" cy="26" rx="8" ry="1" />
          <g className="zombie-walk">
            <g ref={recoil}>
              {PARTS.map((name) => (
                <g key={name} className="zombie-part" data-part={name} data-off={zombie.parts[name].off} style={{ transformOrigin: JOINTS[name] }}>
                  <g
                    ref={(group) => {
                      if (group) groups.current.set(name, group);
                    }}
                  >
                    <Voxels voxels={zombie.parts[name].voxels} />
                  </g>
                </g>
              ))}
            </g>
          </g>
          {bursts.map(({ id, chips }) => (
            <g key={id}>
              {chips.map(({ x, y, color }, i) => (
                <g key={i} className="chip" style={{ ["--by" as string]: `${((i * 5) % 11) - 6}px` }}>
                  <rect
                    x={x}
                    y={y}
                    width="0.95"
                    height="0.95"
                    fill={color}
                    style={{ ["--up" as string]: `${-1.5 - ((i * 3) % 5)}px`, ["--down" as string]: `${25 + (i % 3) * 0.7 - y}px`, ["--turn" as string]: `${((i % 5) - 2) * 90}deg` }}
                  />
                </g>
              ))}
            </g>
          ))}
        </svg>
        <button type="button" className="street-hit" onClick={swing} aria-label={t("place.zombie.hit")} />
        <svg viewBox="0 0 90 120" className="crowbar" aria-hidden="true">
          <g key={blows} className={blows ? "crowbar-swing" : undefined}>
            <path d="M74 128L48 42Q40 4 8 12L1 21l10 4q20-5 25 20l22 83z" fill="#7d1f2b" />
            <path d="M68 128L44 42Q37 8 9 14l-6 6 9 2Q35 16 39 44l22 84z" fill="#e2473a" />
            <path d="M3 20l15-4" stroke="#7d1f2b" strokeWidth="1.8" />
            <path d="M60 112L42 46Q38 24 24 17" fill="none" stroke="#ff9a7a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M36 74h28v12h6v22H42V98h-6z" fill="#d8a07c" />
            <path d="M36 74h28v6H36zM36 86h28v4H40zM42 98h28v3H42z" fill="#f0c19d" />
            <path d="M42 108h32v14H44z" fill="#3d5f58" />
          </g>
        </svg>

        <div className="street-words">
          <p className="street-stage">
            <span aria-hidden className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            {t("currentlyWorking.label")}
          </p>
          <h2 className="street-title">{t("place.zombie.title")}</h2>
          <p className="street-line">{t("place.zombie.line")}</p>
          <Link href={voxelGame.path} className="street-link group">
            {t("place.zombie.open")}
            <ArrowRight size={13} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <span className="sr-only">{voxelGame.tagline[lang]}</span>
        </div>
      </div>
    </Card>
  );
}

/** The color with more or less light on it. */
function lit(color: string, light: number) {
  const channels = [1, 3, 5].map((at) => Math.min(255, Math.round(parseInt(color.slice(at, at + 2), 16) * light)));
  return `rgb(${channels.join(" ")})`;
}

/** The voxels of a part as cubes: the sides that show behind, and the fronts over them. */
const Voxels = memo(function Voxels({ voxels }: { voxels: Voxel[] }) {
  const cubes = voxels.map(({ x, y, color, hurt }) => ({ x, y, color: ["", FLESH, BONE][hurt] || color }));
  return (
    <>
      {cubes.map(({ x, y, color }) => <path key={`${x} ${y}`} d={`M${x} ${y}l.4-.4h1v1l-.4.4z`} fill={lit(color, 0.68)} />)}
      {cubes.map(({ x, y, color }) => (
        <rect key={`${x} ${y}`} x={x} y={y} width="1.02" height="1.02" fill={lit(color, 0.93 + ((x * 5 + y * 3) % 4) * 0.05)} />
      ))}
    </>
  );
});

const LIT = [[34, 84], [72, 96], [262, 78], [330, 92], [346, 92], [424, 70]];

/** The street at the end of the day, or at night in the dark theme. */
function Street() {
  return (
    <svg className="street-view" viewBox="0 0 480 180" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <path className="street-moon" d="M330 18h30v6h12v12h6v30h-6v12h-12v6h-30v-6h-12v-12h-6v-30h6v-12h12z" />
      <path className="street-far" d="M0 98h18V78h42v20h10V66h30v32h24V84h40v18h26V72h34v30h40V62h40v36h22V80h46v18h26V58h44v34h38v88H0z" />
      {LIT.map(([x, y], i) => (
        <rect key={x} className="street-lit" x={x} y={y} width="8" height="9" style={{ animationDelay: `${i * -2.3}s` }} />
      ))}
      <path className="street-near" d="M206 128V56h6v72zM194 62h30v5h-30zM0 128h480v52H0z" />
      <path className="street-wire" d="M0 70Q110 92 198 62M222 62Q340 96 480 60" />
      <path className="street-grass" d="M0 128h22v-4h8v4h30v-6h6v6h52v-4h10v4h70v-6h6v6h60v-4h8v4h84v-6h8v6h40v-4h6v4h70v8H0z" />
      <path className="street-line-mark" d="M20 156h54v5H20zM122 156h54v5h-54zM224 156h54v5h-54zM326 156h54v5h-54zM428 156h52v5h-52z" />
    </svg>
  );
}

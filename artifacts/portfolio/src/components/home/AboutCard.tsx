import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { Crab } from "@/components/crab/Crab";
import { formatCount } from "@/lib/numberFormat";
import { Profiles, Role, Story } from "./Introduction";
import { Sky, useSky } from "./Sky";

interface AboutCardProps {
  visits: number | undefined;
  onToggleTheme?: () => void;
}

const HOP_MS = 1_100;
/** Without the mouse moving for this long, the crab stops walking. */
const STOP_MS = 180;

/**
 * The introduction, on a stretch of the projects' beach: who this is, under the sky that is over Porto
 * Alegre right now, with its hour and weather, and the crab on the sand. The mouse is a visit: the crab
 * jumps, goes along with it, and the tide comes up.
 */
export function AboutCard({ visits, onToggleTheme }: AboutCardProps) {
  const { t, i18n } = useTranslation("home");
  const { code, description, temperature, time, city } = useSky();
  const [hops, setHops] = useState(false);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    if (!hops) return;
    const timer = setTimeout(() => setHops(false), HOP_MS);
    return () => clearTimeout(timer);
  }, [hops]);
  useEffect(() => {
    if (!moves) return;
    const timer = setTimeout(() => setMoves(0), STOP_MS);
    return () => clearTimeout(timer);
  }, [moves]);

  return (
    <Card className="about h-full" glowColor="255, 200, 100" glowIntensity={1.4} onMouseEnter={() => setHops(true)} onMouseMove={({ clientX }) => setMoves(clientX)}>
      <Sky code={code} onSun={onToggleTheme} sun="right-4 top-3.5 h-9 w-9" clouds={["right-[2%] top-[26%]", "right-[24%] top-[2%]", "left-[38%] top-[44%]"]}>
        <div aria-hidden className="home-shore">
          <span className="home-sea" />
          <span className="home-sea" />
          <span className="home-sand" />
        </div>
        <Crab alive mood={hops ? "happy" : "wave"} walking={moves > 0 && !hops} className="about-crab" />

        <div className="relative flex h-full flex-col p-3.5 min-[1200px]:p-3">
          {/* The home page's only h1: without it the page had no top-level heading. */}
          <h1 className="beach-title max-w-[190px] text-[31px] leading-none text-(--ink) min-[700px]:max-w-none min-[700px]:text-[24px]">
            <span className="whitespace-nowrap">{t("about.greeting")}</span> <span className="whitespace-nowrap">{t("about.name")}</span>
          </h1>
          <p className="about-now" title={city}>
            <span className="font-bold tabular-nums text-(--ink)">{time}</span> · {temperature}
            <span className="about-weather min-[700px]:max-[1339px]:sr-only">{description}</span>
            {visits !== undefined && (
              <span className="block">
                <span className="font-bold tabular-nums text-(--ink)">{formatCount(visits, i18n.language)}</span> {t("views.short")}
              </span>
            )}
          </p>
          <Role className="mt-1.5 text-[14px] font-semibold text-(--ink-soft) min-[700px]:mt-0.5 min-[700px]:text-[12px]" />
          <Story
            className="about-story mt-1 text-[14px] leading-[1.42] text-(--ink) min-[700px]:mt-0 min-[700px]:text-[12px] min-[700px]:leading-[1.36]"
            linkClassName="font-bold underline underline-offset-2 hover:decoration-2"
          />
          <Profiles
            className="mt-auto w-[min(232px,64cqw)] pt-1 pointer-coarse:w-[244px]"
            linkClassName="bg-(--ink) text-(--sky-low) outline-none focus-visible:ring-2 focus-visible:ring-(--ink) focus-visible:ring-offset-2"
          />
        </div>
      </Sky>
    </Card>
  );
}

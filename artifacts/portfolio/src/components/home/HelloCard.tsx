import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { Decor } from "@/components/beach/Decor";
import { Crab } from "@/components/crab/Crab";
import { formatCount } from "@/lib/numberFormat";
import { Profiles, Role, Story } from "./Introduction";
import { Sky, useSky } from "./Sky";

interface HelloCardProps {
  visits: number | undefined;
  onToggleTheme?: () => void;
}

/**
 * The introduction as a stretch of the projects' beach: who this is, up in the sky that is over Porto
 * Alegre right now, with its hour and weather, and the crab down on the sand, where the visits are written.
 */
export function HelloCard({ visits, onToggleTheme }: HelloCardProps) {
  const { t, i18n } = useTranslation("home");
  const { code, description, temperature, time, city } = useSky();

  return (
    <Card className="h-full" glowColor="255, 200, 100" glowIntensity={1.4}>
      <Sky code={code} onSun={onToggleTheme} sun="right-8 top-7 h-14 w-14" clouds={["right-[4%] top-[13%]", "left-[34%] top-[3%]", "left-[-6%] top-[46%]"]}>
        <div aria-hidden className="home-shore [--shore:31%] min-[1200px]:[--shore:40%]">
          <span className="home-sea" />
          <span className="home-sea" />
          <span className="home-sand" />
        </div>
        <div className="home-hello-things" aria-hidden>
          <Decor kind="parasol" colors={["#ff6542", "#fffaf0"]} className="home-hello-parasol" />
          <Decor kind="starfish" colors={["#ff9478", "#fffaf0"]} className="home-hello-starfish" />
        </div>
        <Crab alive mood="wave" className="home-hello-crab" />

        <div className="relative flex h-full flex-col p-5">
          <p className="text-[12px] font-semibold leading-tight text-(--ink-soft)">
            <span className="tabular-nums text-(--ink)">{time}</span> · {temperature} · {description}
            <span className="block font-medium">{city}</span>
          </p>
          <h1 className="beach-title mt-3 text-[34px] leading-none text-(--ink) min-[1200px]:text-[42px]">
            {t("about.greeting")} <span className="block">{t("about.name")}</span>
          </h1>
          <Role className="mt-1.5 text-[14px] font-semibold text-(--ink-soft)" />
          <Story
            className="mt-1 max-w-[46ch] text-[13px] leading-[1.45] text-(--ink)"
            linkClassName="font-bold underline underline-offset-2 hover:decoration-2"
          />
          <Profiles
            className="mt-3 w-full max-w-[280px]"
            linkClassName="bg-(--ink) text-(--sky-low) outline-none focus-visible:ring-2 focus-visible:ring-(--ink) focus-visible:ring-offset-2"
          />
          {visits !== undefined && (
            <p className="home-visits mt-auto text-[12px] font-semibold">
              <span className="tabular-nums">{formatCount(visits, i18n.language)}</span> {t("views.label")}
            </p>
          )}
        </div>
      </Sky>
    </Card>
  );
}

import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { formatCount } from "@/lib/numberFormat";
import { Sky, useSky } from "./Sky";

interface SkyCardProps {
  visits: number | undefined;
  onToggleTheme?: () => void;
}

/**
 * Where Lucas is right now: the hour and the weather in Porto Alegre, over its sky, with the site's
 * visits as the small print. The clock ticks every second, so it lives here and not in the page.
 */
export function SkyCard({ visits, onToggleTheme }: SkyCardProps) {
  const { t, i18n } = useTranslation("home");
  const { code, description, temperature, time, city } = useSky();

  return (
    <Card className="h-full" glowColor="var(--accent-glow)">
      <Sky code={code} onSun={onToggleTheme} sun="right-5 top-5 h-9 w-9" clouds={["right-1 top-8", "left-[42%] top-3", "left-[12%] top-12"]}>
        <div className="home-sky-words relative flex h-full flex-col justify-between gap-6 p-3.5">
          <div>
            <p className="text-[11px] font-semibold leading-tight text-(--ink-soft)">{city}</p>
            <p className="mt-0.5 text-[26px] font-black leading-none tracking-tight tabular-nums" aria-label={`${t("weather.localTime")}: ${time}`}>
              {time}
            </p>
          </div>
          <div className="flex flex-1 items-end justify-between gap-3">
            <p className="min-w-0 text-[11px] font-medium leading-tight text-(--ink-soft)">
              <span className="block text-[17px] font-black leading-tight text-(--ink)">{temperature}</span>
              {description}
            </p>
            {visits !== undefined && (
              <p className="shrink-0 text-right text-[11px] font-medium leading-tight text-(--ink-soft)">
                <span className="block text-[13px] font-bold tabular-nums text-(--ink)">{formatCount(visits, i18n.language)}</span>
                {t("views.short")}
              </p>
            )}
          </div>
        </div>
      </Sky>
    </Card>
  );
}

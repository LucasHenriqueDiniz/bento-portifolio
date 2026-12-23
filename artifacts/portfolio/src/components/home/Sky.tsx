import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useBrasiliaWeather } from "@/hooks/useBrasiliaWeather";
import { useClock } from "@/hooks/useClock";

type Weather = "clear" | "some" | "clouds" | "fog" | "rain" | "storm";

/** The sky to draw for a World Meteorological Organization weather code. */
export function skyOf(code: number | null): Weather {
  if (code === null || code === 2) return "some";
  if (code === 0 || code === 1) return "clear";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  return "clouds";
}

const CLOUD = "M34 76a30 30 0 0 1-2-60 24 24 0 0 1 20 6 42 42 0 0 1 74-8 28 28 0 0 1 40 18 23 23 0 0 1 2 44z";

interface SkyProps {
  code: number | null;
  /** Where the sun or the moon is, and the clouds, as classes. */
  sun: string;
  clouds: string[];
  /** Touching the sun or the moon brings the other one. */
  onSun?: () => void;
  className?: string;
  children: ReactNode;
}

/** The sky over Porto Alegre right now, behind what is in it. */
export function Sky({ code, sun, clouds, onSun, className = "", children }: SkyProps) {
  const { t } = useTranslation("common");
  return (
    <div className={`home-sky ${className}`} data-weather={skyOf(code)}>
      <span aria-hidden className="home-stars" />
      <button type="button" onClick={onSun} aria-label={t("buttons.dayAndNight")} title={t("buttons.dayAndNight")} className={`home-sun ${sun}`} />
      {clouds.map((place) => (
        <svg key={place} viewBox="0 0 200 76" aria-hidden="true" focusable="false" className={`home-cloud ${place}`}>
          <path d={CLOUD} />
        </svg>
      ))}
      <span aria-hidden className="home-rain" />
      {children}
    </div>
  );
}

export function useSky() {
  const { t } = useTranslation("home");
  const { temperature, description, code } = useBrasiliaWeather();
  const { h, m } = useClock("America/Sao_Paulo");
  return {
    code,
    description,
    temperature: temperature === null ? "--" : `${Math.round(temperature)}°C`,
    time: `${h.padStart(2, "0")}:${m.padStart(2, "0")}`,
    city: t("weather.location"),
  };
}

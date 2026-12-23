import { memo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { SiSteam } from "react-icons/si";
import { WidgetCard } from "@/components/WidgetCard";
import { useCarousel } from "@/components/CarouselProgress";
import { formatTimeAgo } from "@/lib/dateFormatter";
import { formatCount } from "@/lib/numberFormat";

interface SteamGame {
  name: string;
  imageUrl?: string | null;
  hoursPlayed: number;
  appId: string;
  lastPlayedAt?: number | null;
}

interface SteamData {
  currentGame?: string | null;
  recentGames?: SteamGame[];
  totalGames?: number;
}

interface SteamCardProps {
  steam: SteamData | undefined;
  isLoading: boolean;
}

const IN_PILE = 3;

/**
 * The games played last on Steam, piled up with one on top, which changes every few seconds. The pile
 * opens like a hand of cards under the mouse, the keyboard or a tap, and the words follow the game picked.
 */
export const SteamCard = memo(function SteamCard({ steam, isLoading }: SteamCardProps) {
  const { t, i18n } = useTranslation("home");
  const games = (steam?.recentGames ?? []).slice(0, IN_PILE);
  const still = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  // The cycle lives here rather than in the page, so only this card re-renders on it.
  const { index, setIndex } = useCarousel(games.length, open || still);
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(() => new Set());

  const game = games[index];
  const playingNow = Boolean(game && steam?.currentGame === game.name);
  const ago = formatTimeAgo(game?.lastPlayedAt, i18n.language);

  return (
    <WidgetCard
      isLoading={isLoading}
      error={!game ? t("steam.error") : null}
      loadingIcon={<SiSteam size={28} className="text-brand" />}
      emptyIcon={<SiSteam size={24} className="text-brand" />}
      className="h-full border border-base bg-panel"
      glowColor="var(--accent-glow)"
    >
      {game && (
        <div
          className="games"
          data-open={open}
          onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
        >
          <p className="flex items-center justify-between text-[10px] font-semibold text-faint">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-main">
              <SiSteam size={13} aria-hidden className="text-brand" />
              {t("steam.title")}
            </span>
            <span className="tabular-nums">
              {steam?.totalGames ?? 0} {t("steam.games")}
            </span>
          </p>

          <ul className="games-pile">
            {games.map((item, i) => (
              <li
                key={item.appId}
                data-picked={i === index}
                style={{ ["--behind" as string]: (i - index + games.length) % games.length, ["--spot" as string]: i - (games.length - 1) / 2 }}
                onPointerEnter={() => open && setIndex(i)}
              >
                <a
                  href={`https://store.steampowered.com/app/${item.appId}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${item.name}, ${formatCount(item.hoursPlayed, i18n.language)}${t("steam.hours")}`}
                  onFocus={() => setIndex(i)}
                  onPointerDown={(e) => {
                    // On a touch screen the first tap opens the pile, and only the next one a game.
                    if (e.pointerType !== "mouse" && !open) e.currentTarget.dataset.opening = "true";
                  }}
                  onClick={(e) => {
                    if (!e.currentTarget.dataset.opening) return;
                    delete e.currentTarget.dataset.opening;
                    e.preventDefault();
                    setOpen(true);
                  }}
                >
                  {item.imageUrl && !failedImages.has(item.appId) ? (
                    <img src={item.imageUrl} alt="" draggable={false} onError={() => setFailedImages((prev) => new Set(prev).add(item.appId))} />
                  ) : (
                    <SiSteam size={28} aria-hidden />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="min-w-0">
            <p className="truncate text-[13px] font-extrabold leading-tight text-main">{game.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] leading-tight text-sub tabular-nums">
              {playingNow && <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />}
              {playingNow
                ? t("steam.playing")
                : [`${formatCount(game.hoursPlayed, i18n.language)}${t("steam.hours")}`, ago].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
      )}
    </WidgetCard>
  );
});

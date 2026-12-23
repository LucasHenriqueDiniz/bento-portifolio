import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SiMyanimelist } from "react-icons/si";
import { Star, AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { WidgetCard } from "@/components/WidgetCard";
import { PortalTooltip } from "@/components/PortalTooltip";
import CountUp from "@/components/CountUp";
import { useFlipLock } from "@/hooks/useFlipLock";
import { useMalDetails } from "@/hooks/useMalDetails";

interface ApiFavorite {
  malId: number;
  title: string;
  year: number | null;
  imageUrl: string;
  url: string;
  score?: number | null;
  synopsis?: string | null;
  type?: string | null;
  episodes?: number | null;
  chapters?: number | null;
}

interface MalApiData {
  animeStats?: {
    completed: number;
    watching: number;
    episodesWatched: number;
  };
  mangaStats?: {
    completed: number;
    reading: number;
    chaptersRead: number;
  };
  animeFavorites?: ApiFavorite[];
  mangaFavorites?: ApiFavorite[];
}

interface MyAnimeListCardProps {
  data: MalApiData | undefined;
  isLoading: boolean;
  isDark: boolean;
}

const WAVE_INTERVAL_MS = 8000;
const CARD_STAGGER_MS = 150;
const NO_FAVORITES: ApiFavorite[] = [];

function SynopsisSkeleton() {
  return (
    <div className="mt-2.5 border-t border-base pt-2 space-y-1.5 animate-pulse">
      <div className="h-3 bg-field rounded w-full" />
      <div className="h-3 bg-field rounded w-5/6" />
      <div className="h-3 bg-field rounded w-4/6" />
    </div>
  );
}

function MalTooltipContent({ item, loading }: { item: ApiFavorite; loading: boolean }) {
  const { t } = useTranslation("home");
  const meta = [
    item.year ? String(item.year) : null,
    item.type ?? null,
    item.episodes ? `${item.episodes} eps` : item.chapters ? `${item.chapters} ${t("mal.chaptersShort")}` : null,
  ].filter(Boolean).join(" · ");

  return (
    <div>
      <div className="flex items-start gap-3">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-12 h-[72px] rounded-lg object-cover shrink-0 shadow-sm"
        />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-bold text-main leading-tight">
            {item.title}
          </p>
          {meta && (
            <p className="text-[12px] text-faint mt-1">
              {meta}
            </p>
          )}
          {item.score && (
            <div className="flex items-center gap-1 mt-1.5">
              <span className="inline-flex items-center gap-0.5 text-main text-[12px] font-bold">
                <Star size={12} fill="currentColor" className="text-amber-500" />
                {item.score}
              </span>
              <span className="text-[11px] text-faint">/ 10</span>
            </div>
          )}
        </div>
      </div>
      {loading && <SynopsisSkeleton />}
      {item.synopsis && (
        <p className="text-[12px] text-sub mt-2.5 leading-relaxed line-clamp-4 border-t border-base pt-2">
          {item.synopsis}
        </p>
      )}
    </div>
  );
}

function CoverCard({
  frontItem,
  backItem,
  flipped,
  onFlip,
  malDetails: { details, loading, failed, load },
}: {
  frontItem: ApiFavorite;
  backItem?: ApiFavorite;
  flipped: boolean;
  onFlip: () => void;
  malDetails: ReturnType<typeof useMalDetails>;
}) {
  // The side on show decides everything in the tooltip: its name, and the details looked up for it.
  const currentItem = flipped && backItem ? backItem : frontItem;
  const { malId } = currentItem;
  const [isHovered, setIsHovered] = useState(false);

  // Another try for the title being looked at, one each time it comes under the pointer.
  useEffect(() => {
    if (isHovered && failed.includes(malId)) load([malId]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- with `failed` here it would never stop trying
  }, [isHovered, malId]);

  return (
    <div className="flex-1 h-full min-w-0" style={{ perspective: "400px" }}>
      <PortalTooltip
        content={<MalTooltipContent item={{ ...currentItem, ...details[malId] }} loading={loading.includes(malId)} />}
        width={320}
        placement="top"
        offsetY={0}
        className="w-full h-full"
      >
        <div
          className="relative w-full h-full rounded-lg overflow-hidden group cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onFlip();
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            className="relative w-full h-full transition-transform"
            style={{
              transformStyle: "preserve-3d",
              transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
              transition: "transform 0.6s cubic-bezier(0.4, 0.0, 0.2, 1)",
              willChange: "transform",
            }}
          >
            {/* FRONT */}
            <div
              className="absolute inset-0"
              style={{ backfaceVisibility: "hidden" }}
            >
              <img
                src={frontItem.imageUrl}
                alt={frontItem.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            {/* BACK */}
            {backItem && (
              <div
                className="absolute inset-0"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                <img
                  src={backItem.imageUrl}
                  alt={backItem.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </div>
        </div>
      </PortalTooltip>
    </div>
  );
}

export const MyAnimeListCard = React.memo(function MyAnimeListCard({
  data,
  isLoading,
  isDark,
}: MyAnimeListCardProps) {
  const { t } = useTranslation("home");
  const [flipped, setFlipped] = useState(false);
  const [animeFlips, setAnimeFlips] = useState<boolean[]>([false, false, false, false, false]);
  const [mangaFlips, setMangaFlips] = useState<boolean[]>([false, false, false, false, false]);
  const hoveredRef = useRef<Set<number>>(new Set());
  const { runWithFlipLock } = useFlipLock(700);

  const handleFlip = () => {
    runWithFlipLock(() => setFlipped((f) => !f));
  };

  const anime = data?.animeStats;
  const manga = data?.mangaStats;
  const animeFav = data?.animeFavorites ?? NO_FAVORITES;
  const mangaFav = data?.mangaFavorites ?? NO_FAVORITES;
  // The manga are on the other side of the card, so they let the anime go first.
  const animeDetails = useMalDetails("anime", animeFav, 0);
  const mangaDetails = useMalDetails("manga", mangaFav, 1000);

  const hasAnimeStats = Boolean(
    anime && ((anime.completed ?? 0) > 0 || (anime.watching ?? 0) > 0 || (anime.episodesWatched ?? 0) > 0)
  );
  const hasMangaStats = Boolean(
    manga && ((manga.completed ?? 0) > 0 || (manga.reading ?? 0) > 0 || (manga.chaptersRead ?? 0) > 0)
  );
  const hasData = hasAnimeStats || hasMangaStats || animeFav.length > 0 || mangaFav.length > 0;

  const animeFront = animeFav.slice(0, 5);
  const animeBack = animeFav.slice(5, 10);
  const mangaFront = mangaFav.slice(0, 5);
  const mangaBack = mangaFav.slice(5, 10);

  // Wave flip: all 5 cards flip in sequence with 150ms delay, driven by 1 timer
  useEffect(() => {
    if (!hasData) return;
    const timer = setInterval(() => {
      // Determine which side is currently visible
      const isAnimeVisible = !flipped;
      const targets = isAnimeVisible ? animeBack : mangaBack;
      const setters = isAnimeVisible ? setAnimeFlips : setMangaFlips;

      targets.forEach((backItem, i) => {
        if (!backItem) return;
        setTimeout(() => {
          if (hoveredRef.current.has(isAnimeVisible ? i : i + 5)) return; // skip if hovered
          setters((prev) => {
            const next = [...prev];
            next[i] = !next[i];
            return next;
          });
        }, i * CARD_STAGGER_MS);
      });
    }, WAVE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasData, flipped, animeBack, mangaBack]);

  const toggleAnimeFlip = useCallback((index: number) => {
    setAnimeFlips((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }, []);

  const toggleMangaFlip = useCallback((index: number) => {
    setMangaFlips((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }, []);

  const sides = [
    {
      name: "anime",
      title: t("mal.anime"),
      other: t("mal.flipManga"),
      stats: anime && [
        { value: anime.completed, label: t("mal.completed") },
        { value: anime.watching, label: t("mal.watching") },
        { value: anime.episodesWatched, label: t("mal.episodes") },
      ],
      front: animeFront,
      back: animeBack,
      flips: animeFlips,
      toggle: toggleAnimeFlip,
      details: animeDetails,
    },
    {
      name: "manga",
      title: t("mal.manga"),
      other: t("mal.flipAnime"),
      stats: manga && [
        { value: manga.completed, label: t("mal.completed") },
        { value: manga.reading, label: t("mal.reading") },
        { value: manga.chaptersRead, label: t("mal.chapters") },
      ],
      front: mangaFront,
      back: mangaBack,
      flips: mangaFlips,
      toggle: toggleMangaFlip,
      details: mangaDetails,
    },
  ];

  return (
    <WidgetCard
      isLoading={isLoading}
      error={!hasData && !isLoading ? t("mal.error") : null}
      loadingIcon={<SiMyanimelist size={28} className="text-brand" />}
      emptyIcon={<SiMyanimelist size={24} className="text-brand" />}
      emptyMessage={t("mal.error")}
      className="h-full cursor-pointer rounded-2xl overflow-hidden"
      style={{
        border: `1px solid var(--border-base)`,
      }}
      glowColor="var(--accent-glow)"
      onClick={handleFlip}
      allowOverflow={true}
    >
      {hasData && (
        <div
          className="relative w-full h-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {sides.map(({ name, title, other, stats, front, back, flips, toggle, details }, side) => {
            const covers = (inFront: ApiFavorite[], behind: ApiFavorite[], className: string) => (
              <div className={`min-h-0 flex-1 gap-1.5 ${className}`}>
                {inFront.map((item, i) => (
                  <div
                    key={item.malId}
                    className="flex-1 min-w-0"
                    onMouseEnter={() => hoveredRef.current.add(i + side * 5)}
                    onMouseLeave={() => hoveredRef.current.delete(i + side * 5)}
                  >
                    <CoverCard frontItem={item} backItem={behind[i]} flipped={flips[i]} onFlip={() => toggle(i)} malDetails={details} />
                  </div>
                ))}
              </div>
            );
            return (
              <div
                key={name}
                className="absolute inset-0 flex flex-col gap-2 rounded-2xl bg-panel p-3"
                style={{ backfaceVisibility: "hidden", transform: side ? "rotateY(180deg)" : undefined }}
              >
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                    <SiMyanimelist size={13} aria-hidden />
                    {title}
                  </span>
                  {stats && (
                    <p className="min-w-0 flex-1 truncate text-[11px] text-faint">
                      {stats.map(({ value, label }, i) => (
                        <span key={label}>
                          {i > 0 && " · "}
                          <span className="font-bold text-main tabular-nums">
                            <CountUp to={value} duration={1} />
                          </span>{" "}
                          {label}
                        </span>
                      ))}
                    </p>
                  )}
                  {details.failed.length > 0 && (
                    <button
                      onClick={(e) => { e.stopPropagation(); details.load(details.failed); }}
                      className="flex shrink-0 items-center gap-0.5 rounded-full bg-red-500/10 px-1.5 py-0.5 transition-colors hover:bg-red-500/20"
                      title={t("mal.retryDetails")}
                    >
                      <AlertCircle size={10} className="text-red-500" />
                      <RefreshCw size={8} className="text-red-500 animate-spin" />
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleFlip(); }}
                    className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-field px-2 py-0.5 text-[10px] font-medium text-faint transition-colors hover:bg-panel-hover"
                  >
                    {other}
                    {side ? <ChevronLeft size={10} aria-hidden /> : <ChevronRight size={10} aria-hidden />}
                  </button>
                </div>
                {covers(front, back, "flex")}
                {/* With the height for two rows, the ones behind the covers are on show as well. */}
                {back.length > 0 && covers(back, front, "home-second-row")}
              </div>
            );
          })}
        </div>
      )}
    </WidgetCard>
  );
});

export default MyAnimeListCard;

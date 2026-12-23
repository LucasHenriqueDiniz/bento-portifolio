import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import SEO from "@/components/SEO";
import { useTheme } from "@/hooks/useTheme";
import {
  useGetNowPlaying,
  useGetTopArtists,
  useGetTopTracks,
  useGetSteamDataCached,
  useGetLastWorkoutCached,
  useGetStatsCached,
  useGetMalDataCached,
  useGetWowCharacterCached,
  useGetRecentCommitsCached,
  useVisitorCount,
} from "@/hooks/usePortfolioQueries";
import {
  AboutCard,
  ExperienceCard,
  GalleryCard,
  GitHubCard,
  HelloCard,
  MusicCard,
  MyAnimeListCard,
  PolaroidStack,
  ProjectsCard,
  SkyCard,
  SteamCard,
  WorkoutCard,
  WowCard,
} from "@/components/home";
import { ARRANGEMENTS, cardsOf, gridAreas, type ArrangementName, type CardName } from "@/components/home/arrangements";
import { BentoSection } from "@/components/BentoSection";
import { CardGlowProvider } from "@/components/CardGlowContext";
import { PreviewChoice, usePreviewChoice } from "@/components/PreviewChoice";
import { homeSeo } from "@/lib/seo";

const NAMES = Object.keys(ARRANGEMENTS) as ArrangementName[];

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.045, duration: 0.38, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default function Home() {
  const { isDark, toggleTheme } = useTheme();
  const { choice: arrangement, pick } = usePreviewChoice("home", NAMES, "b");

  const { data: nowPlaying, isLoading: loadingTrack } = useGetNowPlaying();
  const { data: topArtists, isLoading: loadingArtists } = useGetTopArtists();
  const { data: topTracks, isLoading: loadingTracks } = useGetTopTracks();
  const { data: steam, isLoading: loadingSteam } = useGetSteamDataCached();
  const { data: workout, isLoading: loadingWorkout } = useGetLastWorkoutCached();
  const { data: stats, isLoading: loadingStats } = useGetStatsCached();
  const { data: mal, isLoading: loadingMal } = useGetMalDataCached();
  const { data: wowCharacter, isLoading: loadingWow } = useGetWowCharacterCached();
  const { data: commits } = useGetRecentCommitsCached();
  const visits = useVisitorCount();

  // A card is on the page only while its source has something to show: without it the grid closes over
  // its place. Until the first answer it holds that place, for the page not to move when the data arrives.
  const hasLists = Boolean(topArtists?.length && topTracks?.length);
  const loadingMusic = loadingTrack || loadingArtists || loadingTracks;
  const missing: CardName[] = [];
  if (!loadingMusic && !nowPlaying && !hasLists) missing.push("music");
  if (!loadingWow && !wowCharacter) missing.push("wow");
  if (!loadingSteam && !steam?.recentGames?.length) missing.push("steam");
  if (!loadingWorkout && !workout?.exercises?.length) missing.push("workout");

  const cards: Record<CardName, ReactNode> = {
    about: <AboutCard />,
    hello: <HelloCard visits={visits} onToggleTheme={toggleTheme} />,
    projects: <ProjectsCard />,
    github: <GitHubCard stats={stats} commits={commits} isLoading={loadingStats} />,
    wow: <WowCard character={wowCharacter} isLoading={loadingWow} />,
    experience: <ExperienceCard />,
    anime: <MyAnimeListCard data={mal as any} isLoading={loadingMal} />,
    photos: <PolaroidStack />,
    gallery: <GalleryCard />,
    music: <MusicCard nowPlaying={nowPlaying} topArtists={topArtists} topTracks={topTracks} hasLists={hasLists} isLoading={loadingMusic} />,
    steam: <SteamCard steam={steam as any} isLoading={loadingSteam} />,
    workout: <WorkoutCard workout={workout} isLoading={loadingWorkout} />,
    sky: <SkyCard visits={visits} onToggleTheme={toggleTheme} />,
  };

  return (
    <>
      <SEO {...homeSeo()} />
      <div className="min-h-screen flex flex-col font-sans overflow-clip transition-colors duration-300 pt-14 bg-canvas text-main">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />

        <BentoSection className="flex-1 min-w-0">
          <CardGlowProvider>
            <div className="p-2">
              <div className="home-grid" style={gridAreas(arrangement, missing) as CSSProperties}>
                {cardsOf(arrangement)
                  .filter((name) => !missing.includes(name))
                  .map((name, i) => (
                    <motion.div
                      key={name}
                      data-card={name}
                      custom={i}
                      variants={fadeUp}
                      initial="hidden"
                      animate="show"
                      className="home-cell"
                      style={{ gridArea: name }}
                    >
                      {cards[name]}
                    </motion.div>
                  ))}
              </div>
            </div>
          </CardGlowProvider>
        </BentoSection>
        {/* A wide screen is all grid, with nothing after it. */}
        <SiteFooter className="-mt-1 pb-3 text-sub min-[1200px]:hidden" />
        {pick && (
          <PreviewChoice
            label="Arrumação da home"
            options={NAMES.map((id) => ({ id, text: `${id.toUpperCase()} · ${cardsOf(id).length} cartões` }))}
            choice={arrangement}
            onPick={pick}
          />
        )}
      </div>
    </>
  );
}

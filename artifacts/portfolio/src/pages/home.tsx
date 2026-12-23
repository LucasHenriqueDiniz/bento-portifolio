import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from 'react-i18next';
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import { useTheme } from "@/hooks/useTheme";
import {
  useGetNowPlaying,
  useGetTopArtists,
  useGetTopTracks,
  useGetSteamDataCached as useGetSteamData,
  useGetLastWorkoutCached as useGetLastWorkout,
  useGetStatsCached as useGetStats,
  useGetMalDataCached as useGetMalData,
  useGetWowCharacterCached as useGetWowCharacter,
  useGetRecentCommitsCached,
  useVisitorCount,
} from "@/hooks/usePortfolioQueries";
import {
  WeatherClockCard,
  AlbumArtCard,
  WorkoutCard,
  GitHubCard,
  ExperienceCard,
  GalleryCard,
  ProjectsCard,
  MyAnimeListCard,
  SteamCard,
  TopArtistsCard,
  ResumeCard,
  TechStackCard,
  PolaroidStack,
  FeaturedProjectsCard,
  CurrentlyWorkingCard,
  CommitsCard,
  VisitsCard,
  WowCard,
  AboutCard,
} from "@/components/home";
import { BentoSection } from "@/components/BentoSection";
import { Card } from "@/components/Card";
import { CardGlowProvider } from "@/components/CardGlowContext";
import { contacts, featuredProjects } from "@/constants";
import { homeSeo } from "@/lib/seo";
import { SiInstagram, SiDiscord, SiGithub } from "react-icons/si";
import { FiMail } from "react-icons/fi";
import { Linkedin } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.045, duration: 0.38, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

/* ─── Individual Social Cards ─────────────────────── */
const socialIcons: Record<string, React.ReactNode> = {
  Instagram: <SiInstagram size={20} />,
  Discord: <SiDiscord size={20} />,
  GitHub: <SiGithub size={20} />,
  LinkedIn: <Linkedin size={20} />,
  Email: <FiMail size={20} />,
};

// A shade under each brand's own color, so the white name reads on it.
const socialGradients: Record<string, { from: string; to: string; glow: string }> = {
  Instagram: { from: "#D12C4C", to: "#D91414", glow: "228, 64, 95" },
  Discord: { from: "#5865F2", to: "#4752C4", glow: "88, 101, 242" },
  GitHub: { from: "#333333", to: "#1F6FEB", glow: "31, 111, 235" },
  LinkedIn: { from: "#0A66C2", to: "#0077B5", glow: "10, 102, 194" },
  Email: { from: "#D93025", to: "#C5221F", glow: "234, 67, 53" },
};

function SocialCard({ contact, isDark }: { contact: typeof contacts[number]; isDark: boolean }) {
  const gradient = socialGradients[contact.platform];
  const [mag, setMag] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setMag({ x: px * 6, y: py * 6 });
  };

  return (
    <Card
      className="h-full overflow-hidden group"
      glowColor={gradient.glow}
      glowIntensity={1.2}
    >
      <motion.a
        href={contact.url}
        target="_blank"
        rel="noreferrer"
        whileTap={{ scale: 0.95 }}
        onMouseMove={handleMove}
        onMouseLeave={() => setMag({ x: 0, y: 0 })}
        className="h-full flex flex-col items-center justify-center gap-2 cursor-pointer relative overflow-hidden"
        title={contact.platform}
      >
        {/* Gradient background (always visible, brightens on hover) */}
        <div
          className="absolute inset-0 opacity-95 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, ${gradient.from} 0%, ${gradient.to} 100%)`,
          }}
        />

        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-500" style={{
          backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }} />

        {/* Glow effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" style={{
          background: `radial-gradient(circle, ${gradient.glow}40 0%, transparent 70%)`,
        }} />

        {/* Content — light magnet toward the cursor */}
        <motion.div
          className="relative z-10 flex flex-col items-center gap-1.5"
          animate={{ x: mag.x, y: mag.y }}
          transition={{ type: "spring", stiffness: 260, damping: 20, mass: 0.6 }}
        >
          <span className="text-white drop-shadow-lg">{socialIcons[contact.platform]}</span>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white drop-shadow">
            {contact.platform}
          </p>
        </motion.div>

        {/* Hover shine effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)",
            transform: "skewX(-20deg) translateX(-100%)",
            animation: "none",
          }}
        />
      </motion.a>

      <style>{`
        @keyframes shine {
          100% {
            transform: skewX(-20deg) translateX(100%);
          }
        }
      `}</style>
    </Card>
  );
}

/* ─── Projects CTA (col 6, rows 7-8) ───────────────── */

// The featured projects fill the columns, 3 to 6, that the music cards leave free beside them. In the
// two columns of a tablet, a single music card would leave the last row half empty instead.
const FEATURED_SPAN: Record<number, string> = {
  0: "lg:col-span-4",
  1: "md:col-span-2 lg:col-span-3",
  2: "lg:col-span-2",
};

/* ─── Home Page ───────────────────────────────────── */
export default function Home() {
  const { i18n } = useTranslation('home');
  const currentLang = i18n.language?.split("-")[0] || "pt";
  const { isDark, toggleTheme } = useTheme();

  const { data: nowPlaying, isLoading: loadingTrack } = useGetNowPlaying();
  const { data: topArtists, isLoading: loadingArtists } = useGetTopArtists();
  const { data: topTracks, isLoading: loadingTracks } = useGetTopTracks();
  const { data: steamData, isLoading: loadingSteam } = useGetSteamData();
  const { data: workout, isLoading: loadingWorkout } = useGetLastWorkout();
  const { data: stats, isLoading: loadingStats } = useGetStats();
  const { data: malData, isLoading: loadingMal } = useGetMalData();
  const { data: wowCharacter } = useGetWowCharacter();
  const { data: recentCommits, isLoading: loadingCommits } = useGetRecentCommitsCached();
  const visits = useVisitorCount();

  // A music card is on the page only while its source answers with current data. Until the first
  // answer it holds its place, for the page not to move when the data arrives.
  const showTrack = loadingTrack || Boolean(nowPlaying);
  const showTopArtists = (loadingArtists || Boolean(topArtists?.length)) && (loadingTracks || Boolean(topTracks?.length));
  const musicCards = Number(showTrack) + Number(showTopArtists);
  // On a desktop the track moves to the last column when the top lists have nothing to show, so it
  // waits, out of sight, to know its column.
  const trackColumn = loadingArtists || loadingTracks ? "lg:invisible" : "";

  const localizedFeaturedProjects = featuredProjects.map(p => ({
    id: p.id,
    name: p.name,
    // The one-line highlight: the description is a bulleted resume entry, which the card
    // cut after three lines.
    description: currentLang === "en" && p.highlightEn ? p.highlightEn : p.highlight,
    techStack: p.techStack,
    highlight: p.highlight,
    url: p.url,
    wip: p.status === "workInProgress",
    image: p.image,
  }));

  return (
    <>
      <SEO {...homeSeo()} />
      <div className="min-h-screen flex flex-col font-sans overflow-clip transition-colors duration-300 pt-14 bg-canvas text-main">
      {/* ── NAV ── */}
      <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />

      {/* ── BENTO GRID (6 cols × 8 rows) ── */}
      <BentoSection className="flex-1 min-w-0">
        <CardGlowProvider>
        <div className="w-full p-2">
          {/* From lg the grid fills the screen below the header (3.5rem, plus 1rem of padding), down
              to 824px: eight rows shorter than that no longer hold the cards' min-h, and each card
              runs over the one below it. On a shorter screen the page scrolls instead. */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 lg:grid-rows-8 gap-2 h-auto lg:h-[max(calc(100vh-4.5rem),824px)]">

            {/* ── Col 1 ── */}
            <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-1 lg:row-start-1 lg:row-span-2 h-auto lg:h-full min-h-[200px]">
              <AboutCard />
            </motion.div>

            <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-1 lg:row-start-3 lg:row-span-2 h-auto lg:h-full min-h-[200px]">
              <WorkoutCard workout={workout} isLoading={loadingWorkout} />
            </motion.div>

            <motion.div custom={2} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-1 lg:row-start-5 lg:row-span-4 h-auto lg:h-full min-h-[200px]">
              <PolaroidStack isDark={isDark} />
            </motion.div>

            {/* ── Col 2 ── */}
            {/* Weather: half-height (row-span-1). Its two faces are absolutely positioned for
                the flip, so below lg, where the grid has no row height, it needs its own. */}
            <motion.div custom={3} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-2 lg:row-start-1 lg:row-span-1 h-auto lg:h-full min-h-[110px] lg:min-h-0">
              <WeatherClockCard />
            </motion.div>

            {/* Currently Working */}
            <motion.div custom={4} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-2 lg:row-start-2 lg:row-span-1 h-auto lg:h-full min-h-[90px]">
              <CurrentlyWorkingCard />
            </motion.div>

            {/* Site views */}
            <motion.div custom={21} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-2 lg:row-start-3 lg:row-span-2 h-auto lg:h-full min-h-[180px]">
              <VisitsCard count={visits} />
            </motion.div>

            {/* GitHub 2 cols wide */}
            <motion.div custom={5} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-2 lg:row-start-5 lg:col-span-2 lg:row-span-2 h-auto lg:h-full min-h-[200px]">
              <GitHubCard stats={stats} isLoading={loadingStats} />
            </motion.div>

            {/* MyAnimeList 2 cols wide */}
            <motion.div custom={6} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-2 lg:row-start-7 lg:col-span-2 lg:row-span-2 h-auto lg:h-full min-h-[200px]">
              <MyAnimeListCard data={malData as any} isLoading={loadingMal} isDark={isDark} />
            </motion.div>

            {/* ── Col 3-4 ── */}
            <motion.div custom={7} variants={fadeUp} initial="hidden" animate="show" className={`lg:col-start-3 lg:row-start-1 ${FEATURED_SPAN[musicCards]} lg:row-span-2 h-auto lg:h-full min-h-[200px]`}>
              <FeaturedProjectsCard projects={localizedFeaturedProjects} />
            </motion.div>

            <motion.div custom={8} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-3 lg:row-start-3 lg:col-span-2 lg:row-span-2 h-auto lg:h-full min-h-[200px]">
              {/* The WoW character when the API has one; the tech stack until then (no
                  Battle.net credentials, or the first load). */}
              {wowCharacter ? <WowCard character={wowCharacter} /> : <TechStackCard />}
            </motion.div>

            {/* CV to the right */}
            <motion.div custom={9} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-4 lg:row-start-5 lg:row-span-2 h-auto lg:h-full min-h-[180px]">
              <ResumeCard />
            </motion.div>

            {/* Gallery CTA — bottom right */}
            <motion.div custom={10} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-4 lg:row-start-7 lg:row-span-2 h-auto lg:h-full min-h-[180px]">
              <GalleryCard />
            </motion.div>

            {/* ── Col 5 ── */}
            {showTrack && (
              <motion.div custom={12} variants={fadeUp} initial="hidden" animate="show" className={`${showTopArtists ? "lg:col-start-5" : "lg:col-start-6"} ${trackColumn} lg:row-start-1 lg:row-span-2 h-auto lg:h-full min-h-[150px]`}>
                <AlbumArtCard nowPlaying={nowPlaying as any} isLoading={loadingTrack} isDark={isDark} />
              </motion.div>
            )}

            <motion.div custom={13} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-5 lg:row-start-3 lg:row-span-4 h-auto lg:h-full min-h-[200px]">
              <ExperienceCard />
            </motion.div>

            <motion.div custom={14} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-5 lg:row-start-7 lg:row-span-2 h-auto lg:h-full min-h-[150px]">
              <SteamCard steam={steamData as any} isLoading={loadingSteam} isDark={isDark} />
            </motion.div>

            {/* ── Col 6 ── */}
            {showTopArtists && (
              <motion.div custom={15} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-6 lg:row-start-1 lg:row-span-2 h-auto lg:h-full min-h-[196px]">
                <TopArtistsCard topArtists={topArtists as any} topTracks={topTracks as any} isLoading={loadingArtists || loadingTracks} isDark={isDark} />
              </motion.div>
            )}

            <motion.div custom={16} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-6 lg:row-start-3 lg:row-span-1 h-auto lg:h-full min-h-[90px]">
              <div className="grid grid-cols-2 gap-2 h-full">
                <SocialCard contact={contacts.find(c => c.platform === "Discord")!} isDark={isDark} />
                <SocialCard contact={contacts.find(c => c.platform === "Instagram")!} isDark={isDark} />
              </div>
            </motion.div>

            <motion.div custom={17} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-6 lg:row-start-4 lg:row-span-1 h-auto lg:h-full min-h-[90px]">
              <div className="grid grid-cols-2 gap-2 h-full">
                <SocialCard contact={contacts.find(c => c.platform === "GitHub")!} isDark={isDark} />
                <SocialCard contact={contacts.find(c => c.platform === "LinkedIn")!} isDark={isDark} />
              </div>
            </motion.div>

            <motion.div custom={18} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-6 lg:row-start-5 lg:row-span-2 h-auto lg:h-full min-h-[190px]">
              <CommitsCard commits={recentCommits} isLoading={loadingCommits} />
            </motion.div>

            <motion.div custom={20} variants={fadeUp} initial="hidden" animate="show" className="lg:col-start-6 lg:row-start-7 lg:row-span-2 h-auto lg:h-full min-h-[150px]">
              <ProjectsCard />
            </motion.div>

          </div>
        </div>
        </CardGlowProvider>
      </BentoSection>
    </div>
    </>
  );
}

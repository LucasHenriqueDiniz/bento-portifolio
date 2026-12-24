import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import { SiteFooter } from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Devlog } from "@/components/game/Devlog";
import { Film } from "@/components/game/Film";
import { Road } from "@/components/game/Road";
import { Skies } from "@/components/game/Skies";
import { ToCheck } from "@/components/game/ToCheck";
import { voxelGame, type Take } from "@/constants/voxelGame";
import { useTheme } from "@/hooks/useTheme";

/** The page of the voxel zombie game: what it looks like, what it does today, its diary, and how far it is. */
export default function VoxelGamePage() {
  const { isDark, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation("game");
  const lang = i18n.language?.split("-")[0] === "en" ? "en" : "pt";
  const films = (takes: Take[]) => takes.map((take) => <Film key={take.still} take={take} />);

  return (
    <>
      <SEO title={voxelGame.name} description={voxelGame.summary[lang]} url={voxelGame.path} image={voxelGame.cover} />
      <div className="game bg-canvas text-main">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />
        <main>
          <section className="game-top">
            <Film take={voxelGame.top} isFirst />
            <div className="game-top-words">
              <p className="game-top-stage">
                {voxelGame.stage[lang]}
                {!voxelGame.hasFinalName && <span>{t("workingTitle")}</span>}
                {!voxelGame.hasFinalName && <ToCheck>{t("check")}</ToCheck>}
              </p>
              <h1 className="beach-title">{voxelGame.name}</h1>
              <p className="game-top-line">{voxelGame.tagline[lang]}</p>
              <div className="game-top-ways">
                <a href="#devlog">
                  {t("top.devlog")}
                  <ArrowDown size={17} aria-hidden />
                </a>
                <a href="#today">{t("top.today")}</a>
              </div>
            </div>
          </section>

          <section aria-labelledby="today">
            <h2 id="today" className="beach-title">{t("today.title")}</h2>
            <div className="shots">
              <Skies lang={lang} />
              <article className="shot shot-cars" data-two={voxelGame.cars.length > 1 || undefined}>
                {films(voxelGame.cars)}
                <div className="shot-words">
                  <h3>{t("today.cars.title")}</h3>
                  <p>{t("today.cars.text")}</p>
                </div>
              </article>
              <article className="shot shot-gore" data-two={voxelGame.gore.length > 1 || undefined}>
                {films(voxelGame.gore)}
                <div className="shot-words">
                  <h3>{t("today.zombies.title")}</h3>
                  <p>{t("today.zombies.text")}</p>
                </div>
              </article>
              <article className="shot shot-weapons">
                <Film take={{ still: "machado" }} />
                <div className="shot-words">
                  <h3>{t("today.weapons.title")}</h3>
                  <ul>{voxelGame.weapons[lang].map((weapon) => <li key={weapon}>{weapon}</li>)}</ul>
                </div>
              </article>
              <article className="shot shot-houses" data-two={voxelGame.houses.length > 1 || undefined}>
                {films(voxelGame.houses)}
                <div className="shot-words">
                  <h3>{t("today.houses.title")}</h3>
                  <p>{t("today.houses.text")}</p>
                </div>
              </article>
              <article className="shot shot-body">
                <div className="shot-words">
                  <h3>{t("today.body.title")}</h3>
                  <p>{t("today.body.text")}</p>
                </div>
                <div className="shot-screen"><Film take={{ still: "saude" }} alt={t("today.body.alt")} /></div>
              </article>
              <article className="shot shot-map">
                <div className="shot-words">
                  <h3>{t("today.map.title")}</h3>
                  <p>{t("today.map.text")}</p>
                </div>
                <div className="shot-screen"><Film take={{ still: "mapa" }} alt={t("today.map.alt")} /></div>
              </article>
            </div>
          </section>

          <section aria-labelledby="devlog" className="devlog">
            <h2 id="devlog" className="beach-title">{t("devlog.title")}</h2>
            <p className="devlog-lead">
              {t("devlog.text")} <ToCheck>{t("devlog.draft")}</ToCheck>
            </p>
            <Devlog lang={lang} />
          </section>

          <section aria-labelledby="status">
            <h2 id="status" className="beach-title">{t("status.title")}</h2>
            <p className="game-lead">{t("status.text")}</p>
            <Road lang={lang} />
            <div className="state">
              {(["works", "halfway", "planned"] as const).map((state) => (
                <article key={state} data-state={state}>
                  <h3>
                    {t(`status.${state}`)}
                    {state === "planned" && <ToCheck>{t("check")}</ToCheck>}
                  </h3>
                  <ul>{voxelGame[state].map((item) => <li key={item.pt}>{item[lang]}</li>)}</ul>
                </article>
              ))}
            </div>
          </section>

          <section className="game-end">
            <div>
              <h2 className="beach-title">{t("end.title")}</h2>
              <p>{t("end.text")}</p>
            </div>
            <Link href="/contact" className="group">
              {t("end.contact")}
              <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/projects">{t("end.projects")}</Link>
          </section>
          <p className="game-credit">
            {t("credit")} <ToCheck>{t("check")}</ToCheck>
          </p>
        </main>
        <SiteFooter className="pb-4 text-sub" />
      </div>
    </>
  );
}
